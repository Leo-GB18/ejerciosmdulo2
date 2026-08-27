/**
 * DEATH NOTE - Interactive Tribute Engine
 * Features:
 *  - Interactive Death Note 40-second Countdown & Glitch FX
 *  - Native Web Audio API Sound Synthesizer (Pen, Heartbeat, Doom Chords)
 *  - Hero Parallax with Ryuk Silhouette
 *  - Intersection Observer Scroll Animations
 *  - Ambient Ash & Mist Particle Canvas (60 FPS)
 *  - Custom Quill Cursor with Ink Follower
 *  - Shinigami Eyes Mode & Ryuk Apple Mini-Game
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    /* ==========================================================================
       1. GLOBAL STATE & SOUND ENGINE (WEB AUDIO API)
       ========================================================================== */
    const State = {
        soundEnabled: true,
        shinigamiEyes: false,
        applesFed: 0,
        activeEntries: [],
        writtenCount: 0,
        judgedCount: 0
    };

    // Native Web Audio Synthesizer (No external asset dependencies)
    class SoundEngine {
        constructor() {
            this.ctx = null;
        }

        initContext() {
            if (!this.ctx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                this.ctx = new AudioContext();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        // Fountain pen scratching sound on textured paper
        playPenScratch() {
            if (!State.soundEnabled) return;
            try {
                this.initContext();
                const bufferSize = this.ctx.sampleRate * 0.18;
                const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = Math.random() * 2 - 1;
                }

                const noise = this.ctx.createBufferSource();
                noise.buffer = buffer;

                const bandpass = this.ctx.createBiquadFilter();
                bandpass.type = 'bandpass';
                bandpass.frequency.setValueAtTime(3200, this.ctx.currentTime);
                bandpass.Q.setValueAtTime(4.0, this.ctx.currentTime);

                const gain = this.ctx.createGain();
                gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);

                noise.connect(bandpass);
                bandpass.connect(gain);
                gain.connect(this.ctx.destination);

                noise.start();
            } catch (e) {
                console.warn('Audio Context interaction prevented:', e);
            }
        }

        // Deep cardiac heartbeat pulse (lub-dub)
        playHeartbeat() {
            if (!State.soundEnabled) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;

                const playThump = (time, freq, volume) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();

                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, time);
                    osc.frequency.exponentialRampToValueAtTime(30, time + 0.14);

                    gain.gain.setValueAtTime(volume, time);
                    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

                    osc.connect(gain);
                    gain.connect(this.ctx.destination);

                    osc.start(time);
                    osc.stop(time + 0.15);
                };

                // Lub-dub double pulse
                playThump(now, 75, 0.4);
                playThump(now + 0.12, 60, 0.25);
            } catch (e) {
                console.warn(e);
            }
        }

        // Dramatic Doom Strike & Flatline chord (Triggered at 40s)
        playDoomStrike() {
            if (!State.soundEnabled) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;

                // Sub bass strike
                const subOsc = this.ctx.createOscillator();
                const subGain = this.ctx.createGain();
                subOsc.type = 'sawtooth';
                subOsc.frequency.setValueAtTime(55, now);
                subOsc.frequency.exponentialRampToValueAtTime(25, now + 1.2);

                const filter = this.ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(250, now);

                subGain.gain.setValueAtTime(0.6, now);
                subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

                subOsc.connect(filter);
                filter.connect(subGain);
                subGain.connect(this.ctx.destination);

                subOsc.start(now);
                subOsc.stop(now + 1.6);

                // High flatline frequency
                const flatline = this.ctx.createOscillator();
                const flatGain = this.ctx.createGain();
                flatline.type = 'sine';
                flatline.frequency.setValueAtTime(880, now + 0.3);

                flatGain.gain.setValueAtTime(0.001, now);
                flatGain.gain.setValueAtTime(0.2, now + 0.3);
                flatGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

                flatline.connect(flatGain);
                flatGain.connect(this.ctx.destination);

                flatline.start(now + 0.3);
                flatline.stop(now + 1.9);
            } catch (e) {
                console.warn(e);
            }
        }

        // Shinigami Apple crunch & eerie tone
        playAppleChime() {
            if (!State.soundEnabled) return;
            try {
                this.initContext();
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.exponentialRampToValueAtTime(220, now + 0.3);

                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + 0.35);
            } catch (e) {
                console.warn(e);
            }
        }
    }

    const sound = new SoundEngine();


    /* ==========================================================================
       2. CUSTOM FEATHER QUILL CURSOR
       ========================================================================== */
    const cursor = document.getElementById('custom-cursor');
    const cursorDot = document.getElementById('cursor-dot');

    if (cursor && cursorDot) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let dotX = mouseX;
        let dotY = mouseY;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursor.style.left = `${mouseX}px`;
            cursor.style.top = `${mouseY}px`;
        });

        // Smooth follow for the red ink dot
        const animateDot = () => {
            dotX += (mouseX - dotX) * 0.35;
            dotY += (mouseY - dotY) * 0.35;
            cursorDot.style.left = `${dotX}px`;
            cursorDot.style.top = `${dotY}px`;
            requestAnimationFrame(animateDot);
        };
        requestAnimationFrame(animateDot);

        // Hover reactive state
        const interactiveElements = document.querySelectorAll('a, button, input, select, .rule-card, .character-card');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('active-hover'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('active-hover'));
        });
    }


    /* ==========================================================================
       3. AMBIENT PARTICLES CANVAS (ASH & FLOATING EMBERS)
       ========================================================================== */
    const canvas = document.getElementById('ambient-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        const particles = [];
        const PARTICLE_COUNT = Math.min(50, Math.floor(width / 30));

        class AshParticle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 2.2 + 0.8;
                this.speedY = Math.random() * -0.6 - 0.2;
                this.speedX = Math.random() * 0.6 - 0.3;
                this.opacity = Math.random() * 0.5 + 0.2;
                this.fadeRate = Math.random() * 0.003 + 0.001;
                this.isEmber = Math.random() > 0.75;
            }

            update() {
                this.y += this.speedY;
                this.x += this.speedX + Math.sin(this.y * 0.01) * 0.2;
                this.opacity -= this.fadeRate;

                if (this.y < 0 || this.opacity <= 0) {
                    this.reset();
                    this.y = height + 10;
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                if (this.isEmber) {
                    ctx.fillStyle = `rgba(229, 9, 20, ${this.opacity * 0.9})`;
                    ctx.shadowColor = '#ff1e27';
                    ctx.shadowBlur = 6;
                } else {
                    ctx.fillStyle = `rgba(180, 180, 190, ${this.opacity * 0.4})`;
                    ctx.shadowBlur = 0;
                }
                ctx.fill();
            }
        }

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new AshParticle());
        }

        const renderParticles = () => {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(renderParticles);
        };
        requestAnimationFrame(renderParticles);
    }


    /* ==========================================================================
       4. HERO PARALLAX & MOUSE TRACKING
       ========================================================================== */
    const heroSection = document.getElementById('hero');
    const ryukSilhouette = document.getElementById('ryuk-silhouette');
    const bloodMoon = document.querySelector('.moon-layer');

    if (heroSection) {
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;

        window.addEventListener('mousemove', (e) => {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            mouseX = (e.clientX - centerX) / centerX;
            mouseY = (e.clientY - centerY) / centerY;
        });

        const updateParallax = () => {
            targetX += (mouseX - targetX) * 0.05;
            targetY += (mouseY - targetY) * 0.05;

            if (ryukSilhouette) {
                ryukSilhouette.style.transform = `translate3d(${targetX * 28}px, ${targetY * 18}px, 0)`;
            }
            if (bloodMoon) {
                bloodMoon.style.transform = `translate3d(${-targetX * 12}px, ${-targetY * 8}px, 0)`;
            }

            requestAnimationFrame(updateParallax);
        };
        requestAnimationFrame(updateParallax);
    }


    /* ==========================================================================
       5. SCROLL OBSERVER & HEADER STICKY
       ========================================================================== */
    const header = document.getElementById('header');
    const revealElements = document.querySelectorAll('.reveal-on-scroll');

    const handleScroll = () => {
        if (window.scrollY > 40) {
            header?.classList.add('scrolled');
        } else {
            header?.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // IntersectionObserver for scroll fade-in-up animations
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(el => observer.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('is-revealed'));
    }


    /* ==========================================================================
       6. INTERACTIVE DEATH NOTE ENGINE (THE 40-SECOND RULE)
       ========================================================================== */
    const form = document.getElementById('death-note-form');
    const nameInput = document.getElementById('victim-name');
    const causeSelect = document.getElementById('victim-cause');
    const entriesList = document.getElementById('written-entries-list');
    const emptyState = document.getElementById('log-empty-state');
    const hudCountdown = document.getElementById('hud-countdown');
    const hudStatus = document.getElementById('hud-status');
    const hudProgress = document.getElementById('hud-progress-fill');
    const glitchOverlay = document.getElementById('glitch-overlay');
    const dateDisplay = document.getElementById('current-writing-date');
    const statWritten = document.getElementById('total-written-count');
    const statJudged = document.getElementById('total-judged-count');

    // Display current human world date on the notebook top
    if (dateDisplay) {
        const now = new Date();
        const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
        dateDisplay.textContent = now.toLocaleDateString('es-ES', options);
    }

    const DURATION_SECONDS = 40;

    // Heartbeat ticker for countdown HUD
    let heartbeatInterval = null;
    const startHeartbeatLoop = () => {
        if (heartbeatInterval) return;
        heartbeatInterval = setInterval(() => {
            if (State.activeEntries.some(e => !e.completed)) {
                sound.playHeartbeat();
            } else {
                clearInterval(heartbeatInterval);
                heartbeatInterval = null;
            }
        }, 1200);
    };

    // Format millisecond timer into 00:SS.ms
    const formatTime = (remainingMs) => {
        if (remainingMs <= 0) return '00:00.00';
        const seconds = Math.floor(remainingMs / 1000);
        const ms = Math.floor((remainingMs % 1000) / 10);
        return `00:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
    };

    // Main Update Loop for Timers
    const updateTimers = () => {
        const now = Date.now();
        let closestRemaining = null;

        State.activeEntries.forEach(entry => {
            if (entry.completed) return;

            const elapsed = now - entry.startTime;
            const remaining = Math.max(0, (DURATION_SECONDS * 1000) - elapsed);

            // Update individual item element countdown
            if (entry.miniCounter) {
                entry.miniCounter.textContent = `${Math.ceil(remaining / 1000)}s`;
            }

            if (closestRemaining === null || remaining < closestRemaining) {
                closestRemaining = remaining;
            }

            // Trigger judgment when timer expires
            if (remaining <= 0) {
                entry.completed = true;
                handleVictimJudgment(entry);
            }
        });

        // Update Central HUD
        if (closestRemaining !== null && closestRemaining > 0) {
            hudCountdown.textContent = formatTime(closestRemaining);
            const progressPercent = (( (DURATION_SECONDS * 1000) - closestRemaining ) / (DURATION_SECONDS * 1000)) * 100;
            hudProgress.style.width = `${progressPercent}%`;

            if (closestRemaining < 10000) {
                hudCountdown.classList.add('countdown-critical');
            } else {
                hudCountdown.classList.remove('countdown-critical');
            }
        } else {
            hudCountdown.textContent = '00:40.00';
            hudProgress.style.width = '0%';
            hudStatus.textContent = 'EN ESPERA';
            hudStatus.classList.remove('active-countdown');
            hudCountdown.classList.remove('countdown-critical');
        }

        requestAnimationFrame(updateTimers);
    };
    requestAnimationFrame(updateTimers);

    // Trigger Judgment (40s Expiration Event)
    const handleVictimJudgment = (entry) => {
        // 1. Trigger Screen Glitch & Sound
        if (glitchOverlay) {
            glitchOverlay.classList.add('glitch-active');
            setTimeout(() => {
                glitchOverlay.classList.remove('glitch-active');
            }, 600);
        }

        sound.playDoomStrike();

        // 2. Mark Entry in the notebook with red strike-through & judged status
        if (entry.domElement) {
            entry.domElement.classList.add('judged');
            const subInfo = entry.domElement.querySelector('.victim-sub-info');
            if (subInfo) {
                subInfo.innerHTML = `
                    <span class="victim-cause-text">Causa: <strong>${entry.cause}</strong></span>
                    <span class="judged-badge">⚖ FALLECIDX</span>
                `;
            }
        }

        // 3. Update Stats
        State.judgedCount++;
        if (statJudged) statJudged.textContent = State.judgedCount;
    };

    // Add entry on Form Submit
    if (form && nameInput) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = nameInput.value.trim();
            const cause = causeSelect ? causeSelect.value : 'Paro cardíaco';

            if (!name) return;

            // Audio & visual pen scratching feedback
            sound.playPenScratch();

            // Hide empty state placeholder
            if (emptyState) {
                emptyState.style.display = 'none';
            }

            // Create Entry DOM
            const entryId = 'victim_' + Date.now();
            const entryEl = document.createElement('div');
            entryEl.className = 'victim-entry';
            entryEl.id = entryId;

            const timeString = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

            entryEl.innerHTML = `
                <div class="entry-header">
                    <span class="victim-name-text">${escapeHtml(name)}</span>
                    <span class="victim-time-badge">${timeString}</span>
                </div>
                <div class="victim-sub-info">
                    <span class="victim-cause-text">Destino: <strong>${escapeHtml(cause)}</strong></span>
                    <span class="victim-countdown-mini">40s</span>
                </div>
            `;

            entriesList.prepend(entryEl);

            // Register in State
            const newEntry = {
                id: entryId,
                name: name,
                cause: cause,
                startTime: Date.now(),
                completed: false,
                domElement: entryEl,
                miniCounter: entryEl.querySelector('.victim-countdown-mini')
            };

            State.activeEntries.push(newEntry);
            State.writtenCount++;
            if (statWritten) statWritten.textContent = State.writtenCount;

            // HUD Status Update
            hudStatus.textContent = 'CUENTA REGRESIVA';
            hudStatus.classList.add('active-countdown');

            // Reset input and start cardiac audio loop
            nameInput.value = '';
            nameInput.focus();
            startHeartbeatLoop();
        });
    }

    // Helper: Escape HTML string
    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }


    /* ==========================================================================
       7. SHINIGAMI EYES TOGGLE (EASTER EGG)
       ========================================================================== */
    const eyesBtn = document.getElementById('shinigami-eyes-btn');
    if (eyesBtn) {
        eyesBtn.addEventListener('click', () => {
            State.shinigamiEyes = !State.shinigamiEyes;
            document.body.classList.toggle('shinigami-eyes-active', State.shinigamiEyes);
            eyesBtn.classList.toggle('active', State.shinigamiEyes);
            sound.playPenScratch();
        });
    }


    /* ==========================================================================
       8. SOUND TOGGLE CONTROL
       ========================================================================== */
    const soundBtn = document.getElementById('audio-toggle-btn');
    const iconOn = document.getElementById('sound-icon-on');
    const iconOff = document.getElementById('sound-icon-off');

    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            State.soundEnabled = !State.soundEnabled;
            if (State.soundEnabled) {
                iconOn?.classList.remove('hidden');
                iconOff?.classList.add('hidden');
                sound.initContext();
                sound.playPenScratch();
            } else {
                iconOn?.classList.add('hidden');
                iconOff?.classList.remove('hidden');
            }
        });
    }


    /* ==========================================================================
       9. RYUK APPLE FEEDER (MINI-INTERACTION)
       ========================================================================== */
    const appleBtn = document.getElementById('feed-apple-btn');
    const appleCounter = document.getElementById('apple-counter');
    const appleHint = document.getElementById('apple-hint');

    const ryukQuotes = [
        "«Las manzanas del mundo humano son muy jugosas...»",
        "«¿Sabías que los Shinigami nos ponemos inquietos si no comemos manzanas?»",
        "«Kukuku... los humanos son realmente interesantes.»",
        "«Sigue dándome más manzanas y tal vez te cuente otro secreto.»"
    ];

    if (appleBtn && appleCounter) {
        appleBtn.addEventListener('click', () => {
            State.applesFed++;
            appleCounter.textContent = `Manzanas: ${State.applesFed}`;
            sound.playAppleChime();

            if (appleHint) {
                const quote = ryukQuotes[(State.applesFed - 1) % ryukQuotes.length];
                appleHint.textContent = quote;
                appleHint.style.color = '#ff1e27';
            }
        });
    }


    /* ==========================================================================
       10. MOBILE NAVIGATION DRAWER
       ========================================================================== */
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mainNav = document.getElementById('main-nav');

    if (mobileBtn && mainNav) {
        mobileBtn.addEventListener('click', () => {
            const isOpen = mainNav.classList.toggle('menu-open');
            mobileBtn.setAttribute('aria-expanded', isOpen.toString());
        });

        // Close on link click
        mainNav.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('menu-open');
                mobileBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }
});
