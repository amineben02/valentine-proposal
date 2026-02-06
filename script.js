document.addEventListener('DOMContentLoaded', () => {
    const btnAmine = document.getElementById('btn-amine');
    const btnKe = document.getElementById('btn-ke');
    const btn3 = document.getElementById('btn-3');
    const successBanner = document.getElementById('success-banner');

    // Position tracking
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    // Button "Amine" state (Follower)
    let amineX = window.innerWidth / 2;
    let amineY = window.innerHeight / 2;

    // Initial setup for absolute positioning to allow movement
    // We wait a moment to let CSS layout stabilize if needed, though absolute is set in CSS

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Handle "Run Away" buttons logic immediately on move
        handleRunAway(btnKe, mouseX, mouseY);
        handleRunAway(btn3, mouseX, mouseY);
    });

    // Smooth follow loop for "Amine"
    function animateAmine() {
        // Linear interpolation for smooth lag
        // current = current + (target - current) * factor
        const speed = 0.1; // Adjust for "stickiness"

        // We want the button to be strictly following, but maybe locally relative to its container?
        // Actually, user said "constantly follow the cursor".
        // Let's make it follow directly but with an offset so it doesn't block the cursor (so they can click it)
        // Or maybe just right under it? 
        // Let's center it on the cursor for maximum catchability.

        amineX += (mouseX - amineX) * speed;
        amineY += (mouseY - amineY) * speed;

        btnAmine.style.left = `${amineX}px`;
        btnAmine.style.top = `${amineY}px`;

        // Reset transform since we are using left/top for absolute positioning now
        // But wait, the initial CSS has transforms. We should override/reset them once logic starts.
        btnAmine.style.transform = 'translate(-50%, -50%) scale(1.1)'; // Keep the "hover" scale effect permanently?
        // Actually, let's keep it simple: center anchor.

        requestAnimationFrame(animateAmine);
    }

    // Initialize "Run Away" buttons with random safe spots if they get too close
    function handleRunAway(btn, mX, mY) {
        const rect = btn.getBoundingClientRect();
        const btnX = rect.left + rect.width / 2;
        const btnY = rect.top + rect.height / 2;

        const dist = Math.hypot(mX - btnX, mY - btnY);
        const threshold = 150; // Distance to trigger run away

        if (dist < threshold) {
            // Calculate vector away from cursor
            let angle = Math.atan2(btnY - mY, btnX - mX);

            // Move a significant distance away
            const jumpDist = 200;
            let newX = btnX + Math.cos(angle) * jumpDist;
            let newY = btnY + Math.sin(angle) * jumpDist;

            // Boundary checks
            const padding = 100;
            if (newX < padding) newX = window.innerWidth - padding;
            if (newX > window.innerWidth - padding) newX = padding;
            if (newY < padding) newY = window.innerHeight - padding;
            if (newY > window.innerHeight - padding) newY = padding;

            // Check if we accidentally jumped ONTO the cursor again (edge wrapping case), retry random if so
            const newDist = Math.hypot(mX - newX, mY - newY);
            if (newDist < threshold) {
                newX = Math.random() * (window.innerWidth - 200) + 100;
                newY = Math.random() * (window.innerHeight - 200) + 100;
            }

            // Apply new position
            // We need to switch from CSS layout flow to absolute if not already
            // In CSS, they are absolute, but initially centered.
            btn.style.position = 'fixed'; // Use fixed to be relative to viewport like cursor
            btn.style.left = `${newX}px`;
            btn.style.top = `${newY}px`;
            btn.style.transform = 'translate(-50%, -50%)';

            // Add a small "fear" rotation
            btn.style.transition = 'left 0.4s ease-out, top 0.4s ease-out, transform 0.2s';
        }
    }

    // Initialize Amine button tracking
    // Remove its initial transform logic from CSS to take over
    btnAmine.style.position = 'fixed';
    animateAmine();

    // Click Handler for Success
    btnAmine.addEventListener('click', () => {
        // 1. Show Banner
        successBanner.style.display = 'flex';
        // Force reflow
        void successBanner.offsetWidth;
        successBanner.classList.add('visible');

        // 2. Hide other elements? Optional. User didn't ask, but it's cleaner.
        // Let's keep them in background.

        // 3. Fireworks & Confetti
        launchFireworks();
    });

    function launchFireworks() {
        const duration = 5 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 200 };

        function random(min, max) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            // since particles fall down, start a bit higher than random
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: random(0.1, 0.3), y: Math.random() - 0.2 } }));
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: random(0.7, 0.9), y: Math.random() - 0.2 } }));
        }, 250);
    }
});
