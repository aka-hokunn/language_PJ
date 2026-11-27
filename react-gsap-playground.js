/* ==========================================================================
   🌈 FunWords - Interactive Kids Playground & Adventure Map (@gsap/react)
   Built with React 18 + official @gsap/react useGSAP() hook:
   - Registered once at top level: gsap.registerPlugin(useGSAP, ScrollTrigger, Flip, Draggable)
   - Scoped selectors via { scope: containerRef }
   - Event-driven tweens wrapped in contextSafe() with full cleanup on unmount
   ========================================================================== */

(function mountFunWordsReactGsapExperience() {
    if (
        typeof window === 'undefined' ||
        !window.React ||
        !window.ReactDOM ||
        !window.gsap ||
        !window.GSAPReact ||
        !window.GSAPReact.useGSAP
    ) {
        return;
    }

    const React = window.React;
    const ReactDOM = window.ReactDOM;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const Flip = window.Flip;
    const Draggable = window.Draggable;
    const { useGSAP } = window.GSAPReact;
    const { useState, useEffect, useRef, useMemo } = React;
    const h = React.createElement;

    // Register useGSAP and GSAP plugins ONCE at top level (per gsap-react skill)
    const plugins = [useGSAP, ScrollTrigger, Flip, Draggable].filter(Boolean);
    gsap.registerPlugin(...plugins);

    // =========================================================================
    // 1. <MagicWorldRibbon /> — Hero World Switcher & Magic Star Wand Dock
    // =========================================================================
    const WORLD_OPTIONS = [
        { key: 'rainbow', emoji: '🌈', label: 'Vườn Cầu Vồng', color: '#FF8C42' },
        { key: 'space', emoji: '🚀', label: 'Trạm Vũ Trụ', color: '#38BDF8' },
        { key: 'candy', emoji: '🍭', label: 'Đảo Kẹo Ngọt', color: '#EC4899' },
        { key: 'magic', emoji: '🏰', label: 'Lâu Đài Phép', color: '#A855F7' }
    ];

    function MagicWorldRibbon() {
        const [activeWorld, setActiveWorld] = useState('rainbow');
        const [wandOn, setWandOn] = useState(true);
        const ribbonRef = useRef(null);
        const btnRefs = useRef({});
        const internalSwitchRef = useRef(false);

        useEffect(() => {
            const onWorldChanged = (e) => {
                if (internalSwitchRef.current) return;
                const wk = e && e.detail && e.detail.worldKey;
                if (wk) setActiveWorld(wk);
            };
            window.addEventListener('funwords:world-changed', onWorldChanged);
            return () => window.removeEventListener('funwords:world-changed', onWorldChanged);
        }, []);

        const { contextSafe } = useGSAP(() => {
            gsap.from('.mwr-chip', {
                y: -16,
                scale: 0.82,
                autoAlpha: 0,
                stagger: 0.07,
                duration: 0.5,
                ease: 'back.out(1.8)',
                clearProps: 'transform'
            });
        }, { scope: ribbonRef });

        const handlePickWorld = contextSafe((worldKey, evt) => {
            setActiveWorld(worldKey);
            const targetBtn = btnRefs.current[worldKey];
            if (targetBtn) {
                gsap.fromTo(targetBtn,
                    { scale: 0.8, rotation: -8 },
                    { scale: 1, rotation: 0, duration: 0.55, ease: 'elastic.out(1.2, 0.4)' }
                );
            }
            if (evt && typeof window.burstPlayfulStars === 'function') {
                const emojisByWorld = {
                    rainbow: ['🌈', '☀️', '🦋', '🌸', '✨'],
                    space: ['🚀', '🪐', '⭐', '🛸', '🌙'],
                    candy: ['🍭', '🍬', '🧁', '🍓', '🍩'],
                    magic: ['🪄', '✨', '🏰', '🦄', '🔮']
                };
                window.burstPlayfulStars(evt.clientX, evt.clientY, emojisByWorld[worldKey]);
            }
            if (typeof window.switchMorphWorld === 'function') {
                internalSwitchRef.current = true;
                window.switchMorphWorld(worldKey);
                internalSwitchRef.current = false;
            }
        });

        const handleToggleWand = contextSafe((evt) => {
            const next = !wandOn;
            setWandOn(next);
            window.funwordsMagicWandEnabled = next;
            if (window.soundEngine) window.soundEngine.playSfx('pop');
            if (next && evt && typeof window.burstPlayfulStars === 'function') {
                window.burstPlayfulStars(evt.clientX, evt.clientY, ['🪄', '✨', '🌟', '💫']);
            }
            if (typeof window.showToast === 'function') {
                window.showToast(next ? '🪄 Đã bật Đũa Thần Sao Lấp Lánh!' : '🪄 Đã tạm cất Đũa Thần', 'info');
            }
        });

        return h('div', { className: 'magic-world-ribbon', ref: ribbonRef },
            h('span', { className: 'mwr-title' }, '🌍 Chọn Thế Giới Kỳ Diệu:'),
            h('div', { className: 'mwr-chips-list' },
                WORLD_OPTIONS.map((w) =>
                    h('button', {
                        key: w.key,
                        type: 'button',
                        ref: (el) => { btnRefs.current[w.key] = el; },
                        className: `mwr-chip ${activeWorld === w.key ? 'active' : ''}`,
                        style: { '--world-accent': w.color },
                        onClick: (e) => handlePickWorld(w.key, e)
                    },
                        h('span', { className: 'mwr-emoji' }, w.emoji),
                        h('span', { className: 'mwr-label' }, w.label)
                    )
                ),
                h('button', {
                    type: 'button',
                    className: `mwr-chip mwr-wand-btn ${wandOn ? 'wand-on' : ''}`,
                    onClick: handleToggleWand,
                    title: 'Bật / Tắt Đũa Thần Sao Lấp Lánh theo con trỏ chuột'
                },
                    h('span', { className: 'mwr-emoji' }, '🪄'),
                    h('span', { className: 'mwr-label' }, wandOn ? 'Đũa Thần: BẬT' : 'Đũa Thần: TẮT')
                )
            )
        );
    }

    // =========================================================================
    // 2. <TalkingStickerPlayground /> — Interactive Talking Stickers + Draggable
    //    Dino Treasure Chest + Mini Quick-Listen Challenge on Home Page!
    // =========================================================================
    const STICKER_SCENES = {
        farm: {
            title: '🐾 Nông Trại Vui Vẻ',
            bgGradient: 'linear-gradient(135deg, #ECFDF5 0%, #FEF3C7 55%, #E0F2FE 100%)',
            accent: '#10B981',
            mascotHint: 'Kéo thả các bạn thú cưng vào Rương Kho Báu hoặc bấm vào để nghe tiếng Anh nhé!',
            words: [
                { en: 'Cat', vi: 'Con mèo', ipa: '/kæt/', emoji: '🐱', sentence: 'The cute cat says meow!' },
                { en: 'Dog', vi: 'Con chó', ipa: '/dɒɡ/', emoji: '🐶', sentence: 'The happy dog wags its tail.' },
                { en: 'Sheep', vi: 'Con cừu', ipa: '/ʃiːp/', emoji: '🐑', sentence: 'The white sheep is fluffy.' },
                { en: 'Rabbit', vi: 'Con thỏ', ipa: '/ˈræb.ɪt/', emoji: '🐰', sentence: 'The rabbit loves carrots.' },
                { en: 'Duck', vi: 'Con vịt', ipa: '/dʌk/', emoji: '🦆', sentence: 'The yellow duck can swim.' },
                { en: 'Cow', vi: 'Bò sữa', ipa: '/kaʊ/', emoji: '🐮', sentence: 'The cow gives fresh milk.' },
                { en: 'Horse', vi: 'Con ngựa', ipa: '/hɔːrs/', emoji: '🐴', sentence: 'The brown horse runs fast.' },
                { en: 'Butterfly', vi: 'Con bướm', ipa: '/ˈbʌt.ər.flaɪ/', emoji: '🦋', sentence: 'A colorful butterfly flies by.' }
            ]
        },
        space: {
            title: '🚀 Khám Phá Vũ Trụ',
            bgGradient: 'linear-gradient(135deg, #EEF2FF 0%, #EDE9FE 55%, #E0F2FE 100%)',
            accent: '#6366F1',
            mascotHint: 'Phi hành gia nhí ơi! Chạm nghe phát âm hoặc kéo hành tinh nạp vào Rương Sao nhé!',
            words: [
                { en: 'Rocket', vi: 'Tên lửa', ipa: '/ˈrɒk.ɪt/', emoji: '🚀', sentence: 'The rocket blasts into space!' },
                { en: 'Planet', vi: 'Hành tinh', ipa: '/ˈplæn.ɪt/', emoji: '🪐', sentence: 'Saturn is a giant planet.' },
                { en: 'Astronaut', vi: 'Phi hành gia', ipa: '/ˈæs.trə.nɔːt/', emoji: '👨‍🚀', sentence: 'The astronaut floats in space.' },
                { en: 'Star', vi: 'Ngôi sao', ipa: '/stɑːr/', emoji: '⭐', sentence: 'Bright stars twinkle at night.' },
                { en: 'Moon', vi: 'Mặt trăng', ipa: '/muːn/', emoji: '🌙', sentence: 'The moon shines softly.' },
                { en: 'Earth', vi: 'Trái Đất', ipa: '/ɜːrθ/', emoji: '🌍', sentence: 'Earth is our green home.' },
                { en: 'Spaceship', vi: 'Tàu vũ trụ', ipa: '/ˈspeɪs.ʃɪp/', emoji: '🛸', sentence: 'Look at that fast spaceship!' },
                { en: 'Rainbow', vi: 'Cầu vồng', ipa: '/ˈreɪn.boʊ/', emoji: '🌈', sentence: 'A rainbow has seven colors.' }
            ]
        },
        party: {
            title: '🍭 Tiệc Bánh Ngọt',
            bgGradient: 'linear-gradient(135deg, #FFF1F2 0%, #FEF3C7 55%, #FCE7F3 100%)',
            accent: '#EC4899',
            mascotHint: 'Măm măm! Kéo món ngon cho Khủng Long Rexy thưởng thức và đọc to từ tiếng Anh nào!',
            words: [
                { en: 'Cake', vi: 'Bánh kem', ipa: '/keɪk/', emoji: '🎂', sentence: 'Happy birthday cake!' },
                { en: 'Ice cream', vi: 'Kem mát lạnh', ipa: '/ˈaɪs kriːm/', emoji: '🍦', sentence: 'Strawberry ice cream is sweet.' },
                { en: 'Pizza', vi: 'Bánh pizza', ipa: '/ˈpiːt.sə/', emoji: '🍕', sentence: 'Let us share a hot pizza.' },
                { en: 'Cookie', vi: 'Bánh quy', ipa: '/ˈkʊk.i/', emoji: '🍪', sentence: 'Crunchy chocolate chip cookie!' },
                { en: 'Strawberry', vi: 'Dâu tây', ipa: '/ˈstrɔː.bər.i/', emoji: '🍓', sentence: 'Red strawberries are juicy.' },
                { en: 'Apple', vi: 'Quả táo', ipa: '/ˈæp.əl/', emoji: '🍎', sentence: 'An apple a day keeps you strong.' },
                { en: 'Juice', vi: 'Nước trái cây', ipa: '/dʒuːs/', emoji: '🧃', sentence: 'Fresh orange juice is yummy.' },
                { en: 'Donut', vi: 'Bánh vòng', ipa: '/ˈdoʊ.nʌt/', emoji: '🍩', sentence: 'A pink sugar donut!' }
            ]
        },
        ocean: {
            title: '🌊 Đại Dương Xanh',
            bgGradient: 'linear-gradient(135deg, #ECFEFF 0%, #E0F2FE 55%, #CCFBF1 100%)',
            accent: '#06B6D4',
            mascotHint: 'Lặn xuống biển sâu khám phá các sinh vật biển đáng yêu bằng tiếng Anh nhé!',
            words: [
                { en: 'Dolphin', vi: 'Cá heo', ipa: '/ˈdɒl.fɪn/', emoji: '🐬', sentence: 'The smart dolphin jumps high.' },
                { en: 'Whale', vi: 'Cá voi', ipa: '/weɪl/', emoji: '🐳', sentence: 'The blue whale sings a song.' },
                { en: 'Octopus', vi: 'Bạch tuộc', ipa: '/ˈɒk.tə.pəs/', emoji: '🐙', sentence: 'An octopus has eight arms.' },
                { en: 'Shark', vi: 'Cá mập', ipa: '/ʃɑːrk/', emoji: '🦈', sentence: 'A big shark swims fast.' },
                { en: 'Crab', vi: 'Con cua', ipa: '/kræb/', emoji: '🦀', sentence: 'A red crab walks sideways.' },
                { en: 'Turtle', vi: 'Rùa biển', ipa: '/ˈtɜːr.təl/', emoji: '🐢', sentence: 'The sea turtle glides calmly.' },
                { en: 'Fish', vi: 'Con cá', ipa: '/fɪʃ/', emoji: '🐠', sentence: 'Tropical fish are colorful.' },
                { en: 'Boat', vi: 'Thuyền buồm', ipa: '/boʊt/', emoji: '⛵', sentence: 'The little boat sails far.' }
            ]
        }
    };

    function TalkingStickerPlayground() {
        const [sceneKey, setSceneKey] = useState('farm');
        const [quizMode, setQuizMode] = useState(false);
        const [quizTargetIdx, setQuizTargetIdx] = useState(0);
        const [collectedMap, setCollectedMap] = useState({});
        const [activeSpotlight, setActiveSpotlight] = useState(null);
        const [bonusStars, setBonusStars] = useState(0);

        const playgroundRef = useRef(null);
        const dropZoneRef = useRef(null);
        const stickerRefs = useRef([]);
        const justDraggedUntilRef = useRef(0);
        const lastClickHandledAtRef = useRef(0);
        const stickerClickHandlerRef = useRef(null);

        const currentScene = STICKER_SCENES[sceneKey] || STICKER_SCENES.farm;
        const currentWords = currentScene.words;
        const collectedCount = currentWords.filter(w => collectedMap[`${sceneKey}:${w.en}`]).length;

        // Animate scene stickers entrance & initialize GSAP Draggable when in Explore/Drag mode
        const { contextSafe } = useGSAP(() => {
            const cards = stickerRefs.current.filter(Boolean);
            if (cards.length > 0) {
                gsap.fromTo(cards,
                    { y: 30, scale: 0.78, rotation: (i) => (i % 2 === 0 ? -5 : 5), autoAlpha: 0 },
                    {
                        y: 0,
                        scale: 1,
                        rotation: 0,
                        autoAlpha: 1,
                        duration: 0.55,
                        stagger: 0.06,
                        ease: 'back.out(1.7)',
                        overwrite: 'auto'
                    }
                );
            }

            // Enable GSAP Draggable on sticker cards when not in Quiz mode!
            let draggables = [];
            if (Draggable && !quizMode && dropZoneRef.current && cards.length > 0) {
                draggables = cards.map((cardEl, idx) => {
                    const wordItem = currentWords[idx];
                    if (!wordItem) return null;
                    const instances = Draggable.create(cardEl, {
                        type: 'x,y',
                        bounds: playgroundRef.current,
                        edgeResistance: 0.75,
                        minimumMovement: 6,
                        onPress() {
                            gsap.to(cardEl, { scale: 1.09, rotation: -3, zIndex: 40, duration: 0.2, ease: 'power2.out' });
                        },
                        onClick(evt) {
                            gsap.to(cardEl, { x: 0, y: 0, scale: 1, rotation: 0, zIndex: 1, duration: 0.25 });
                            if (stickerClickHandlerRef.current) {
                                stickerClickHandlerRef.current(wordItem, idx, evt);
                            }
                        },
                        onDrag() {
                            justDraggedUntilRef.current = Date.now() + 260;
                            if (!dropZoneRef.current) return;
                            const over = Draggable.hitTest(cardEl, dropZoneRef.current, '30%');
                            dropZoneRef.current.classList.toggle('is-hovered', Boolean(over));
                        },
                        onRelease() {
                            if (Math.hypot(this.x || 0, this.y || 0) > 6) {
                                justDraggedUntilRef.current = Date.now() + 260;
                            }
                            const dropEl = dropZoneRef.current;
                            if (dropEl) dropEl.classList.remove('is-hovered');
                            const hit = dropEl && Draggable.hitTest(cardEl, dropEl, '30%');

                            if (hit) {
                                // Celebratory chomp into the Dino Treasure Chest, then spring back with Golden Collected Star!
                                const tl = gsap.timeline();
                                tl.to(cardEl, { scale: 0.35, rotation: 25, duration: 0.22, ease: 'back.in(1.6)' })
                                  .fromTo(dropEl,
                                      { scale: 1.24, rotation: -6 },
                                      { scale: 1, rotation: 0, duration: 0.55, ease: 'elastic.out(1.2, 0.4)' },
                                      '-=0.05'
                                  )
                                  .to(cardEl, { x: 0, y: 0, scale: 1, rotation: 0, zIndex: 1, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, '-=0.35');

                                const rect = dropEl.getBoundingClientRect();
                                if (typeof window.burstPlayfulStars === 'function') {
                                    window.burstPlayfulStars(rect.left + rect.width / 2, rect.top + rect.height / 2, [wordItem.emoji, '⭐', '💎', '🎉', '✨']);
                                }
                                if (window.soundEngine) window.soundEngine.playSfx('combo');
                                if (typeof window.speakWord === 'function') window.speakWord(wordItem.en);

                                setActiveSpotlight(wordItem);
                                setCollectedMap(prev => {
                                    const k = `${sceneKey}:${wordItem.en}`;
                                    if (!prev[k]) {
                                        setBonusStars(s => s + 5);
                                    }
                                    return { ...prev, [k]: true };
                                });
                            } else {
                                gsap.to(cardEl, {
                                    x: 0,
                                    y: 0,
                                    scale: 1,
                                    rotation: 0,
                                    zIndex: 1,
                                    duration: 0.5,
                                    ease: 'elastic.out(1, 0.55)'
                                });
                            }
                        }
                    });
                    return instances[0];
                }).filter(Boolean);
            }

            return () => {
                draggables.forEach(d => d && d.kill());
            };
        }, { scope: playgroundRef, dependencies: [sceneKey, quizMode], revertOnUpdate: true });

        const handleSceneSwitch = contextSafe((nextKey) => {
            if (nextKey === sceneKey) return;
            if (window.soundEngine) window.soundEngine.playSfx('pop');
            setSceneKey(nextKey);
            setActiveSpotlight(null);
            setQuizTargetIdx(0);
        });

        const startOrNextQuizQuestion = contextSafe((wordsList, avoidIdx = -1) => {
            const candidates = wordsList.map((_, i) => i).filter(i => i !== avoidIdx);
            const chosenIdx = candidates[Math.floor(Math.random() * candidates.length)] || 0;
            setQuizTargetIdx(chosenIdx);
            const targetWord = wordsList[chosenIdx];
            if (targetWord && typeof window.speakWord === 'function') {
                setTimeout(() => window.speakWord(targetWord.en), 180);
            }
        });

        const handleToggleQuizMode = contextSafe(() => {
            const nextQuiz = !quizMode;
            setQuizMode(nextQuiz);
            if (window.soundEngine) window.soundEngine.playSfx('whoosh');
            if (nextQuiz) {
                startOrNextQuizQuestion(currentWords, -1);
            }
        });

        const handleStickerClick = contextSafe((wordItem, idx, evt) => {
            const now = Date.now();
            if (now < justDraggedUntilRef.current) return;
            if (now - lastClickHandledAtRef.current < 120) return;
            lastClickHandledAtRef.current = now;

            const cardEl = stickerRefs.current[idx];
            if (!quizMode) {
                if (cardEl) {
                    gsap.fromTo(cardEl,
                        { scale: 0.86, rotation: -6 },
                        { scale: 1, rotation: 0, duration: 0.55, ease: 'elastic.out(1.2, 0.4)' }
                    );
                }
                setActiveSpotlight(wordItem);
                if (window.soundEngine) window.soundEngine.playSfx('pop');
                if (typeof window.speakWord === 'function') window.speakWord(wordItem.en);
                if (evt && typeof window.burstPlayfulStars === 'function') {
                    window.burstPlayfulStars(evt.clientX, evt.clientY, [wordItem.emoji, '✨', '⭐']);
                }
                return;
            }

            // Quiz Mode: Check if tapped sticker matches target!
            const targetWord = currentWords[quizTargetIdx];
            if (targetWord && wordItem.en === targetWord.en) {
                if (cardEl) {
                    gsap.fromTo(cardEl,
                        { scale: 1.22, y: -14 },
                        { scale: 1, y: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.4)' }
                    );
                }
                if (window.soundEngine) window.soundEngine.playSfx('correct');
                if (typeof window.speakCheer === 'function') window.speakCheer('Awesome!');
                if (evt && typeof window.burstPlayfulStars === 'function') {
                    window.burstPlayfulStars(evt.clientX, evt.clientY, ['🎉', '⭐', wordItem.emoji, '🏆', '🌈']);
                }
                setBonusStars(s => s + 10);
                setCollectedMap(prev => ({ ...prev, [`${sceneKey}:${wordItem.en}`]: true }));
                setActiveSpotlight(wordItem);
                setTimeout(() => startOrNextQuizQuestion(currentWords, idx), 900);
            } else {
                if (cardEl) {
                    gsap.fromTo(cardEl,
                        { x: -10 },
                        { x: 0, duration: 0.4, ease: 'elastic.out(1.5, 0.3)' }
                    );
                }
                if (window.soundEngine) window.soundEngine.playSfx('boing');
                if (targetWord && typeof window.speakWord === 'function') {
                    window.speakWord(targetWord.en);
                }
            }
        });

        stickerClickHandlerRef.current = handleStickerClick;
        const quizTargetWord = currentWords[quizTargetIdx] || currentWords[0];

        return h('section', { className: 'section sticker-playground-section', id: 'stickerPlaygroundSection' },
            h('div', { className: 'container' },
                h('div', {
                    className: 'sticker-playground-board',
                    ref: playgroundRef,
                    style: { background: currentScene.bgGradient, '--scene-accent': currentScene.accent }
                },
                    // Top Header
                    h('div', { className: 'spb-header' },
                        h('div', { className: 'spb-title-group' },
                            h('span', { className: 'spb-kicker' }, '🎪 SÂN CHƠI TƯƠNG TÁC MỚI • CHẠM & KÉO THẢ'),
                            h('h2', { className: 'spb-title' }, 'Khu Vườn Sticker Từ Vựng Biết Nói ✨'),
                            h('p', { className: 'spb-subtitle' }, currentScene.mascotHint)
                        ),
                        h('div', { className: 'spb-score-pill' },
                            h('span', null, '🎁 Kho báu: '),
                            h('strong', null, `${collectedCount}/${currentWords.length}`),
                            h('span', { className: 'spb-bonus-badge' }, `+${bonusStars} ⭐`)
                        )
                    ),

                    // Scene Selector + Quiz Mode Switcher
                    h('div', { className: 'spb-toolbar' },
                        h('div', { className: 'spb-scene-tabs' },
                            Object.entries(STICKER_SCENES).map(([key, sc]) =>
                                h('button', {
                                    key,
                                    type: 'button',
                                    className: `spb-scene-btn ${sceneKey === key ? 'active' : ''}`,
                                    onClick: () => handleSceneSwitch(key)
                                }, sc.title)
                            )
                        ),
                        h('button', {
                            type: 'button',
                            className: `spb-quiz-toggle-btn ${quizMode ? 'is-quiz' : ''}`,
                            onClick: handleToggleQuizMode
                        }, quizMode ? '🔙 Về Chế Độ Kéo Thả Kho Báu' : '🎯 Bật Thử Thách Nghe & Tìm Từ!')
                    ),

                    // Quiz Prompt Banner when Quiz Mode is ON
                    quizMode && quizTargetWord ? h('div', { className: 'spb-quiz-banner' },
                        h('div', { className: 'spb-quiz-left' },
                            h('span', { className: 'spb-quiz-mascot' }, '🦊'),
                            h('div', null,
                                h('div', { className: 'spb-quiz-ask' },
                                    'Đố bé chạm đúng thẻ từ: ',
                                    h('strong', null, quizTargetWord.en),
                                    h('code', null, ` ${quizTargetWord.ipa}`)
                                ),
                                h('small', null, 'Nghe kỹ phát âm và chạm thật nhanh vào sticker tương ứng nhé!')
                            )
                        ),
                        h('button', {
                            type: 'button',
                            className: 'btn btn-primary btn-sm',
                            onClick: () => window.speakWord && window.speakWord(quizTargetWord.en)
                        }, '🔊 Nghe lại từ')
                    ) : null,

                    // Stickers Grid
                    h('div', { className: 'spb-stickers-grid' },
                        currentWords.map((item, idx) => {
                            const isCollected = Boolean(collectedMap[`${sceneKey}:${item.en}`]);
                            return h('div', {
                                key: `${sceneKey}-${item.en}`,
                                ref: (el) => { stickerRefs.current[idx] = el; },
                                className: `clay-sticker-card ${isCollected ? 'is-collected' : ''} ${quizMode ? 'quiz-card-mode' : ''}`,
                                onClick: (e) => handleStickerClick(item, idx, e)
                            },
                                isCollected ? h('span', { className: 'sticker-collected-tick', title: 'Đã thu thập vào kho báu!' }, '🌟') : null,
                                h('div', { className: 'clay-sticker-emoji' }, item.emoji),
                                h('div', { className: 'clay-sticker-en' }, item.en),
                                !quizMode ? h('div', { className: 'clay-sticker-ipa' }, item.ipa) : null,
                                !quizMode ? h('div', { className: 'clay-sticker-vi' }, item.vi) : h('div', { className: 'clay-sticker-vi' }, '👆 Chạm chọn!'),
                                h('span', { className: 'clay-sticker-audio-dot' }, '🔊')
                            );
                        })
                    ),

                    // Bottom Bar: Active Word Speech Spotlight + Hungry Dino Treasure Drop Zone
                    h('div', { className: 'spb-bottom-stage' },
                        h('div', { className: 'spb-spotlight-box' },
                            activeSpotlight ? h('div', { className: 'spb-spotlight-content' },
                                h('span', { className: 'spb-spot-emoji' }, activeSpotlight.emoji),
                                h('div', { className: 'spb-spot-text' },
                                    h('div', { className: 'spb-spot-top' },
                                        h('strong', null, activeSpotlight.en),
                                        h('code', null, activeSpotlight.ipa),
                                        h('span', { className: 'spb-spot-vi' }, `— ${activeSpotlight.vi}`)
                                    ),
                                    h('div', { className: 'spb-spot-sentence' }, `"${activeSpotlight.sentence}"`)
                                ),
                                h('button', {
                                    type: 'button',
                                    className: 'btn-speak-mini-toy',
                                    onClick: () => window.speakWord && window.speakWord(activeSpotlight.sentence)
                                }, '🔊 Đọc cả câu')
                            ) : h('div', { className: 'spb-spotlight-empty' },
                                '👆 Bấm vào bất kỳ Sticker 3D nào ở trên để nghe phát âm chuẩn & xem câu ví dụ vui nhộn!'
                            )
                        ),

                        !quizMode ? h('div', {
                            id: 'treasureDropZone',
                            className: 'spb-treasure-dropzone',
                            ref: dropZoneRef
                        },
                            h('div', { className: 'tdz-icons' },
                                h('span', { className: 'tdz-dino' }, '🦖'),
                                h('span', { className: 'tdz-chest' }, '🎁')
                            ),
                            h('div', { className: 'tdz-copy' },
                                h('strong', null, 'Rương Kho Báu Từ Vựng'),
                                h('span', null, 'Kéo thả Sticker vào đây để thu thập Sao!')
                            )
                        ) : null
                    )
                )
            )
        );
    }

    // =========================================================================
    // 3. <AdventureQuestMap /> — Winding Treasure Island Map on Curriculum Page
    // =========================================================================
    function readLiveUnitsData() {
        if (typeof UNITS_DATA !== 'undefined' && Array.isArray(UNITS_DATA)) return UNITS_DATA;
        if (Array.isArray(window.UNITS_DATA)) return window.UNITS_DATA;
        return [];
    }

    function AdventureQuestMap() {
        const [units, setUnits] = useState(() => [...readLiveUnitsData()]);
        const [selectedIdx, setSelectedIdx] = useState(0);
        const mapRef = useRef(null);
        const islandRefs = useRef([]);
        const explorerRef = useRef(null);

        useEffect(() => {
            const syncUnits = () => {
                setUnits([...readLiveUnitsData()]);
            };
            syncUnits();
            window.addEventListener('funwords:curriculum-updated', syncUnits);
            const pollTimer = setTimeout(syncUnits, 700);
            return () => {
                window.removeEventListener('funwords:curriculum-updated', syncUnits);
                clearTimeout(pollTimer);
            };
        }, []);

        const { contextSafe } = useGSAP(() => {
            const nodes = islandRefs.current.filter(Boolean);
            if (nodes.length > 0) {
                gsap.fromTo(nodes,
                    { scale: 0.7, y: 24, autoAlpha: 0 },
                    { scale: 1, y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.09, ease: 'back.out(1.7)' }
                );
            }
        }, { scope: mapRef, dependencies: [units.length] });

        const handleIslandClick = contextSafe((unit, idx) => {
            setSelectedIdx(idx);
            const nodeEl = islandRefs.current[idx];
            if (nodeEl) {
                gsap.fromTo(nodeEl,
                    { scale: 0.85, rotation: -6 },
                    { scale: 1, rotation: 0, duration: 0.55, ease: 'elastic.out(1.2, 0.4)' }
                );
                if (explorerRef.current) {
                    gsap.fromTo(explorerRef.current,
                        { y: -22, scale: 1.25 },
                        { y: 0, scale: 1, duration: 0.5, ease: 'bounce.out' }
                    );
                }
            }
            if (window.soundEngine) window.soundEngine.playSfx('pop');

            // Smoothly scroll down to the corresponding Unit card in #curriculumUnitsList
            const cards = document.querySelectorAll('#curriculumUnitsList .curriculum-unit-card');
            const targetCard = cards[idx];
            if (targetCard) {
                targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                gsap.fromTo(targetCard,
                    { scale: 0.97 },
                    { scale: 1, duration: 0.6, ease: 'elastic.out(1.1, 0.45)', clearProps: 'transform' }
                );
            }
        });

        if (!units || units.length === 0) return null;

        return h('div', { className: 'adventure-quest-map-card', ref: mapRef },
            h('div', { className: 'aqm-header' },
                h('div', null,
                    h('span', { className: 'aqm-badge' }, '🗺️ BẢN ĐỒ PHIÊU LƯU ĐẢO TỪ VỰNG'),
                    h('h3', { className: 'aqm-title' }, 'Chạm vào Hòn Đảo Unit để Tàu Vũ Trụ Nhí bay tới bài học!')
                ),
                h('div', { className: 'aqm-explorer-status', ref: explorerRef },
                    h('span', { className: 'aqm-fox' }, '🦊🚀'),
                    h('span', null, `Đang khám phá: Unit ${units[selectedIdx]?.unit_number || 1}`)
                )
            ),
            h('div', { className: 'aqm-islands-track' },
                units.map((u, idx) => {
                    const stars = Number(((window.UNIT_PROGRESS || {})[u.id] || {}).stars || 0);
                    const partCount = (u.parts || []).length;
                    const isCurrent = idx === selectedIdx;
                    return h(React.Fragment, { key: u.id || idx },
                        h('button', {
                            type: 'button',
                            ref: (el) => { islandRefs.current[idx] = el; },
                            className: `aqm-island-node ${isCurrent ? 'active' : ''}`,
                            style: { '--island-color': u.color || '#6C63FF' },
                            onClick: () => handleIslandClick(u, idx)
                        },
                            isCurrent ? h('span', { className: 'aqm-here-flag' }, '🚩 Bé đang ở đây!') : null,
                            h('div', { className: 'aqm-island-orb' }, u.icon || '🏝️'),
                            h('div', { className: 'aqm-island-num' }, `Đảo Unit ${u.unit_number}`),
                            h('div', { className: 'aqm-island-name' }, u.title),
                            h('div', { className: 'aqm-island-meta' }, `🎮 ${partCount} trò • ⭐ ${stars}`)
                        ),
                        idx < units.length - 1
                            ? h('div', { className: 'aqm-trail-connector', 'aria-hidden': 'true' }, '• • • ✈️ • • •')
                            : null
                    );
                })
            )
        );
    }

    // Mount all React + GSAP islands cleanly when DOM is ready
    function mountAllIslands() {
        const ribbonNode = document.getElementById('reactMagicWorldRibbon');
        if (ribbonNode && !ribbonNode.dataset.mounted) {
            ribbonNode.dataset.mounted = '1';
            ReactDOM.createRoot(ribbonNode).render(h(MagicWorldRibbon));
        }

        const playgroundNode = document.getElementById('reactTalkingPlaygroundRoot');
        if (playgroundNode && !playgroundNode.dataset.mounted) {
            playgroundNode.dataset.mounted = '1';
            ReactDOM.createRoot(playgroundNode).render(h(TalkingStickerPlayground));
        }

        const mapNode = document.getElementById('reactAdventureMapRoot');
        if (mapNode && !mapNode.dataset.mounted) {
            mapNode.dataset.mounted = '1';
            ReactDOM.createRoot(mapNode).render(h(AdventureQuestMap));
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountAllIslands);
    } else {
        mountAllIslands();
    }
})();
