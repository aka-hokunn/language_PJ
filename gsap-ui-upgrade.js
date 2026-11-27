/* ==========================================================================
   🌈 FunWords - GSAP Core, Timeline, ScrollTrigger & Flip Choreography Engine
   Follows official GSAP performance & accessibility (gsap.matchMedia) rules:
   - Transform aliases only (x, y, scale, rotation, rotationX, rotationY, autoAlpha)
   - gsap.quickTo() for high-frequency pointer parallax & 3D card tilt
   - gsap.timeline() with labels & position parameters
   - ScrollTrigger.batch() + ScrollTrigger.refresh() on dynamic DOM updates
   - Flip.getState() -> DOM change -> Flip.from() on game filter transitions
   ========================================================================== */

(function initFunWordsGsapEngine() {
    if (typeof window === 'undefined' || typeof window.gsap === 'undefined') return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const Flip = window.Flip;
    const Draggable = window.Draggable;

    const pluginsToRegister = [ScrollTrigger, Flip, Draggable].filter(Boolean);
    if (pluginsToRegister.length > 0) {
        gsap.registerPlugin(...pluginsToRegister);
    }

    let prefersReducedMotion = false;
    let isDesktopViewport = true;

    // 1. Accessibility & Responsive setup via gsap.matchMedia()
    const mm = gsap.matchMedia();
    mm.add(
        {
            isDesktop: '(min-width: 800px)',
            isMobile: '(max-width: 799px)',
            reduceMotion: '(prefers-reduced-motion: reduce)'
        },
        (context) => {
            const { isDesktop, reduceMotion } = context.conditions;
            prefersReducedMotion = Boolean(reduceMotion);
            isDesktopViewport = Boolean(isDesktop);

            if (reduceMotion) {
                gsap.defaults({ duration: 0 });
                return () => {};
            }

            gsap.defaults({ duration: 0.55, ease: 'power2.out' });

            // Hero Entrance Master Timeline (scoped to #heroSection)
            const heroEl = document.getElementById('heroSection');
            if (heroEl) {
                const heroTl = gsap.timeline({
                    defaults: { ease: 'back.out(1.6)', duration: 0.65 }
                });

                heroTl
                    .addLabel('intro', 0)
                    .from('#heroSection .hero-badge', {
                        y: -26,
                        scale: 0.75,
                        autoAlpha: 0
                    }, 'intro')
                    .addLabel('headline', 'intro+=0.12')
                    .from('#heroMainTitle .title-line', {
                        y: 36,
                        rotationX: -25,
                        autoAlpha: 0,
                        stagger: 0.11,
                        ease: 'back.out(1.8)'
                    }, 'headline')
                    .from('#heroMainDesc', {
                        y: 22,
                        autoAlpha: 0,
                        duration: 0.5,
                        ease: 'power2.out'
                    }, 'headline+=0.22')
                    .addLabel('cta', 'headline+=0.32')
                    .from('#heroSection .hero-buttons .btn', {
                        y: 24,
                        scale: 0.85,
                        autoAlpha: 0,
                        stagger: 0.09,
                        clearProps: 'transform'
                    }, 'cta')
                    .from('#heroSection .hero-stat', {
                        y: 18,
                        autoAlpha: 0,
                        stagger: 0.08
                    }, 'cta+=0.12')
                    .addLabel('mascot', 'intro+=0.18')
                    .from('#mascotContainer', {
                        scale: 0.72,
                        y: 40,
                        rotation: -6,
                        autoAlpha: 0,
                        duration: 0.85,
                        ease: 'elastic.out(1, 0.55)',
                        clearProps: 'transform'
                    }, 'mascot')
                    .addLabel('squad', 'cta+=0.15')
                    .from('#heroSection .squad-card', {
                        y: 28,
                        scale: 0.82,
                        autoAlpha: 0,
                        stagger: 0.08,
                        clearProps: 'transform'
                    }, 'squad');
            }

            // Desktop pointer parallax on Hero ambient clouds, bee & plane using gsap.quickTo()
            let removeHeroParallax = null;
            if (isDesktop && heroEl) {
                const cloud1X = gsap.quickTo('.cartoon-cloud.cloud-1', 'x', { duration: 0.7, ease: 'power3.out' });
                const cloud1Y = gsap.quickTo('.cartoon-cloud.cloud-1', 'y', { duration: 0.7, ease: 'power3.out' });
                const cloud2X = gsap.quickTo('.cartoon-cloud.cloud-2', 'x', { duration: 0.9, ease: 'power3.out' });
                const cloud2Y = gsap.quickTo('.cartoon-cloud.cloud-2', 'y', { duration: 0.9, ease: 'power3.out' });
                const beeX = gsap.quickTo('#cartoonBee', 'x', { duration: 0.5, ease: 'power2.out' });
                const beeY = gsap.quickTo('#cartoonBee', 'y', { duration: 0.5, ease: 'power2.out' });
                const planeX = gsap.quickTo('#cartoonPaperPlane', 'x', { duration: 0.65, ease: 'power2.out' });
                const planeY = gsap.quickTo('#cartoonPaperPlane', 'y', { duration: 0.65, ease: 'power2.out' });

                const onHeroMove = (e) => {
                    const rect = heroEl.getBoundingClientRect();
                    const relX = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
                    const relY = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
                    cloud1X(relX * -28);
                    cloud1Y(relY * -18);
                    cloud2X(relX * 34);
                    cloud2Y(relY * 22);
                    beeX(relX * 42);
                    beeY(relY * -30);
                    planeX(relX * -38);
                    planeY(relY * 26);
                };

                heroEl.addEventListener('pointermove', onHeroMove);
                removeHeroParallax = () => heroEl.removeEventListener('pointermove', onHeroMove);
            }

            // ScrollTrigger.batch() for playful section & card entrances on Home page
            if (ScrollTrigger) {
                gsap.set('#page-home .games-preview-section .game-card', { autoAlpha: 1 });
                ScrollTrigger.batch('#page-home .games-preview-section .game-card', {
                    start: 'top 88%',
                    once: true,
                    onEnter: (batch) => {
                        gsap.from(batch, {
                            y: 44,
                            scale: 0.88,
                            rotation: (i) => (i % 2 === 0 ? -2.5 : 2.5),
                            autoAlpha: 0,
                            duration: 0.65,
                            stagger: 0.09,
                            ease: 'back.out(1.6)',
                            overwrite: 'auto',
                            clearProps: 'transform'
                        });
                    }
                });

                ScrollTrigger.batch('#page-home .daily-word-card, #page-home .morph-theater-wrapper', {
                    start: 'top 86%',
                    once: true,
                    onEnter: (batch) => {
                        gsap.from(batch, {
                            y: 36,
                            scale: 0.95,
                            autoAlpha: 0,
                            duration: 0.7,
                            stagger: 0.12,
                            ease: 'back.out(1.4)',
                            overwrite: 'auto',
                            clearProps: 'transform'
                        });
                    }
                });
            }

            return () => {
                if (removeHeroParallax) removeHeroParallax();
            };
        }
    );

    // 2. Interactive 3D Clay Tilt on Cards via Event Delegation + gsap.quickTo()
    const tiltWeakMap = new WeakMap();
    function getCardQuickTos(card) {
        let q = tiltWeakMap.get(card);
        if (!q) {
            gsap.set(card, { transformPerspective: 850 });
            q = {
                rotX: gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power2.out' }),
                rotY: gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power2.out' }),
                y: gsap.quickTo(card, 'y', { duration: 0.35, ease: 'power2.out' }),
                scale: gsap.quickTo(card, 'scale', { duration: 0.35, ease: 'power2.out' })
            };
            tiltWeakMap.set(card, q);
        }
        return q;
    }

    document.addEventListener('pointermove', (e) => {
        if (prefersReducedMotion || !isDesktopViewport) return;
        const card = e.target && e.target.closest
            ? e.target.closest('.game-card, .curriculum-part-card, .badge-card:not(.locked)')
            : null;
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        const q = getCardQuickTos(card);
        q.rotX(py * -11);
        q.rotY(px * 11);
        q.y(-8);
        q.scale(1.025);
    });

    document.addEventListener('pointerout', (e) => {
        if (prefersReducedMotion || !isDesktopViewport) return;
        const card = e.target && e.target.closest
            ? e.target.closest('.game-card, .curriculum-part-card, .badge-card:not(.locked)')
            : null;
        if (!card) return;
        if (e.relatedTarget && card.contains(e.relatedTarget)) return;
        const q = tiltWeakMap.get(card);
        if (q) {
            q.rotX(0);
            q.rotY(0);
            q.y(0);
            q.scale(1);
        }
    });

    // 3. Tactile Jelly Pop on Toy Buttons & Category Chips
    document.addEventListener('pointerdown', (e) => {
        if (prefersReducedMotion) return;
        const btn = e.target && e.target.closest
            ? e.target.closest('.btn, .category-chip, .spelling-act-btn, .fc-btn, .key-btn, .scramble-word-btn')
            : null;
        if (!btn) return;
        gsap.fromTo(btn,
            { scale: 1 },
            { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.inOut', overwrite: 'auto' }
        );
    });

    // 4. Magic Star Wand Follower (toggled via window.funwordsMagicWandEnabled)
    window.funwordsMagicWandEnabled = true;
    const wandFollower = document.createElement('div');
    wandFollower.id = 'gsapMagicCursorOrb';
    wandFollower.className = 'gsap-magic-cursor-orb';
    wandFollower.setAttribute('aria-hidden', 'true');
    wandFollower.innerHTML = '<span>✨</span>';
    document.body.appendChild(wandFollower);

    const orbX = gsap.quickTo(wandFollower, 'x', { duration: 0.28, ease: 'power3.out' });
    const orbY = gsap.quickTo(wandFollower, 'y', { duration: 0.28, ease: 'power3.out' });

    window.addEventListener('pointermove', (e) => {
        if (prefersReducedMotion || !isDesktopViewport || !window.funwordsMagicWandEnabled) {
            gsap.set(wandFollower, { autoAlpha: 0 });
            return;
        }
        gsap.set(wandFollower, { autoAlpha: 0.9 });
        orbX(e.clientX + 12);
        orbY(e.clientY + 12);
    });

    // Burst of playful GSAP particles at any coordinate
    function burstPlayfulStars(clientX, clientY, emojis = ['⭐', '✨', '🌈', '💖', '🎉', '🦄']) {
        if (prefersReducedMotion) return;
        const count = 12;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('span');
            p.className = 'gsap-star-burst-particle';
            p.textContent = emojis[i % emojis.length];
            document.body.appendChild(p);

            const angle = (i / count) * Math.PI * 2 + (Math.random() * 0.4 - 0.2);
            const distance = 55 + Math.random() * 75;
            gsap.set(p, {
                x: clientX,
                y: clientY,
                scale: 0.3,
                rotation: 0,
                autoAlpha: 1
            });

            gsap.to(p, {
                x: clientX + Math.cos(angle) * distance,
                y: clientY + Math.sin(angle) * distance - 25,
                scale: 1.1 + Math.random() * 0.5,
                rotation: (Math.random() - 0.5) * 220,
                autoAlpha: 0,
                duration: 0.75 + Math.random() * 0.35,
                ease: 'power2.out',
                onComplete: () => p.remove()
            });
        }
    }
    window.burstPlayfulStars = burstPlayfulStars;

    // 5. Enhance SPA Page Navigation, Game Filter (with Flip!), Curriculum Updates, and Gameplay Moments
    window.addEventListener('DOMContentLoaded', () => {
        // 5a. Enhance showPage() with smooth GSAP page entrance & ScrollTrigger.refresh()
        if (typeof window.showPage === 'function' && !window.__gsapShowPageWrapped) {
            const origShowPage = window.showPage;
            window.showPage = function(pageId) {
                origShowPage(pageId);
                if (prefersReducedMotion) return;

                const pageEl = document.getElementById(`page-${pageId}`);
                if (pageEl) {
                    const headerOrHero = pageEl.querySelector('.page-header, .gameplay-header, .hero-content');
                    if (headerOrHero && pageId !== 'home') {
                        gsap.fromTo(headerOrHero,
                            { y: -18, autoAlpha: 0.4 },
                            { y: 0, autoAlpha: 1, duration: 0.42, ease: 'power2.out', clearProps: 'transform' }
                        );
                    }
                    if (pageId === 'curriculum') {
                        gsap.fromTo('#curriculumUnitsList .curriculum-unit-card',
                            { y: 26, autoAlpha: 0 },
                            { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.08, ease: 'back.out(1.4)', clearProps: 'transform' }
                        );
                    } else if (pageId === 'achievements') {
                        gsap.fromTo('#page-achievements .achievement-stat-card, #badgesGrid .badge-card',
                            { scale: 0.85, y: 20, autoAlpha: 0 },
                            { scale: 1, y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.04, ease: 'back.out(1.5)', clearProps: 'transform' }
                        );
                    }
                }
                if (ScrollTrigger) {
                    setTimeout(() => ScrollTrigger.refresh(), 120);
                }
            };
            window.__gsapShowPageWrapped = true;
        }

        // 5b. Enhance filterGames() with GSAP Flip layout animation!
        if (typeof window.filterGames === 'function' && Flip && !window.__gsapFilterGamesWrapped) {
            const origFilterGames = window.filterGames;
            window.filterGames = function(difficulty) {
                if (prefersReducedMotion) {
                    origFilterGames(difficulty);
                    return;
                }
                const cards = gsap.utils.toArray('#gamesListGrid .game-card');
                const state = Flip.getState(cards);

                document.querySelectorAll('.filter-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.textContent.toLowerCase().includes(
                        difficulty === 'all' ? 'tất cả' : difficulty === 'easy' ? 'dễ' : difficulty === 'medium' ? 'trung bình' : 'khó'
                    ));
                });

                cards.forEach(card => {
                    const show = difficulty === 'all' || card.dataset.difficulty === difficulty;
                    card.style.display = show ? '' : 'none';
                });

                Flip.from(state, {
                    duration: 0.5,
                    scale: true,
                    ease: 'back.out(1.4)',
                    stagger: 0.04,
                    onEnter: (elements) => gsap.fromTo(elements, { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }),
                    onLeave: (elements) => gsap.to(elements, { autoAlpha: 0, scale: 0.7, duration: 0.25 })
                });
            };
            window.__gsapFilterGamesWrapped = true;
        }

        // 5c. Broadcast Curriculum & Morph World updates to React + GSAP components
        if (typeof window.switchMorphWorld === 'function' && !window.__gsapSwitchWorldWrapped) {
            const origSwitchWorld = window.switchMorphWorld;
            window.switchMorphWorld = function(worldKey, options) {
                origSwitchWorld(worldKey, options);
                window.dispatchEvent(new CustomEvent('funwords:world-changed', { detail: { worldKey } }));
            };
            window.__gsapSwitchWorldWrapped = true;
        }

        if (typeof window.renderCurriculumPage === 'function' && !window.__gsapCurriculumWrapped) {
            const origRenderCurriculum = window.renderCurriculumPage;
            window.renderCurriculumPage = function() {
                origRenderCurriculum();
                window.dispatchEvent(new CustomEvent('funwords:curriculum-updated'));
                if (ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 80);
            };
            window.__gsapCurriculumWrapped = true;
        }

        if (typeof window.renderHomeCategories === 'function' && !window.__gsapCategoriesWrapped) {
            const origRenderHomeCats = window.renderHomeCategories;
            window.renderHomeCategories = function() {
                origRenderHomeCats();
                if (!prefersReducedMotion) {
                    gsap.fromTo('#homeCategoriesScroll .category-chip',
                        { scale: 0.85, y: 16, autoAlpha: 0 },
                        { scale: 1, y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.035, ease: 'back.out(1.7)', clearProps: 'transform' }
                    );
                }
            };
            window.__gsapCategoriesWrapped = true;
        }

        // 5d. Pulse header Star & Score counters whenever showFeedback runs!
        if (typeof window.showFeedback === 'function' && !window.__gsapFeedbackWrapped) {
            const origShowFeedback = window.showFeedback;
            window.showFeedback = function(correct, word) {
                origShowFeedback(correct, word);
                if (prefersReducedMotion) return;
                if (correct) {
                    gsap.fromTo('#gpScore, .stars-badge',
                        { scale: 1.38, rotation: -6 },
                        { scale: 1, rotation: 0, duration: 0.55, ease: 'elastic.out(1.2, 0.4)' }
                    );
                    burstPlayfulStars(window.innerWidth * 0.5, window.innerHeight * 0.36);
                } else {
                    gsap.fromTo('#gpLives',
                        { x: -8, scale: 1.25 },
                        { x: 0, scale: 1, duration: 0.45, ease: 'elastic.out(1.5, 0.3)' }
                    );
                }
            };
            window.__gsapFeedbackWrapped = true;
        }

        // 5e. Enhance Result Modal (#resultModal) with 3D Star Slam Timeline & Score Count-up!
        if (typeof window.endGame === 'function' && !window.__gsapEndGameWrapped) {
            const origEndGame = window.endGame;
            window.endGame = function() {
                const wasAlreadyEnded = window.gameState && window.gameState.isEnded;
                origEndGame();
                if (wasAlreadyEnded || prefersReducedMotion) return;

                const modalCard = document.querySelector('#resultModal .result-modal');
                const stars = document.querySelectorAll('#resultStars .result-star');
                const scoreEl = document.getElementById('resultScore');
                const targetScore = parseInt(scoreEl?.textContent || '0', 10) || 0;

                const tl = gsap.timeline({ defaults: { ease: 'back.out(1.7)' } });
                if (modalCard) {
                    tl.fromTo(modalCard,
                        { scale: 0.65, y: 40, rotation: -3, autoAlpha: 0 },
                        { scale: 1, y: 0, rotation: 0, autoAlpha: 1, duration: 0.55, clearProps: 'transform' },
                        0
                    );
                }
                if (stars.length > 0) {
                    tl.fromTo(stars,
                        { scale: 0, rotation: -120, y: -30, autoAlpha: 0 },
                        { scale: 1, rotation: 0, y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.16, ease: 'elastic.out(1.15, 0.45)' },
                        0.22
                    );
                }
                if (scoreEl && targetScore > 0) {
                    const counter = { val: 0 };
                    tl.to(counter, {
                        val: targetScore,
                        duration: 0.75,
                        ease: 'power2.out',
                        onUpdate: () => {
                            scoreEl.textContent = Math.round(counter.val);
                        }
                    }, 0.2);
                }
            };
            window.__gsapEndGameWrapped = true;
        }

        // 5f. Observe #gameplayContainer for new game board renders (Word Match, Spelling, Xếp Từ, Flashcards)
        const gpContainer = document.getElementById('gameplayContainer');
        if (gpContainer && typeof MutationObserver !== 'undefined') {
            let lastBoardSig = '';
            const observer = new MutationObserver(() => {
                if (prefersReducedMotion) return;
                const placedWords = gpContainer.querySelectorAll('.scramble-placed-word');
                if (placedWords.length > 0) {
                    const newest = placedWords[placedWords.length - 1];
                    if (!newest.dataset.gsapAnimated) {
                        newest.dataset.gsapAnimated = '1';
                        gsap.fromTo(newest,
                            { scale: 0.55, y: 18, rotation: -6 },
                            { scale: 1, y: 0, rotation: 0, duration: 0.42, ease: 'back.out(2.2)', clearProps: 'transform' }
                        );
                    }
                    // Celebratory Mexican-wave jump when all words turn .correct!
                    if (Array.from(placedWords).every(el => el.classList.contains('correct')) && !gpContainer.dataset.wavePlayed) {
                        gpContainer.dataset.wavePlayed = '1';
                        gsap.to(placedWords, {
                            y: -14,
                            scale: 1.08,
                            duration: 0.22,
                            stagger: 0.06,
                            yoyo: true,
                            repeat: 1,
                            ease: 'power2.out'
                        });
                    }
                    return;
                }

                // New question / board rendered
                gpContainer.dataset.wavePlayed = '';
                const sig = `${gpContainer.firstElementChild?.className || ''}_${gpContainer.querySelectorAll('button, .match-item, .letter-box').length}`;
                if (sig !== lastBoardSig) {
                    lastBoardSig = sig;
                    const items = gpContainer.querySelectorAll('.scramble-word-btn, .match-item, .letter-box, .fillblank-option, .flashcard-wrapper');
                    if (items.length > 0) {
                        gsap.fromTo(items,
                            { y: 18, scale: 0.88, autoAlpha: 0 },
                            { y: 0, scale: 1, autoAlpha: 1, duration: 0.38, stagger: 0.03, ease: 'back.out(1.6)', clearProps: 'transform' }
                        );
                    }
                }
            });
            observer.observe(gpContainer, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        }
    });
})();
