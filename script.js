/* ========================================
   CARTA DE VENDA - INTERATIVIDADE
   Audio Player | Scroll Tracking | CTA
======================================== */

document.addEventListener('DOMContentLoaded', function () {

    // ========================================
    // AUDIO PLAYER (Arquivo WAV)
    // ========================================

    const audioPlayer = document.getElementById('audioPlayer');
    const audioToggle = document.getElementById('audioToggle');
    const audioProgress = document.getElementById('audioProgress');
    const progressContainer = document.getElementById('progressContainer');
    const audioLabel = document.getElementById('audioLabel');
    const currentTimeEl = document.getElementById('currentTime');
    const iconPlay = audioToggle.querySelector('.icon-play');
    const iconPause = audioToggle.querySelector('.icon-pause');

    const audio = document.getElementById('audioElement');
    let isPlaying = false;
    let progressInterval = null;

    // Format time helper (seconds to MM:SS)
    function formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Update time display
    function updateTimeDisplay() {
        if (audio && !isNaN(audio.currentTime)) {
            currentTimeEl.textContent = formatTime(audio.currentTime);
        }
    }

    // Update progress bar (Non-linear based on absolute time)
    // At 60 seconds (1 minute), bar shows 60% - then continues linearly
    function updateProgress() {
        if (audio && audio.duration && !isNaN(audio.duration) && audio.duration > 0) {
            const currentTime = audio.currentTime;
            const duration = audio.duration;

            // Time-based progress curve:
            // First 60 seconds → 0% to 60% of bar (1% per second)
            // After 60 seconds → 60% to 100% linearly based on remaining time

            let progressPercent;

            if (currentTime <= 60) {
                // First minute: 1% per second (60 seconds = 60%)
                progressPercent = currentTime; // 0-60 → 0-60%
            } else {
                // After first minute: map remaining time to 60%-100%
                const remainingDuration = duration - 60;
                const remainingTime = currentTime - 60;
                const remainingProgress = (remainingTime / remainingDuration) * 40; // 40% remaining
                progressPercent = 60 + remainingProgress;
            }

            audioProgress.style.width = Math.min(progressPercent, 100) + '%';
        }
    }

    // Start progress interval (for large WAV files)
    function startProgressInterval() {
        if (progressInterval) clearInterval(progressInterval);
        progressInterval = setInterval(() => {
            updateProgress();
            updateTimeDisplay();
        }, 100);
    }

    // Stop progress interval
    function stopProgressInterval() {
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }
    }

    // Play audio
    function playAudio() {
        audio.play().then(() => {
            isPlaying = true;
            audioPlayer.classList.add('playing');
            iconPlay.style.display = 'none';
            iconPause.style.display = 'block';
            audioLabel.textContent = '🔊 Reproduzindo...';
            startProgressInterval();
        }).catch(error => {
            console.error('Erro ao reproduzir áudio:', error);
            audioLabel.textContent = '❌ Erro ao carregar';
        });
    }

    // Pause audio
    function pauseAudio() {
        audio.pause();
        isPlaying = false;
        iconPlay.style.display = 'block';
        iconPause.style.display = 'none';
        audioLabel.textContent = '⏸️ Pausado';
        stopProgressInterval();
    }

    // Stop audio
    function stopAudio() {
        audio.pause();
        audio.currentTime = 0;
        isPlaying = false;
        audioPlayer.classList.remove('playing');
        iconPlay.style.display = 'block';
        iconPause.style.display = 'none';
        audioProgress.style.width = '0%';
        audioLabel.textContent = '🎧 Ouvir';
        stopProgressInterval();
        updateTimeDisplay();
    }

    // Toggle play/pause
    audioToggle.addEventListener('click', function () {
        if (!isPlaying) {
            playAudio();
        } else {
            pauseAudio();
        }
    });

    // Click on progress bar to seek
    if (progressContainer) {
        progressContainer.addEventListener('click', function (e) {
            if (audio.duration && !isNaN(audio.duration)) {
                const rect = this.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const percent = clickX / rect.width;
                audio.currentTime = percent * audio.duration;
                updateProgress();
                updateTimeDisplay();
            }
        });
    }

    // Audio events
    audio.addEventListener('timeupdate', function () {
        updateProgress();
        updateTimeDisplay();
    });

    audio.addEventListener('waiting', function () {
        if (isPlaying) audioLabel.textContent = '⏳ Carregando...';
    });

    audio.addEventListener('playing', function () {
        if (isPlaying) {
            audioLabel.textContent = '🔊 Reproduzindo...';
            startProgressInterval();
        }
    });

    audio.addEventListener('loadedmetadata', function () {
        console.log('Metadata carregado. Duração:', audio.duration);
        audio.playbackRate = 1.5;
        updateTimeDisplay();
    });

    audio.addEventListener('ended', function () {
        stopAudio();
    });

    audio.addEventListener('error', function (e) {
        console.error('Erro no áudio:', e);
        audioLabel.textContent = '❌ Erro no áudio';
        isPlaying = false;
        iconPlay.style.display = 'block';
        iconPause.style.display = 'none';
        stopProgressInterval();
    });

    // Mobile expansion
    if (window.innerWidth <= 480) {
        audioToggle.addEventListener('click', function () {
            audioPlayer.classList.toggle('expanded');
        });
    }

    // ========================================
    // SCROLL ANIMATIONS
    // ========================================

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.stat-card, .people-card, .result-card, .offer-box, .fade-in').forEach((el, index) => {
        observer.observe(el);
    });

    // ========================================
    // SMOOTH SCROLLING
    // ========================================

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ========================================
    // FAQ ACCORDION
    // ========================================

    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');

        question.addEventListener('click', () => {
            // Close other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });

            // Toggle current item
            item.classList.toggle('active');
        });
    });

    console.log('Sales page loaded com FAQ e Audio Player corrigido');
});
