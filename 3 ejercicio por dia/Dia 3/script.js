/**
 * ==========================================================================
 * CHAINSAW MAN: BOMB GIRL ARC - SCROLLYTELLING ENGINE
 * Features:
 *  - IntersectionObserver Scene Director (Hero -> Café -> Pool -> Bomb -> Rain)
 *  - Dynamic Particle Canvas Engine (Petals, Sparks, Embers, Rain Splashes)
 *  - Native Web Audio API Sound Synthesizer (Detonations, Ambient, Rain)
 *  - Contextual Morphing Cursor
 *  - Reading Progress Bar & Interactive Triggers
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    /* --------------------------------------------------------------------------
       1. GLOBAL STATE & THEME PHASES
       -------------------------------------------------------------------------- */
    const State = {
        activePhase: 'hero',
        soundActive: false,
        cursorX: window.innerWidth / 2,
        cursorY: window.innerHeight / 2,
        dotX: window.innerWidth / 2,
        dotY: window.innerHeight / 2
    };

    /* --------------------------------------------------------------------------
       2. NATIVE WEB AUDIO SYNTHESIZER (100% SELF-CONTAINED)
       -------------------------------------------------------------------------- */
    class AudioSynthesizer {
        constructor() {
            this.ctx = null;
            this.ambientNodes = [];
        }

        initContext() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                this.ctx = new AudioCtx();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        // Bomb Explosion / Pin Detonation
        playExplosion() {
            if (!State.soundActive) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;

                // Deep Sub Bass Boom
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(140, now);
                osc.frequency.exponentialRampToValueAtTime(25, now + 1.2);

                const filter = this.ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(400, now);
                filter.frequency.exponentialRampToValueAtTime(40, now + 1.2);

                gain.gain.setValueAtTime(0.8, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + 1.5);

                // White Noise Blast
                const bufSize = this.ctx.sampleRate * 0.8;
                const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufSize; i++) {
                    data[i] = Math.random() * 2 - 1;
                }

                const noise = this.ctx.createBufferSource();
                noise.buffer = buffer;

                const noiseFilter = this.ctx.createBiquadFilter();
                noiseFilter.type = 'bandpass';
                noiseFilter.frequency.setValueAtTime(1200, now);
                noiseFilter.frequency.exponentialRampToValueAtTime(100, now + 0.8);

                const noiseGain = this.ctx.createGain();
                noiseGain.gain.setValueAtTime(0.6, now);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(this.ctx.destination);

                noise.start(now);
            } catch (e) {
                console.warn(e);
            }
        }

        // Melancholic chime for memory clicks
        playMelancholyChime() {
            if (!State.soundActive) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;
                const notes = [329.63, 392.00, 493.88]; // E4, G4, B4
                notes.forEach((freq, i) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + i * 0.12);

                    gain.gain.setValueAtTime(0.2, now + i * 0.12);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 1.2);

                    osc.connect(gain);
                    gain.connect(this.ctx.destination);

                    osc.start(now + i * 0.12);
                    osc.stop(now + i * 0.12 + 1.3);
                });
            } catch (e) {
                console.warn(e);
            }
        }
    }

    const sound = new AudioSynthesizer();

    /* --------------------------------------------------------------------------
       3. CONTEXTUAL CURSOR ENGINE
       -------------------------------------------------------------------------- */
    const cursor = document.getElementById('custom-cursor');
    const cursorDot = document.getElementById('cursor-dot');
    const cursorIconWrapper = document.getElementById('cursor-icon');

    const cursorIcons = {
        hero: `<svg class="cursor-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"></circle><path d="M12 2v4M12 18v4M2 12h4M18 12h4"></path></svg>`,
        encuentro: `🌸`,
        piscina: `✨`,
        traicion: `💣`,
        callejon: `💧`
    };

    if (cursor && cursorDot) {
        window.addEventListener('mousemove', (e) => {
            State.cursorX = e.clientX;
            State.cursorY = e.clientY;
            cursor.style.left = `${State.cursorX}px`;
            cursor.style.top = `${State.cursorY}px`;
        });

        const updateDot = () => {
            State.dotX += (State.cursorX - State.dotX) * 0.35;
            State.dotY += (State.cursorY - State.dotY) * 0.35;
            cursorDot.style.left = `${State.dotX}px`;
            cursorDot.style.top = `${State.dotY}px`;
            requestAnimationFrame(updateDot);
        };
        requestAnimationFrame(updateDot);
    }

    const updateCursorForPhase = (phase) => {
        if (!cursorIconWrapper) return;
        cursorIconWrapper.innerHTML = cursorIcons[phase] || cursorIcons.hero;
        if (phase === 'encuentro') cursor.style.color = 'var(--coffee-glow)';
        else if (phase === 'piscina') cursor.style.color = 'var(--festival-glow)';
        else if (phase === 'traicion') cursor.style.color = 'var(--bomb-orange)';
        else if (phase === 'callejon') cursor.style.color = 'var(--rain-glow)';
        else cursor.style.color = 'var(--bomb-orange)';
    };

    /* --------------------------------------------------------------------------
       4. SCROLL PROGRESS BAR & HEADER BEHAVIOR
       -------------------------------------------------------------------------- */
    const progressBar = document.getElementById('scroll-progress-bar');
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }

        if (header) {
            if (scrollTop > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
    }, { passive: true });

    /* --------------------------------------------------------------------------
       5. INTERSECTION OBSERVER SCENE DIRECTOR & REVEAL
       -------------------------------------------------------------------------- */
    const sections = document.querySelectorAll('.story-section');
    const navLinks = document.querySelectorAll('.nav-link');
    const revealItems = document.querySelectorAll('.reveal-item');

    // Reveal elements on scroll
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        revealItems.forEach(item => revealObserver.observe(item));

        // Scene / Phase Observer
        const phaseObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const phase = entry.target.getAttribute('data-phase');
                    if (phase && phase !== State.activePhase) {
                        State.activePhase = phase;
                        document.body.setAttribute('data-active-phase', phase);
                        updateCursorForPhase(phase);

                        // Update active Nav Link
                        navLinks.forEach(link => {
                            if (link.getAttribute('data-target') === phase) {
                                link.classList.add('active');
                            } else {
                                link.classList.remove('active');
                            }
                        });
                    }
                }
            });
        }, {
            threshold: 0.4
        });

        sections.forEach(sec => phaseObserver.observe(sec));
    } else {
        revealItems.forEach(item => item.classList.add('is-visible'));
    }

    /* --------------------------------------------------------------------------
       6. DYNAMIC PARTICLES ENGINE (CANVAS 60 FPS)
       -------------------------------------------------------------------------- */
    const canvas = document.getElementById('particles');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.phase = State.activePhase;

                if (this.phase === 'encuentro') {
                    // Petals
                    this.size = Math.random() * 4 + 3;
                    this.speedY = Math.random() * 0.8 + 0.4;
                    this.speedX = Math.sin(Math.random() * Math.PI) * 0.6;
                    this.rotation = Math.random() * 360;
                    this.rotSpeed = (Math.random() - 0.5) * 2;
                    this.color = `rgba(230, 167, 110, ${Math.random() * 0.4 + 0.2})`;
                } else if (this.phase === 'piscina') {
                    // Firework glitters / purple sparks
                    this.size = Math.random() * 2.5 + 1;
                    this.speedY = (Math.random() - 0.5) * 0.5;
                    this.speedX = (Math.random() - 0.5) * 0.5;
                    this.color = Math.random() > 0.5 ? 'rgba(192, 132, 252, 0.7)' : 'rgba(56, 189, 248, 0.6)';
                    this.twinkle = Math.random() * 0.05 + 0.02;
                    this.opacity = Math.random();
                } else if (this.phase === 'traicion') {
                    // Violent sparks & embers
                    this.size = Math.random() * 3.5 + 1.2;
                    this.speedY = Math.random() * -3.5 - 1;
                    this.speedX = (Math.random() - 0.5) * 3;
                    this.color = Math.random() > 0.4 ? 'rgba(255, 69, 0, 0.85)' : 'rgba(255, 200, 0, 0.9)';
                } else if (this.phase === 'callejon') {
                    // Rain drops
                    this.size = Math.random() * 1.5 + 1;
                    this.length = Math.random() * 18 + 10;
                    this.speedY = Math.random() * 12 + 10;
                    this.speedX = -2.5;
                    this.color = 'rgba(96, 165, 250, 0.45)';
                } else {
                    // Hero floating embers
                    this.size = Math.random() * 2 + 1;
                    this.speedY = Math.random() * -0.8 - 0.2;
                    this.speedX = (Math.random() - 0.5) * 0.6;
                    this.color = 'rgba(255, 69, 0, 0.4)';
                }
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.phase === 'encuentro') {
                    this.rotation += this.rotSpeed;
                    this.x += Math.sin(this.y * 0.02) * 0.4;
                }

                // Wrap around
                if (this.y > height + 20 || this.y < -20 || this.x > width + 20 || this.x < -20) {
                    this.reset();
                    if (this.speedY > 0) this.y = -10;
                    else this.y = height + 10;
                }
            }

            draw() {
                ctx.save();
                if (this.phase === 'encuentro') {
                    // Draw petal shape
                    ctx.translate(this.x, this.y);
                    ctx.rotate((this.rotation * Math.PI) / 180);
                    ctx.beginPath();
                    ctx.ellipse(0, 0, this.size, this.size * 1.8, 0, 0, Math.PI * 2);
                    ctx.fillStyle = this.color;
                    ctx.fill();
                } else if (this.phase === 'callejon') {
                    // Draw rain streak
                    ctx.beginPath();
                    ctx.moveTo(this.x, this.y);
                    ctx.lineTo(this.x + this.speedX, this.y + this.length);
                    ctx.strokeStyle = this.color;
                    ctx.lineWidth = this.size;
                    ctx.stroke();
                } else {
                    // Draw glow circle
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fillStyle = this.color;
                    ctx.shadowBlur = this.phase === 'traicion' ? 8 : 4;
                    ctx.shadowColor = this.color;
                    ctx.fill();
                }
                ctx.restore();
            }
        }

        const particleCount = Math.min(65, Math.floor(width / 25));
        const particlesArray = [];
        for (let i = 0; i < particleCount; i++) {
            particlesArray.push(new Particle());
        }

        const renderLoop = () => {
            ctx.clearRect(0, 0, width, height);
            particlesArray.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(renderLoop);
        };
        requestAnimationFrame(renderLoop);
    }

    /* --------------------------------------------------------------------------
       7. INTERACTIVE TRIGGERS & EXPLOSION FX
       -------------------------------------------------------------------------- */
    const pinTrigger = document.getElementById('pin-pull-trigger');
    const manualExplodeBtn = document.getElementById('manual-explode-btn');
    const explosionOverlay = document.getElementById('explosion-overlay');

    const triggerExplosionFX = () => {
        if (!explosionOverlay) return;
        explosionOverlay.classList.add('active');
        sound.playExplosion();

        setTimeout(() => {
            explosionOverlay.classList.remove('active');
        }, 600);
    };

    if (pinTrigger) {
        pinTrigger.addEventListener('click', () => {
            triggerExplosionFX();
            setTimeout(() => {
                const encuentroSec = document.getElementById('encuentro');
                encuentroSec?.scrollIntoView({ behavior: 'smooth' });
            }, 350);
        });

        pinTrigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                pinTrigger.click();
            }
        });
    }

    if (manualExplodeBtn) {
        manualExplodeBtn.addEventListener('click', () => {
            triggerExplosionFX();
        });
    }

    /* --------------------------------------------------------------------------
       8. SOUND TOGGLE CONTROL
       -------------------------------------------------------------------------- */
    const soundBtn = document.getElementById('sound-btn');
    const soundLabel = document.getElementById('sound-label');

    if (soundBtn && soundLabel) {
        soundBtn.addEventListener('click', () => {
            State.soundActive = !State.soundActive;
            if (State.soundActive) {
                sound.initContext();
                soundBtn.classList.add('playing');
                soundLabel.textContent = 'BGM: ON';
                sound.playMelancholyChime();
            } else {
                soundBtn.classList.remove('playing');
                soundLabel.textContent = 'BGM: OFF';
            }
        });
    }

    /* --------------------------------------------------------------------------
       9. DENJI CHOICE INTERACTIVE HUD (ACTO II)
       -------------------------------------------------------------------------- */
    const choiceButtons = document.querySelectorAll('.choice-btn');
    const choiceFeedback = document.getElementById('choice-feedback');

    choiceButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            choiceButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const choice = btn.getAttribute('data-choice');

            if (choice === 'reze') {
                choiceFeedback.textContent = '«Elegiste huir... el anhelo más puro de libertad.»';
                choiceFeedback.style.color = 'var(--festival-glow)';
            } else {
                choiceFeedback.textContent = '«Elegiste quedarte... una falsa seguridad que conduce al colapso.»';
                choiceFeedback.style.color = '#e63946';
            }
            sound.playMelancholyChime();
        });
    });

    /* --------------------------------------------------------------------------
       10. MEMORIAL ITEMS (ACTO IV)
       -------------------------------------------------------------------------- */
    const memorialItems = document.querySelectorAll('.memorial-item');
    memorialItems.forEach(item => {
        item.addEventListener('click', () => {
            sound.playMelancholyChime();
        });
    });

    /* --------------------------------------------------------------------------
       11. MOBILE MENU TOGGLE
       -------------------------------------------------------------------------- */
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mainNav = document.getElementById('main-nav');

    if (mobileMenuBtn && mainNav) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = mainNav.classList.toggle('menu-open');
            mobileMenuBtn.setAttribute('aria-expanded', isOpen.toString());
        });

        mainNav.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('menu-open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }
});
