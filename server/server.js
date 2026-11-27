const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
const { createSqlitePool } = require('./sqlite-pool');
const { createLibsqlPool } = require('./libsql-pool');
const { seedSqlite } = require('./seed-sqlite');
const SAMPLE_UNITS = require('./sample-units');
const {
  analyzeEnglishWord,
  generateEnglishIpa,
  isKnownValidEnglishWord,
  buildDefaultExample
} = require('./english-ipa-dict');
require('dotenv').config({ path: path.join(__dirname, '.env') });


const app = express();
const port = process.env.PORT || 3000;
let pool;
let dbEngine = 'mysql';

// Middleware
app.use(cors()); // Cho phép Frontend gọi API
app.use(express.json()); // Hỗ trợ body dạng JSON

app.use((req, res, next) => {
  const raw = String(req.get('x-player-id') || 'local');
  req.playerKey = /^[A-Za-z0-9_-]{4,80}$/.test(raw) ? raw : 'local';
  next();
});

function adminAllowed(req) {
  const pin = (process.env.ADMIN_PIN || '').trim();
  if (!pin) return true;
  return String(req.get('x-admin-pin') || '') === pin;
}

app.use((req, res, next) => {
  const needsPin = ['POST', 'PUT', 'DELETE'].includes(req.method)
    && (/^\/api\/(units|parts|categories)(\/|$)/.test(req.path) || req.path === '/api/ai/set-key');
  if (needsPin && !adminAllowed(req)) {
    return res.status(401).json({ success: false, message: 'Cần mã giáo viên để lưu bài học.' });
  }
  next();
});

// Phục vụ toàn bộ giao diện Frontend (HTML, CSS, JS, hình ảnh) từ thư mục gốc
app.use(express.static(path.join(__dirname, '..')));

// API kiểm tra kết nối
app.get('/api/test-db', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    res.json({ success: true, message: 'Kết nối database thành công!', data: rows });
  } catch (error) {
    console.error('Lỗi kết nối MySQL:', error);
    res.status(500).json({ success: false, message: 'Lỗi kết nối database', error: error.message });
  }
});

// ==========================================
// 🏆 USER STATS & ACHIEVEMENTS TABLE & APIS
// ==========================================

function todayVN() {
  return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function dateOnly(value) {
  if (!value) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const match = String(value).match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}

function daysBetween(fromDate, toDate) {
  if (!fromDate || !toDate) return null;
  const from = new Date(`${fromDate}T00:00:00Z`).getTime();
  const to = new Date(`${toDate}T00:00:00Z`).getTime();
  return Math.round((to - from) / 86400000);
}

async function initUserStatsTable() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_stats (
        id INT PRIMARY KEY AUTO_INCREMENT,
        player_key VARCHAR(64) DEFAULT NULL,
        name VARCHAR(100) DEFAULT 'Bé Yêu',
        age INT DEFAULT 7,
        avatar VARCHAR(20) DEFAULT '🦊',
        total_stars INT DEFAULT 0,
        games_played INT DEFAULT 0,
        words_learned INT DEFAULT 0,
        streak INT DEFAULT 1,
        last_active_date DATE DEFAULT NULL,
        unlocked_badges TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    try {
      await pool.query('ALTER TABLE user_stats ADD COLUMN player_key VARCHAR(64)');
    } catch (err) {
      // Cột đã có trên database cũ.
    }
    await pool.query("UPDATE user_stats SET player_key = 'local' WHERE player_key IS NULL OR player_key = ''");
    try {
      await pool.query('CREATE UNIQUE INDEX idx_user_stats_player ON user_stats(player_key)');
    } catch (err) {
      // Index đã tồn tại.
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS game_history (
        id INT PRIMARY KEY AUTO_INCREMENT,
        player_key VARCHAR(64),
        game_id VARCHAR(40),
        score INT DEFAULT 0,
        words_count INT DEFAULT 0,
        correct_answers INT DEFAULT 0,
        total_questions INT DEFAULT 0,
        stars INT DEFAULT 0,
        unit_id INT DEFAULT NULL,
        part_id INT DEFAULT NULL,
        played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const [rows] = await pool.query("SELECT * FROM user_stats WHERE player_key = 'local'");
    if (rows.length === 0) {
      await pool.query(`
        INSERT INTO user_stats (name, age, avatar, total_stars, games_played, words_learned, streak, last_active_date, unlocked_badges, player_key)
        VALUES ('Bé Yêu', 7, '🦊', 0, 0, 0, 1, ?, '[]', 'local')
      `, [todayVN()]);
      console.log('✅ Khởi tạo thành công bản ghi thành tích mặc định trong user_stats');
    }
  } catch (err) {
    console.error('Lỗi khởi tạo bảng user_stats:', err.message);
  }
}

async function ensurePlayer(playerKey) {
  const [rows] = await pool.query('SELECT * FROM user_stats WHERE player_key = ?', [playerKey]);
  if (rows.length > 0) return rows[0];
  await pool.query(`
    INSERT INTO user_stats (name, age, avatar, total_stars, games_played, words_learned, streak, last_active_date, unlocked_badges, player_key)
    VALUES ('Bé Yêu', 7, '🦊', 0, 0, 0, 1, ?, '[]', ?)
  `, [todayVN(), playerKey]);
  const [fresh] = await pool.query('SELECT * FROM user_stats WHERE player_key = ?', [playerKey]);
  return fresh[0];
}

function nextStreak(user) {
  const today = todayVN();
  const last = dateOnly(user.last_active_date);
  let streak = user.streak || 1;
  const gap = daysBetween(last, today);
  if (gap === 1) streak += 1;
  else if (gap !== null && gap > 1) streak = 1;
  return { streak, today };
}

// Lấy thông tin thành tích & hồ sơ người dùng
app.get('/api/user-stats', async (req, res) => {
  try {
    let user = await ensurePlayer(req.playerKey);
    const gap = daysBetween(dateOnly(user.last_active_date), todayVN());
    if (gap !== null && gap > 1 && user.streak !== 1) {
      user.streak = 1;
      await pool.query('UPDATE user_stats SET streak = 1 WHERE player_key = ?', [req.playerKey]);
    }
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Lỗi khi lấy user_stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/leaderboard', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT name, avatar, total_stars, games_played, words_learned, streak
      FROM user_stats
      WHERE games_played > 0
      ORDER BY total_stars DESC, words_learned DESC
      LIMIT 8
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/user-stats/history', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT game_id, score, words_count, correct_answers, total_questions, stars, unit_id, part_id, played_at
      FROM game_history
      WHERE player_key = ?
      ORDER BY id DESC
      LIMIT 40
    `, [req.playerKey]);
    const [bestRows] = await pool.query(`
      SELECT game_id, MAX(score) AS best_score
      FROM game_history
      WHERE player_key = ?
      GROUP BY game_id
    `, [req.playerKey]);
    res.json({ success: true, data: rows, bestScores: bestRows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/user-stats/progress', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT unit_id, SUM(score) AS stars, COUNT(*) AS plays
      FROM game_history
      WHERE player_key = ? AND unit_id IS NOT NULL
      GROUP BY unit_id
    `, [req.playerKey]);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Ghi nhận thành tích sau mỗi ván chơi game (Cộng dồn vào MySQL)
app.post('/api/user-stats/record-game', async (req, res) => {
  try {
    const score = Math.max(0, parseInt(req.body.score) || 0);
    const wordsCount = Math.max(0, parseInt(req.body.wordsCount) || 0);
    const correctAnswers = Math.max(0, parseInt(req.body.correctAnswers) || 0);
    const totalQuestions = Math.max(0, parseInt(req.body.totalQuestions) || 0);
    const stars = Math.max(0, Math.min(3, parseInt(req.body.stars) || 0));
    const unitId = req.body.unitId ? parseInt(req.body.unitId) : null;
    const partId = req.body.partId ? parseInt(req.body.partId) : null;
    const gameId = String(req.body.gameId || 'game').slice(0, 40);

    const user = await ensurePlayer(req.playerKey);
    const { streak: newStreak, today } = nextStreak(user);
    const newStars = (user.total_stars || 0) + score;
    const newGames = (user.games_played || 0) + 1;
    const newWords = (user.words_learned || 0) + wordsCount;

    await pool.query(`
      UPDATE user_stats 
      SET total_stars = ?, games_played = ?, words_learned = ?, streak = ?, last_active_date = ?
      WHERE player_key = ?
    `, [newStars, newGames, newWords, newStreak, today, req.playerKey]);

    await pool.query(`
      INSERT INTO game_history (player_key, game_id, score, words_count, correct_answers, total_questions, stars, unit_id, part_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [req.playerKey, gameId, score, wordsCount, correctAnswers, totalQuestions, stars, unitId, partId]);

    const [updatedRows] = await pool.query('SELECT * FROM user_stats WHERE player_key = ?', [req.playerKey]);
    const [bestRows] = await pool.query(
      'SELECT MAX(score) AS best_score FROM game_history WHERE player_key = ? AND game_id = ?',
      [req.playerKey, gameId]
    );
    res.json({
      success: true,
      message: 'Đã lưu thành tích vào cơ sở dữ liệu thành công!',
      data: updatedRows[0],
      bestScore: bestRows[0] ? Number(bestRows[0].best_score || score) : score
    });
  } catch (error) {
    console.error('Lỗi khi lưu thành tích game:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Cập nhật hồ sơ người dùng (Tên, tuổi, avatar)
app.put('/api/user-stats/profile', async (req, res) => {
  try {
    const { name, age, avatar } = req.body;
    await ensurePlayer(req.playerKey);
    await pool.query(`
      UPDATE user_stats
      SET name = COALESCE(?, name),
          age = COALESCE(?, age),
          avatar = COALESCE(?, avatar)
      WHERE player_key = ?
    `, [name ? String(name).trim().slice(0, 40) : null, age ? parseInt(age) : null, avatar ? String(avatar).trim().slice(0, 8) : null, req.playerKey]);

    const [updatedRows] = await pool.query('SELECT * FROM user_stats WHERE player_key = ?', [req.playerKey]);
    res.json({
      success: true,
      message: 'Đã lưu hồ sơ vào cơ sở dữ liệu MySQL thành công!',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật profile:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Đặt lại thành tích (Reset)
app.post('/api/user-stats/reset', async (req, res) => {
  try {
    await ensurePlayer(req.playerKey);
    await pool.query(`
      UPDATE user_stats
      SET total_stars = 0, games_played = 0, words_learned = 0, streak = 1, last_active_date = ?
      WHERE player_key = ?
    `, [todayVN(), req.playerKey]);
    const [updatedRows] = await pool.query('SELECT * FROM user_stats WHERE player_key = ?', [req.playerKey]);
    res.json({
      success: true,
      message: 'Đã đặt lại thành tích về 0 trong cơ sở dữ liệu!',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Lỗi reset user_stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// 🤖 GEMINI AI & PHONETICS ASSISTANT APIS
// ==========================================

async function collectAllDbWords() {
  const combined = [];
  try {
    const [wRows] = await pool.query('SELECT word_en, word_vi, emoji, phonetic, example FROM words');
    combined.push(...wRows);
  } catch (e) {}
  try {
    const [uwRows] = await pool.query('SELECT word_en, word_vi, emoji, phonetic, example FROM unit_words');
    combined.push(...uwRows);
  } catch (e) {}
  try {
    const [pwRows] = await pool.query('SELECT word_en, word_vi, emoji, phonetic, example FROM part_words');
    combined.push(...pwRows);
  } catch (e) {}
  return combined;
}

// Phân tích từ vựng bằng từ điển chuẩn mở rộng & bộ lọc chính tả thông minh
async function analyzeWordLocally(rawWord) {
  const dbWords = await collectAllDbWords();
  return analyzeEnglishWord(rawWord, dbWords);
}

// API kiểm tra trạng thái cấu hình Gemini API
app.get('/api/ai/config', (req, res) => {
  const rawKey = (process.env.GEMINI_API_KEY || '').trim();
  const hasKey = rawKey.startsWith('AIza') && rawKey.length > 20;
  res.json({
    success: true,
    hasGeminiKey: hasKey
  });
});

// API lưu khóa GEMINI_API_KEY vào .env
app.post('/api/ai/set-key', async (req, res) => {
  try {
    const { apiKey } = req.body;
    if (!apiKey || typeof apiKey !== 'string') {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp Gemini API Key hợp lệ!' });
    }

    const trimmedKey = apiKey.trim();
    process.env.GEMINI_API_KEY = trimmedKey;

    const envPath = path.join(__dirname, '.env');
    let envContent = '';
    const fs = require('fs');
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }
    if (envContent.includes('GEMINI_API_KEY=')) {
      envContent = envContent.replace(/GEMINI_API_KEY=.*/g, `GEMINI_API_KEY=${trimmedKey}`);
    } else {
      envContent += `\nGEMINI_API_KEY=${trimmedKey}\n`;
    }
    fs.writeFileSync(envPath, envContent.trim() + '\n', 'utf8');

    res.json({ success: true, message: 'Đã lưu cấu hình Gemini API Key thành công!' });
  } catch (err) {
    console.error('Lỗi set-key:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// API kiểm tra chính tả từ vựng và tự động tạo ký hiệu phiên âm (Gemini AI + Dictionary Fallback)
app.post('/api/ai/check-word', async (req, res) => {
  try {
    const word = (req.body.word || '').trim().replace(/\s+/g, ' ');
    if (!word) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập từ tiếng Anh cần kiểm tra!' });
    }

    const dbWords = await collectAllDbWords();
    const apiKey = (req.body.apiKey || process.env.GEMINI_API_KEY || '').trim();
    const hasValidFormatKey = apiKey.startsWith('AIza') && apiKey.length > 20;

    // 1. Nếu có Gemini API Key hợp lệ (AIza...): Gọi Google Gemini AI với cơ chế bảo vệ từ đúng chính tả
    if (hasValidFormatKey) {
      const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
      for (const modelName of models) {
        try {
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
          const prompt = `You are an expert English linguist and dictionary editor for elementary students.
Analyze the exact English input: "${word}".
CRITICAL RULE: If "${word}" is ALREADY a real, correctly spelled English word or phrase (including plurals, verb tenses, or everyday words like "people", "sheep", "coat", "pear", "hat", "donkey", "vehicle"), you MUST set "isCorrect": true and "correctedWord": "${word}" and transcribe the exact IPA of "${word}" itself. NEVER replace a valid English word with another word!
Only set "isCorrect": false when "${word}" is genuinely misspelled.
Respond ONLY with valid JSON (no markdown):
{
  "isCorrect": true or false,
  "word": "${word}",
  "correctedWord": "${word} if correct, else the intended spelling",
  "phonetic": "standard IPA transcription with slashes e.g. /ˈpiː.pəl/",
  "meaningVi": "concise Vietnamese meaning for kids",
  "example": "one simple child-friendly English sentence using the word",
  "emoji": "one single most relevant emoji",
  "message": "short explanation in Vietnamese"
}`;
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4000);
          const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.1 }
            })
          });
          clearTimeout(timer);

          if (geminiRes.ok) {
            const geminiData = await geminiRes.json();
            let rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
            rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(rawText);

            // Chốt chặn an toàn: Nếu từ đã có trong từ điển chuẩn tiếng Anh, tuyệt đối không cho phép gợi ý sang từ khác!
            if (isKnownValidEnglishWord(word, dbWords) && (!parsed.isCorrect || String(parsed.correctedWord || '').toLowerCase() !== word.toLowerCase())) {
              const verified = await analyzeEnglishWord(word, dbWords, { offlineOnly: true });
              return res.json({
                success: true,
                source: 'gemini',
                data: {
                  ...verified,
                  meaningVi: verified.meaningVi || parsed.meaningVi || '',
                  example: verified.example || parsed.example || buildDefaultExample(word),
                  emoji: (verified.emoji && verified.emoji !== '⭐') ? verified.emoji : (parsed.emoji || '⭐')
                }
              });
            }

            return res.json({
              success: true,
              source: 'gemini',
              data: parsed
            });
          }
        } catch (geminiErr) {
          console.warn(`Gemini (${modelName}) chuyển sang dự phòng:`, geminiErr.message);
        }
      }
    }

    // 2. Chạy bộ phân tích từ điển tiếng Anh mở rộng & phiên âm IPA chuẩn
    const localResult = await analyzeEnglishWord(word, dbWords);
    res.json({
      success: true,
      source: 'dictionary',
      data: localResult
    });

  } catch (err) {
    console.error('Lỗi khi kiểm tra từ vựng:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// API lấy dữ liệu từ vựng (gộp theo danh mục)
app.get('/api/words', async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categories');
    const [words] = await pool.query('SELECT * FROM words');
    
    const vocabulary = {};
    for (const cat of categories) {
      vocabulary[cat.code] = words
        .filter(w => w.category_id === cat.id)
        .map(w => ({
          en: w.word_en,
          vi: w.word_vi,
          emoji: w.emoji,
          phonetic: w.phonetic,
          example: w.example
        }));
    }
    
    res.json({ success: true, data: vocabulary });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// API lấy từ vựng ngẫu nhiên hàng ngày (7 từ)
app.get('/api/daily-words', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT word_en as en, word_vi as vi, emoji, phonetic, example, word_vi as meaning FROM words ORDER BY RAND() LIMIT 7');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// API lấy dữ liệu trò chơi điền từ
app.get('/api/fill-blank', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT sentence, answer, options_str as options, hint FROM fill_blank_questions');
    // Phân tách options từ chuỗi thành mảng (trim khoảng trắng an toàn)
    const data = rows.map(r => ({
      ...r,
      options: String(r.options || '').split(',').map(s => s.trim()).filter(Boolean)
    }));
    res.json({ success: true, data: data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// 🏷️ CATEGORIES / CUSTOM TOPICS APIS
// ==========================================

const BUILTIN_CATEGORY_CODES = new Set([
  'animals', 'fruits', 'colors', 'family', 'food',
  'school', 'body', 'weather', 'transport', 'nature'
]);

function slugifyCategoryCode(raw) {
  const slug = String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 45);
  return slug || `topic_${Date.now().toString(36)}`;
}

async function ensureCategoryExists(nameVi, emoji = '🏷️', preferredCode = '') {
  const cleanName = String(nameVi || '').trim().slice(0, 100);
  const cleanEmoji = String(emoji || '🏷️').trim().slice(0, 10) || '🏷️';
  const codeCandidate = slugifyCategoryCode(preferredCode || cleanName);

  const [existing] = await pool.query(
    'SELECT * FROM categories WHERE code = ? OR LOWER(name_vi) = ? LIMIT 1',
    [codeCandidate, cleanName.toLowerCase()]
  );
  if (existing.length > 0) {
    return existing[0];
  }

  const [result] = await pool.query(
    'INSERT INTO categories (code, name_vi, emoji) VALUES (?, ?, ?)',
    [codeCandidate, cleanName || codeCandidate, cleanEmoji]
  );
  return {
    id: result.insertId,
    code: codeCandidate,
    name_vi: cleanName || codeCandidate,
    emoji: cleanEmoji
  };
}

async function resolvePartCategoryCode(body = {}, fallbackCode = 'animals') {
  const codes = [];

  // 1. Lấy các chủ đề có sẵn được chọn (hỗ trợ chuỗi đơn, chuỗi phân tách dấu phẩy hoặc mảng)
  if (Array.isArray(body.category_codes)) {
    body.category_codes.forEach(c => {
      const trimmed = String(c || '').trim();
      if (trimmed) codes.push(trimmed);
    });
  } else if (body.category_code) {
    String(body.category_code).split(',').forEach(c => {
      const trimmed = c.trim();
      if (trimmed) codes.push(trimmed);
    });
  }

  // 2. Tự tạo chủ đề mới ngay khi lưu Part nếu người dùng nhập thêm chủ đề tùy chỉnh
  const customList = [];
  if (body.custom_category_name && String(body.custom_category_name).trim()) {
    customList.push({
      name_vi: String(body.custom_category_name).trim(),
      emoji: String(body.custom_category_emoji || '🏷️').trim() || '🏷️'
    });
  }
  if (Array.isArray(body.custom_categories)) {
    body.custom_categories.forEach(item => {
      if (item && typeof item === 'object' && String(item.name_vi || item.name || '').trim()) {
        customList.push({
          name_vi: String(item.name_vi || item.name).trim(),
          emoji: String(item.emoji || '🏷️').trim() || '🏷️'
        });
      } else if (typeof item === 'string' && item.trim()) {
        customList.push({ name_vi: item.trim(), emoji: '🏷️' });
      }
    });
  }

  const createdCategories = [];
  for (const cItem of customList) {
    const created = await ensureCategoryExists(cItem.name_vi, cItem.emoji);
    createdCategories.push(created);
    // Nếu chỉ tạo 1 chủ đề mới và chưa chọn mảng nhiều chủ đề, ưu tiên chọn chủ đề mới tạo cho Part
    if (!Array.isArray(body.category_codes) && customList.length === 1 && (!body.keep_default_category)) {
      codes.length = 0;
    }
    if (!codes.includes(created.code)) {
      codes.push(created.code);
    }
  }

  const uniqueCodes = Array.from(new Set(codes.filter(Boolean)));
  const finalCode = uniqueCodes.length > 0 ? uniqueCodes.join(',') : (fallbackCode || 'animals');
  return { categoryCode: finalCode, createdCategories };
}

app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.*,
        (SELECT COUNT(*) FROM words w WHERE w.category_id = c.id) AS words_count
      FROM categories c
      ORDER BY c.id ASC
    `);
    const data = rows.map(r => ({
      ...r,
      words_count: Number(r.words_count || 0),
      is_custom: !BUILTIN_CATEGORY_CODES.has(r.code)
    }));
    res.json({ success: true, data });
  } catch (error) {
    console.error('Lỗi khi lấy danh sách chủ đề:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const nameVi = String(req.body.name_vi || req.body.name || '').trim();
    const emoji = String(req.body.emoji || '🏷️').trim() || '🏷️';
    const preferredCode = String(req.body.code || '').trim();

    if (!nameVi) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập tên chủ đề!' });
    }

    const cat = await ensureCategoryExists(nameVi, emoji, preferredCode);

    // Tùy chọn: nếu gửi kèm danh sách từ vựng của chủ đề mới thì lưu vào bảng words
    if (Array.isArray(req.body.words) && req.body.words.length > 0) {
      for (const w of req.body.words) {
        const en = String(w.en || w.word_en || '').trim();
        const vi = String(w.vi || w.word_vi || '').trim();
        if (!en || !vi) continue;
        const [dup] = await pool.query(
          'SELECT id FROM words WHERE category_id = ? AND LOWER(word_en) = ? LIMIT 1',
          [cat.id, en.toLowerCase()]
        );
        if (dup.length === 0) {
          await pool.query(
            'INSERT INTO words (category_id, word_en, word_vi, emoji, phonetic, example) VALUES (?, ?, ?, ?, ?, ?)',
            [cat.id, en, vi, w.emoji || emoji || '⭐', w.phonetic || generateEnglishIpa(en), w.example || buildDefaultExample(en)]
          );
        }
      }
    }

    res.json({
      success: true,
      message: 'Đã lưu chủ đề thành công!',
      data: {
        ...cat,
        is_custom: !BUILTIN_CATEGORY_CODES.has(cat.code)
      }
    });
  } catch (error) {
    console.error('Lỗi khi tạo chủ đề mới:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/categories/:code', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim();
    if (BUILTIN_CATEGORY_CODES.has(code)) {
      return res.status(400).json({ success: false, message: 'Không thể xóa chủ đề mặc định của hệ thống!' });
    }
    await pool.query('DELETE FROM categories WHERE code = ?', [code]);
    res.json({ success: true, message: 'Đã xóa chủ đề tùy chỉnh!' });
  } catch (error) {
    console.error('Lỗi khi xóa chủ đề:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// 📚 UNIT & PART MANAGEMENT APIS (GIẢNG DẠY)
// ==========================================

async function initCurriculumEnhancements() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS unit_words (
        id INT PRIMARY KEY AUTO_INCREMENT,
        unit_id INT NOT NULL,
        word_en VARCHAR(100) NOT NULL,
        word_vi VARCHAR(100) NOT NULL,
        emoji VARCHAR(20) DEFAULT '⭐',
        phonetic VARCHAR(100) DEFAULT '',
        example TEXT
      )
    `);

    if (dbEngine === 'mysql') {
      try {
        await pool.query("ALTER TABLE parts MODIFY COLUMN category_code VARCHAR(255) DEFAULT 'animals'");
      } catch (e) {}
    }

    // Đồng bộ tự động các từ đang có trong part_words lên kho từ vựng của Unit (unit_words)
    const [existingPartWords] = await pool.query(`
      SELECT p.unit_id, pw.word_en, pw.word_vi, pw.emoji, pw.phonetic, pw.example
      FROM part_words pw
      INNER JOIN parts p ON pw.part_id = p.id
      ORDER BY pw.id ASC
    `);
    for (const row of existingPartWords) {
      await syncWordIntoUnit(row.unit_id, row);
    }

    // Nạp danh sách từ mẫu cho các Sample Units (Unit 1, 2, 3) nếu chưa có từ nào trong unit_words
    const [units] = await pool.query('SELECT id, unit_number, title FROM units');
    for (const su of SAMPLE_UNITS) {
      const matchedUnit = units.find(u => Number(u.unit_number) === Number(su.unit_number) && String(u.title || '').includes(su.title.split(':')[0]));
      if (matchedUnit && Array.isArray(su.unit_words)) {
        const [uwCountRows] = await pool.query('SELECT COUNT(*) AS cnt FROM unit_words WHERE unit_id = ?', [matchedUnit.id]);
        if (Number(uwCountRows[0]?.cnt || 0) < su.unit_words.length && Number(matchedUnit.unit_number) <= 3) {
          for (const uw of su.unit_words) {
            await syncWordIntoUnit(matchedUnit.id, {
              word_en: uw.en,
              word_vi: uw.vi,
              emoji: uw.emoji,
              phonetic: uw.phonetic,
              example: uw.example
            });
          }
        }
      }
    }

    // Cập nhật mô tả/tên Part mẫu của trò chơi Xếp Từ (Scramble) từ "Xếp Chữ" cũ sang "Xếp Từ Đặt Câu"
    await pool.query(
      "UPDATE parts SET title = 'Part 2: Xếp Từ Đặt Câu Màu Sắc', description = 'Sắp xếp các từ có sẵn thành câu tiếng Anh hoàn chỉnh về màu sắc.' WHERE game_type = 'scramble' AND title LIKE '%Xếp Chữ Màu Sắc%'"
    );
    await pool.query(
      "UPDATE parts SET title = 'Part 3: Xếp Từ Đặt Câu Lớp Học', description = 'Sắp xếp các từ có sẵn thành câu tiếng Anh đúng ngữ pháp về lớp học.' WHERE game_type = 'scramble' AND title LIKE '%Xếp Chữ Lớp Học%'"
    );
  } catch (err) {
    console.warn('Lưu ý khi khởi tạo mở rộng bảng unit_words:', err.message);
  }
}

async function syncWordIntoUnit(unitId, wordObj) {
  if (!unitId || !wordObj) return null;
  const en = String(wordObj.word_en || wordObj.en || '').trim();
  const vi = String(wordObj.word_vi || wordObj.vi || '').trim();
  if (!en || !vi) return null;

  const [existing] = await pool.query(
    'SELECT * FROM unit_words WHERE unit_id = ? AND LOWER(word_en) = ? LIMIT 1',
    [unitId, en.toLowerCase()]
  );
  if (existing.length > 0) {
    return existing[0];
  }

  const emoji = String(wordObj.emoji || '⭐').trim() || '⭐';
  const phonetic = String(wordObj.phonetic || '').trim() || generateEnglishIpa(en);
  const example = String(wordObj.example || '').trim() || buildDefaultExample(en);

  const [ins] = await pool.query(
    'INSERT INTO unit_words (unit_id, word_en, word_vi, emoji, phonetic, example) VALUES (?, ?, ?, ?, ?, ?)',
    [unitId, en, vi, emoji, phonetic, example]
  );
  return {
    id: ins.insertId,
    unit_id: Number(unitId),
    en,
    vi,
    emoji,
    phonetic,
    example
  };
}

async function getMergedUnitWords(unitId) {
  const [uWords] = await pool.query(
    'SELECT id, unit_id, word_en, word_vi, emoji, phonetic, example FROM unit_words WHERE unit_id = ? ORDER BY id ASC',
    [unitId]
  );
  const [pWords] = await pool.query(`
    SELECT pw.id AS part_word_id, p.unit_id, pw.word_en, pw.word_vi, pw.emoji, pw.phonetic, pw.example
    FROM part_words pw
    INNER JOIN parts p ON pw.part_id = p.id
    WHERE p.unit_id = ?
    ORDER BY pw.id ASC
  `, [unitId]);

  const seen = new Set();
  const merged = [];

  for (const w of uWords) {
    const key = String(w.word_en || '').trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push({
      id: w.id,
      unit_id: w.unit_id,
      en: w.word_en,
      vi: w.word_vi,
      emoji: w.emoji || '⭐',
      phonetic: w.phonetic || '',
      example: w.example || '',
      source: 'unit'
    });
  }

  for (const pw of pWords) {
    const key = String(pw.word_en || '').trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push({
      id: `pw_${pw.part_word_id}`,
      unit_id: pw.unit_id,
      en: pw.word_en,
      vi: pw.word_vi,
      emoji: pw.emoji || '⭐',
      phonetic: pw.phonetic || '',
      example: pw.example || '',
      source: 'part'
    });
  }

  return merged;
}

// 1. Lấy toàn bộ danh sách Units cùng các Parts và danh sách từ vựng lưu trong từng Unit
app.get('/api/units', async (req, res) => {
  try {
    const [units] = await pool.query('SELECT * FROM units ORDER BY unit_number ASC, id ASC');
    const [parts] = await pool.query(`
      SELECT p.*, 
        (SELECT COUNT(*) FROM part_words WHERE part_id = p.id) AS custom_words_count,
        (SELECT COUNT(*) FROM part_questions WHERE part_id = p.id) AS custom_questions_count
      FROM parts p 
      ORDER BY p.part_number ASC, p.id ASC
    `);
    const [allUnitWords] = await pool.query('SELECT * FROM unit_words ORDER BY id ASC');
    const [allPartWords] = await pool.query(`
      SELECT pw.*, p.unit_id
      FROM part_words pw
      INNER JOIN parts p ON pw.part_id = p.id
      ORDER BY pw.id ASC
    `);

    const data = units.map(u => {
      const seen = new Set();
      const unitWords = [];

      allUnitWords.filter(w => Number(w.unit_id) === Number(u.id)).forEach(w => {
        const key = String(w.word_en || '').trim().toLowerCase();
        if (!key || seen.has(key)) return;
        seen.add(key);
        unitWords.push({
          id: w.id,
          en: w.word_en,
          vi: w.word_vi,
          emoji: w.emoji || '⭐',
          phonetic: w.phonetic || '',
          example: w.example || ''
        });
      });

      allPartWords.filter(pw => Number(pw.unit_id) === Number(u.id)).forEach(pw => {
        const key = String(pw.word_en || '').trim().toLowerCase();
        if (!key || seen.has(key)) return;
        seen.add(key);
        unitWords.push({
          id: `pw_${pw.id}`,
          en: pw.word_en,
          vi: pw.word_vi,
          emoji: pw.emoji || '⭐',
          phonetic: pw.phonetic || '',
          example: pw.example || ''
        });
      });

      return {
        ...u,
        unit_words: unitWords,
        unit_words_count: unitWords.length,
        parts: parts.filter(p => Number(p.unit_id) === Number(u.id))
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    console.error('Lỗi khi lấy danh sách Units:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 1b. Quản lý danh sách từ vựng được lưu trong Unit (Unit Vocabulary Bank)
app.get('/api/units/:id/words', async (req, res) => {
  try {
    const { id } = req.params;
    const [[unit]] = await pool.query('SELECT * FROM units WHERE id = ?', [id]);
    if (!unit) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy Unit!' });
    }
    const words = await getMergedUnitWords(id);
    res.json({ success: true, data: words });
  } catch (error) {
    console.error('Lỗi khi lấy từ vựng của Unit:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/units/:id/words', async (req, res) => {
  try {
    const { id } = req.params;
    const [[unit]] = await pool.query('SELECT * FROM units WHERE id = ?', [id]);
    if (!unit) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy Unit!' });
    }

    // Hỗ trợ thêm nhiều từ cùng lúc (bulk) hoặc 1 từ đơn
    if (Array.isArray(req.body.words) && req.body.words.length > 0) {
      const added = [];
      for (const item of req.body.words) {
        const saved = await syncWordIntoUnit(id, item);
        if (saved) added.push(saved);
      }
      return res.json({
        success: true,
        message: `Đã lưu ${added.length} từ vựng vào Unit!`,
        data: added
      });
    }

    const word_en = String(req.body.word_en || req.body.en || '').trim();
    const word_vi = String(req.body.word_vi || req.body.vi || '').trim();
    const emoji = String(req.body.emoji || '⭐').trim() || '⭐';
    let phonetic = String(req.body.phonetic || '').trim();
    let example = String(req.body.example || '').trim();

    if (!word_en || !word_vi) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập từ tiếng Anh và nghĩa tiếng Việt!' });
    }

    if (!phonetic || !example) {
      const dbWords = await collectAllDbWords();
      const analyzed = await analyzeEnglishWord(word_en, dbWords, { offlineOnly: true });
      if (!phonetic) phonetic = analyzed.phonetic || generateEnglishIpa(word_en);
      if (!example) example = analyzed.example || buildDefaultExample(word_en);
    }

    const [dup] = await pool.query(
      'SELECT * FROM unit_words WHERE unit_id = ? AND LOWER(word_en) = ? LIMIT 1',
      [id, word_en.toLowerCase()]
    );
    if (dup.length > 0) {
      await pool.query(
        'UPDATE unit_words SET word_en = ?, word_vi = ?, emoji = ?, phonetic = ?, example = ? WHERE id = ?',
        [word_en, word_vi, emoji, phonetic, example, dup[0].id]
      );
      return res.json({
        success: true,
        message: 'Đã cập nhật từ vựng trong danh sách Unit!',
        data: { id: dup[0].id, unit_id: Number(id), en: word_en, vi: word_vi, emoji, phonetic, example }
      });
    }

    const [result] = await pool.query(
      'INSERT INTO unit_words (unit_id, word_en, word_vi, emoji, phonetic, example) VALUES (?, ?, ?, ?, ?, ?)',
      [id, word_en, word_vi, emoji, phonetic, example]
    );
    res.json({
      success: true,
      message: 'Đã thêm từ vựng vào danh sách Unit!',
      data: { id: result.insertId, unit_id: Number(id), en: word_en, vi: word_vi, emoji, phonetic, example }
    });
  } catch (error) {
    console.error('Lỗi khi thêm từ vào Unit:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/units/words/:wordId', async (req, res) => {
  try {
    const { wordId } = req.params;
    const { word_en, word_vi, emoji, phonetic, example } = req.body;
    const [[existing]] = await pool.query('SELECT * FROM unit_words WHERE id = ?', [wordId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy từ vựng trong Unit!' });
    }
    await pool.query(
      'UPDATE unit_words SET word_en = ?, word_vi = ?, emoji = ?, phonetic = ?, example = ? WHERE id = ?',
      [
        word_en || existing.word_en,
        word_vi || existing.word_vi,
        emoji ?? existing.emoji,
        phonetic ?? existing.phonetic,
        example ?? existing.example,
        wordId
      ]
    );
    res.json({ success: true, message: 'Đã cập nhật từ vựng của Unit!' });
  } catch (error) {
    console.error('Lỗi khi cập nhật từ của Unit:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/units/words/:wordId', async (req, res) => {
  try {
    const { wordId } = req.params;
    await pool.query('DELETE FROM unit_words WHERE id = ?', [wordId]);
    res.json({ success: true, message: 'Đã xóa từ khỏi danh sách Unit!' });
  } catch (error) {
    console.error('Lỗi khi xóa từ khỏi Unit:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. Thêm mới một Unit
app.post('/api/units', async (req, res) => {
  try {
    const { unit_number, title, description, icon, color, unit_words } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập tên Unit!' });
    }
    const [result] = await pool.query(
      'INSERT INTO units (unit_number, title, description, icon, color) VALUES (?, ?, ?, ?, ?)',
      [unit_number || 1, title, description || '', icon || '📘', color || '#6C63FF']
    );
    const savedUnitWords = [];
    if (Array.isArray(unit_words) && unit_words.length > 0) {
      for (const uw of unit_words) {
        const added = await syncWordIntoUnit(result.insertId, uw);
        if (added) savedUnitWords.push(added);
      }
    }
    res.json({
      success: true,
      message: 'Tạo Unit thành công!',
      data: {
        id: result.insertId,
        unit_number: unit_number || 1,
        title,
        description,
        icon,
        color,
        unit_words: savedUnitWords,
        unit_words_count: savedUnitWords.length,
        parts: []
      }
    });
  } catch (error) {
    console.error('Lỗi khi tạo Unit:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Cập nhật một Unit
app.put('/api/units/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { unit_number, title, description, icon, color } = req.body;
    const [[existing]] = await pool.query('SELECT * FROM units WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Unit không tồn tại!' });
    }
    await pool.query(
      'UPDATE units SET unit_number = ?, title = ?, description = ?, icon = ?, color = ? WHERE id = ?',
      [
        unit_number ?? existing.unit_number,
        title || existing.title,
        description ?? existing.description,
        icon || existing.icon,
        color || existing.color,
        id
      ]
    );
    res.json({ success: true, message: 'Cập nhật Unit thành công!' });
  } catch (error) {
    console.error('Lỗi khi cập nhật Unit:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Xóa một Unit
app.delete('/api/units/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [partsInUnit] = await pool.query('SELECT id FROM parts WHERE unit_id = ?', [id]);
    for (const p of partsInUnit) {
      await pool.query('DELETE FROM part_words WHERE part_id = ?', [p.id]);
      await pool.query('DELETE FROM part_questions WHERE part_id = ?', [p.id]);
    }
    await pool.query('DELETE FROM unit_words WHERE unit_id = ?', [id]);
    await pool.query('DELETE FROM parts WHERE unit_id = ?', [id]);
    await pool.query('DELETE FROM units WHERE id = ?', [id]);
    res.json({ success: true, message: 'Đã xóa Unit thành công!' });
  } catch (error) {
    console.error('Lỗi khi xóa Unit:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Helper: Đồng bộ danh sách từ được chọn cho một Part
async function saveSelectedWordsToPart(partId, unitId, selectedWords = []) {
  let savedCount = 0;
  const seen = new Set();
  for (const w of selectedWords) {
    const en = String(w.en || w.word_en || '').trim();
    const vi = String(w.vi || w.word_vi || '').trim();
    if (!en || !vi) continue;
    const key = en.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const emoji = String(w.emoji || '⭐').trim() || '⭐';
    const phonetic = String(w.phonetic || '').trim() || generateEnglishIpa(en);
    const example = String(w.example || '').trim() || buildDefaultExample(en);

    await pool.query(
      'INSERT INTO part_words (part_id, word_en, word_vi, emoji, phonetic, example) VALUES (?, ?, ?, ?, ?, ?)',
      [partId, en, vi, emoji, phonetic, example]
    );
    if (unitId) {
      await syncWordIntoUnit(unitId, { word_en: en, word_vi: vi, emoji, phonetic, example });
    }
    savedCount++;
  }
  return savedCount;
}

// 5. Thêm mới một Part vào Unit (hỗ trợ chọn từ có sẵn trong Unit & tự thêm chủ đề mới)
app.post('/api/parts', async (req, res) => {
  try {
    const { unit_id, part_number, title, game_type, description, selected_words } = req.body;
    if (!unit_id || !title) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin Unit hoặc Tên Part!' });
    }

    const { categoryCode, createdCategories } = await resolvePartCategoryCode(req.body, 'animals');

    const [result] = await pool.query(
      'INSERT INTO parts (unit_id, part_number, title, game_type, category_code, description) VALUES (?, ?, ?, ?, ?, ?)',
      [unit_id, part_number || 1, title, game_type || 'flashcards', categoryCode, description || '']
    );

    const partId = result.insertId;
    let customWordsCount = 0;
    if (Array.isArray(selected_words) && selected_words.length > 0) {
      customWordsCount = await saveSelectedWordsToPart(partId, unit_id, selected_words);
    }

    res.json({
      success: true,
      message: 'Thêm Part bài học thành công!',
      data: {
        id: partId,
        unit_id,
        part_number: part_number || 1,
        title,
        game_type: game_type || 'flashcards',
        category_code: categoryCode,
        description: description || '',
        custom_words_count: customWordsCount,
        custom_questions_count: 0,
        created_categories: createdCategories
      }
    });
  } catch (error) {
    console.error('Lỗi khi tạo Part:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. Cập nhật một Part (hỗ trợ cập nhật từ được chọn từ Unit & tự thêm chủ đề mới)
app.put('/api/parts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { unit_id, part_number, title, game_type, description, selected_words } = req.body;
    const [[existing]] = await pool.query('SELECT * FROM parts WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Part không tồn tại!' });
    }

    const targetUnitId = unit_id ?? existing.unit_id;
    const hasCategoryPayload = Boolean(
      req.body.category_code ||
      Array.isArray(req.body.category_codes) ||
      req.body.custom_category_name ||
      Array.isArray(req.body.custom_categories)
    );
    const { categoryCode, createdCategories } = hasCategoryPayload
      ? await resolvePartCategoryCode(req.body, existing.category_code || 'animals')
      : { categoryCode: existing.category_code || 'animals', createdCategories: [] };

    await pool.query(
      'UPDATE parts SET unit_id = ?, part_number = ?, title = ?, game_type = ?, category_code = ?, description = ? WHERE id = ?',
      [
        targetUnitId,
        part_number ?? existing.part_number,
        title || existing.title,
        game_type || existing.game_type,
        categoryCode,
        description ?? existing.description,
        id
      ]
    );

    let customWordsCount = undefined;
    if (Array.isArray(selected_words)) {
      await pool.query('DELETE FROM part_words WHERE part_id = ?', [id]);
      customWordsCount = await saveSelectedWordsToPart(id, targetUnitId, selected_words);
    }

    res.json({
      success: true,
      message: 'Cập nhật Part thành công!',
      data: {
        category_code: categoryCode,
        custom_words_count: customWordsCount,
        created_categories: createdCategories
      }
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật Part:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. Xóa một Part
app.delete('/api/parts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM part_words WHERE part_id = ?', [id]);
    await pool.query('DELETE FROM part_questions WHERE part_id = ?', [id]);
    await pool.query('DELETE FROM parts WHERE id = ?', [id]);
    res.json({ success: true, message: 'Đã xóa Part thành công!' });
  } catch (error) {
    console.error('Lỗi khi xóa Part:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. Lấy chi tiết một Part kèm từ vựng & câu hỏi riêng của Part
app.get('/api/parts/:id/details', async (req, res) => {
  try {
    const { id } = req.params;
    const [[part]] = await pool.query('SELECT * FROM parts WHERE id = ?', [id]);
    if (!part) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy Part!' });
    }
    const [words] = await pool.query('SELECT * FROM part_words WHERE part_id = ? ORDER BY id ASC', [id]);
    const [questions] = await pool.query('SELECT * FROM part_questions WHERE part_id = ? ORDER BY id ASC', [id]);

    res.json({
      success: true,
      data: {
        ...part,
        words: words.map(w => ({
          id: w.id,
          en: w.word_en,
          vi: w.word_vi,
          emoji: w.emoji,
          phonetic: w.phonetic,
          example: w.example
        })),
        questions: questions.map(q => ({
          id: q.id,
          sentence: q.sentence,
          answer: q.answer,
          options: String(q.options_str || '').split(',').map(s => s.trim()).filter(Boolean),
          options_str: q.options_str,
          hint: q.hint
        }))
      }
    });
  } catch (error) {
    console.error('Lỗi khi lấy chi tiết Part:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 9. Thêm từ vựng riêng cho Part (đồng thời tự lưu vào danh sách từ của Unit để tái sử dụng cho Part khác)
app.post('/api/parts/:id/words', async (req, res) => {
  try {
    const { id } = req.params;
    const { word_en, word_vi, emoji, phonetic, example } = req.body;
    if (!word_en || !word_vi) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập từ tiếng Anh và nghĩa tiếng Việt!' });
    }
    const finalEmoji = emoji || '⭐';
    const finalPhonetic = phonetic || generateEnglishIpa(word_en);
    const finalExample = example || buildDefaultExample(word_en);

    const [result] = await pool.query(
      'INSERT INTO part_words (part_id, word_en, word_vi, emoji, phonetic, example) VALUES (?, ?, ?, ?, ?, ?)',
      [id, word_en, word_vi, finalEmoji, finalPhonetic, finalExample]
    );

    // Đồng bộ vào danh sách từ của Unit chứa Part này
    const [[partRow]] = await pool.query('SELECT unit_id FROM parts WHERE id = ?', [id]);
    if (partRow && partRow.unit_id) {
      await syncWordIntoUnit(partRow.unit_id, {
        word_en,
        word_vi,
        emoji: finalEmoji,
        phonetic: finalPhonetic,
        example: finalExample
      });
    }

    res.json({
      success: true,
      message: 'Thêm từ vựng vào Part thành công!',
      data: { id: result.insertId, word_en, word_vi, emoji: finalEmoji, phonetic: finalPhonetic, example: finalExample }
    });
  } catch (error) {
    console.error('Lỗi khi thêm từ vào Part:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 10. Xóa từ vựng khỏi Part
app.delete('/api/parts/words/:wordId', async (req, res) => {
  try {
    const { wordId } = req.params;
    await pool.query('DELETE FROM part_words WHERE id = ?', [wordId]);
    res.json({ success: true, message: 'Đã xóa từ vựng thành công!' });
  } catch (error) {
    console.error('Lỗi khi xóa từ khỏi Part:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 10b. Cập nhật từ vựng trong Part
app.put('/api/parts/words/:wordId', async (req, res) => {
  try {
    const { wordId } = req.params;
    const { word_en, word_vi, emoji, phonetic, example } = req.body;
    const [[existing]] = await pool.query('SELECT * FROM part_words WHERE id = ?', [wordId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy từ vựng!' });
    }
    await pool.query(
      'UPDATE part_words SET word_en = ?, word_vi = ?, emoji = ?, phonetic = ?, example = ? WHERE id = ?',
      [
        word_en || existing.word_en,
        word_vi || existing.word_vi,
        emoji ?? existing.emoji,
        phonetic ?? existing.phonetic,
        example ?? existing.example,
        wordId
      ]
    );
    res.json({ success: true, message: 'Cập nhật từ vựng thành công!' });
  } catch (error) {
    console.error('Lỗi khi cập nhật từ vựng:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 11. Thêm câu hỏi điền từ riêng cho Part
app.post('/api/parts/:id/questions', async (req, res) => {
  try {
    const { id } = req.params;
    const { sentence, answer, options_str, hint } = req.body;
    if (!sentence || !answer || !options_str) {
      return res.status(400).json({ success: false, message: 'Vui lòng điền đủ câu hỏi, đáp án và danh sách lựa chọn!' });
    }
    const [result] = await pool.query(
      'INSERT INTO part_questions (part_id, sentence, answer, options_str, hint) VALUES (?, ?, ?, ?, ?)',
      [id, sentence, answer, options_str, hint || '']
    );
    res.json({
      success: true,
      message: 'Thêm câu hỏi vào Part thành công!',
      data: { id: result.insertId, sentence, answer, options_str, hint }
    });
  } catch (error) {
    console.error('Lỗi khi thêm câu hỏi vào Part:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 12. Xóa câu hỏi khỏi Part
app.delete('/api/parts/questions/:questionId', async (req, res) => {
  try {
    const { questionId } = req.params;
    await pool.query('DELETE FROM part_questions WHERE id = ?', [questionId]);
    res.json({ success: true, message: 'Đã xóa câu hỏi thành công!' });
  } catch (error) {
    console.error('Lỗi khi xóa câu hỏi khỏi Part:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 12b. Cập nhật câu hỏi trong Part
app.put('/api/parts/questions/:questionId', async (req, res) => {
  try {
    const { questionId } = req.params;
    const { sentence, answer, options_str, hint } = req.body;
    const [[existing]] = await pool.query('SELECT * FROM part_questions WHERE id = ?', [questionId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy câu hỏi!' });
    }
    await pool.query(
      'UPDATE part_questions SET sentence = ?, answer = ?, options_str = ?, hint = ? WHERE id = ?',
      [
        sentence || existing.sentence,
        answer || existing.answer,
        options_str || existing.options_str,
        hint ?? existing.hint,
        questionId
      ]
    );
    res.json({ success: true, message: 'Cập nhật câu hỏi thành công!' });
  } catch (error) {
    console.error('Lỗi khi cập nhật câu hỏi:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 13. Route mặc định: Trả về index.html cho mọi yêu cầu trang web
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

async function createMysqlPool() {
  const mysqlPool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'language',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 4000
  });
  const conn = await mysqlPool.getConnection();
  conn.release();
  return mysqlPool;
}

async function start() {
  const hasTurso = !!(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);
  const onPaaS = !!(process.env.RENDER || process.env.FLY_APP_NAME || process.env.RAILWAY_ENVIRONMENT);
  const forceSqlite = String(process.env.USE_SQLITE || '').toLowerCase() === 'true' || (onPaaS && !process.env.DB_HOST && !hasTurso);
  if (hasTurso) {
    pool = createLibsqlPool();
    dbEngine = 'turso';
    await seedSqlite(pool);
    console.log('✅ Đã kết nối Turso, database bền trên mây');
  } else if (!forceSqlite) {
    try {
      pool = await createMysqlPool();
      dbEngine = 'mysql';
      console.log("✅ Kết nối cơ sở dữ liệu MySQL 'language' thành công!");
    } catch (err) {
      console.warn('⚠️ Không kết nối được MySQL:', err.message);
      console.warn('👉 Chuyển sang SQLite miễn phí để vẫn deploy được trên cloud.');
      pool = await createSqlitePool();
      dbEngine = 'sqlite';
      await seedSqlite(pool);
    }
  } else {
    pool = await createSqlitePool();
    dbEngine = 'sqlite';
    await seedSqlite(pool);
  }

  await initUserStatsTable();
  await initCurriculumEnhancements();

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server đang chạy tại http://localhost:${port}`);
    console.log(`Website có thể truy cập trực tiếp tại: http://localhost:${port}`);
    console.log(`Cơ sở dữ liệu: ${dbEngine}`);
  });
}

start().catch(err => {
  console.error('Không khởi động được server:', err);
  process.exit(1);
});

