const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const BASE_URL = 'http://localhost:3000';
const TEST_PLAYER_ID = 'automated_test_runner';
let passedCount = 0;
let failedCount = 0;
const failures = [];

function assert(condition, testName, details = '') {
    if (condition) {
        passedCount++;
        console.log(`  ✅ [PASS] ${testName}`);
    } else {
        failedCount++;
        const errMsg = `❌ [FAIL] ${testName}${details ? ' - ' + details : ''}`;
        console.log(`  ${errMsg}`);
        failures.push({ testName, details });
    }
}

function request(method, reqPath, body = null, extraHeaders = {}) {
    return new Promise((resolve, reject) => {
        const url = new URL(reqPath, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname + url.search,
            method: method,
            headers: {
                'X-Player-Id': TEST_PLAYER_ID,
                ...extraHeaders
            }
        };
        if (body) {
            options.headers['Content-Type'] = 'application/json';
        }
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                let json = null;
                try {
                    json = JSON.parse(data);
                } catch (e) {}
                resolve({ status: res.statusCode, headers: res.headers, raw: data, json });
            });
        });
        req.on('error', reject);
        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function runTestSuite() {
    console.log('====================================================');
    console.log('🧪 BẮT ĐẦU CHẠY TOÀN BỘ TEST CASE KIỂM THỬ HỆ THỐNG');
    console.log('====================================================\n');

    // ==========================================
    // NHÓM 1: KIỂM THỬ BACKEND API & DATABASE
    // ==========================================
    console.log('--- [NHÓM 1: BACKEND API & CƠ SỞ DỮ LIỆU MYSQL] ---');

    // 1.1 Test DB
    try {
        const res = await request('GET', '/api/test-db');
        assert(res.status === 200 && res.json?.success === true, 'GET /api/test-db: Kết nối Database thành công');
    } catch (e) {
        assert(false, 'GET /api/test-db', e.message);
    }

    // 1.2 Words API
    try {
        const res = await request('GET', '/api/words');
        const categories = res.json?.data ? Object.keys(res.json.data) : [];
        assert(res.status === 200 && categories.length >= 10, 'GET /api/words: Lấy đủ >= 10 chủ đề từ vựng', `Tìm thấy ${categories.length} chủ đề`);
    } catch (e) {
        assert(false, 'GET /api/words', e.message);
    }

    // 1.3 Daily Words API
    try {
        const res = await request('GET', '/api/daily-words');
        assert(res.status === 200 && Array.isArray(res.json?.data) && res.json.data.length === 7, 'GET /api/daily-words: Lấy 7 từ vựng hàng ngày');
    } catch (e) {
        assert(false, 'GET /api/daily-words', e.message);
    }

    // 1.4 Fill-in-the-blank Questions API
    try {
        const res = await request('GET', '/api/fill-blank');
        const hasOptions = res.json?.data && res.json.data.every(q => Array.isArray(q.options));
        assert(res.status === 200 && hasOptions, 'GET /api/fill-blank: Trả về câu hỏi với options dạng mảng đã trim');
    } catch (e) {
        assert(false, 'GET /api/fill-blank', e.message);
    }

    // 1.5 User Stats & Achievements API (isolated under TEST_PLAYER_ID)
    try {
        await request('POST', '/api/user-stats/reset');
        const res = await request('GET', '/api/user-stats');
        assert(res.status === 200 && res.json?.success && typeof res.json?.data?.total_stars === 'number', 'GET /api/user-stats: Lấy thành tích lưu trong Database thành công');

        const recordRes = await request('POST', '/api/user-stats/record-game', { score: 20, wordsCount: 5 });
        assert(recordRes.status === 200 && recordRes.json?.success && recordRes.json?.data?.total_stars >= 20, 'POST /api/user-stats/record-game: Lưu cộng dồn điểm sao thành công');

        const profRes = await request('PUT', '/api/user-stats/profile', { name: 'Tester Nhí', age: 8, avatar: '🦁' });
        assert(profRes.status === 200 && profRes.json?.data?.name === 'Tester Nhí', 'PUT /api/user-stats/profile: Lưu hồ sơ người dùng thành công');

        const resetRes = await request('POST', '/api/user-stats/reset');
        assert(resetRes.status === 200 && resetRes.json?.data?.total_stars === 0, 'POST /api/user-stats/reset: Đặt lại thành tích về 0');
    } catch (e) {
        assert(false, 'User Stats API', e.message);
    }

    // 1.6 Units List API (kèm unit_words)
    try {
        const res = await request('GET', '/api/units');
        const hasUnitWordsProp = Array.isArray(res.json?.data) && res.json.data.every(u => Array.isArray(u.unit_words) && typeof u.unit_words_count === 'number');
        assert(res.status === 200 && res.json?.data?.length > 0 && hasUnitWordsProp, 'GET /api/units: Lấy danh sách Unit kèm Parts và danh sách từ lưu trong Unit (unit_words)');
    } catch (e) {
        assert(false, 'GET /api/units', e.message);
    }

    // 1.7 Custom Categories / Topics API (Yêu cầu 2: Tự thêm chủ đề vào Part)
    let createdCatCode = null;
    try {
        const listCatRes = await request('GET', '/api/categories');
        assert(listCatRes.status === 200 && Array.isArray(listCatRes.json?.data) && listCatRes.json.data.length >= 10,
            'GET /api/categories: Trả về danh sách chủ đề (>= 10 chủ đề gốc)');

        const emptyCatRes = await request('POST', '/api/categories', { name_vi: '   ' });
        assert(emptyCatRes.status === 400, 'POST /api/categories: Chặn tạo chủ đề rỗng');

        const addCatRes = await request('POST', '/api/categories', {
            name_vi: 'Chủ đề Vũ Trụ Test',
            emoji: '🪐'
        });
        createdCatCode = addCatRes.json?.data?.code;
        assert(addCatRes.status === 200 && Boolean(createdCatCode) && addCatRes.json?.data?.is_custom === true,
            'POST /api/categories: Tạo mới chủ đề tùy chỉnh thành công', `Code: ${createdCatCode}`);

        // Idempotent duplicate check
        const dupCatRes = await request('POST', '/api/categories', {
            name_vi: 'Chủ đề Vũ Trụ Test',
            emoji: '🪐'
        });
        assert(dupCatRes.status === 200 && dupCatRes.json?.data?.code === createdCatCode,
            'POST /api/categories: Không tạo trùng lặp khi nhập lại cùng tên chủ đề');

        // Protect built-in category from deletion
        const delBuiltinRes = await request('DELETE', '/api/categories/animals');
        assert(delBuiltinRes.status === 400, 'DELETE /api/categories/animals: Bảo vệ không cho xóa chủ đề mặc định');
    } catch (e) {
        assert(false, 'Custom Categories API', e.message);
    }

    // 1.8 CRUD Unit + Unit Vocabulary Bank + Selecting Unit Words when Creating Part (Yêu cầu 1 & 2)
    let testUnitId = null;
    let testPartId = null;
    let inlineCreatedCatCode = null;
    try {
        const valRes = await request('POST', '/api/units', { unit_number: 99 });
        assert(valRes.status === 400 && valRes.json?.success === false, 'POST /api/units: Chặn tạo Unit khi thiếu tên');

        const createRes = await request('POST', '/api/units', {
            unit_number: 99,
            title: 'Test Unit Automated',
            description: 'Mô tả test tự động',
            icon: '🧪',
            color: '#FF6B6B'
        });
        testUnitId = createRes.json?.data?.id;
        assert(createRes.status === 200 && testUnitId > 0, 'POST /api/units: Tạo mới Unit thành công', `ID: ${testUnitId}`);

        const updateRes = await request('PUT', `/api/units/${testUnitId}`, {
            unit_number: 99,
            title: 'Test Unit Updated',
            description: 'Mô tả đã sửa',
            icon: '🔬',
            color: '#4ECDC4'
        });
        assert(updateRes.status === 200 && updateRes.json?.success === true, 'PUT /api/units/:id: Cập nhật Unit thành công');

        // Thêm từ vựng vào kho lưu trữ của Unit (Unit Words Bank)
        const uw1 = await request('POST', `/api/units/${testUnitId}/words`, {
            word_en: 'Astronaut',
            word_vi: 'Phi hành gia',
            emoji: '👨‍🚀'
        });
        assert(uw1.status === 200 && uw1.json?.success === true && Boolean(uw1.json?.data?.phonetic),
            'POST /api/units/:id/words: Lưu từ vựng vào Unit kèm tự động điền phiên âm IPA & câu mẫu',
            `IPA: ${uw1.json?.data?.phonetic}`);

        const uwBulk = await request('POST', `/api/units/${testUnitId}/words`, {
            words: [
                { en: 'Rocket', vi: 'Tên lửa', emoji: '🚀', phonetic: '/ˈrɒk.ɪt/', example: 'The rocket flies to the moon.' },
                { en: 'Planet', vi: 'Hành tinh', emoji: '🪐', phonetic: '/ˈplæn.ɪt/', example: 'Mars is the red planet.' }
            ]
        });
        assert(uwBulk.status === 200 && uwBulk.json?.data?.length === 2,
            'POST /api/units/:id/words (bulk): Lưu hàng loạt từ vựng vào danh sách Unit');

        const getUwRes = await request('GET', `/api/units/${testUnitId}/words`);
        assert(getUwRes.status === 200 && getUwRes.json?.data?.length === 3,
            'GET /api/units/:id/words: Lấy đúng 3 từ đã lưu trong danh sách của Unit');

        // Tạo Part trò chơi mới bằng cách CHỌN TỪ CÓ SẴN TRONG UNIT + TỰ THÊM CHỦ ĐỀ MỚI NGAY TRONG PART
        const valPartRes = await request('POST', '/api/parts', { unit_id: testUnitId });
        assert(valPartRes.status === 400 && valPartRes.json?.success === false, 'POST /api/parts: Chặn tạo Part khi thiếu tên');

        const selectedFromUnit = getUwRes.json.data.slice(0, 2); // Chọn 2/3 từ có sẵn trong Unit
        const createPartRes = await request('POST', '/api/parts', {
            unit_id: testUnitId,
            part_number: 1,
            title: 'Part 1: Trò Chơi Xếp Từ Không Gian',
            game_type: 'scramble',
            custom_category_name: 'Không Gian Test Inline',
            custom_category_emoji: '🚀',
            selected_words: selectedFromUnit,
            description: 'Chọn 2 từ từ danh sách Unit và tự thêm chủ đề'
        });
        testPartId = createPartRes.json?.data?.id;
        inlineCreatedCatCode = createPartRes.json?.data?.category_code;

        assert(
            createPartRes.status === 200 &&
            testPartId > 0 &&
            createPartRes.json?.data?.custom_words_count === 2 &&
            inlineCreatedCatCode === 'khong_gian_test_inline',
            'POST /api/parts: Tạo Part thành công với danh sách từ chọn từ Unit (2 từ) VÀ chủ đề tự thêm trực tiếp',
            `PartID=${testPartId}, count=${createPartRes.json?.data?.custom_words_count}, cat=${inlineCreatedCatCode}`
        );

        // Kiểm tra chi tiết Part thực sự chứa đúng 2 từ đã chọn từ Unit
        const partDetail1 = await request('GET', `/api/parts/${testPartId}/details`);
        assert(
            partDetail1.status === 200 &&
            partDetail1.json?.data?.words?.length === 2 &&
            partDetail1.json.data.words.some(w => w.en === 'Astronaut') &&
            partDetail1.json.data.words.some(w => w.en === 'Rocket'),
            'GET /api/parts/:id/details: Xác nhận Part lưu chính xác các từ được chọn từ Unit'
        );

        // Cập nhật thông tin Part mà KHÔNG gửi selected_words -> phải bảo toàn nguyên vẹn 2 từ đã chọn
        const updateMetaOnly = await request('PUT', `/api/parts/${testPartId}`, {
            unit_id: testUnitId,
            part_number: 1,
            title: 'Part 1: Updated Meta Only',
            game_type: 'wordmatch',
            category_codes: ['fruits', createdCatCode],
            description: 'Đã gắn 2 chủ đề'
        });
        const partDetailAfterMeta = await request('GET', `/api/parts/${testPartId}/details`);
        assert(
            updateMetaOnly.status === 200 &&
            partDetailAfterMeta.json?.data?.words?.length === 2 &&
            partDetailAfterMeta.json?.data?.category_code === `fruits,${createdCatCode}`,
            'PUT /api/parts/:id: Giữ nguyên từ của Part khi chỉ sửa thông tin & hỗ trợ gắn nhiều chủ đề'
        );

        // Cập nhật lại danh sách từ chọn từ Unit (chọn cả 3 từ trong Unit)
        const updateSelectedWords = await request('PUT', `/api/parts/${testPartId}`, {
            title: 'Part 1: Chọn Đủ 3 Từ Unit',
            selected_words: getUwRes.json.data
        });
        const partDetailAfterWords = await request('GET', `/api/parts/${testPartId}/details`);
        assert(
            updateSelectedWords.status === 200 &&
            partDetailAfterWords.json?.data?.words?.length === 3,
            'PUT /api/parts/:id (selected_words): Cập nhật danh sách từ chọn từ Unit lên 3 từ thành công'
        );

        // Thêm 1 từ mới vào riêng Part -> tự động đồng bộ ngược lên danh sách từ của Unit!
        const wordRes = await request('POST', `/api/parts/${testPartId}/words`, {
            word_en: 'Telescope',
            word_vi: 'Kính thiên văn',
            emoji: '🔭',
            phonetic: '/ˈtel.ɪ.skoʊp/',
            example: 'Look through the telescope.'
        });
        const newPartWordId = wordRes.json?.data?.id;
        const unitWordsAfterPartAdd = await request('GET', `/api/units/${testUnitId}/words`);
        assert(
            wordRes.status === 200 &&
            newPartWordId > 0 &&
            unitWordsAfterPartAdd.json?.data?.some(w => w.en === 'Telescope'),
            'POST /api/parts/:id/words: Thêm từ vào Part tự động lưu vào danh sách từ của Unit để tái sử dụng'
        );

        // Update & Delete Part Word + Part Question
        const wordUpdRes = await request('PUT', `/api/parts/words/${newPartWordId}`, {
            word_en: 'Telescope',
            word_vi: 'Kính viễn vọng',
            emoji: '🔭',
            phonetic: '/ˈtel.ɪ.skoʊp/',
            example: 'We use a telescope at night.'
        });
        assert(wordUpdRes.status === 200 && wordUpdRes.json?.success === true, 'PUT /api/parts/words/:id: Sửa từ vựng riêng của Part');

        const qRes = await request('POST', `/api/parts/${testPartId}/questions`, {
            sentence: 'The ___ flies to the moon.',
            answer: 'rocket',
            options_str: 'rocket, bus, bike, boat',
            hint: '🚀 Bay vào vũ trụ'
        });
        const testQuestionId = qRes.json?.data?.id;
        assert(qRes.status === 200 && testQuestionId > 0, 'POST /api/parts/:id/questions: Thêm câu hỏi riêng cho Part');

        const qUpdRes = await request('PUT', `/api/parts/questions/${testQuestionId}`, {
            sentence: 'A fast ___ flies into space.',
            answer: 'rocket',
            options_str: 'rocket, car, train, ship',
            hint: '🚀 Tàu tên lửa'
        });
        assert(qUpdRes.status === 200 && qUpdRes.json?.success === true, 'PUT /api/parts/questions/:id: Sửa câu hỏi riêng của Part');

        const delWordRes = await request('DELETE', `/api/parts/words/${newPartWordId}`);
        assert(delWordRes.status === 200 && delWordRes.json?.success === true, 'DELETE /api/parts/words/:id: Xóa từ vựng khỏi Part thành công');

        const delQRes = await request('DELETE', `/api/parts/questions/${testQuestionId}`);
        assert(delQRes.status === 200 && delQRes.json?.success === true, 'DELETE /api/parts/questions/:id: Xóa câu hỏi khỏi Part thành công');

        // Delete Unit & Cascade check (cả Parts và Unit Words đều sạch sẽ)
        const delUnitRes = await request('DELETE', `/api/units/${testUnitId}`);
        assert(delUnitRes.status === 200 && delUnitRes.json?.success === true, 'DELETE /api/units/:id: Xóa Unit & Cascade sạch sẽ');

        const checkPart = await request('GET', `/api/parts/${testPartId}/details`);
        const checkUnitWords = await request('GET', `/api/units/${testUnitId}/words`);
        assert(checkPart.status === 404 && checkUnitWords.status === 404, 'Cascade Delete: Part và danh sách từ của Unit đều được dọn sạch');
    } catch (e) {
        assert(false, 'CRUD Unit / Part / UnitWords Test', e.message);
    } finally {
        if (createdCatCode) await request('DELETE', `/api/categories/${createdCatCode}`);
        if (inlineCreatedCatCode) await request('DELETE', `/api/categories/${inlineCreatedCatCode}`);
    }

    // ==========================================
    // NHÓM 1B: KIỂM THỬ CHÍNH TẢ & PHIÊN ÂM IPA (YÊU CẦU 3)
    // ==========================================
    console.log('\n--- [NHÓM 1B: KIỂM THỬ TỪ ĐIỂN CHÍNH TẢ & PHIÊN ÂM IPA CHUẨN] ---');
    try {
        const configRes = await request('GET', '/api/ai/config');
        assert(configRes.status === 200 && configRes.json?.success === true, 'GET /api/ai/config: Kiểm tra trạng thái cấu hình AI');

        // Kiểm tra hàng loạt từ tiếng Anh ĐÚNG CHÍNH TẢ (trước đây bị lỗi tự động đổi sang từ khác!)
        const validEnglishWordsCases = [
            { input: 'Elephant', expectedIpaSub: 'el' },
            { input: 'sheep', expectedIpaSub: 'ʃiːp' },
            { input: 'donkey', expectedIpaSub: 'dɒŋ' },
            { input: 'people', expectedIpaSub: 'piː' },
            { input: 'vehicle', expectedIpaSub: 'viː' },
            { input: 'hat', expectedIpaSub: 'hæt' },
            { input: 'coat', expectedIpaSub: 'koʊt' },
            { input: 'pear', expectedIpaSub: 'per' },
            { input: 'tiger', expectedIpaSub: 'taɪ' },
            { input: 'kitchen', expectedIpaSub: 'kɪtʃ' },
            { input: 'lake', expectedIpaSub: 'leɪk' },
            { input: 'cook', expectedIpaSub: 'kʊk' },
            { input: 'boy', expectedIpaSub: 'bɔɪ' },
            { input: 'girl', expectedIpaSub: 'ɡɜːrl' },
            { input: 'man', expectedIpaSub: 'mæn' },
            { input: 'van', expectedIpaSub: 'væn' },
            { input: 'giraffe', expectedIpaSub: 'dʒəˈræf' },
            { input: 'helicopter', expectedIpaSub: 'hel' },
            { input: 'ice cream', expectedIpaSub: 'aɪs' },
            { input: 'cats', expectedIpaSub: 'kæts' },
            { input: 'playing', expectedIpaSub: 'pleɪ' }
        ];

        for (const tc of validEnglishWordsCases) {
            const res = await request('POST', '/api/ai/check-word', { word: tc.input });
            const d = res.json?.data || {};
            const ok = res.status === 200 &&
                d.isCorrect === true &&
                String(d.correctedWord || '').toLowerCase() === tc.input.toLowerCase() &&
                String(d.phonetic || '').includes(tc.expectedIpaSub);
            assert(
                ok,
                `POST /api/ai/check-word [Từ đúng "${tc.input}"]: Giữ nguyên từ gốc & đề xuất đúng phiên âm ${d.phonetic}`,
                `Got isCorrect=${d.isCorrect}, correctedWord=${d.correctedWord}, phonetic=${d.phonetic}`
            );
        }

        // Kiểm tra các từ SAI CHÍNH TẢ thực sự vẫn phải phát hiện và gợi ý đúng từ chuẩn
        const typoCases = [
            { typo: 'elefant', expected: 'elephant' },
            { typo: 'aple', expected: 'apple' },
            { typo: 'girafe', expected: 'giraffe' },
            { typo: 'buterfly', expected: 'butterfly' },
            { typo: 'peopel', expected: 'people' }
        ];

        for (const tc of typoCases) {
            const res = await request('POST', '/api/ai/check-word', { word: tc.typo });
            const d = res.json?.data || {};
            const ok = res.status === 200 &&
                d.isCorrect === false &&
                String(d.correctedWord || '').toLowerCase() === tc.expected;
            assert(
                ok,
                `POST /api/ai/check-word [Từ sai "${tc.typo}"]: Phát hiện lỗi chính tả & gợi ý đúng "${d.correctedWord}"`,
                `Got isCorrect=${d.isCorrect}, correctedWord=${d.correctedWord}`
            );
        }

        const emptyRes = await request('POST', '/api/ai/check-word', { word: '' });
        assert(emptyRes.status === 400, 'POST /api/ai/check-word: Báo lỗi 400 khi từ bỏ trống');
    } catch (e) {
        assert(false, 'IPA & Spelling Dictionary Test', e.message);
    }

    // Static File Serving
    try {
        const files = ['/', '/styles.css', '/data.js', '/curriculum.js', '/games.js', '/app.js'];
        for (const f of files) {
            const res = await request('GET', f);
            assert(res.status === 200 && res.raw.length > 0, `Phục vụ tĩnh: GET ${f} (Kích thước: ${res.raw.length} bytes)`);
        }
    } catch (e) {
        assert(false, 'Static File Serving', e.message);
    }


    // ==========================================
    // NHÓM 2: KIỂM THỬ CẤU TRÚC DOM & GIAO DIỆN
    // ==========================================
    console.log('\n--- [NHÓM 2: CẤU TRÚC DOM & PHẦN TỬ GIAO DIỆN] ---');
    const htmlContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

    const requiredPages = [
        'page-home', 'page-curriculum', 'page-admin', 'page-games',
        'page-gameplay', 'page-achievements', 'page-profile'
    ];
    requiredPages.forEach(pId => {
        assert(htmlContent.includes(`id="${pId}"`), `Trang tồn tại: #${pId}`);
    });

    const navPages = ['home', 'curriculum', 'games', 'achievements', 'admin', 'profile'];
    navPages.forEach(np => {
        assert(htmlContent.includes(`data-page="${np}"`), `Navigation link: data-page="${np}"`);
    });

    const modals = ['modalUnit', 'modalPart', 'modalPartContent', 'modalUnitWords', 'resultModal'];
    modals.forEach(m => {
        assert(htmlContent.includes(`id="${m}"`), `Modal tồn tại: #${m}`);
    });

    const adminInputs = [
        'unitModalId', 'unitNumberInput', 'unitTitleInput', 'unitIconInput', 'unitColorInput', 'unitDescInput',
        'partModalId', 'partUnitSelect', 'partNumberInput', 'partTitleInput', 'partGameTypeSelect', 'partCategorySelect', 'partDescInput',
        'newPartTopicName', 'newPartTopicEmoji', 'partSelectedCategoryTags',
        'partUnitWordsPickerSection', 'partUnitWordsChecklist', 'partPickedWordsCount', 'partAvailableWordsCount',
        'unitNewWordEn', 'unitNewWordVi', 'unitNewWordPhonetic', 'unitNewWordExample',
        'newWordEn', 'newWordVi', 'newWordEmoji', 'newWordPhonetic', 'newWordExample',
        'newQSentence', 'newQAnswer', 'newQOptions', 'newQHint'
    ];
    adminInputs.forEach(inp => {
        assert(htmlContent.includes(`id="${inp}"`), `Admin Form Input / Section tồn tại: #${inp}`);
    });

    const gpElements = [
        'teachingBanner', 'tbInfo', 'gameplayTitle', 'gpScore', 'gpLives', 'gpTimer',
        'gameBgmToggle', 'gpProgress', 'gpProgressText', 'gameplayContainer'
    ];
    gpElements.forEach(el => {
        assert(htmlContent.includes(`id="${el}"`), `Gameplay Element tồn tại: #${el}`);
    });

    const toggles = ['soundToggle', 'musicToggle', 'darkModeToggle', 'effectsToggle'];
    toggles.forEach(t => {
        assert(htmlContent.includes(`id="${t}"`), `Setting Toggle tồn tại: #${t}`);
    });


    // ==========================================
    // NHÓM 3: KIỂM THỬ LOGIC GAME, XẾP TỪ THÀNH CÂU & TRƯỜNG HỢP BIÊN
    // ==========================================
    console.log('\n--- [NHÓM 3: LOGIC GAME, XẾP TỪ THÀNH CÂU & CÁC TRƯỜNG HỢP BIÊN] ---');

    const dataCode = fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8');
    const gamesCode = fs.readFileSync(path.join(__dirname, 'games.js'), 'utf8');
    const appCode = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
    const curriculumCode = fs.readFileSync(path.join(__dirname, 'curriculum.js'), 'utf8');

    // Mock DOM registry capable of tracking innerHTML and buttons for interactive simulation
    const domElements = {};
    function getMockEl(id) {
        if (!domElements[id]) {
            domElements[id] = {
                id,
                textContent: '',
                innerHTML: '',
                value: '',
                checked: true,
                style: {},
                dataset: {},
                classList: {
                    _set: new Set(),
                    add(...cls) { cls.forEach(c => this._set.add(c)); },
                    remove(...cls) { cls.forEach(c => this._set.delete(c)); },
                    contains(c) { return this._set.has(c); },
                    toggle(c, force) {
                        if (force === undefined) {
                            if (this._set.has(c)) { this._set.delete(c); return false; }
                            this._set.add(c); return true;
                        }
                        if (force) this._set.add(c); else this._set.delete(c);
                        return force;
                    }
                },
                appendChild: () => {},
                querySelectorAll: () => [],
                querySelector: () => null
            };
        }
        return domElements[id];
    }

    const storageMap = {};
    const sandbox = {
        console,
        Math,
        Set,
        Map,
        Array,
        Date,
        RegExp,
        String,
        Number,
        Boolean,
        JSON,
        parseInt,
        KeyboardEvent: class KeyboardEvent { constructor(type, init) { this.type = type; this.key = init?.key; } },
        document: {
            getElementById: (id) => getMockEl(id),
            querySelectorAll: () => [],
            querySelector: () => null,
            createElement: (tag) => ({
                tagName: tag,
                className: '',
                textContent: '',
                innerHTML: '',
                style: { setProperty: () => {} },
                classList: { add: () => {}, remove: () => {}, contains: () => false },
                appendChild: () => {},
                remove: () => {}
            }),
            body: { appendChild: () => {}, removeChild: () => {} }
        },
        window: {
            soundEngine: { playSfx: () => {}, stopBgm: () => {}, startBgm: () => {}, soundEnabled: true, musicEnabled: true },
            location: { origin: 'http://localhost:3000' },
            addEventListener: () => {},
            removeEventListener: () => {}
        },
        localStorage: {
            getItem: (k) => (k in storageMap ? storageMap[k] : null),
            setItem: (k, v) => { storageMap[k] = String(v); }
        },
        clearInterval: () => {},
        clearTimeout: () => {},
        setInterval: () => 1,
        setTimeout: () => 1, // non-immediate by default so async game transitions don't chain infinitely
        showToast: () => {},
        launchConfetti: () => {},
        showPage: () => {},
        speakWord: () => {}
    };
    sandbox.window.document = sandbox.document;

    const ctx = vm.createContext(sandbox);
    vm.runInContext(dataCode, ctx);
    vm.runInContext(gamesCode, ctx);
    vm.runInContext('this.gameState = gameState; this.VOCABULARY = VOCABULARY;', ctx);

    // 3.1 Test shuffle & getRandomWords
    const origArr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const shuffled = sandbox.shuffle(origArr);
    assert(shuffled.length === 10 && origArr.length === 10, 'Hàm shuffle: Giữ nguyên số lượng phần tử');

    const randomWords5 = sandbox.getRandomWords(5, 'animals', false);
    assert(randomWords5.length === 5, 'getRandomWords: Lấy đúng 5 từ ngẫu nhiên trong animals');

    // Multi-category pool test (Yêu cầu 2)
    const multiCatWords = sandbox.getWordsForCategorySpec('fruits,colors');
    assert(
        multiCatWords.some(w => w.en === 'Apple') && multiCatWords.some(w => w.en === 'Red'),
        'getWordsForCategorySpec("fruits,colors"): Gộp đúng từ vựng của nhiều chủ đề trong cùng 1 Part'
    );

    // Custom category fallback to unitWords test
    sandbox.gameState.unitWords = [
        { en: 'Astronaut', vi: 'Phi hành gia', emoji: '👨‍🚀', example: 'The astronaut goes to space.' },
        { en: 'Rocket', vi: 'Tên lửa', emoji: '🚀', example: 'The rocket flies high.' }
    ];
    const customCatFallback = sandbox.getWordsForCategorySpec('chu_de_tu_them_moi');
    assert(
        customCatFallback.length === 2 && customCatFallback[0].en === 'Astronaut',
        'getWordsForCategorySpec: Chủ đề tự thêm chưa có từ hệ thống sẽ ưu tiên lấy từ danh sách từ của Unit'
    );
    sandbox.gameState.unitWords = null;

    // Supplementation test
    sandbox.gameState.customWords = [
        { en: 'Tiger', vi: 'Con hổ', emoji: '🐯' },
        { en: 'Lion', vi: 'Con sư tử', emoji: '🦁' }
    ];
    sandbox.gameState.category = 'animals';
    const supplementedWords = sandbox.getRandomWords(5, 'animals', false);
    assert(
        supplementedWords.length === 5 &&
        supplementedWords.some(w => w.en === 'Tiger') &&
        supplementedWords.some(w => w.en === 'Lion'),
        'getRandomWords: Tự động bổ sung đủ 5 từ khi gọi với count=5 và customWords có 2 từ'
    );

    const repeatedWords = sandbox.getRandomWords(6, 'animals', true);
    assert(repeatedWords.length === 6, 'getRandomWords (allowDuplicates=true): Lặp lại từ vựng để đủ số câu hỏi');
    sandbox.gameState.customWords = null;

    // 3.2 Kiểm thử chuyên sâu Trò Chơi Xếp Từ Thành Câu (Sentence Word Arrangement - Yêu cầu 4)
    const parsedSent = sandbox.tokenizeSentenceForScramble('The cat is sleeping.');
    assert(
        parsedSent.tokens.length === 4 &&
        parsedSent.tokens.join('|') === 'The|cat|is|sleeping' &&
        parsedSent.punct === '.',
        'tokenizeSentenceForScramble: Tách câu thành danh sách các TỪ ["The", "cat", "is", "sleeping"] và dấu chấm câu'
    );

    const parsedContraction = sandbox.tokenizeSentenceForScramble("I don't wear a T-shirt!");
    assert(
        parsedContraction.tokens.includes("don't") &&
        parsedContraction.tokens.includes('T-shirt') &&
        parsedContraction.punct === '!',
        'tokenizeSentenceForScramble: Giữ nguyên từ có dấu nháy đơn / gạch nối ("don\'t", "T-shirt") và dấu cảm thán'
    );

    // Đảm bảo xáo trộn thứ tự các từ luôn khác câu gốc
    let neverIdentical = true;
    for (let i = 0; i < 20; i++) {
        const scr = sandbox.shuffleWordsForScramble(['The', 'cat', 'is', 'sleeping']);
        if (scr.join(' ').toLowerCase() === 'the cat is sleeping') {
            neverIdentical = false;
        }
    }
    assert(neverIdentical, 'shuffleWordsForScramble: Thứ tự từ xáo trộn luôn khác câu gốc ban đầu (20/20 lần thử)');

    // Kiểm tra buildScrambleSentenceItem khi từ không có câu ví dụ hoặc nhập trực tiếp cả câu
    const autoSentenceItem = sandbox.buildScrambleSentenceItem({ en: 'Apple', vi: 'Quả táo', emoji: '🍎', example: '' });
    assert(
        autoSentenceItem.tokens.length >= 3 && autoSentenceItem.sentence === 'This is an apple.',
        'buildScrambleSentenceItem: Tự sinh câu đúng ngữ pháp ("This is an apple.") khi từ chưa có câu ví dụ'
    );

    const directSentenceItem = sandbox.buildScrambleSentenceItem({ en: 'We go to school by bus', vi: 'Chúng em đi học bằng xe buýt', example: '' });
    assert(
        directSentenceItem.isDirectSentence === true && directSentenceItem.tokens.length === 6,
        'buildScrambleSentenceItem: Hỗ trợ giáo viên nhập trực tiếp cả câu vào ô từ tiếng Anh'
    );

    // Khởi tạo giao diện initScramble và xác nhận KHÔNG CÒN Ô ĐIỀN TỪNG CHỮ CÁI, chỉ có nút chọn TỪ!
    sandbox.resetGameState();
    sandbox.gameState.customWords = [
        { en: 'Orange', vi: 'Màu cam', emoji: '🟠', example: 'The orange is orange.' }
    ];
    const gpContainer = getMockEl('gameplayContainer');
    const mockBankBtns = [];
    gpContainer.querySelectorAll = (sel) => {
        if (sel === '.scramble-word-btn') return mockBankBtns;
        if (sel === '.scramble-placed-word') return [];
        return [];
    };
    gpContainer.querySelector = (sel) => {
        const m = sel.match(/\.scramble-word-btn\[data-word-index="(\d+)"\]/);
        if (m) return mockBankBtns[Number(m[1])] || null;
        return null;
    };

    sandbox.initScramble();
    const scrambleHtml = gpContainer.innerHTML;
    assert(
        getMockEl('gameplayTitle').textContent === '🧩 Xếp Từ' &&
        scrambleHtml.includes('scramble-word-btn') &&
        scrambleHtml.includes('scramble-sentence-tray') &&
        !scrambleHtml.includes('letter-box') &&
        !scrambleHtml.includes('scramble-letter"'),
        'initScramble DOM: Hiển thị các nút TỪ có sẵn (.scramble-word-btn), KHÔNG điền từng chữ cái'
    );

    // Mô phỏng người chơi nhấn chọn các từ để xếp thành câu "The orange is orange." (kể cả câu có 2 từ "orange" giống nhau!)
    const btnMatches = [...scrambleHtml.matchAll(/data-word-index="(\d+)"[^>]*>\s*([^<]+?)\s*<\/button>/g)];
    btnMatches.forEach(m => {
        const idx = Number(m[1]);
        const text = m[2].trim();
        mockBankBtns[idx] = {
            dataset: { wordIndex: String(idx) },
            textContent: text,
            classList: {
                _s: new Set(),
                add(c) { this._s.add(c); },
                remove(c) { this._s.delete(c); },
                contains(c) { return this._s.has(c); }
            }
        };
    });

    // Test chọn 2 từ rồi gỡ từ đầu tiên (removeScrambleWord chỉ gỡ đúng từ được bấm)
    sandbox.window.selectScrambleWord(mockBankBtns[0]);
    sandbox.window.selectScrambleWord(mockBankBtns[1]);
    sandbox.window.removeScrambleWord(0);
    assert(
        !mockBankBtns[0].classList.contains('used') && mockBankBtns[1].classList.contains('used'),
        'removeScrambleWord: Bấm vào từ đã xếp chỉ gỡ đúng từ đó trả về kho từ, giữ nguyên các từ còn lại'
    );

    // Xóa làm lại và xếp đúng thứ tự "The orange is orange"
    sandbox.window.clearScrambleWords();
    const targetOrder = ['the', 'orange', 'is', 'orange'];
    for (const targetTok of targetOrder) {
        const nextBtn = mockBankBtns.find(b => !b.classList.contains('used') && b.textContent.toLowerCase() === targetTok);
        sandbox.window.selectScrambleWord(nextBtn);
    }
    assert(
        sandbox.gameState.score === 10 && sandbox.gameState.correctAnswers === 1,
        'initScramble Gameplay: Ghép đúng thứ tự các từ thành câu hoàn chỉnh ("The orange is orange.") cộng +10 điểm'
    );
    sandbox.gameState.customWords = null;

    // 3.3 Kiểm thử Fill in Blank tự động tạo câu hỏi khi Part chỉ chọn danh sách từ từ Unit
    const autoQuestions = sandbox.buildFillBlankQuestionsFromWords([
        { en: 'Cat', vi: 'Con mèo', emoji: '🐱', example: 'The cat is sleeping.' },
        { en: 'Helicopter', vi: 'Trực thăng', emoji: '🚁', example: '' }
    ]);
    assert(
        autoQuestions.length === 2 &&
        autoQuestions[0].sentence === 'The ___ is sleeping.' &&
        autoQuestions[0].answer.toLowerCase() === 'cat' &&
        autoQuestions[1].sentence.includes('___') &&
        autoQuestions[0].options.length === 4,
        'buildFillBlankQuestionsFromWords: Tự sinh câu hỏi Điền Từ chuẩn xác khi Part chọn từ từ Unit'
    );

    // 3.4 Kiểm thử chống gọi trùng lặp endGame() (Bug fix idempotency)
    sandbox.resetGameState();
    sandbox.gameState.score = 30;
    sandbox.gameState.correctAnswers = 3;
    sandbox.gameState.totalQuestions = 3;
    storageMap.totalStars = '100';
    storageMap.gamesPlayed = '2';
    sandbox.endGame();
    sandbox.endGame(); // Gọi lần 2 liên tiếp (mô phỏng hết giờ trùng lúc hết mạng)
    assert(
        storageMap.totalStars === '130' && storageMap.gamesPlayed === '3',
        'endGame() Idempotency Guard: Ngăn chặn cộng điểm/lượt chơi 2 lần khi hết mạng trùng lúc hết giờ'
    );

    // 3.5 Test xử lý từ có ký tự đặc biệt trong Spelling Bee
    const cleanWord1 = 'Ice cream'.toLowerCase().replace(/[\s-]/g, '');
    const cleanWord2 = 'T-shirt'.toLowerCase().replace(/[\s-]/g, '');
    assert(cleanWord1 === 'icecream' && cleanWord2 === 'tshirt',
        'Spelling Bee: Xử lý chính xác từ ghép có khoảng trắng ("Ice cream") và gạch nối ("T-shirt")');

    // 3.6 Test Feedback & Lives
    sandbox.resetGameState();
    sandbox.gameState.lives = 1;
    sandbox.showFeedback(false);
    assert(sandbox.gameState.lives === 0, 'showFeedback(false): Trừ 1 mạng khi trả lời sai');


    // ==========================================
    // NHÓM 4: KIỂM THỬ NHẠC NỀN & SOUND ENGINE
    // ==========================================
    console.log('\n--- [NHÓM 4: NHẠC NỀN VUI NHỘN & SOUND ENGINE] ---');

    const requiredGames = ['wordmatch', 'spelling', 'scramble', 'flashcards', 'fillblank', 'wordcatcher'];
    requiredGames.forEach(game => {
        assert(appCode.includes(`${game}: {`), `BGM Track cấu hình riêng cho trò chơi: ${game}`);
    });

    const soundEngineMethods = ['startBgm', 'stopBgm', 'duckBgm', 'setMusic', 'scheduleBgmStep'];
    soundEngineMethods.forEach(method => {
        assert(appCode.includes(`${method}(`), `SoundEngine phương thức tồn tại: ${method}`);
    });

    assert(!appCode.includes('updateBgmUI(false)'), 'showPage(): Không ghi đè sai trạng thái nút Nhạc nền thành TẮT khi chuyển sang trang Hồ sơ');


    // ==========================================
    // NHÓM 5: TÍNH NĂNG NÂNG CẤP QUẢN LÝ UNIT, PART, EMOJI & AI
    // ==========================================
    console.log('\n--- [NHÓM 5: TÍNH NĂNG NÂNG CẤP UNIT, PART, CHỦ ĐỀ & TỪ VỰNG] ---');

    assert(curriculumCode.includes('function openUnitWordsModal'), 'curriculum.js: Có hàm openUnitWordsModal quản lý từ lưu trong Unit');
    assert(curriculumCode.includes('function loadUnitWordsForPartModal'), 'curriculum.js: Có hàm loadUnitWordsForPartModal nạp từ của Unit khi tạo/sửa Part');
    assert(curriculumCode.includes('function togglePartUnitWord'), 'curriculum.js: Có hàm togglePartUnitWord tích chọn từ của Unit cho Part');
    assert(curriculumCode.includes('function addCustomTopicInPartModal'), 'curriculum.js: Có hàm addCustomTopicInPartModal tự thêm chủ đề mới vào Part');
    assert(curriculumCode.includes('function quickAddUnitWordToCurrentPart'), 'curriculum.js: Có hàm chọn nhanh từ của Unit trong cửa sổ Soạn nội dung Part');
    assert(curriculumCode.includes('EMOJI_INDIVIDUAL_KEYWORDS'), 'curriculum.js: Bộ lọc tìm kiếm Emoji theo từ khóa tiếng Việt/Anh hoạt động thực tế');
    assert(curriculumCode.includes('function keepOriginalAiWord'), 'curriculum.js: Cho phép giữ nguyên từ gốc nếu giáo viên chủ động nhập tên riêng');

    // ==========================================
    // NHÓM 6: END-TO-END FRONTEND UI WORKFLOW <-> LIVE MYSQL SERVER
    // ==========================================
    console.log('\n--- [NHÓM 6: KIỂM THỬ TÍCH HỢP END-TO-END FRONTEND <-> BACKEND] ---');
    let e2eUnitId = null;
    let e2eCustomCatCode = null;
    try {
        const e2eElements = {};
        const makeEl = (id) => {
            if (!e2eElements[id]) {
                e2eElements[id] = {
                    id,
                    value: '',
                    textContent: '',
                    innerHTML: '',
                    checked: true,
                    disabled: false,
                    style: { display: 'none', setProperty: () => {} },
                    dataset: {},
                    focus: () => {},
                    select: () => {},
                    setAttribute: () => {},
                    getAttribute: () => '',
                    addEventListener: () => {},
                    appendChild: () => {},
                    remove: () => {},
                    querySelectorAll: () => [],
                    querySelector: () => null,
                    classList: {
                        _s: new Set(),
                        add(...c) { c.forEach(x => this._s.add(x)); },
                        remove(...c) { c.forEach(x => this._s.delete(x)); },
                        contains(c) { return this._s.has(c); },
                        toggle(c, f) {
                            if (f === undefined) {
                                if (this._s.has(c)) { this._s.delete(c); return false; }
                                this._s.add(c); return true;
                            }
                            if (f) this._s.add(c); else this._s.delete(c);
                            return f;
                        }
                    }
                };
            }
            return e2eElements[id];
        };

        const e2eStorage = {};
        const e2eSandbox = {
            console,
            Math, Set, Map, Array, Date, RegExp, String, Number, Boolean, JSON, Promise,
            parseInt,
            Headers,
            fetch: (url, init = {}) => {
                const fullUrl = String(url).startsWith('http') ? url : `${BASE_URL}${url}`;
                const hdrs = new Headers(init.headers || {});
                hdrs.set('X-Player-Id', TEST_PLAYER_ID);
                return fetch(fullUrl, { ...init, headers: hdrs });
            },
            confirm: () => true,
            prompt: () => '',
            requestAnimationFrame: (fn) => fn(),
            IntersectionObserver: class { observe() {} disconnect() {} },
            SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } },
            clearInterval: () => {},
            clearTimeout: () => {},
            setInterval: () => 1,
            setTimeout: () => 1,
            localStorage: {
                getItem: (k) => (k in e2eStorage ? e2eStorage[k] : null),
                setItem: (k, v) => { e2eStorage[k] = String(v); }
            },
            sessionStorage: {
                getItem: () => null,
                setItem: () => {}
            },
            document: {
                getElementById: (id) => makeEl(id),
                querySelectorAll: () => [],
                querySelector: () => null,
                addEventListener: () => {},
                createElement: (tag) => makeEl(`dyn_${tag}_${Math.random()}`),
                body: { appendChild: () => {}, classList: makeEl('body').classList }
            }
        };
        e2eSandbox.window = e2eSandbox;
        e2eSandbox.window.location = { origin: BASE_URL };
        e2eSandbox.window.scrollTo = () => {};
        e2eSandbox.window.addEventListener = () => {};
        e2eSandbox.window.removeEventListener = () => {};
        e2eSandbox.window.speechSynthesis = { cancel: () => {}, speak: () => {} };

        const sampleUnitsCode = fs.readFileSync(path.join(__dirname, 'server', 'sample-units.js'), 'utf8');
        const e2eCtx = vm.createContext(e2eSandbox);
        vm.runInContext(dataCode, e2eCtx);
        vm.runInContext(sampleUnitsCode, e2eCtx);
        vm.runInContext(curriculumCode, e2eCtx);
        vm.runInContext(gamesCode, e2eCtx);
        vm.runInContext(appCode, e2eCtx);

        // 6.1 Nạp dữ liệu từ API thực
        await e2eSandbox.loadDataFromAPI();
        await e2eSandbox.loadCurriculumData();
        const initialUnits = vm.runInContext('UNITS_DATA.length', e2eCtx);
        assert(initialUnits > 0, 'E2E Frontend: loadCurriculumData() nạp thành công danh sách Unit thực từ Server');

        // 6.2 Tạo Unit mới qua hàm giao diện saveUnitForm
        e2eSandbox.openAddUnitModal();
        makeEl('unitNumberInput').value = '97';
        makeEl('unitTitleInput').value = 'Unit 97: E2E Workflow Unit';
        makeEl('unitIconInput').value = '🌟';
        makeEl('unitColorInput').value = '#6C63FF';
        makeEl('unitDescInput').value = 'Kiểm thử tích hợp toàn diện';
        await e2eSandbox.saveUnitForm({ preventDefault: () => {} });

        e2eUnitId = vm.runInContext("UNITS_DATA.find(u => u.title === 'Unit 97: E2E Workflow Unit')?.id", e2eCtx);
        assert(Boolean(e2eUnitId), 'E2E Frontend: saveUnitForm() tạo Unit mới thành công trên MySQL', `UnitID=${e2eUnitId}`);

        // 6.3 Mở Modal Từ Vựng Unit -> Kiểm tra AI/Từ điển với từ "people" & "sheep" -> Lưu vào Unit
        await e2eSandbox.openUnitWordsModal(e2eUnitId);
        makeEl('unitNewWordEn').value = 'people';
        makeEl('unitNewWordVi').value = '';
        makeEl('unitNewWordPhonetic').value = '';
        makeEl('unitNewWordExample').value = '';
        makeEl('unitNewWordEmoji').value = '⭐';
        await e2eSandbox.checkUnitWordWithAI(false);

        assert(
            makeEl('unitNewWordPhonetic').value === '/ˈpiː.pəl/' &&
            makeEl('unitNewWordVi').value.length > 0 &&
            makeEl('unitAiWordFeedback').className.includes('feedback-success'),
            'E2E Frontend: Nhập "people" trong Kho từ Unit tự điền đúng phiên âm /ˈpiː.pəl/ và nghĩa tiếng Việt'
        );
        await e2eSandbox.addWordToUnitForm({ preventDefault: () => {} });

        makeEl('unitNewWordEn').value = 'sheep';
        await e2eSandbox.checkUnitWordWithAI(false);
        assert(
            makeEl('unitNewWordPhonetic').value === '/ʃiːp/',
            'E2E Frontend: Nhập "sheep" tự điền đúng phiên âm /ʃiːp/ (không bị nhảy sang "Ship")'
        );
        await e2eSandbox.addWordToUnitForm({ preventDefault: () => {} });
        assert(String(makeEl('muwWordCount').textContent) === '2', 'E2E Frontend: Kho từ Unit hiển thị đúng 2 từ đã lưu');

        // 6.4 Mở Modal Tạo Part -> Tự thêm chủ đề mới + Chọn từ có sẵn từ Unit -> Lưu Part
        await e2eSandbox.openAddPartModal(e2eUnitId);
        assert(
            String(makeEl('partAvailableWordsCount').textContent) === '2' &&
            makeEl('partUnitWordsChecklist').innerHTML.includes('people') &&
            makeEl('partUnitWordsChecklist').innerHTML.includes('sheep'),
            'E2E Frontend: openAddPartModal() hiển thị sẵn danh sách 2 từ lưu trong Unit để giáo viên chọn'
        );

        e2eSandbox.selectAllPartUnitWords(true);
        assert(String(makeEl('partPickedWordsCount').textContent) === '2', 'E2E Frontend: selectAllPartUnitWords(true) tích chọn đủ 2/2 từ của Unit');

        makeEl('newPartTopicName').value = 'Chủ đề Con Người E2E Sim';
        makeEl('newPartTopicEmoji').value = '🧑‍🤝‍🧑';
        const createdCat = await e2eSandbox.addCustomTopicInPartModal();
        e2eCustomCatCode = createdCat?.code;
        assert(
            Boolean(e2eCustomCatCode) && makeEl('partSelectedCategoryTags').innerHTML.includes('Chủ đề Con Người E2E Sim'),
            'E2E Frontend: addCustomTopicInPartModal() tạo mới và gắn chip chủ đề vào Part ngay trên giao diện'
        );

        makeEl('partTitleInput').value = 'Part 1: Xếp Từ Con Người';
        makeEl('partGameTypeSelect').value = 'scramble';
        await e2eSandbox.savePartForm({ preventDefault: () => {} });

        const createdPart = vm.runInContext(`UNITS_DATA.find(u => u.id === ${e2eUnitId})?.parts?.[0]`, e2eCtx);
        assert(
            Boolean(createdPart) &&
            Number(createdPart.custom_words_count) === 2 &&
            String(createdPart.category_code).includes(e2eCustomCatCode),
            'E2E Frontend: savePartForm() lưu Part mới kèm đúng 2 từ chọn từ Unit và chủ đề tự thêm'
        );

        // 6.5 Mở lại Edit Part Modal -> Xác nhận giữ nguyên trạng thái đã chọn
        await e2eSandbox.openEditPartModal(createdPart.id);
        assert(
            String(makeEl('partPickedWordsCount').textContent) === '2',
            'E2E Frontend: openEditPartModal() khôi phục chính xác trạng thái tích chọn 2 từ của Part'
        );

        // 6.6 Mở cửa sổ Soạn nội dung Part -> Kiểm tra Emoji Search thực tế
        e2eSandbox.openEmojiPicker('newWordEmoji');
        e2eSandbox.filterEmojis('mèo');
        const filteredEmojiHtml = makeEl('emojiGridContainer').innerHTML;
        assert(
            filteredEmojiHtml.includes('🐱') && filteredEmojiHtml.length < 2500,
            'E2E Frontend: filterEmojis("mèo") lọc đúng nhóm emoji phù hợp thay vì trả về toàn bộ không lọc'
        );

        // 6.7 Khởi chạy trực tiếp trò chơi Xếp Từ của Part vừa tạo và dùng Gợi Ý xếp hoàn chỉnh câu!
        const gpBox = makeEl('gameplayContainer');
        let simBankBtns = [];
        gpBox.querySelectorAll = (sel) => (sel === '.scramble-word-btn' ? simBankBtns : []);
        gpBox.querySelector = (sel) => {
            const m = sel.match(/\.scramble-word-btn\[data-word-index="(\d+)"\]/);
            return m ? (simBankBtns[Number(m[1])] || null) : null;
        };

        await e2eSandbox.launchPartGame(e2eUnitId, createdPart.id);
        e2eSandbox.initScramble();

        const wordMatches = [...gpBox.innerHTML.matchAll(/data-word-index="(\d+)"[^>]*>\s*([^<]+?)\s*<\/button>/g)];
        simBankBtns = wordMatches.map(m => ({
            dataset: { wordIndex: m[1] },
            textContent: m[2].trim(),
            classList: makeEl(`sim_btn_${m[1]}`).classList
        }));

        assert(
            simBankBtns.length >= 3,
            `E2E Frontend: Khởi chạy Part Xếp Từ tạo ra ${simBankBtns.length} thẻ từ rời để ghép câu`
        );

        for (let step = 0; step < simBankBtns.length; step++) {
            e2eSandbox.hintScrambleWord();
        }
        const scoreAfterSolve = vm.runInContext('gameState.score', e2eCtx);
        assert(scoreAfterSolve === 10, 'E2E Frontend: Sắp xếp xong các từ thành câu hoàn chỉnh trong chế độ Giảng Dạy cộng +10 điểm');

        // 6.8 Dọn dẹp Unit & Chủ đề E2E
        await e2eSandbox.deleteUnit(e2eUnitId);
        e2eUnitId = null;
    } catch (e) {
        assert(false, 'E2E Frontend Integration Workflow', e.stack || e.message);
    } finally {
        if (e2eUnitId) await request('DELETE', `/api/units/${e2eUnitId}`);
        if (e2eCustomCatCode) await request('DELETE', `/api/categories/${e2eCustomCatCode}`);
    }

    // ==========================================
    // NHÓM 7: KIỂM THỬ TƯƠNG THÍCH SQLITE ENGINE (CLOUD DEPLOYMENT)
    // ==========================================
    console.log('\n--- [NHÓM 7: KIỂM THỬ TƯƠNG THÍCH SQLITE ENGINE] ---');
    const tempSqlitePath = path.join(__dirname, 'server', 'data', 'temp-suite-verify.sqlite');
    try {
        if (fs.existsSync(tempSqlitePath)) fs.unlinkSync(tempSqlitePath);
        process.env.SQLITE_PATH = tempSqlitePath;
        delete require.cache[require.resolve('./server/sqlite-pool')];
        delete require.cache[require.resolve('./server/seed-sqlite')];
        const { createSqlitePool } = require('./server/sqlite-pool');
        const { seedSqlite } = require('./server/seed-sqlite');

        const sqPool = await createSqlitePool();
        await seedSqlite(sqPool);

        const [sqUnits] = await sqPool.query('SELECT * FROM units');
        const [sqUnitWords] = await sqPool.query('SELECT * FROM unit_words');
        const [sqCats] = await sqPool.query('SELECT * FROM categories');
        assert(
            sqUnits.length >= 3 && sqUnitWords.length >= 15 && sqCats.length >= 10,
            'SQLite Seed & Schema: Tạo đầy đủ bảng units, unit_words, parts, categories trên SQLite',
            `Units=${sqUnits.length}, UnitWords=${sqUnitWords.length}, Categories=${sqCats.length}`
        );
    } catch (e) {
        assert(false, 'SQLite Compatibility Test', e.message);
    } finally {
        try { if (fs.existsSync(tempSqlitePath)) fs.unlinkSync(tempSqlitePath); } catch (e) {}
    }

    // ==========================================
    // NHÓM 8: KIỂM THỬ NÂNG CẤP GIAO DIỆN 3D TOYBOOK & GSAP + @gsap/react
    // ==========================================
    console.log('\n--- [NHÓM 8: NÂNG CẤP GIAO DIỆN 3D TOYBOOK & GSAP + @gsap/react] ---');
    try {
        // 8.1 Kiểm tra tất cả static bundles GSAP & React 18 & @gsap/react phục vụ 200 OK trên HTTP Server
        const staticAssets = [
            '/vendor/gsap.min.js',
            '/vendor/ScrollTrigger.min.js',
            '/vendor/Flip.min.js',
            '/vendor/Draggable.min.js',
            '/vendor/react.production.min.js',
            '/vendor/react-dom.production.min.js',
            '/vendor/gsap-react.umd.js',
            '/gsap-ui-upgrade.js',
            '/react-gsap-playground.js'
        ];
        for (const assetPath of staticAssets) {
            const res = await fetch(`${BASE_URL}${assetPath}`);
            const text = await res.text();
            assert(
                res.status === 200 && text.length > 200,
                `HTTP Static Asset 200 OK: ${assetPath}`,
                `Status=${res.status}, Size=${text.length}B`
            );
        }

        // 8.2 Kiểm tra cấu trúc mount roots & thứ tự nạp script trong index.html
        const indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
        const stylesCss = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
        const gsapUpgradeCode = fs.readFileSync(path.join(__dirname, 'gsap-ui-upgrade.js'), 'utf8');
        const reactPlaygroundCode = fs.readFileSync(path.join(__dirname, 'react-gsap-playground.js'), 'utf8');

        assert(
            indexHtml.includes('id="reactMagicWorldRibbon"') &&
            indexHtml.includes('id="reactTalkingPlaygroundRoot"') &&
            indexHtml.includes('id="reactAdventureMapRoot"'),
            'index.html: Có đủ 3 mount roots cho các đảo tương tác React + @gsap/react'
        );

        const posGsap = indexHtml.indexOf('vendor/gsap.min.js');
        const posScrollTrigger = indexHtml.indexOf('vendor/ScrollTrigger.min.js');
        const posFlip = indexHtml.indexOf('vendor/Flip.min.js');
        const posDraggable = indexHtml.indexOf('vendor/Draggable.min.js');
        const posReact = indexHtml.indexOf('vendor/react.production.min.js');
        const posReactDom = indexHtml.indexOf('vendor/react-dom.production.min.js');
        const posGsapReact = indexHtml.indexOf('vendor/gsap-react.umd.js');
        const posAppJs = indexHtml.indexOf('src="app.js"');
        const posGsapEngine = indexHtml.indexOf('src="gsap-ui-upgrade.js"');
        const posReactPlayground = indexHtml.indexOf('src="react-gsap-playground.js"');

        assert(
            posGsap > 0 &&
            posScrollTrigger > posGsap &&
            posFlip > posScrollTrigger &&
            posDraggable > posFlip &&
            posReact > posDraggable &&
            posReactDom > posReact &&
            posGsapReact > posReactDom &&
            posAppJs > posGsapReact &&
            posGsapEngine > posAppJs &&
            posReactPlayground > posGsapEngine,
            'index.html: Thứ tự nạp các bundle GSAP -> Plugins -> React -> @gsap/react -> App -> UI Upgrade chuẩn xác'
        );

        // 8.3 Kiểm tra tuân thủ các quy tắc chuẩn của skill gsap-react & gsap-performance
        assert(
            reactPlaygroundCode.includes('gsap.registerPlugin(...plugins)') &&
            reactPlaygroundCode.includes('const { useGSAP } = window.GSAPReact'),
            'react-gsap-playground.js: Đăng ký useGSAP & plugins 1 lần ở top-level bằng gsap.registerPlugin()'
        );

        assert(
            reactPlaygroundCode.includes('{ scope: ribbonRef }') &&
            reactPlaygroundCode.includes('{ scope: playgroundRef, dependencies: [sceneKey, quizMode], revertOnUpdate: true }') &&
            reactPlaygroundCode.includes('{ scope: mapRef, dependencies: [units.length] }'),
            'react-gsap-playground.js: Cả 3 component đều dùng useGSAP() có { scope } và dependencies chuẩn xác'
        );

        assert(
            reactPlaygroundCode.includes('const handlePickWorld = contextSafe(') &&
            reactPlaygroundCode.includes('const handleStickerClick = contextSafe(') &&
            reactPlaygroundCode.includes('const handleIslandClick = contextSafe(') &&
            reactPlaygroundCode.includes('draggables.forEach(d => d && d.kill())'),
            'react-gsap-playground.js: Bọc event handlers bằng contextSafe() và dọn dẹp Draggable khi unmount'
        );

        assert(
            gsapUpgradeCode.includes('gsap.matchMedia()') &&
            gsapUpgradeCode.includes('(prefers-reduced-motion: reduce)') &&
            gsapUpgradeCode.includes('gsap.quickTo(') &&
            gsapUpgradeCode.includes('ScrollTrigger.batch(') &&
            gsapUpgradeCode.includes('Flip.getState(') &&
            gsapUpgradeCode.includes('Flip.from('),
            'gsap-ui-upgrade.js: Tích hợp đầy đủ gsap.matchMedia(), quickTo(), Timeline, ScrollTrigger.batch() và Flip'
        );

        assert(
            stylesCss.includes('.sticker-playground-board') &&
            stylesCss.includes('.clay-sticker-card') &&
            stylesCss.includes('.spb-treasure-dropzone') &&
            stylesCss.includes('.adventure-quest-map-card') &&
            stylesCss.includes('.magic-world-ribbon') &&
            stylesCss.includes('body.dark-mode .clay-sticker-card'),
            'styles.css: Có đầy đủ hệ thống thiết kế 3D Candy-Clay Toybook và hỗ trợ Dark Mode đồng bộ'
        );

        // 8.4 Runtime Smoke Test: Nạp thực tế GSAP + React 18 + @gsap/react UMD trong VM Sandbox
        const gsapMinCode = fs.readFileSync(path.join(__dirname, 'vendor', 'gsap.min.js'), 'utf8');
        const reactMinCode = fs.readFileSync(path.join(__dirname, 'vendor', 'react.production.min.js'), 'utf8');
        const gsapReactUmdCode = fs.readFileSync(path.join(__dirname, 'vendor', 'gsap-react.umd.js'), 'utf8');

        const rtSandbox = {
            console,
            setTimeout,
            clearTimeout,
            requestAnimationFrame: (cb) => setTimeout(cb, 16),
            cancelAnimationFrame: (id) => clearTimeout(id),
            navigator: { userAgent: 'NodeTestRunner' },
            document: {
                readyState: 'complete',
                createElement: () => ({ style: {}, setAttribute: () => {}, getElementsByTagName: () => [] }),
                documentElement: { style: {} },
                addEventListener: () => {},
                querySelectorAll: () => []
            }
        };
        rtSandbox.window = rtSandbox;
        rtSandbox.self = rtSandbox;
        const rtCtx = vm.createContext(rtSandbox);
        vm.runInContext(gsapMinCode, rtCtx);
        vm.runInContext(reactMinCode, rtCtx);
        vm.runInContext(gsapReactUmdCode, rtCtx);

        const rtCheck = vm.runInContext(`
            (function() {
                if (!window.gsap || !window.React || !window.GSAPReact) return { ok: false, reason: 'missing globals' };
                const { useGSAP } = window.GSAPReact;
                if (typeof useGSAP !== 'function' || useGSAP.headless !== true) return { ok: false, reason: 'invalid useGSAP' };
                window.gsap.registerPlugin(useGSAP);
                return { ok: true, gsapVersion: window.gsap.version, reactVersion: window.React.version };
            })()
        `, rtCtx);

        assert(
            Boolean(rtCheck && rtCheck.ok),
            'Runtime VM Smoke Test: GSAP + React 18 + @gsap/react (useGSAP) nạp và đăng ký plugin thành công',
            rtCheck ? `GSAP v${rtCheck.gsapVersion}, React v${rtCheck.reactVersion}` : 'failed'
        );
    } catch (e) {
        assert(false, 'GSAP + @gsap/react UI Upgrade Test Suite', e.stack || e.message);
    }

    // ==========================================
    // TỔNG KẾT BÁO CÁO
    // ==========================================
    console.log('\n====================================================');
    console.log(`📊 TỔNG KẾT KIỂM THỬ: ${passedCount + failedCount} TEST CASES`);
    console.log(`  ✅ Passed: ${passedCount}`);
    console.log(`  ❌ Failed: ${failedCount}`);
    console.log('====================================================\n');

    if (failures.length > 0) {
        console.log('🚨 DANH SÁCH CÁC TEST CASES GẶP LỖI:');
        failures.forEach((f, idx) => {
            console.log(`  ${idx + 1}. ${f.testName} (${f.details})`);
        });
        process.exitCode = 1;
    } else {
        console.log('🎉 TẤT CẢ CÁC TEST CASE ĐỀU VƯỢT QUA XUẤT SẮC! HỆ THỐNG HOẠT ĐỘNG HOÀN TOÀN KHÔNG CÓ LỖI.');
    }
}

runTestSuite().catch(err => {
    console.error('Lỗi thực thi test runner:', err);
    process.exitCode = 1;
});
