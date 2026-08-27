/**
 * ==========================================================================
 * FC BARCELONA - DIGITAL MUSEUM & LEGENDS HUB (VANILLA ES6+)
 * Features:
 *  - Real-time Category Filtering with Smooth Scale Transitions
 *  - IntersectionObserver Count-Up Animation for Trophies
 *  - 3D Tilt & Parallax Physics on Player Cards
 *  - Reading Progress Bar & Active Section Highlight
 *  - Interactive 4-3-3 Tactical Pitch Inspector
 *  - Native Web Audio API Blaugrana Fanfare Synthesizer
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    /* --------------------------------------------------------------------------
       1. READING PROGRESS BAR & ACTIVE NAV HIGHLIGHT
       -------------------------------------------------------------------------- */
    const progressBar = document.getElementById('scroll-progress-bar');
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    const handleScroll = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }

        if (navbar) {
            if (scrollTop > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        // Active Section Detection
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (scrollTop >= sectionTop && scrollTop < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            if (link.getAttribute('data-nav') === currentSectionId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    /* --------------------------------------------------------------------------
       2. SCROLL REVEAL (INTERSECTION OBSERVER)
       -------------------------------------------------------------------------- */
    const revealElements = document.querySelectorAll('.reveal-fade');
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('is-revealed'));
    }

    /* --------------------------------------------------------------------------
       3. HALL OF FAME: REAL-TIME PLAYER FILTERING
       -------------------------------------------------------------------------- */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const playerCards = document.querySelectorAll('.player-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            playerCards.forEach(card => {
                const categories = card.getAttribute('data-category').split(' ');

                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.classList.remove('hide-card');
                    }, 20);
                } else {
                    card.classList.add('hide-card');
                    setTimeout(() => {
                        if (card.classList.contains('hide-card')) {
                            card.style.display = 'none';
                        }
                    }, 350);
                }
            });
        });
    });

    /* --------------------------------------------------------------------------
       4. 3D TILT & PARALLAX PHYSICS ON PLAYER CARDS
       -------------------------------------------------------------------------- */
    const tiltCards = document.querySelectorAll('.player-card[data-tilt]');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
        });
    });

    /* --------------------------------------------------------------------------
       5. TROPHY CABINET: COUNT-UP ANIMATIONS (INTERSECTION OBSERVER)
       -------------------------------------------------------------------------- */
    const counterElements = document.querySelectorAll('.counter-number');
    let countersStarted = false;

    const startCounters = () => {
        counterElements.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const duration = 2000; // 2 seconds
            const stepTime = 30;
            const steps = duration / stepTime;
            const increment = target / steps;
            let current = 0;

            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    counter.textContent = target;
                    clearInterval(timer);
                } else {
                    counter.textContent = Math.floor(current);
                }
            }, stepTime);
        });
    };

    const palmaresSection = document.getElementById('palmares');
    if (palmaresSection && 'IntersectionObserver' in window) {
        const palmaresObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    startCounters();
                }
            });
        }, { threshold: 0.3 });

        palmaresObserver.observe(palmaresSection);
    }

    /* --------------------------------------------------------------------------
       6. INTERACTIVE 4-3-3 TACTICAL PITCH INSPECTOR
       -------------------------------------------------------------------------- */
    const pitchNodes = document.querySelectorAll('.pitch-node');
    const tacticalDorsal = document.getElementById('tactical-dorsal');
    const tacticalName = document.getElementById('tactical-player-name');
    const tacticalDesc = document.getElementById('tactical-player-desc');

    pitchNodes.forEach(node => {
        node.addEventListener('click', () => {
            pitchNodes.forEach(n => n.classList.remove('active-node'));
            node.classList.add('active-node');

            const name = node.getAttribute('data-name');
            const dorsal = node.getAttribute('data-dorsal');
            const role = node.getAttribute('data-role');

            if (tacticalDorsal) tacticalDorsal.textContent = `#${dorsal}`;
            if (tacticalName) tacticalName.textContent = name;
            if (tacticalDesc) tacticalDesc.textContent = role;
        });
    });

    /* --------------------------------------------------------------------------
       7. NATIVE WEB AUDIO API BLAUGRANA CHIME / FANFARE
       -------------------------------------------------------------------------- */
    class BarcaSoundSynthesizer {
        constructor() {
            this.ctx = null;
            this.isPlaying = false;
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

        playFanfare() {
            try {
                this.initContext();
                const now = this.ctx.currentTime;
                // Iconic victory notes: C5, E5, G5, C6
                const chords = [523.25, 659.25, 783.99, 1046.50];

                chords.forEach((freq, i) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();

                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + i * 0.16);

                    gain.gain.setValueAtTime(0.3, now + i * 0.16);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.6);

                    osc.connect(gain);
                    gain.connect(this.ctx.destination);

                    osc.start(now + i * 0.16);
                    osc.stop(now + i * 0.16 + 0.65);
                });
            } catch (e) {
                console.warn(e);
            }
        }
    }

    const sound = new BarcaSoundSynthesizer();
    const anthemBtn = document.getElementById('audio-anthem-btn');

    if (anthemBtn) {
        anthemBtn.addEventListener('click', () => {
            sound.playFanfare();
            anthemBtn.classList.add('playing');
            setTimeout(() => {
                anthemBtn.classList.remove('playing');
            }, 1200);
        });
    }

    /* --------------------------------------------------------------------------
       8. SCROLL TO TOP & MOBILE TOGGLE
       -------------------------------------------------------------------------- */
    const scrollToTopBtn = document.getElementById('scroll-to-top-btn');
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('menu-open');
            mobileToggle.setAttribute('aria-expanded', isOpen.toString());
        });

        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('menu-open');
                mobileToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }
});
