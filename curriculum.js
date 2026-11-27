/* ==========================================
   🌈 FunWords - Curriculum & Teaching Engine
   Unit & Part Management, Unit Word Bank, Custom Topics, Teaching Mode, Admin CRUD
   ========================================== */

const API_BASE = window.location.origin.startsWith('http') ? '' : 'http://localhost:3000';
let UNITS_DATA = [];
let currentEditingUnitId = null;
let currentEditingPartId = null;
let currentContentPartId = null;
let currentUnitWordsModalUnitId = null;

// State cho Modal Tạo/Sửa Part (Chủ đề & Chọn từ có sẵn trong Unit)
let partSelectedCategoryCodes = ['animals'];
let partAvailableUnitWords = []; // [{ en, vi, emoji, phonetic, example }]
let partSelectedWordsSet = new Set(); // lowercase 'en' keys
let partModalWordsTouched = false;

function escapeAttrSafe(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function escapeJsArg(str) {
    return String(str ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\n/g, ' ');
}

function cloneSampleUnits() {
    const source = (typeof SAMPLE_UNITS !== 'undefined' && Array.isArray(SAMPLE_UNITS)) ? SAMPLE_UNITS : [];
    return source.map((unit, unitIndex) => {
        const uWords = (unit.unit_words || []).map((uw, idx) => ({
            id: uw.id || idx + 1,
            en: uw.en,
            vi: uw.vi,
            emoji: uw.emoji || '⭐',
            phonetic: uw.phonetic || '',
            example: uw.example || ''
        }));
        return {
            ...unit,
            id: unit.id || unitIndex + 1,
            unit_words: uWords,
            unit_words_count: uWords.length,
            parts: (unit.parts || []).map((part, partIndex) => ({
                ...part,
                id: part.id || (unitIndex + 1) * 100 + partIndex + 1,
                unit_id: unit.id || unitIndex + 1,
                custom_words_count: (part.custom_words || []).length,
                custom_questions_count: (part.custom_questions || []).length
            }))
        };
    });
}

function getOfflinePartDetails(partId) {
    for (const unit of UNITS_DATA) {
        const part = (unit.parts || []).find(item => String(item.id) === String(partId));
        if (!part) continue;
        return {
            ...part,
            words: (part.custom_words || []).map((word, index) => ({
                id: word.id || index + 1,
                en: word.en,
                vi: word.vi,
                emoji: word.emoji,
                phonetic: word.phonetic,
                example: word.example
            })),
            questions: (part.custom_questions || []).map((question, index) => ({
                id: question.id || index + 1,
                sentence: question.sentence,
                answer: question.answer,
                options: (question.options_str || '').split(',').map(s => s.trim()).filter(Boolean),
                options_str: question.options_str,
                hint: question.hint
            }))
        };
    }
    return null;
}

function useOfflineCurriculum(showFeedbackToast = false) {
    const cached = localStorage.getItem('funwords_units');
    if (cached) {
        try {
            UNITS_DATA = JSON.parse(cached);
        } catch (err) {
            UNITS_DATA = cloneSampleUnits();
        }
    } else {
        UNITS_DATA = cloneSampleUnits();
        localStorage.setItem('funwords_units', JSON.stringify(UNITS_DATA));
    }
    renderCurriculumPage();
    renderAdminPage();
    if (showFeedbackToast) {
        showToast('📡 Đang dùng dữ liệu bài học offline', 'info');
    }
}

// ===== Load Units and Parts from Backend API =====
async function loadUnitProgress() {
    try {
        const res = await fetch(`${API_BASE}/api/user-stats/progress`);
        if (!res.ok) return;
        const json = await res.json();
        window.UNIT_PROGRESS = {};
        (json.data || []).forEach(row => {
            window.UNIT_PROGRESS[row.unit_id] = row;
        });
        if (document.getElementById('page-curriculum')?.classList.contains('active')) {
            renderCurriculumPage();
        }
    } catch (err) {
        console.warn('Chưa tải được tiến độ Unit:', err);
    }
}

async function refreshCategoriesFromBackend() {
    try {
        const res = await fetch(`${API_BASE}/api/categories`);
        if (res.ok) {
            const json = await res.json();
            if (json.success && Array.isArray(json.data) && typeof window.syncCategoriesMetadata === 'function') {
                window.syncCategoriesMetadata(json.data);
            }
        }
    } catch (e) {}
}

async function loadCurriculumData(showFeedbackToast = false) {
    try {
        await refreshCategoriesFromBackend();
        const res = await fetch(`${API_BASE}/api/units`);
        if (!res.ok) throw new Error('Không thể tải dữ liệu bài học');
        const json = await res.json();
        if (json.success) {
            UNITS_DATA = json.data || [];
            try {
                localStorage.setItem('funwords_units', JSON.stringify(UNITS_DATA));
            } catch (e) {}
            renderCurriculumPage();
            renderAdminPage();
            loadUnitProgress();
            if (showFeedbackToast) {
                showToast('✅ Đã làm mới dữ liệu bài học!', 'success');
            }
        }
    } catch (err) {
        console.error('Lỗi khi tải dữ liệu bài học (Unit & Part):', err);
        useOfflineCurriculum(showFeedbackToast);
    }
}

// Helper: Game type meta
const GAME_TYPES_META = {
    flashcards: { name: 'Thẻ Ghi Nhớ', icon: '🃏', color: '#F59E0B', badge: 'Học từ vựng' },
    wordmatch: { name: 'Nối Từ', icon: '🎯', color: '#FF6B6B', badge: 'Luyện trí nhớ' },
    spelling: { name: 'Đánh Vần', icon: '🐝', color: '#4ECDC4', badge: 'Luyện nghe & viết' },
    scramble: { name: 'Xếp Từ', icon: '🧩', color: '#A78BFA', badge: 'Sắp xếp câu' },
    fillblank: { name: 'Điền Từ', icon: '📝', color: '#EC4899', badge: 'Ngữ pháp & câu' },
    wordcatcher: { name: 'Bắt Từ', icon: '🎮', color: '#06B6D4', badge: 'Phản xạ nhanh' }
};

// ==========================================
// 📖 RENDER CURRICULUM PAGE (HỌC & GIẢNG DẠY)
// ==========================================
function renderCurriculumPage() {
    const container = document.getElementById('curriculumUnitsList');
    if (!container) return;

    if (!UNITS_DATA || UNITS_DATA.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📘</div>
                <h3>Chưa có Unit bài học nào</h3>
                <p>Hãy mở trang Quản Lý để tạo Unit và các bài học đầu tiên nhé!</p>
                <button class="btn btn-primary" onclick="showPage('admin')">
                    <span>➕ Tạo Unit Mới</span>
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = UNITS_DATA.map((unit) => {
        const parts = unit.parts || [];
        const unitColor = unit.color || '#6C63FF';
        const unitWordCount = unit.unit_words_count ?? (unit.unit_words ? unit.unit_words.length : 0);
        
        return `
            <div class="curriculum-unit-card" style="--unit-theme: ${unitColor};">
                <div class="curriculum-unit-header">
                    <div class="unit-icon-box" style="background: ${unitColor}20; color: ${unitColor};">
                        <span>${unit.icon || '📘'}</span>
                    </div>
                    <div class="unit-info-box">
                        <div class="unit-meta-top">
                            <span class="unit-number-pill" style="background: ${unitColor}; color: white;">
                                Unit ${unit.unit_number}
                            </span>
                            <span class="unit-parts-count">
                                📚 ${parts.length} Phần bài học
                            </span>
                            <span class="unit-parts-count">
                                🔤 ${unitWordCount} từ trong Unit
                            </span>
                            <span class="unit-parts-count">⭐ ${Number(((window.UNIT_PROGRESS || {})[unit.id] || {}).stars || 0)} sao</span>
                        </div>
                        <h2 class="unit-title">${escapeAttrSafe(unit.title)}</h2>
                        <p class="unit-desc">${escapeAttrSafe(unit.description || 'Chương trình rèn luyện tiếng Anh tích hợp trò chơi.')}</p>
                    </div>
                    <div class="unit-quick-admin" style="display: flex; gap: 8px; flex-wrap: wrap;">
                        <button class="btn btn-sm btn-ghost" onclick="openUnitWordsModal(${unit.id})" title="Xem và quản lý danh sách từ lưu trong Unit">
                            <span>📚 Từ vựng Unit (${unitWordCount})</span>
                        </button>
                        <button class="btn btn-sm btn-ghost" onclick="openAddPartModal(${unit.id})" title="Thêm Part mới vào Unit này">
                            <span>➕ Thêm Part</span>
                        </button>
                    </div>
                </div>

                <div class="curriculum-parts-container">
                    ${parts.length === 0 ? `
                        <div class="empty-parts-hint">
                            <span>Chưa có phần bài học nào trong Unit này. </span>
                            <button class="btn btn-sm btn-outline" onclick="openAddPartModal(${unit.id})">
                                ➕ Thêm Part bài học / Mini-game ngay
                            </button>
                        </div>
                    ` : `
                        <div class="parts-grid">
                            ${parts.map((part) => {
                                const gameMeta = GAME_TYPES_META[part.game_type] || { name: part.game_type, icon: '🎮', color: '#6C63FF' };
                                const hasCustomWords = part.custom_words_count > 0;
                                const hasCustomQuestions = part.custom_questions_count > 0;
                                const topicLabel = getCategoryName(part.category_code);
                                const wordInfoText = hasCustomWords
                                    ? `⭐ ${part.custom_words_count} từ đã chọn • ${topicLabel}`
                                    : hasCustomQuestions
                                    ? `❓ ${part.custom_questions_count} câu hỏi riêng • ${topicLabel}`
                                    : `Chủ đề: ${topicLabel}`;

                                return `
                                    <div class="curriculum-part-card" style="--part-color: ${gameMeta.color};">
                                        <div class="part-top-row">
                                            <span class="part-badge">Part ${part.part_number}</span>
                                            <span class="part-gametype-chip" style="background: ${gameMeta.color}18; color: ${gameMeta.color};">
                                                ${gameMeta.icon} ${gameMeta.name}
                                            </span>
                                        </div>
                                        <h4 class="part-card-title">${escapeAttrSafe(part.title)}</h4>
                                        <p class="part-card-desc">${escapeAttrSafe(part.description || 'Tham gia học từ vựng và chơi trò chơi tương tác.')}</p>
                                        
                                        <div class="part-card-footer">
                                            <span class="part-source-tag">
                                                ${escapeAttrSafe(wordInfoText)}
                                            </span>
                                            <div class="part-btn-group">
                                                <button class="btn btn-sm btn-primary pulse-hover" onclick="launchPartGame(${unit.id}, ${part.id})">
                                                    <span>🚀 Dạy / Chơi</span>
                                                </button>
                                                <button class="btn btn-sm btn-icon-only" onclick="openEditPartModal(${part.id})" title="Chỉnh sửa chủ đề & chọn từ từ Unit">
                                                    <span>⚙️</span>
                                                </button>
                                                <button class="btn btn-sm btn-icon-only" onclick="openPartContentModal(${part.id})" title="Soạn chi tiết từ vựng / câu hỏi cho Part này">
                                                    <span>📝</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

// ==========================================
// ⚙️ RENDER ADMIN MANAGEMENT PAGE (QUẢN LÝ)
// ==========================================
function renderAdminPage() {
    const listEl = document.getElementById('adminUnitsList');
    if (!listEl) return;

    let totalParts = 0;
    let totalCustomWords = 0;
    let totalCustomQuestions = 0;

    UNITS_DATA.forEach(u => {
        if (u.parts) {
            totalParts += u.parts.length;
            u.parts.forEach(p => {
                totalCustomWords += parseInt(p.custom_words_count || 0);
                totalCustomQuestions += parseInt(p.custom_questions_count || 0);
            });
        }
    });

    const elUnits = document.getElementById('adminTotalUnits');
    const elParts = document.getElementById('adminTotalParts');
    const elWords = document.getElementById('adminTotalCustomWords');
    const elQuestions = document.getElementById('adminTotalCustomQuestions');

    if (elUnits) elUnits.textContent = UNITS_DATA.length;
    if (elParts) elParts.textContent = totalParts;
    if (elWords) elWords.textContent = totalCustomWords;
    if (elQuestions) elQuestions.textContent = totalCustomQuestions;

    if (UNITS_DATA.length === 0) {
        listEl.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📚</div>
                <h3>Chưa có bài học nào được tạo</h3>
                <p>Nhấn vào nút "Thêm Unit Mới" để bắt đầu soạn giáo trình giảng dạy!</p>
                <button class="btn btn-primary" onclick="openAddUnitModal()">
                    <span>➕ Thêm Unit Đầu Tiên</span>
                </button>
            </div>
        `;
        return;
    }

    listEl.innerHTML = UNITS_DATA.map((unit) => {
        const parts = unit.parts || [];
        const unitColor = unit.color || '#6C63FF';
        const unitWordCount = unit.unit_words_count ?? (unit.unit_words ? unit.unit_words.length : 0);

        return `
            <div class="admin-unit-box" id="adminUnit-${unit.id}" style="--unit-accent: ${unitColor};">
                <div class="admin-unit-top">
                    <div class="admin-unit-meta">
                        <span class="admin-unit-icon" style="background: ${unitColor}25;">${unit.icon || '📘'}</span>
                        <div>
                            <div class="admin-unit-tag-row">
                                <span class="admin-tag unit-badge-num" style="background: ${unitColor}; color: white;">
                                    Unit ${unit.unit_number}
                                </span>
                                <span class="admin-tag parts-counter">
                                    ${parts.length} phần bài học / trò chơi
                                </span>
                                <span class="admin-tag parts-counter" style="background: rgba(16, 185, 129, 0.12); color: #059669;">
                                    📚 ${unitWordCount} từ lưu trong Unit
                                </span>
                            </div>
                            <h3 class="admin-unit-heading">${escapeAttrSafe(unit.title)}</h3>
                            <p class="admin-unit-subtext">${escapeAttrSafe(unit.description || 'Không có mô tả')}</p>
                        </div>
                    </div>
                    <div class="admin-unit-actions">
                        <button class="btn btn-sm btn-outline" onclick="openUnitWordsModal(${unit.id})" title="Quản lý danh sách từ vựng được lưu trong Unit này">
                            <span>📚 Từ Vựng Unit (${unitWordCount})</span>
                        </button>
                        <button class="btn btn-sm btn-primary" onclick="openAddPartModal(${unit.id})">
                            <span>➕ Thêm Part</span>
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="openEditUnitModal(${unit.id})">
                            <span>✏️ Sửa</span>
                        </button>
                        <button class="btn btn-sm btn-danger-soft" onclick="deleteUnit(${unit.id})">
                            <span>🗑️ Xóa</span>
                        </button>
                    </div>
                </div>

                <div class="admin-unit-parts-section">
                    <div class="admin-parts-header">
                        <h4>Danh Sách Part & Mini-Game Trong Unit:</h4>
                    </div>

                    ${parts.length === 0 ? `
                        <div class="admin-no-parts">
                            Unit này chưa có Part nào. Hãy nhấn <strong>"📚 Từ Vựng Unit"</strong> để chuẩn bị từ và <strong>"➕ Thêm Part"</strong> để tạo trò chơi nhé!
                        </div>
                    ` : `
                        <div class="admin-parts-table-wrap">
                            <table class="admin-table">
                                <thead>
                                    <tr>
                                        <th style="width: 70px;">Part</th>
                                        <th>Tên Bài Học / Hoạt Động</th>
                                        <th>Trò Chơi</th>
                                        <th>Chủ Đề & Từ Vựng</th>
                                        <th style="text-align: right; width: 340px;">Hành Động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${parts.map((p) => {
                                        const gMeta = GAME_TYPES_META[p.game_type] || { name: p.game_type, icon: '🎮', color: '#6C63FF' };
                                        const customCount = (p.custom_words_count || 0) + (p.custom_questions_count || 0);
                                        const catText = getCategoryName(p.category_code);

                                        return `
                                            <tr>
                                                <td><span class="part-number-chip">#${p.part_number}</span></td>
                                                <td>
                                                    <strong>${escapeAttrSafe(p.title)}</strong>
                                                    ${p.description ? `<div class="sub-desc">${escapeAttrSafe(p.description)}</div>` : ''}
                                                </td>
                                                <td>
                                                    <span class="game-tag-badge" style="background: ${gMeta.color}15; color: ${gMeta.color}; border: 1px solid ${gMeta.color}40;">
                                                        ${gMeta.icon} ${gMeta.name}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style="display: flex; flex-direction: column; gap: 4px;">
                                                        <span class="badge-category-default">
                                                            Chủ đề: ${escapeAttrSafe(catText)}
                                                        </span>
                                                        ${customCount > 0 ? `
                                                            <span class="badge-custom-active">
                                                                ⭐ ${p.custom_words_count || 0} từ chọn riêng / ${p.custom_questions_count || 0} câu hỏi
                                                            </span>
                                                        ` : ''}
                                                    </div>
                                                </td>
                                                <td style="text-align: right;">
                                                    <div class="table-btn-group">
                                                        <button class="btn btn-xs btn-primary" onclick="launchPartGame(${unit.id}, ${p.id})" title="Chạy thử nghiệm / Giảng dạy bài học này">
                                                            <span>🚀 Dạy ngay</span>
                                                        </button>
                                                        <button class="btn btn-xs btn-outline" onclick="openPartContentModal(${p.id})" title="Soạn từ vựng và câu hỏi cho Part này">
                                                            <span>📝 Soạn từ</span>
                                                        </button>
                                                        <button class="btn btn-xs btn-secondary" onclick="openEditPartModal(${p.id})" title="Sửa chủ đề & chọn lại từ trong Unit">
                                                            <span>✏️</span>
                                                        </button>
                                                        <button class="btn btn-xs btn-danger-soft" onclick="deletePart(${p.id})" title="Xóa Part này">
                                                            <span>🗑️</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

// ===== Admin Filter / Search =====
function filterAdminUnits() {
    const query = (document.getElementById('adminSearchInput')?.value || '').toLowerCase().trim();
    const boxes = document.querySelectorAll('.admin-unit-box');
    boxes.forEach(box => {
        const text = box.innerText.toLowerCase();
        box.style.display = text.includes(query) ? '' : 'none';
    });
}

// ==========================================
// 🚀 LAUNCH PART GAME (CHẾ ĐỘ GIẢNG DẠY)
// ==========================================
async function launchPartGame(unitId, partId) {
    try {
        showToast('⏳ Đang tải nội dung bài học...', 'info');
        let part = null;
        try {
            const res = await fetch(`${API_BASE}/api/parts/${partId}/details`);
            if (res.ok) {
                const json = await res.json();
                if (json.success && json.data) part = json.data;
            }
        } catch (apiErr) {
            console.warn('API Part details không khả dụng, dùng dữ liệu offline.', apiErr);
        }
        if (!part) part = getOfflinePartDetails(partId);
        if (!part) {
            showToast('Không tìm thấy thông tin bài học!', 'error');
            return;
        }

        const unit = UNITS_DATA.find(u => Number(u.id) === Number(unitId)) || { title: `Unit ${part.unit_id}`, unit_words: [] };

        gameState.currentUnitId = unitId;
        gameState.currentPartId = partId;
        gameState.currentPart = part;
        gameState.isTeachingMode = true;
        gameState.unitWords = Array.isArray(unit.unit_words) ? unit.unit_words : [];

        gameState.customWords = (part.words && part.words.length > 0) ? part.words : null;
        gameState.customQuestions = (part.questions && part.questions.length > 0) ? part.questions : null;
        gameState.category = part.category_code || 'animals';

        const banner = document.getElementById('teachingBanner');
        const info = document.getElementById('tbInfo');
        if (banner && info) {
            info.innerHTML = `<strong>${escapeAttrSafe(unit.title)}</strong> ➔ <span style="color: #FFD93D;">${escapeAttrSafe(part.title)}</span> <small style="opacity:0.9;">(${escapeAttrSafe(getCategoryName(part.category_code))})</small>`;
            banner.style.display = 'flex';
        }

        startGame(part.game_type, { keepLesson: true });

        const wordCount = gameState.customWords ? gameState.customWords.length : 0;
        showToast(`🎓 Đang giảng dạy: ${part.title} ${wordCount ? `(${wordCount} từ đã chọn)` : ''}`, 'success');
    } catch (err) {
        console.error('Lỗi khi mở bài học:', err);
        showToast('Lỗi khi khởi chạy bài học!', 'error');
    }
}

function exitTeachingMode() {
    gameState.isEnded = true;
    stopTimer();
    gameState.isTeachingMode = false;
    gameState.customWords = null;
    gameState.customQuestions = null;
    gameState.unitWords = null;
    
    const banner = document.getElementById('teachingBanner');
    if (banner) banner.style.display = 'none';

    showPage('curriculum');
}

function handleGameplayBack() {
    gameState.isEnded = true;
    if (gameState.isTeachingMode) {
        exitTeachingMode();
    } else {
        showPage('games');
    }
}

// ==========================================
// 📘 MODAL UNIT (THÊM / SỬA UNIT)
// ==========================================
function openAddUnitModal() {
    currentEditingUnitId = null;
    document.getElementById('modalUnitTitle').textContent = '➕ Thêm Unit Mới';
    document.getElementById('unitModalId').value = '';
    
    const nextNum = UNITS_DATA.length > 0 ? Math.max(...UNITS_DATA.map(u => u.unit_number || 0)) + 1 : 1;
    document.getElementById('unitNumberInput').value = nextNum;
    document.getElementById('unitTitleInput').value = `Unit ${nextNum}: `;
    document.getElementById('unitIconInput').value = '📘';
    document.getElementById('unitColorInput').value = '#6C63FF';
    document.getElementById('unitDescInput').value = '';

    document.getElementById('modalUnit').classList.add('show');
}

function openEditUnitModal(unitId) {
    const unit = UNITS_DATA.find(u => Number(u.id) === Number(unitId));
    if (!unit) return;

    currentEditingUnitId = unitId;
    document.getElementById('modalUnitTitle').textContent = '✏️ Chỉnh Sửa Unit';
    document.getElementById('unitModalId').value = unit.id;
    document.getElementById('unitNumberInput').value = unit.unit_number;
    document.getElementById('unitTitleInput').value = unit.title;
    document.getElementById('unitIconInput').value = unit.icon || '📘';
    document.getElementById('unitColorInput').value = unit.color || '#6C63FF';
    document.getElementById('unitDescInput').value = unit.description || '';

    document.getElementById('modalUnit').classList.add('show');
}

function closeUnitModal() {
    document.getElementById('modalUnit').classList.remove('show');
}

function pickUnitEmoji(emoji) {
    document.getElementById('unitIconInput').value = emoji;
}

function pickUnitColor(color) {
    document.getElementById('unitColorInput').value = color;
}

async function saveUnitForm(event) {
    event.preventDefault();
    const id = document.getElementById('unitModalId').value;
    const unit_number = parseInt(document.getElementById('unitNumberInput').value) || 1;
    const title = document.getElementById('unitTitleInput').value.trim();
    const icon = document.getElementById('unitIconInput').value.trim() || '📘';
    const color = document.getElementById('unitColorInput').value.trim() || '#6C63FF';
    const description = document.getElementById('unitDescInput').value.trim();

    if (!title) {
        showToast('Vui lòng nhập tên Unit!', 'warning');
        return;
    }

    try {
        const url = id ? `${API_BASE}/api/units/${id}` : `${API_BASE}/api/units`;
        const method = id ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ unit_number, title, icon, color, description })
        });

        const json = await res.json();
        if (json.success) {
            closeUnitModal();
            showToast(id ? '✅ Đã cập nhật Unit!' : '🎉 Đã tạo Unit mới thành công!', 'success');
            await loadCurriculumData();
        } else {
            showToast(json.message || 'Lỗi khi lưu Unit!', 'error');
        }
    } catch (err) {
        console.error('Lỗi saveUnitForm:', err);
        showToast('Lỗi máy chủ khi lưu Unit!', 'error');
    }
}

async function deleteUnit(unitId) {
    const unit = UNITS_DATA.find(u => Number(u.id) === Number(unitId));
    const unitTitle = unit ? unit.title : `Unit #${unitId}`;
    
    if (!confirm(`Bạn có chắc chắn muốn xóa "${unitTitle}" không?\nTất cả các Part và từ vựng trong Unit này cũng sẽ bị xóa!`)) {
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/units/${unitId}`, { method: 'DELETE' });
        const json = await res.json();
        if (json.success) {
            showToast('🗑️ Đã xóa Unit thành công!', 'info');
            await loadCurriculumData();
        } else {
            showToast(json.message || 'Không thể xóa Unit!', 'error');
        }
    } catch (err) {
        console.error('Lỗi deleteUnit:', err);
        showToast('Lỗi máy chủ khi xóa Unit!', 'error');
    }
}

// ==========================================
// 📚 MODAL QUẢN LÝ TỪ VỰNG LƯU TRONG UNIT
// ==========================================
async function openUnitWordsModal(unitId) {
    currentUnitWordsModalUnitId = unitId;
    const modal = document.getElementById('modalUnitWords');
    if (!modal) return;

    const unit = UNITS_DATA.find(u => Number(u.id) === Number(unitId));
    const titleEl = document.getElementById('muwUnitTitle');
    if (titleEl && unit) {
        titleEl.textContent = `Unit ${unit.unit_number}: ${unit.title} — Các từ ở đây có thể tích chọn nhanh khi tạo bất kỳ Part trò chơi nào trong Unit!`;
    }

    // Populate import category dropdown
    const importCatSelect = document.getElementById('muwImportCatSelect');
    if (importCatSelect) {
        const cats = window.CATEGORIES_LIST || [];
        importCatSelect.innerHTML = cats.map(c => `<option value="${escapeAttrSafe(c.code)}">${c.emoji || '🏷️'} ${escapeAttrSafe(c.name_vi)}</option>`).join('');
    }

    const fb = document.getElementById('unitAiWordFeedback');
    if (fb) fb.style.display = 'none';

    modal.classList.add('show');
    await loadUnitWordsModalData(unitId);
}
window.openUnitWordsModal = openUnitWordsModal;

function closeUnitWordsModal() {
    const modal = document.getElementById('modalUnitWords');
    if (modal) modal.classList.remove('show');
    currentUnitWordsModalUnitId = null;
}
window.closeUnitWordsModal = closeUnitWordsModal;

async function loadUnitWordsModalData(unitId) {
    const wrapper = document.getElementById('muwWordsTableWrapper');
    const countEl = document.getElementById('muwWordCount');
    if (!wrapper) return;

    let words = [];
    try {
        const res = await fetch(`${API_BASE}/api/units/${unitId}/words`);
        if (res.ok) {
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) words = json.data;
        }
    } catch (e) {
        const u = UNITS_DATA.find(item => Number(item.id) === Number(unitId));
        words = u?.unit_words || [];
    }

    if (countEl) countEl.textContent = words.length;

    if (words.length === 0) {
        wrapper.innerHTML = `
            <div class="empty-content-box">
                <p>Unit này chưa lưu từ vựng nào.</p>
                <p class="hint">Hãy thêm từ ở trên hoặc bấm <strong>"📥 Nạp từ chủ đề"</strong> để tạo danh sách từ cho Unit nhé!</p>
            </div>
        `;
        return;
    }

    wrapper.innerHTML = `
        <table class="content-table">
            <thead>
                <tr>
                    <th>Emoji</th>
                    <th>Từ Tiếng Anh</th>
                    <th>Nghĩa Tiếng Việt</th>
                    <th>Phiên Âm IPA</th>
                    <th>Câu Ví Dụ (Xếp Từ)</th>
                    <th style="width: 90px; text-align: center;">Thao Tác</th>
                </tr>
            </thead>
            <tbody>
                ${words.map(w => `
                    <tr>
                        <td style="font-size: 1.4rem;">${w.emoji || '⭐'}</td>
                        <td><strong>${escapeAttrSafe(w.en)}</strong></td>
                        <td>${escapeAttrSafe(w.vi)}</td>
                        <td><code>${escapeAttrSafe(w.phonetic || '')}</code></td>
                        <td style="font-style: italic; color: var(--text-secondary);">${escapeAttrSafe(w.example || '')}</td>
                        <td>
                            <div style="display: flex; gap: 6px; justify-content: center;">
                                <button type="button" class="btn-xs btn-outline" onclick="speakWord('${escapeJsArg(w.en)}')" title="Nghe phát âm">🔊</button>
                                ${String(w.id).startsWith('pw_') ? '' : `<button type="button" class="btn-table-delete" onclick="deleteWordFromUnit('${w.id}')" title="Xóa khỏi Unit">❌</button>`}
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function addWordToUnitForm(event) {
    event.preventDefault();
    if (!currentUnitWordsModalUnitId) return;

    const word_en = document.getElementById('unitNewWordEn').value.trim();
    const word_vi = document.getElementById('unitNewWordVi').value.trim();
    const emoji = document.getElementById('unitNewWordEmoji').value.trim() || '⭐';
    const phonetic = document.getElementById('unitNewWordPhonetic').value.trim();
    const example = document.getElementById('unitNewWordExample').value.trim();

    if (!word_en || !word_vi) {
        showToast('Vui lòng nhập Từ Tiếng Anh và Nghĩa Tiếng Việt!', 'warning');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/units/${currentUnitWordsModalUnitId}/words`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word_en, word_vi, emoji, phonetic, example })
        });
        const json = await res.json();
        if (json.success) {
            showToast('✅ Đã lưu từ vựng vào danh sách Unit!', 'success');
            document.getElementById('unitNewWordEn').value = '';
            document.getElementById('unitNewWordVi').value = '';
            document.getElementById('unitNewWordEmoji').value = '⭐';
            document.getElementById('unitNewWordPhonetic').value = '';
            document.getElementById('unitNewWordExample').value = '';
            const fb = document.getElementById('unitAiWordFeedback');
            if (fb) fb.style.display = 'none';
            await loadUnitWordsModalData(currentUnitWordsModalUnitId);
            await loadCurriculumData();
        } else {
            showToast(json.message || 'Lỗi khi lưu từ vào Unit!', 'error');
        }
    } catch (e) {
        showToast('Lỗi máy chủ khi lưu từ vào Unit!', 'error');
    }
}
window.addWordToUnitForm = addWordToUnitForm;

async function deleteWordFromUnit(wordId) {
    if (!confirm('Bạn có chắc muốn xóa từ này khỏi danh sách lưu của Unit không?')) return;
    try {
        const res = await fetch(`${API_BASE}/api/units/words/${wordId}`, { method: 'DELETE' });
        const json = await res.json();
        if (json.success) {
            showToast('🗑️ Đã xóa từ khỏi Unit', 'info');
            await loadUnitWordsModalData(currentUnitWordsModalUnitId);
            await loadCurriculumData();
        }
    } catch (e) {
        showToast('Lỗi khi xóa từ khỏi Unit!', 'error');
    }
}
window.deleteWordFromUnit = deleteWordFromUnit;

async function importCategoryWordsToUnit() {
    if (!currentUnitWordsModalUnitId) return;
    const catCode = document.getElementById('muwImportCatSelect')?.value || 'animals';
    const catWords = (typeof VOCABULARY !== 'undefined' && Array.isArray(VOCABULARY[catCode])) ? VOCABULARY[catCode] : [];
    if (catWords.length === 0) {
        showToast('Chủ đề này hiện chưa có từ mẫu có sẵn để nạp!', 'warning');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/units/${currentUnitWordsModalUnitId}/words`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ words: catWords })
        });
        const json = await res.json();
        if (json.success) {
            showToast(json.message || `✅ Đã nạp từ chủ đề vào Unit!`, 'success');
            await loadUnitWordsModalData(currentUnitWordsModalUnitId);
            await loadCurriculumData();
        }
    } catch (e) {
        showToast('Lỗi khi nạp từ chủ đề vào Unit!', 'error');
    }
}
window.importCategoryWordsToUnit = importCategoryWordsToUnit;

function speakUnitModalNewWord() {
    const val = document.getElementById('unitNewWordEn')?.value.trim();
    if (val && typeof speakWord === 'function') speakWord(val);
    else showToast('Vui lòng nhập từ tiếng Anh để nghe thử!', 'info');
}
window.speakUnitModalNewWord = speakUnitModalNewWord;

async function checkUnitWordWithAI(isAuto = false) {
    const wordInput = document.getElementById('unitNewWordEn');
    if (!wordInput) return;
    const word = wordInput.value.trim();
    if (!word || (isAuto && word.length < 2)) return;

    const btn = document.getElementById('btnUnitAiCheck');
    const fb = document.getElementById('unitAiWordFeedback');
    if (btn) btn.innerHTML = '<span>⏳...</span>';

    try {
        const res = await fetch(`${API_BASE}/api/ai/check-word`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word })
        });
        const json = await res.json();
        if (json.success && json.data) {
            const d = json.data;
            if (d.isCorrect) {
                const ph = document.getElementById('unitNewWordPhonetic');
                const vi = document.getElementById('unitNewWordVi');
                const ex = document.getElementById('unitNewWordExample');
                const em = document.getElementById('unitNewWordEmoji');
                if (ph && d.phonetic) ph.value = d.phonetic;
                if (vi && !vi.value.trim() && d.meaningVi) vi.value = d.meaningVi;
                if (ex && !ex.value.trim() && d.example) ex.value = d.example;
                if (em && (em.value === '⭐' || !em.value) && d.emoji) em.value = d.emoji;

                if (fb) {
                    fb.className = 'ai-word-feedback feedback-success';
                    fb.style.display = 'flex';
                    fb.innerHTML = `<div class="fb-icon">✅</div><div class="fb-content"><strong>Chính tả chuẩn!</strong> <span>Phiên âm: <code>${escapeAttrSafe(d.phonetic)}</code></span></div>`;
                }
            } else if (fb) {
                fb.className = 'ai-word-feedback feedback-warning';
                fb.style.display = 'flex';
                fb.innerHTML = `
                    <div class="fb-icon">⚠️</div>
                    <div class="fb-content">
                        <div><strong>Có thể bạn gõ nhầm chính tả!</strong> Gợi ý: <strong>"${escapeAttrSafe(d.correctedWord)}"</strong> <code>${escapeAttrSafe(d.phonetic || '')}</code></div>
                        <div style="display:flex; gap:8px; margin-top:6px; flex-wrap:wrap;">
                            <button type="button" class="btn-apply-suggestion" onclick="applyUnitAiSuggestion('${escapeJsArg(d.correctedWord)}','${escapeJsArg(d.phonetic || '')}','${escapeJsArg(d.meaningVi || '')}','${escapeJsArg(d.example || '')}','${escapeJsArg(d.emoji || '⭐')}')">
                                👉 Đổi thành "${escapeAttrSafe(d.correctedWord)}"
                            </button>
                            <button type="button" class="btn-xs btn-outline" onclick="applyUnitAiSuggestion('${escapeJsArg(word)}','${escapeJsArg(d.rawPhonetic || '')}','','','⭐')">
                                Giữ nguyên "${escapeAttrSafe(word)}"
                            </button>
                        </div>
                    </div>
                `;
            }
        }
    } catch (e) {
        console.warn('Lỗi kiểm tra từ trong Unit modal:', e);
    } finally {
        if (btn) btn.innerHTML = '<span>✨ Phiên âm</span>';
    }
}
window.checkUnitWordWithAI = checkUnitWordWithAI;

function applyUnitAiSuggestion(word, phonetic, vi, ex, emoji) {
    const wEl = document.getElementById('unitNewWordEn');
    const pEl = document.getElementById('unitNewWordPhonetic');
    const vEl = document.getElementById('unitNewWordVi');
    const eEl = document.getElementById('unitNewWordExample');
    const mEl = document.getElementById('unitNewWordEmoji');
    const fb = document.getElementById('unitAiWordFeedback');

    if (wEl) wEl.value = word;
    if (pEl && phonetic) pEl.value = phonetic;
    if (vEl && vi && !vEl.value.trim()) vEl.value = vi;
    if (eEl && ex && !eEl.value.trim()) eEl.value = ex;
    if (mEl && emoji && emoji !== '⭐') mEl.value = emoji;
    if (fb) {
        fb.className = 'ai-word-feedback feedback-success';
        fb.innerHTML = `<div class="fb-icon">✅</div><div class="fb-content"><strong>Đã áp dụng "${escapeAttrSafe(word)}"</strong> <code>${escapeAttrSafe(phonetic)}</code></div>`;
    }
}
window.applyUnitAiSuggestion = applyUnitAiSuggestion;

// ==========================================
// 🎯 MODAL PART (THÊM / SỬA PART, CHỦ ĐỀ & CHỌN TỪ TRONG UNIT)
// ==========================================
function refreshPartCategoryDropdown(selectedCode = null) {
    const selectEl = document.getElementById('partCategorySelect');
    if (!selectEl) return;

    const currentVal = selectedCode || selectEl.value || 'animals';
    const cats = (window.CATEGORIES_LIST && window.CATEGORIES_LIST.length > 0) ? window.CATEGORIES_LIST : [
        { code: 'animals', name_vi: 'Động vật', emoji: '🐾' },
        { code: 'fruits', name_vi: 'Trái cây', emoji: '🍎' },
        { code: 'colors', name_vi: 'Màu sắc', emoji: '🎨' },
        { code: 'family', name_vi: 'Gia đình', emoji: '👨‍👩‍👧‍👦' },
        { code: 'food', name_vi: 'Đồ ăn', emoji: '🍕' },
        { code: 'school', name_vi: 'Trường học', emoji: '🏫' },
        { code: 'body', name_vi: 'Cơ thể', emoji: '🧍' },
        { code: 'weather', name_vi: 'Thời tiết', emoji: '🌤️' },
        { code: 'transport', name_vi: 'Phương tiện', emoji: '🚗' },
        { code: 'nature', name_vi: 'Thiên nhiên', emoji: '🌿' }
    ];

    selectEl.innerHTML = cats.map(c => `
        <option value="${escapeAttrSafe(c.code)}" ${c.code === currentVal ? 'selected' : ''}>
            ${c.emoji || '🏷️'} ${escapeAttrSafe(c.name_vi)}${c.is_custom ? ' (Tự thêm)' : ''}
        </option>
    `).join('');
    if (cats.some(c => c.code === currentVal)) {
        selectEl.value = currentVal;
    } else if (cats[0]) {
        selectEl.value = cats[0].code;
    }
}
window.refreshPartCategoryDropdown = refreshPartCategoryDropdown;

function renderPartCategoryTags() {
    const tagsContainer = document.getElementById('partSelectedCategoryTags');
    if (!tagsContainer) return;

    if (!partSelectedCategoryCodes || partSelectedCategoryCodes.length === 0) {
        const sel = document.getElementById('partCategorySelect')?.value || 'animals';
        partSelectedCategoryCodes = [sel];
    }

    tagsContainer.innerHTML = partSelectedCategoryCodes.map(code => {
        const label = getCategoryName(code);
        return `
            <span class="part-topic-chip">
                <span>${escapeAttrSafe(label)}</span>
                ${partSelectedCategoryCodes.length > 1
                    ? `<button type="button" class="part-topic-remove" onclick="removePartCategoryTag('${escapeJsArg(code)}')" title="Gỡ chủ đề này">✕</button>`
                    : ''}
            </span>
        `;
    }).join('');
}

function handlePartCategorySelectChange() {
    const val = document.getElementById('partCategorySelect')?.value;
    if (!val) return;
    if (partSelectedCategoryCodes.length <= 1) {
        partSelectedCategoryCodes = [val];
    } else if (!partSelectedCategoryCodes.includes(val)) {
        partSelectedCategoryCodes[0] = val;
    }
    renderPartCategoryTags();
}
window.handlePartCategorySelectChange = handlePartCategorySelectChange;

function attachSelectedCategoryTag() {
    const val = document.getElementById('partCategorySelect')?.value;
    if (!val) return;
    if (!partSelectedCategoryCodes.includes(val)) {
        partSelectedCategoryCodes.push(val);
        renderPartCategoryTags();
        showToast(`🏷️ Đã gắn thêm chủ đề: ${getCategoryName(val)}`, 'info');
    } else {
        showToast('Chủ đề này đã có trong Part!', 'info');
    }
}
window.attachSelectedCategoryTag = attachSelectedCategoryTag;

function removePartCategoryTag(code) {
    partSelectedCategoryCodes = partSelectedCategoryCodes.filter(c => c !== code);
    if (partSelectedCategoryCodes.length === 0) {
        partSelectedCategoryCodes = [document.getElementById('partCategorySelect')?.value || 'animals'];
    } else {
        const selectEl = document.getElementById('partCategorySelect');
        if (selectEl) selectEl.value = partSelectedCategoryCodes[0];
    }
    renderPartCategoryTags();
}
window.removePartCategoryTag = removePartCategoryTag;

function toggleCustomTopicForm(forceShow = null) {
    const box = document.getElementById('partCustomTopicBox');
    if (!box) return;
    const willShow = forceShow !== null ? forceShow : (box.style.display === 'none');
    box.style.display = willShow ? 'block' : 'none';
    if (willShow) {
        document.getElementById('newPartTopicName')?.focus();
    }
}
window.toggleCustomTopicForm = toggleCustomTopicForm;

async function addCustomTopicInPartModal() {
    const nameInput = document.getElementById('newPartTopicName');
    const emojiInput = document.getElementById('newPartTopicEmoji');
    const nameVi = (nameInput?.value || '').trim();
    const emoji = (emojiInput?.value || '🏷️').trim() || '🏷️';

    if (!nameVi) {
        showToast('Vui lòng nhập tên chủ đề mới muốn thêm vào Part!', 'warning');
        nameInput?.focus();
        return null;
    }

    try {
        const res = await fetch(`${API_BASE}/api/categories`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name_vi: nameVi, emoji })
        });
        const json = await res.json();
        if (json.success && json.data) {
            const newCat = json.data;
            await refreshCategoriesFromBackend();
            refreshPartCategoryDropdown(newCat.code);
            if (!partSelectedCategoryCodes.includes(newCat.code)) {
                if (partSelectedCategoryCodes.length === 1 && partSelectedCategoryCodes[0] === 'animals') {
                    partSelectedCategoryCodes = [newCat.code];
                } else {
                    partSelectedCategoryCodes.push(newCat.code);
                }
            }
            renderPartCategoryTags();
            if (nameInput) nameInput.value = '';
            if (emojiInput) emojiInput.value = '🏷️';
            toggleCustomTopicForm(false);
            showToast(`🎉 Đã thêm & chọn chủ đề mới: ${newCat.emoji} ${newCat.name_vi}!`, 'success');
            return newCat;
        } else {
            showToast(json.message || 'Không thể tạo chủ đề mới!', 'error');
        }
    } catch (err) {
        // Offline fallback
        const localCode = nameVi.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || `topic_${Date.now()}`;
        const fallbackCat = { code: localCode, name_vi: nameVi, emoji, is_custom: true };
        window.CATEGORIES_LIST = [...(window.CATEGORIES_LIST || []), fallbackCat];
        refreshPartCategoryDropdown(localCode);
        partSelectedCategoryCodes = [localCode];
        renderPartCategoryTags();
        if (nameInput) nameInput.value = '';
        toggleCustomTopicForm(false);
        showToast(`🎉 Đã thêm chủ đề "${nameVi}"!`, 'success');
        return fallbackCat;
    }
    return null;
}
window.addCustomTopicInPartModal = addCustomTopicInPartModal;

// ===== Unit Words Checklist inside #modalPart =====
async function loadUnitWordsForPartModal(unitId, preselectedWordObjects = null) {
    let unitWords = [];
    try {
        const res = await fetch(`${API_BASE}/api/units/${unitId}/words`);
        if (res.ok) {
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
                unitWords = json.data;
            }
        }
    } catch (e) {}

    if (unitWords.length === 0) {
        const localUnit = UNITS_DATA.find(u => Number(u.id) === Number(unitId));
        if (localUnit && Array.isArray(localUnit.unit_words)) {
            unitWords = [...localUnit.unit_words];
        }
    }

    // Nếu đang sửa Part mà Part có từ riêng chưa nằm trong danh sách trên, gộp vào để không bị mất
    const seen = new Set(unitWords.map(w => String(w.en || '').trim().toLowerCase()));
    if (Array.isArray(preselectedWordObjects)) {
        preselectedWordObjects.forEach(pw => {
            const k = String(pw.en || pw.word_en || '').trim().toLowerCase();
            if (k && !seen.has(k)) {
                seen.add(k);
                unitWords.push({
                    en: pw.en || pw.word_en,
                    vi: pw.vi || pw.word_vi,
                    emoji: pw.emoji || '⭐',
                    phonetic: pw.phonetic || '',
                    example: pw.example || ''
                });
            }
        });
    }

    partAvailableUnitWords = unitWords;
    if (Array.isArray(preselectedWordObjects)) {
        partSelectedWordsSet = new Set(
            preselectedWordObjects.map(w => String(w.en || w.word_en || '').trim().toLowerCase()).filter(Boolean)
        );
    } else {
        partSelectedWordsSet = new Set();
    }

    renderPartUnitWordsChecklist();
}

function updatePartUnitWordsCounter() {
    const pickedEl = document.getElementById('partPickedWordsCount');
    const totalEl = document.getElementById('partAvailableWordsCount');
    if (pickedEl) pickedEl.textContent = partSelectedWordsSet.size;
    if (totalEl) totalEl.textContent = partAvailableUnitWords.length;
}

function renderPartUnitWordsChecklist() {
    const container = document.getElementById('partUnitWordsChecklist');
    if (!container) return;

    updatePartUnitWordsCounter();
    const filterQuery = (document.getElementById('partUnitWordsSearch')?.value || '').trim().toLowerCase();

    if (partAvailableUnitWords.length === 0) {
        container.innerHTML = `
            <div class="empty-unit-words-notice">
                <span>📭 Unit này hiện chưa có từ vựng nào được lưu.</span>
                <button type="button" class="btn-xs btn-outline-primary" onclick="toggleQuickAddUnitWordInPart(true)">
                    ➕ Thêm từ đầu tiên vào Unit ngay
                </button>
            </div>
        `;
        return;
    }

    const filtered = partAvailableUnitWords
        .map((w, idx) => ({ ...w, _idx: idx }))
        .filter(w => {
            if (!filterQuery) return true;
            return String(w.en || '').toLowerCase().includes(filterQuery) ||
                   String(w.vi || '').toLowerCase().includes(filterQuery);
        });

    if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-unit-words-notice">Không tìm thấy từ nào khớp với "${escapeAttrSafe(filterQuery)}".</div>`;
        return;
    }

    container.innerHTML = filtered.map(w => {
        const key = String(w.en || '').trim().toLowerCase();
        const isChecked = partSelectedWordsSet.has(key);
        return `
            <label class="unit-word-pick-card ${isChecked ? 'checked' : ''}" onclick="togglePartUnitWord(${w._idx}, event)">
                <input type="checkbox" class="uwp-checkbox" ${isChecked ? 'checked' : ''} onchange="return false;">
                <span class="uwp-emoji">${w.emoji || '⭐'}</span>
                <div class="uwp-info">
                    <div class="uwp-en-row">
                        <strong>${escapeAttrSafe(w.en)}</strong>
                        ${w.phonetic ? `<code>${escapeAttrSafe(w.phonetic)}</code>` : ''}
                    </div>
                    <div class="uwp-vi">${escapeAttrSafe(w.vi)}</div>
                </div>
            </label>
        `;
    }).join('');
}

function togglePartUnitWord(index, event) {
    if (event) event.preventDefault();
    const wordObj = partAvailableUnitWords[index];
    if (!wordObj) return;
    partModalWordsTouched = true;
    const key = String(wordObj.en || '').trim().toLowerCase();
    if (partSelectedWordsSet.has(key)) {
        partSelectedWordsSet.delete(key);
    } else {
        partSelectedWordsSet.add(key);
    }
    if (window.soundEngine) window.soundEngine.playSfx('click');
    renderPartUnitWordsChecklist();
}
window.togglePartUnitWord = togglePartUnitWord;

function selectAllPartUnitWords(selectAll) {
    partModalWordsTouched = true;
    if (selectAll) {
        partAvailableUnitWords.forEach(w => {
            const k = String(w.en || '').trim().toLowerCase();
            if (k) partSelectedWordsSet.add(k);
        });
    } else {
        partSelectedWordsSet.clear();
    }
    renderPartUnitWordsChecklist();
}
window.selectAllPartUnitWords = selectAllPartUnitWords;

function filterPartUnitWordsChecklist() {
    renderPartUnitWordsChecklist();
}
window.filterPartUnitWordsChecklist = filterPartUnitWordsChecklist;

function toggleQuickAddUnitWordInPart(forceShow = null) {
    const box = document.getElementById('quickUnitWordBox');
    if (!box) return;
    const nextState = forceShow !== null ? forceShow : (box.style.display === 'none');
    box.style.display = nextState ? 'block' : 'none';
    if (nextState) {
        document.getElementById('quwEnInput')?.focus();
    }
}
window.toggleQuickAddUnitWordInPart = toggleQuickAddUnitWordInPart;

async function autoCheckQuickUnitWord() {
    const en = document.getElementById('quwEnInput')?.value.trim();
    if (!en || en.length < 2) return;
    const hintBox = document.getElementById('quwAiHint');
    try {
        const res = await fetch(`${API_BASE}/api/ai/check-word`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word: en })
        });
        const json = await res.json();
        if (json.success && json.data) {
            const d = json.data;
            if (d.isCorrect) {
                const ph = document.getElementById('quwPhoneticInput');
                const vi = document.getElementById('quwViInput');
                const ex = document.getElementById('quwExampleInput');
                const em = document.getElementById('quwEmojiInput');
                if (ph && d.phonetic) ph.value = d.phonetic;
                if (vi && !vi.value.trim() && d.meaningVi) vi.value = d.meaningVi;
                if (ex && !ex.value.trim() && d.example) ex.value = d.example;
                if (em && (em.value === '⭐' || !em.value) && d.emoji) em.value = d.emoji;
                if (hintBox) {
                    hintBox.style.display = 'block';
                    hintBox.innerHTML = `✅ Chính tả chuẩn • Phiên âm: <code>${escapeAttrSafe(d.phonetic)}</code>`;
                }
            } else if (hintBox) {
                hintBox.style.display = 'block';
                hintBox.innerHTML = `⚠️ Gợi ý chính tả: <a href="#" onclick="applyQuickPartWordSuggestion('${escapeJsArg(d.correctedWord)}','${escapeJsArg(d.phonetic || '')}','${escapeJsArg(d.meaningVi || '')}','${escapeJsArg(d.example || '')}','${escapeJsArg(d.emoji || '⭐')}'); return false;"><strong>Đổi thành "${escapeAttrSafe(d.correctedWord)}" (${escapeAttrSafe(d.phonetic || '')})</strong></a>`;
            }
        }
    } catch (e) {}
}
window.autoCheckQuickUnitWord = autoCheckQuickUnitWord;

function applyQuickPartWordSuggestion(word, phonetic, vi, ex, emoji) {
    const enEl = document.getElementById('quwEnInput');
    const phEl = document.getElementById('quwPhoneticInput');
    const viEl = document.getElementById('quwViInput');
    const exEl = document.getElementById('quwExampleInput');
    const emEl = document.getElementById('quwEmojiInput');
    const hintBox = document.getElementById('quwAiHint');
    if (enEl) enEl.value = word;
    if (phEl && phonetic) phEl.value = phonetic;
    if (viEl && vi && !viEl.value.trim()) viEl.value = vi;
    if (exEl && ex && !exEl.value.trim()) exEl.value = ex;
    if (emEl && emoji && emoji !== '⭐') emEl.value = emoji;
    if (hintBox) hintBox.innerHTML = `✅ Đã chọn từ đúng: <strong>${escapeAttrSafe(word)}</strong> <code>${escapeAttrSafe(phonetic)}</code>`;
}
window.applyQuickPartWordSuggestion = applyQuickPartWordSuggestion;

async function quickSaveWordToUnitAndSelect() {
    const unitId = parseInt(document.getElementById('partUnitSelect')?.value);
    const word_en = (document.getElementById('quwEnInput')?.value || '').trim();
    const word_vi = (document.getElementById('quwViInput')?.value || '').trim();
    const emoji = (document.getElementById('quwEmojiInput')?.value || '⭐').trim() || '⭐';
    const phonetic = (document.getElementById('quwPhoneticInput')?.value || '').trim();
    const example = (document.getElementById('quwExampleInput')?.value || '').trim();

    if (!unitId) return;
    if (!word_en || !word_vi) {
        showToast('Vui lòng nhập Từ Tiếng Anh và Nghĩa Tiếng Việt!', 'warning');
        return;
    }

    partModalWordsTouched = true;
    try {
        const res = await fetch(`${API_BASE}/api/units/${unitId}/words`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word_en, word_vi, emoji, phonetic, example })
        });
        const json = await res.json();
        if (json.success && json.data) {
            const saved = json.data;
            const key = saved.en.toLowerCase();
            const existingIdx = partAvailableUnitWords.findIndex(w => w.en.toLowerCase() === key);
            if (existingIdx >= 0) {
                partAvailableUnitWords[existingIdx] = saved;
            } else {
                partAvailableUnitWords.push(saved);
            }
            partSelectedWordsSet.add(key);
            renderPartUnitWordsChecklist();

            document.getElementById('quwEnInput').value = '';
            document.getElementById('quwViInput').value = '';
            document.getElementById('quwEmojiInput').value = '⭐';
            document.getElementById('quwPhoneticInput').value = '';
            document.getElementById('quwExampleInput').value = '';
            const hintBox = document.getElementById('quwAiHint');
            if (hintBox) hintBox.style.display = 'none';

            showToast(`✅ Đã lưu "${saved.en}" vào Unit và tích chọn cho Part!`, 'success');
            loadCurriculumData();
        }
    } catch (e) {
        const fallbackWord = { en: word_en, vi: word_vi, emoji, phonetic, example };
        partAvailableUnitWords.push(fallbackWord);
        partSelectedWordsSet.add(word_en.toLowerCase());
        renderPartUnitWordsChecklist();
        showToast(`✅ Đã thêm "${word_en}" và chọn cho Part!`, 'success');
    }
}
window.quickSaveWordToUnitAndSelect = quickSaveWordToUnitAndSelect;

async function handlePartUnitChange() {
    const unitId = parseInt(document.getElementById('partUnitSelect')?.value);
    if (!unitId) return;

    // Khi đang ở chế độ Tạo mới Part, tự động cập nhật số thứ tự Part kế tiếp của Unit mới chọn
    if (!currentEditingPartId) {
        const unit = UNITS_DATA.find(u => Number(u.id) === Number(unitId));
        const nextPartNum = (unit && unit.parts && unit.parts.length > 0)
            ? Math.max(...unit.parts.map(p => p.part_number || 0)) + 1
            : 1;
        document.getElementById('partNumberInput').value = nextPartNum;
        const titleInp = document.getElementById('partTitleInput');
        if (titleInp && /^Part\s+\d+:\s*$/i.test(titleInp.value.trim())) {
            titleInp.value = `Part ${nextPartNum}: `;
        }
    }

    await loadUnitWordsForPartModal(unitId, null);
}
window.handlePartUnitChange = handlePartUnitChange;

async function openAddPartModal(preselectedUnitId = null) {
    currentEditingPartId = null;
    partModalWordsTouched = false;
    document.getElementById('modalPartTitle').textContent = '➕ Thêm Part Mới Cho Unit';
    document.getElementById('partModalId').value = '';

    const unitSelect = document.getElementById('partUnitSelect');
    const chosenUnitId = preselectedUnitId || (UNITS_DATA[0] ? UNITS_DATA[0].id : null);
    unitSelect.innerHTML = UNITS_DATA.map(u => `
        <option value="${u.id}" ${Number(u.id) === Number(chosenUnitId) ? 'selected' : ''}>
            Unit ${u.unit_number}: ${escapeAttrSafe(u.title)}
        </option>
    `).join('');
    if (chosenUnitId !== null && chosenUnitId !== undefined) {
        unitSelect.value = String(chosenUnitId);
    }

    let nextPartNum = 1;
    let defaultCat = 'animals';
    if (chosenUnitId) {
        const unit = UNITS_DATA.find(u => Number(u.id) === Number(chosenUnitId));
        if (unit && unit.parts && unit.parts.length > 0) {
            nextPartNum = Math.max(...unit.parts.map(p => p.part_number || 0)) + 1;
            defaultCat = (unit.parts[0].category_code || 'animals').split(',')[0].trim() || 'animals';
        }
    }

    document.getElementById('partNumberInput').value = nextPartNum;
    document.getElementById('partTitleInput').value = `Part ${nextPartNum}: `;
    document.getElementById('partGameTypeSelect').value = 'flashcards';
    document.getElementById('partDescInput').value = '';

    const searchInp = document.getElementById('partUnitWordsSearch');
    if (searchInp) searchInp.value = '';
    const newTopicInp = document.getElementById('newPartTopicName');
    if (newTopicInp) newTopicInp.value = '';
    toggleCustomTopicForm(false);
    toggleQuickAddUnitWordInPart(false);

    refreshPartCategoryDropdown(defaultCat);
    partSelectedCategoryCodes = [defaultCat];
    renderPartCategoryTags();

    document.getElementById('modalPart').classList.add('show');
    if (chosenUnitId) {
        await loadUnitWordsForPartModal(chosenUnitId, null);
    }
}

async function openEditPartModal(partId) {
    let targetPart = null;
    for (const u of UNITS_DATA) {
        const p = (u.parts || []).find(item => Number(item.id) === Number(partId));
        if (p) {
            targetPart = p;
            break;
        }
    }
    if (!targetPart) return;

    currentEditingPartId = partId;
    partModalWordsTouched = false;
    document.getElementById('modalPartTitle').textContent = '✏️ Chỉnh Sửa Part Bài Học';
    document.getElementById('partModalId').value = targetPart.id;

    const unitSelect = document.getElementById('partUnitSelect');
    unitSelect.innerHTML = UNITS_DATA.map(u => `
        <option value="${u.id}" ${Number(u.id) === Number(targetPart.unit_id) ? 'selected' : ''}>
            Unit ${u.unit_number}: ${escapeAttrSafe(u.title)}
        </option>
    `).join('');
    unitSelect.value = String(targetPart.unit_id);

    document.getElementById('partNumberInput').value = targetPart.part_number;
    document.getElementById('partTitleInput').value = targetPart.title;
    document.getElementById('partGameTypeSelect').value = targetPart.game_type || 'flashcards';
    document.getElementById('partDescInput').value = targetPart.description || '';

    const searchInp = document.getElementById('partUnitWordsSearch');
    if (searchInp) searchInp.value = '';
    const newTopicInp = document.getElementById('newPartTopicName');
    if (newTopicInp) newTopicInp.value = '';
    toggleCustomTopicForm(false);
    toggleQuickAddUnitWordInPart(false);

    const parsedCodes = String(targetPart.category_code || 'animals').split(',').map(s => s.trim()).filter(Boolean);
    partSelectedCategoryCodes = parsedCodes.length > 0 ? parsedCodes : ['animals'];
    refreshPartCategoryDropdown(partSelectedCategoryCodes[0]);
    renderPartCategoryTags();

    document.getElementById('modalPart').classList.add('show');

    // Tải danh sách từ hiện tại của Part để tích sẵn các từ đã chọn trong Unit
    let existingPartWords = [];
    try {
        const res = await fetch(`${API_BASE}/api/parts/${partId}/details`);
        if (res.ok) {
            const json = await res.json();
            if (json.success && json.data && Array.isArray(json.data.words)) {
                existingPartWords = json.data.words;
            }
        }
    } catch (e) {
        const off = getOfflinePartDetails(partId);
        existingPartWords = off?.words || [];
    }
    await loadUnitWordsForPartModal(targetPart.unit_id, existingPartWords);
}

function closePartModal() {
    document.getElementById('modalPart').classList.remove('show');
}

async function savePartForm(event) {
    event.preventDefault();
    const id = document.getElementById('partModalId').value;
    const unit_id = parseInt(document.getElementById('partUnitSelect').value);
    const part_number = parseInt(document.getElementById('partNumberInput').value) || 1;
    const title = document.getElementById('partTitleInput').value.trim();
    const game_type = document.getElementById('partGameTypeSelect').value;
    const description = document.getElementById('partDescInput').value.trim();

    if (!title) {
        showToast('Vui lòng nhập tên Part!', 'warning');
        return;
    }

    // Nếu giáo viên đang gõ tên chủ đề mới trong ô #newPartTopicName mà bấm "Lưu Part" luôn -> tự động tạo & chọn chủ đề đó!
    const pendingCustomTopicName = (document.getElementById('newPartTopicName')?.value || '').trim();
    const pendingCustomTopicEmoji = (document.getElementById('newPartTopicEmoji')?.value || '🏷️').trim() || '🏷️';

    let finalCategoryCodes = [...partSelectedCategoryCodes];
    if (finalCategoryCodes.length === 0) {
        finalCategoryCodes = [document.getElementById('partCategorySelect').value || 'animals'];
    }

    // Thu thập danh sách các từ được tích chọn từ Unit
    const selectedWordsObjects = partAvailableUnitWords.filter(w =>
        partSelectedWordsSet.has(String(w.en || '').trim().toLowerCase())
    );

    const payload = {
        unit_id,
        part_number,
        title,
        game_type,
        category_code: finalCategoryCodes.join(','),
        category_codes: finalCategoryCodes,
        description
    };

    if (pendingCustomTopicName) {
        payload.custom_category_name = pendingCustomTopicName;
        payload.custom_category_emoji = pendingCustomTopicEmoji;
    }

    // Gửi selected_words khi tạo mới Part (nếu có chọn từ) hoặc khi sửa Part mà giáo viên đã thay đổi lựa chọn từ
    if (!id) {
        payload.selected_words = selectedWordsObjects;
    } else if (partModalWordsTouched) {
        payload.selected_words = selectedWordsObjects;
    }

    try {
        const url = id ? `${API_BASE}/api/parts/${id}` : `${API_BASE}/api/parts`;
        const method = id ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const json = await res.json();
        if (json.success) {
            closePartModal();
            const pickedMsg = selectedWordsObjects.length > 0 ? ` (${selectedWordsObjects.length} từ từ Unit)` : '';
            showToast(id ? `✅ Đã cập nhật Part${pickedMsg}!` : `🎉 Đã thêm Part mới thành công${pickedMsg}!`, 'success');
            await loadCurriculumData();
        } else {
            showToast(json.message || 'Lỗi khi lưu Part!', 'error');
        }
    } catch (err) {
        console.error('Lỗi savePartForm:', err);
        showToast('Lỗi máy chủ khi lưu Part!', 'error');
    }
}

async function deletePart(partId) {
    if (!confirm('Bạn có chắc muốn xóa Part bài học này không?')) return;

    try {
        const res = await fetch(`${API_BASE}/api/parts/${partId}`, { method: 'DELETE' });
        const json = await res.json();
        if (json.success) {
            showToast('🗑️ Đã xóa Part!', 'info');
            await loadCurriculumData();
        } else {
            showToast(json.message || 'Không thể xóa Part!', 'error');
        }
    } catch (err) {
        console.error('Lỗi deletePart:', err);
        showToast('Lỗi máy chủ khi xóa Part!', 'error');
    }
}

// ==========================================
// 📝 MODAL SOẠN TỪ VỰNG & CÂU HỎI CHO PART
// ==========================================
let mpcCachedUnitWords = [];

async function openPartContentModal(partId) {
    currentContentPartId = partId;
    lastCheckedWord = '';
    const fb = document.getElementById('aiWordFeedback');
    if (fb) fb.style.display = 'none';
    document.getElementById('modalPartContent').classList.add('show');
    await loadPartContentDetails(partId);
}

function closePartContentModal() {
    document.getElementById('modalPartContent').classList.remove('show');
    currentContentPartId = null;
}

function switchContentTab(tabName) {
    document.querySelectorAll('.content-tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === tabName);
    });
    document.getElementById('contentWordsPane').style.display = tabName === 'words' ? 'block' : 'none';
    document.getElementById('contentQuestionsPane').style.display = tabName === 'questions' ? 'block' : 'none';
}

async function renderMpcUnitWordsQuickPicker(part) {
    const barEl = document.getElementById('mpcUnitWordsQuickBar');
    if (!barEl || !part || !part.unit_id) return;

    let unitWords = [];
    try {
        const res = await fetch(`${API_BASE}/api/units/${part.unit_id}/words`);
        if (res.ok) {
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) unitWords = json.data;
        }
    } catch (e) {}

    if (unitWords.length === 0) {
        const u = UNITS_DATA.find(item => Number(item.id) === Number(part.unit_id));
        unitWords = u?.unit_words || [];
    }
    mpcCachedUnitWords = unitWords;

    if (unitWords.length === 0) {
        barEl.innerHTML = '';
        return;
    }

    const existingSet = new Set((part.words || []).map(w => String(w.en || '').trim().toLowerCase()));
    const availableToPick = unitWords.map((uw, idx) => ({ ...uw, _idx: idx }))
        .filter(uw => !existingSet.has(String(uw.en || '').trim().toLowerCase()));

    if (availableToPick.length === 0) {
        barEl.innerHTML = `
            <div class="mpc-uw-banner all-picked">
                <span>✅ Đã chọn đầy đủ toàn bộ ${unitWords.length} từ có sẵn trong Unit vào Part này!</span>
            </div>
        `;
        return;
    }

    barEl.innerHTML = `
        <div class="mpc-uw-banner">
            <div class="mpc-uw-top">
                <span>📚 <strong>Chọn nhanh từ có sẵn trong Unit</strong> (${availableToPick.length} từ chưa thêm vào Part):</span>
                <button type="button" class="btn-xs btn-outline-primary" onclick="quickAddAllUnitWordsToCurrentPart()">
                    ➕ Thêm tất cả (${availableToPick.length} từ)
                </button>
            </div>
            <div class="mpc-uw-chips">
                ${availableToPick.map(uw => `
                    <button type="button" class="mpc-uw-chip" onclick="quickAddUnitWordToCurrentPart(${uw._idx})" title="Nhấn để thêm từ này vào Part">
                        <span>${uw.emoji || '⭐'}</span>
                        <strong>${escapeAttrSafe(uw.en)}</strong>
                        <small>(${escapeAttrSafe(uw.vi)})</small>
                        <span class="plus-tag">+</span>
                    </button>
                `).join('')}
            </div>
        </div>
    `;
}

async function quickAddUnitWordToCurrentPart(idx) {
    if (!currentContentPartId) return;
    const uw = mpcCachedUnitWords[idx];
    if (!uw) return;

    try {
        const res = await fetch(`${API_BASE}/api/parts/${currentContentPartId}/words`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                word_en: uw.en,
                word_vi: uw.vi,
                emoji: uw.emoji || '⭐',
                phonetic: uw.phonetic || '',
                example: uw.example || ''
            })
        });
        const json = await res.json();
        if (json.success) {
            if (window.soundEngine) window.soundEngine.playSfx('pop');
            showToast(`✅ Đã chọn từ "${uw.en}" từ Unit vào Part!`, 'success');
            await loadPartContentDetails(currentContentPartId);
            await loadCurriculumData();
        }
    } catch (e) {
        showToast('Lỗi khi thêm từ từ Unit vào Part!', 'error');
    }
}
window.quickAddUnitWordToCurrentPart = quickAddUnitWordToCurrentPart;

async function quickAddAllUnitWordsToCurrentPart() {
    if (!currentContentPartId || mpcCachedUnitWords.length === 0) return;
    try {
        const detailRes = await fetch(`${API_BASE}/api/parts/${currentContentPartId}/details`);
        const detailJson = await detailRes.json();
        const existingSet = new Set((detailJson?.data?.words || []).map(w => String(w.en || '').trim().toLowerCase()));
        let added = 0;
        for (const uw of mpcCachedUnitWords) {
            if (existingSet.has(String(uw.en || '').trim().toLowerCase())) continue;
            await fetch(`${API_BASE}/api/parts/${currentContentPartId}/words`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    word_en: uw.en,
                    word_vi: uw.vi,
                    emoji: uw.emoji || '⭐',
                    phonetic: uw.phonetic || '',
                    example: uw.example || ''
                })
            });
            added++;
        }
        if (added > 0) {
            showToast(`🎉 Đã thêm ${added} từ từ Unit vào Part!`, 'success');
            await loadPartContentDetails(currentContentPartId);
            await loadCurriculumData();
        }
    } catch (e) {
        showToast('Lỗi khi thêm hàng loạt từ vào Part!', 'error');
    }
}
window.quickAddAllUnitWordsToCurrentPart = quickAddAllUnitWordsToCurrentPart;

async function loadPartContentDetails(partId) {
    try {
        const res = await fetch(`${API_BASE}/api/parts/${partId}/details`);
        if (!res.ok) throw new Error('Không thể tải chi tiết Part');
        const json = await res.json();
        if (!json.success || !json.data) return;

        const part = json.data;
        document.getElementById('mpcPartTitle').textContent = `${part.title} (${GAME_TYPES_META[part.game_type]?.name || part.game_type}) • Chủ đề: ${getCategoryName(part.category_code)}`;
        
        const words = part.words || [];
        const questions = part.questions || [];

        document.getElementById('mpcWordCount').textContent = words.length;
        document.getElementById('mpcQuestionCount').textContent = questions.length;

        await renderMpcUnitWordsQuickPicker(part);

        const wordsListEl = document.getElementById('mpcWordsList');
        if (words.length === 0) {
            wordsListEl.innerHTML = `
                <div class="empty-content-box">
                    <p>Chưa có từ vựng riêng nào. Hiện tại Part này đang dùng từ vựng theo chủ đề: <strong>${escapeAttrSafe(getCategoryName(part.category_code))}</strong>.</p>
                    <p class="hint">Bạn có thể nhấn chọn nhanh các từ đã lưu trong Unit ở thanh phía trên, hoặc nhập từ mới!</p>
                </div>
            `;
        } else {
            wordsListEl.innerHTML = `
                <table class="content-table">
                    <thead>
                        <tr>
                            <th>Emoji</th>
                            <th>Từ Tiếng Anh</th>
                            <th>Nghĩa Tiếng Việt</th>
                            <th>Phiên Âm</th>
                            <th>Câu Ví Dụ (Xếp Từ)</th>
                            <th style="width: 85px; text-align: center;">Thao Tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${words.map(w => `
                            <tr>
                                <td style="font-size: 1.4rem;">${w.emoji || '⭐'}</td>
                                <td><strong>${escapeAttrSafe(w.en)}</strong></td>
                                <td>${escapeAttrSafe(w.vi)}</td>
                                <td><code>${escapeAttrSafe(w.phonetic || '')}</code></td>
                                <td style="font-style: italic; color: var(--text-secondary);">${escapeAttrSafe(w.example || '')}</td>
                                <td>
                                    <div style="display: flex; gap: 6px; justify-content: center;">
                                        <button type="button" class="btn-xs btn-outline" onclick="speakWord('${escapeJsArg(w.en)}')" title="Nghe phát âm">🔊</button>
                                        <button type="button" class="btn-table-delete" onclick="deleteWordFromPart(${w.id})" title="Xóa từ này">❌</button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }

        const questionsListEl = document.getElementById('mpcQuestionsList');
        if (questions.length === 0) {
            questionsListEl.innerHTML = `
                <div class="empty-content-box">
                    <p>Chưa có câu hỏi điền từ riêng. Nếu Part có từ vựng riêng, trò chơi Điền Từ sẽ tự sinh câu hỏi từ danh sách từ vựng của Part!</p>
                </div>
            `;
        } else {
            questionsListEl.innerHTML = `
                <table class="content-table">
                    <thead>
                        <tr>
                            <th>Câu Hỏi (Chứa ___)</th>
                            <th>Đáp Án</th>
                            <th>Các Lựa Chọn</th>
                            <th>Gợi Ý</th>
                            <th style="width: 50px;">Xóa</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${questions.map(q => `
                            <tr>
                                <td><strong>${escapeAttrSafe(q.sentence)}</strong></td>
                                <td><span class="badge-answer">${escapeAttrSafe(q.answer)}</span></td>
                                <td><code>${escapeAttrSafe(q.options_str || (q.options ? q.options.join(',') : ''))}</code></td>
                                <td>${escapeAttrSafe(q.hint || '')}</td>
                                <td>
                                    <button type="button" class="btn-table-delete" onclick="deleteQuestionFromPart(${q.id})">❌</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    } catch (err) {
        console.error('Lỗi khi tải chi tiết nội dung part:', err);
    }
}

async function addWordToPart(event) {
    event.preventDefault();
    if (!currentContentPartId) return;

    const word_en = document.getElementById('newWordEn').value.trim();
    const word_vi = document.getElementById('newWordVi').value.trim();
    const emoji = document.getElementById('newWordEmoji').value.trim() || '⭐';
    const phonetic = document.getElementById('newWordPhonetic').value.trim();
    const example = document.getElementById('newWordExample').value.trim();

    if (!word_en || !word_vi) {
        showToast('Vui lòng nhập Từ Tiếng Anh và Nghĩa Tiếng Việt!', 'warning');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/parts/${currentContentPartId}/words`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word_en, word_vi, emoji, phonetic, example })
        });
        const json = await res.json();
        if (json.success) {
            showToast('✅ Đã thêm từ vựng vào Part (và lưu vào kho từ Unit)!', 'success');
            lastCheckedWord = '';
            document.getElementById('newWordEn').value = '';
            document.getElementById('newWordVi').value = '';
            document.getElementById('newWordEmoji').value = '⭐';
            document.getElementById('newWordPhonetic').value = '';
            document.getElementById('newWordExample').value = '';
            const fb = document.getElementById('aiWordFeedback');
            if (fb) fb.style.display = 'none';
            await loadPartContentDetails(currentContentPartId);
            await loadCurriculumData();
        }
    } catch (err) {
        console.error('Lỗi addWordToPart:', err);
        showToast('Lỗi máy chủ khi thêm từ!', 'error');
    }
}

async function deleteWordFromPart(wordId) {
    if (!confirm('Bạn có chắc muốn xóa từ vựng này khỏi Part bài học không?')) return;
    try {
        const res = await fetch(`${API_BASE}/api/parts/words/${wordId}`, { method: 'DELETE' });
        const json = await res.json();
        if (json.success) {
            showToast('🗑️ Đã xóa từ vựng khỏi Part', 'info');
            await loadPartContentDetails(currentContentPartId);
            await loadCurriculumData();
        } else {
            showToast(json.message || 'Không thể xóa từ vựng!', 'error');
        }
    } catch (err) {
        console.error('Lỗi deleteWordFromPart:', err);
        showToast('Lỗi máy chủ khi xóa từ vựng!', 'error');
    }
}

async function addQuestionToPart(event) {
    event.preventDefault();
    if (!currentContentPartId) return;

    const sentence = document.getElementById('newQSentence').value.trim();
    const answer = document.getElementById('newQAnswer').value.trim();
    const options_str = document.getElementById('newQOptions').value.trim();
    const hint = document.getElementById('newQHint').value.trim();

    if (!sentence || !answer || !options_str) {
        showToast('Vui lòng điền đủ câu hỏi, đáp án và các lựa chọn!', 'warning');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/parts/${currentContentPartId}/questions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sentence, answer, options_str, hint })
        });
        const json = await res.json();
        if (json.success) {
            showToast('✅ Đã thêm câu hỏi vào Part!', 'success');
            document.getElementById('newQSentence').value = '';
            document.getElementById('newQAnswer').value = '';
            document.getElementById('newQOptions').value = '';
            document.getElementById('newQHint').value = '';
            await loadPartContentDetails(currentContentPartId);
            await loadCurriculumData();
        }
    } catch (err) {
        console.error('Lỗi addQuestionToPart:', err);
        showToast('Lỗi máy chủ khi thêm câu hỏi!', 'error');
    }
}

async function deleteQuestionFromPart(questionId) {
    if (!confirm('Bạn có chắc muốn xóa câu hỏi này khỏi Part bài học không?')) return;
    try {
        const res = await fetch(`${API_BASE}/api/parts/questions/${questionId}`, { method: 'DELETE' });
        const json = await res.json();
        if (json.success) {
            showToast('🗑️ Đã xóa câu hỏi', 'info');
            await loadPartContentDetails(currentContentPartId);
            await loadCurriculumData();
        } else {
            showToast(json.message || 'Không thể xóa câu hỏi!', 'error');
        }
    } catch (err) {
        console.error('Lỗi deleteQuestionFromPart:', err);
        showToast('Lỗi máy chủ khi xóa câu hỏi!', 'error');
    }
}

// ==========================================
// 🎨 BẢNG CHỌN EMOJI TÙY CHỌN CHO BÀI TẬP (EMOJI PICKER)
// ==========================================

const EMOJI_CATEGORIES = [
    {
        id: 'animals',
        name: '🐾 Động vật',
        keywords: 'dong vat animal thu cung pet meo cho chim ca ho su tu voi khi tho vit ech ngua buom rua',
        emojis: [
            '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵',
            '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋',
            '🐌', '🐞', '🐜', '🐢', '🐍', '🦎', '🐙', '🦑', '🦐', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳',
            '🦈', '🐊', '🐆', '🦓', '🦍', '🦧', '🐘', '🦛', '🦏', '🐪', '🐫', '🦒', '🦘', '🐄', '🐎',
            '🐖', '🐏', '🐑', '🐐', '🦌', '🐕', '🐩', '🐈', '🐓', '🦃', '🦚', '🦜', '🦢', '🦩', '🕊️',
            '🐇', '🦝', '🦨', '🦥', '🐿️', '🦔'
        ]
    },
    {
        id: 'food',
        name: '🍎 Đồ ăn',
        keywords: 'do an trai cay hoa qua food fruit drink tao chuoi cam nho dua hau dau tay banh keo sua',
        emojis: [
            '🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍',
            '🥥', '🥝', '🍅', '🥑', '🥦', '🥬', '🥒', '🌽', '🥕', '🥔', '🍠', '🥐', '🍞', '🥖', '🥨',
            '🧀', '🥚', '🍳', '🥞', '🧇', '🥓', '🍗', '🍖', '🌭', '🍔', '🍟', '🍕', '🥪', '🥙', '🥗',
            '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍧', '🍨', '🍦', '🥧', '🧁',
            '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🥛', '🧃', '🥤', '🧋'
        ]
    },
    {
        id: 'school',
        name: '🎒 Học tập',
        keywords: 'hoc tap truong hoc school book sach vo but thuoc cap nhac cu may tinh',
        emojis: [
            '🎒', '📚', '📖', '📕', '📗', '📘', '📙', '📓', '📒', '✏️', '✒️', '🖊️', '🖌️', '🖍️', '📝',
            '📏', '📐', '📎', '📌', '📍', '✂️', '🔒', '🔑', '🔍', '💡', '💻', '🖥️', '⌨️', '🖱️', '📷',
            '⏰', '⏱️', '🧭', '🧪', '🔬', '🔭', '🩺', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷',
            '🎺', '🎸'
        ]
    },
    {
        id: 'sports',
        name: '⚽ Trò chơi',
        keywords: 'the thao tro choi sport game bong da bong ro huy chuong cup',
        emojis: [
            '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🏓', '🏸', '🏒', '🏏', '⛳',
            '🪁', '🏹', '🎣', '🥊', '🥋', '🛹', '🛼', '⛸️', '🎿', '🏋️', '🤸', '🚴', '🏆', '🥇', '🥈',
            '🥉', '🏅', '🎖️', '🎫', '🎪', '🎭', '🎲', '♟️', '🎯', '🎳', '🎮', '🕹️', '🧩', '🧸', '🪀'
        ]
    },
    {
        id: 'nature',
        name: '🌿 Thiên nhiên',
        keywords: 'thien nhien thoi tiet nature weather cay hoa mat troi mua may tuyet cau vong sao',
        emojis: [
            '🌲', '🌳', '🌴', '🌵', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🍄', '🌸', '💮', '🏵️',
            '🌹', '🌺', '🌻', '🌼', '🌷', '💐', '🪴', '☀️', '🌤️', '⛅', '☁️', '🌧️', '⛈️', '🌩️', '❄️',
            '☃️', '🌈', '⚡', '⭐', '🌟', '💫', '✨', '🌠', '🌍', '🌎', '🌏', '🌕', '🌙', '🌞', '🪐'
        ]
    },
    {
        id: 'vehicles',
        name: '🚗 Phương tiện',
        keywords: 'phuong tien xe co vehicle transport o to buyt tau may bay xe dap thuyen',
        emojis: [
            '🚗', '🚙', '🚚', '🚛', '🚜', '🏎️', '🏍️', '🛵', '🚲', '🛴', '🛹', '🚑', '🚒', '🚓', '🚕',
            '🚌', '🚎', '🚆', '🚇', '🚄', '🚅', '🚂', '🛫', '🛩️', '🚀', '🛸', '🚁', '⛵', '🚤', '🚢',
            '⚓', '🚦', '🛑'
        ]
    },
    {
        id: 'faces',
        name: '😃 Biểu cảm',
        keywords: 'con nguoi bieu cam gia dinh people family person face boy girl man woman baby',
        emojis: [
            '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😉', '😊', '😇', '🥰', '😍', '🤩',
            '😘', '😋', '😛', '😜', '🤪', '😝', '🤗', '🤫', '🤔', '🤐', '😎', '🤓', '🧐', '🤠', '🥳',
            '👶', '🧒', '👦', '👧', '🧑', '👨', '👩', '🧓', '👴', '👵', '👮', '🕵️', '🦸', '🦹', '🧙',
            '🧚'
        ]
    },
    {
        id: 'magic',
        name: '💖 Biểu tượng',
        keywords: 'bieu tuong tim mau sac color heart star magic gift party',
        emojis: [
            '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💖', '💘', '💝', '💯', '💥', '✨', '👑',
            '💎', '🔔', '🎁', '🎈', '🎉', '🎊', '🎀', '🔮', '🪄', '⚡', '🔥', '💧', '🎵', '🎶', '⭐',
            '🌟', '🏆', '🥇'
        ]
    }
];

const EMOJI_INDIVIDUAL_KEYWORDS = {
    '🐱': 'cat kitten meo', '🐶': 'dog puppy cho', '🐰': 'rabbit bunny tho', '🐦': 'bird chim',
    '🐟': 'fish ca', '🐻': 'bear gau', '🐼': 'panda gau truc', '🦁': 'lion su tu', '🐯': 'tiger ho',
    '🐘': 'elephant voi', '🐒': 'monkey khi', '🦆': 'duck vit', '🐸': 'frog ech', '🐴': 'horse ngua',
    '🦋': 'butterfly buom', '🐢': 'turtle rua', '🐧': 'penguin canh cut', '🐑': 'sheep cuu',
    '🐐': 'goat de', '🐮': 'cow bo', '🐷': 'pig lon heo', '🍎': 'apple tao', '🍌': 'banana chuoi',
    '🍊': 'orange cam', '🍇': 'grape nho', '🍉': 'watermelon dua hau', '🍓': 'strawberry dau',
    '🍐': 'pear le', '🍑': 'peach dao', '🍋': 'lemon chanh', '🍍': 'pineapple dua', '🍕': 'pizza',
    '🎂': 'cake banh', '🍦': 'ice cream kem', '🥛': 'milk sua', '🍚': 'rice com', '🍞': 'bread banh mi',
    '🚗': 'car xe o to', '🚌': 'bus xe buyt', '🚆': 'train tau lua', '🚲': 'bike xe dap',
    '✈️': 'plane may bay', '🚁': 'helicopter truc thang', '🚢': 'ship tau thuy', '⛵': 'boat thuyen',
    '👦': 'boy be trai', '👧': 'girl be gai', '👨': 'man father dad bo dan ong', '👩': 'woman mother mom me phu nu',
    '👶': 'baby em be', '📚': 'book sach', '✏️': 'pencil but chi', '🖊️': 'pen but', '🎒': 'bag cap'
};

let currentEmojiTargetInputId = 'newWordEmoji';
let activeEmojiCategory = 'animals';

function openEmojiPicker(targetInputId) {
    currentEmojiTargetInputId = targetInputId || 'newWordEmoji';
    const modal = document.getElementById('emojiPickerModal');
    if (modal) {
        initEmojiPickerUI();
        modal.classList.add('show');
        if (window.soundEngine) window.soundEngine.playSfx('pop');
    }
}

function closeEmojiPicker() {
    const modal = document.getElementById('emojiPickerModal');
    if (modal) modal.classList.remove('show');
}

function initEmojiPickerUI() {
    const tabsContainer = document.getElementById('emojiCategoryTabs');
    const searchInput = document.getElementById('emojiSearchInput');
    if (searchInput) searchInput.value = '';
    
    if (tabsContainer) {
        tabsContainer.innerHTML = EMOJI_CATEGORIES.map(cat => `
            <button type="button" class="emoji-tab-btn ${cat.id === activeEmojiCategory ? 'active' : ''}" onclick="switchEmojiCategory('${cat.id}')">
                ${cat.name}
            </button>
        `).join('');
    }

    renderEmojiGrid();
}

function switchEmojiCategory(catId) {
    activeEmojiCategory = catId;
    document.querySelectorAll('.emoji-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('onclick')?.includes(catId));
    });
    const searchInput = document.getElementById('emojiSearchInput');
    if (searchInput) searchInput.value = '';
    renderEmojiGrid();
    if (window.soundEngine) window.soundEngine.playSfx('click');
}

function normalizeSearchVi(str) {
    return String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .toLowerCase()
        .trim();
}

function renderEmojiGrid(filterText = '') {
    const gridContainer = document.getElementById('emojiGridContainer');
    if (!gridContainer) return;

    let emojisToRender = [];
    if (filterText && filterText.trim()) {
        const query = normalizeSearchVi(filterText);
        const directMatches = [];
        const categoryMatches = [];
        EMOJI_CATEGORIES.forEach(cat => {
            const catNameMatch = normalizeSearchVi(cat.name).includes(query);
            const catKwMatch = cat.keywords && cat.keywords.split(/\s+/).some(kw => kw === query);
            cat.emojis.forEach(em => {
                const emKw = EMOJI_INDIVIDUAL_KEYWORDS[em] || '';
                if (em.includes(filterText.trim()) || emKw.includes(query)) {
                    directMatches.push(em);
                } else if (catNameMatch || catKwMatch) {
                    categoryMatches.push(em);
                }
            });
        });
        emojisToRender = directMatches.length > 0 ? directMatches : categoryMatches;
        if (emojisToRender.length === 0) {
            EMOJI_CATEGORIES.forEach(cat => emojisToRender.push(...cat.emojis));
        }
        emojisToRender = Array.from(new Set(emojisToRender));
    } else {
        const currentCat = EMOJI_CATEGORIES.find(c => c.id === activeEmojiCategory) || EMOJI_CATEGORIES[0];
        emojisToRender = currentCat.emojis;
    }

    gridContainer.innerHTML = emojisToRender.map(emoji => `
        <button type="button" class="emoji-picker-item" onclick="selectEmoji('${emoji}')" title="Chọn ${emoji}">
            ${emoji}
        </button>
    `).join('');
}

function selectEmoji(emoji) {
    if (currentEmojiTargetInputId) {
        const input = document.getElementById(currentEmojiTargetInputId);
        if (input) {
            input.value = emoji;
            input.classList.add('emoji-highlight');
            setTimeout(() => input.classList.remove('emoji-highlight'), 600);
        }
    }
    if (window.soundEngine) window.soundEngine.playSfx('pop');
    closeEmojiPicker();
}

function pickTargetEmoji(targetId, emoji) {
    const input = document.getElementById(targetId);
    if (input) {
        input.value = emoji;
        input.classList.add('emoji-highlight');
        setTimeout(() => input.classList.remove('emoji-highlight'), 600);
    }
    if (window.soundEngine) window.soundEngine.playSfx('pop');
}

function filterEmojis(text) {
    renderEmojiGrid(text);
}

window.openEmojiPicker = openEmojiPicker;
window.closeEmojiPicker = closeEmojiPicker;
window.switchEmojiCategory = switchEmojiCategory;
window.selectEmoji = selectEmoji;
window.pickTargetEmoji = pickTargetEmoji;
window.filterEmojis = filterEmojis;

// ==========================================
// 🤖 GEMINI AI KIỂM TRA CHÍNH TẢ & SINH PHIÊN ÂM IPA & TTS
// ==========================================

function speakCurrentNewWord() {
    const input = document.getElementById('newWordEn');
    const word = input ? input.value.trim() : '';
    if (word) {
        if (typeof speakWord === 'function') {
            speakWord(word);
        }
    } else {
        if (typeof showToast === 'function') {
            showToast('Vui lòng nhập từ tiếng Anh để nghe phát âm!', 'info');
        }
    }
}
window.speakCurrentNewWord = speakCurrentNewWord;

let lastCheckedWord = '';
let isAiChecking = false;

async function checkWordWithAI(isAuto = false) {
    const wordInput = document.getElementById('newWordEn');
    if (!wordInput) return;
    const word = wordInput.value.trim();

    if (!word) {
        if (!isAuto && typeof showToast === 'function') {
            showToast('Vui lòng nhập từ tiếng Anh cần AI kiểm tra!', 'warning');
        }
        return;
    }

    if (isAuto && word === lastCheckedWord) return;
    if (isAiChecking) return;

    isAiChecking = true;
    lastCheckedWord = word;

    const btn = document.getElementById('btnAiCheckWord');
    const feedbackBox = document.getElementById('aiWordFeedback');
    
    if (btn) {
        btn.classList.add('loading');
        btn.innerHTML = '<span>⏳ Đang kiểm tra...</span>';
    }

    try {
        const res = await fetch(`${API_BASE}/api/ai/check-word`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ word })
        });

        const json = await res.json();
        if (json.success && json.data) {
            const data = json.data;

            if (data.isCorrect) {
                const phoneticInput = document.getElementById('newWordPhonetic');
                if (phoneticInput && data.phonetic) {
                    phoneticInput.value = data.phonetic;
                    phoneticInput.classList.add('ai-highlight-field');
                    setTimeout(() => phoneticInput.classList.remove('ai-highlight-field'), 800);
                }

                const viInput = document.getElementById('newWordVi');
                if (viInput && !viInput.value.trim() && data.meaningVi) {
                    viInput.value = data.meaningVi;
                    viInput.classList.add('ai-highlight-field');
                    setTimeout(() => viInput.classList.remove('ai-highlight-field'), 800);
                }

                const exInput = document.getElementById('newWordExample');
                if (exInput && !exInput.value.trim() && data.example) {
                    exInput.value = data.example;
                }

                const emojiInput = document.getElementById('newWordEmoji');
                if (emojiInput && (emojiInput.value === '⭐' || !emojiInput.value) && data.emoji) {
                    emojiInput.value = data.emoji;
                }

                if (feedbackBox) {
                    feedbackBox.className = 'ai-word-feedback feedback-success';
                    feedbackBox.style.display = 'flex';
                    feedbackBox.innerHTML = `
                        <div class="fb-icon">✅</div>
                        <div class="fb-content">
                            <strong>Chính tả chính xác!</strong>
                            <span>Phiên âm: <code>${escapeAttrSafe(data.phonetic)}</code> ${json.source === 'gemini' ? '• 🤖 AI Gemini' : '• 📚 Từ điển chuẩn'}</span>
                        </div>
                    `;
                }

                if (window.soundEngine) window.soundEngine.playSfx('pop');
                if (!isAuto && typeof speakWord === 'function') {
                    setTimeout(() => speakWord(word), 250);
                }
            } else {
                if (feedbackBox) {
                    feedbackBox.className = 'ai-word-feedback feedback-warning';
                    feedbackBox.style.display = 'flex';
                    const safeCorrect = escapeJsArg(data.correctedWord);
                    const safePhonetic = escapeJsArg(data.phonetic || '');
                    const safeMeaning = escapeJsArg(data.meaningVi || '');
                    const safeExample = escapeJsArg(data.example || '');
                    const safeEmoji = escapeJsArg(data.emoji || '⭐');
                    const safeRawWord = escapeJsArg(word);
                    const safeRawPhonetic = escapeJsArg(data.rawPhonetic || '');

                    feedbackBox.innerHTML = `
                        <div class="fb-icon">⚠️</div>
                        <div class="fb-content">
                            <div><strong>Có thể bạn viết sai chính tả!</strong></div>
                            <div class="fb-sub">Gợi ý từ đúng: <strong>"${escapeAttrSafe(data.correctedWord)}"</strong> <code>${escapeAttrSafe(data.phonetic || '')}</code></div>
                            <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px;">
                                <button type="button" class="btn-apply-suggestion" onclick="applyAiSuggestion('${safeCorrect}', '${safePhonetic}', '${safeMeaning}', '${safeExample}', '${safeEmoji}')">
                                    👉 Đổi thành "${escapeAttrSafe(data.correctedWord)}"
                                </button>
                                <button type="button" class="btn-xs btn-outline" onclick="keepOriginalAiWord('${safeRawWord}', '${safeRawPhonetic}')">
                                    Giữ nguyên "${escapeAttrSafe(word)}"
                                </button>
                            </div>
                        </div>
                    `;
                }
                if (window.soundEngine) window.soundEngine.playSfx('click');
            }
        }
    } catch (err) {
        console.error('Lỗi khi gọi AI check-word:', err);
    } finally {
        isAiChecking = false;
        if (btn) {
            btn.classList.remove('loading');
            btn.innerHTML = '<span>✨ AI Gemini</span>';
        }
    }
}
window.checkWordWithAI = checkWordWithAI;

function keepOriginalAiWord(rawWord, rawPhonetic) {
    const phoneticInput = document.getElementById('newWordPhonetic');
    const feedbackBox = document.getElementById('aiWordFeedback');
    if (phoneticInput && rawPhonetic && !phoneticInput.value.trim()) {
        phoneticInput.value = rawPhonetic;
    }
    if (feedbackBox) {
        feedbackBox.className = 'ai-word-feedback feedback-success';
        feedbackBox.innerHTML = `
            <div class="fb-icon">✅</div>
            <div class="fb-content">
                <strong>Giữ nguyên từ "${escapeAttrSafe(rawWord)}"</strong>
                ${rawPhonetic ? `<span>Phiên âm tự động: <code>${escapeAttrSafe(rawPhonetic)}</code></span>` : ''}
            </div>
        `;
    }
}
window.keepOriginalAiWord = keepOriginalAiWord;

function handleAutoAiCheck() {
    setTimeout(() => {
        const input = document.getElementById('newWordEn');
        if (input && input.value.trim().length >= 2) {
            checkWordWithAI(true);
        }
    }, 150);
}
window.handleAutoAiCheck = handleAutoAiCheck;

function applyAiSuggestion(correctedWord, phonetic, meaning, example, emoji) {
    const wordInput = document.getElementById('newWordEn');
    const phoneticInput = document.getElementById('newWordPhonetic');
    const viInput = document.getElementById('newWordVi');
    const exInput = document.getElementById('newWordExample');
    const emojiInput = document.getElementById('newWordEmoji');
    const feedbackBox = document.getElementById('aiWordFeedback');

    if (wordInput) wordInput.value = correctedWord;
    lastCheckedWord = correctedWord;
    if (phoneticInput && phonetic) phoneticInput.value = phonetic;
    if (viInput && meaning && !viInput.value.trim()) viInput.value = meaning;
    if (exInput && example && !exInput.value.trim()) exInput.value = example;
    if (emojiInput && emoji) emojiInput.value = emoji;

    if (feedbackBox) {
        feedbackBox.className = 'ai-word-feedback feedback-success';
        feedbackBox.innerHTML = `
            <div class="fb-icon">✅</div>
            <div class="fb-content">
                <strong>Đã sửa thành "${escapeAttrSafe(correctedWord)}"!</strong>
                <span>Phiên âm: <code>${escapeAttrSafe(phonetic)}</code></span>
            </div>
        `;
    }

    if (window.soundEngine) window.soundEngine.playSfx('pop');
    if (typeof speakWord === 'function') speakWord(correctedWord);
}
window.applyAiSuggestion = applyAiSuggestion;

// ===== Modal Cài Đặt Gemini AI API Key =====
async function openAiSettingsModal() {
    const modal = document.getElementById('modalAiSettings');
    if (modal) {
        modal.classList.add('show');
        await checkAiConfigStatus();
    }
}
window.openAiSettingsModal = openAiSettingsModal;

function closeAiSettingsModal() {
    const modal = document.getElementById('modalAiSettings');
    if (modal) modal.classList.remove('show');
}
window.closeAiSettingsModal = closeAiSettingsModal;

async function checkAiConfigStatus() {
    const iconEl = document.getElementById('aiStatusIcon');
    const textEl = document.getElementById('aiStatusText');
    const box = document.getElementById('aiConfigStatusBox');

    try {
        const res = await fetch(`${API_BASE}/api/ai/config`);
        const json = await res.json();
        if (json.hasGeminiKey) {
            if (iconEl) iconEl.textContent = '🟢';
            if (textEl) textEl.textContent = 'Đã kết nối với Google Gemini AI';
            if (box) box.className = 'ai-status-box status-active';
        } else {
            if (iconEl) iconEl.textContent = '🟡';
            if (textEl) textEl.textContent = 'Đang dùng Từ điển Phiên âm IPA chuẩn tích hợp sẵn (Chưa cấu hình khóa AIza...)';
            if (box) box.className = 'ai-status-box status-pending';
        }
    } catch (e) {
        if (iconEl) iconEl.textContent = '⚪';
        if (textEl) textEl.textContent = 'Không thể kiểm tra trạng thái AI';
    }
}

async function saveGeminiApiKey() {
    const input = document.getElementById('geminiApiKeyInput');
    const apiKey = input ? input.value.trim() : '';
    if (!apiKey) {
        showToast('Vui lòng nhập API Key!', 'warning');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/ai/set-key`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey })
        });
        const json = await res.json();
        if (json.success) {
            showToast('✅ Đã lưu Google Gemini API Key thành công!', 'success');
            if (input) input.value = '';
            await checkAiConfigStatus();
            closeAiSettingsModal();
        } else {
            showToast(json.message || 'Lỗi khi lưu key', 'error');
        }
    } catch (e) {
        showToast('Lỗi máy chủ khi lưu key!', 'error');
    }
}
window.saveGeminiApiKey = saveGeminiApiKey;
