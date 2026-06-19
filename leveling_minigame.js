export class LevelingMiniGame {
    constructor(playerControls) {
        this.playerControls = playerControls;
        this.ui = document.getElementById('instrument-ui');
        this.bubble = document.getElementById('bubble');
        
        this.btnLeft = document.getElementById('screw-left');
        this.btnRight = document.getElementById('screw-right');
        this.btnBack = document.getElementById('screw-back');
        this.btnLeave = document.getElementById('btn-leave-instrument');

        this.activeInstrument = null;
        this.isActive = false;

        this.setupListeners();
    }

    setupListeners() {
        this.btnLeave.addEventListener('click', () => this.stop());

        // Adjust screws logic
        const adjustScrew = (dx, dy) => {
            if (!this.activeInstrument) return;
            
            // Move bubble based on screw
            this.activeInstrument.userData.bubbleX += dx;
            this.activeInstrument.userData.bubbleY += dy;

            // Clamp to circle (radius ~60px)
            const maxRadius = 60;
            const currentRadius = Math.sqrt(
                Math.pow(this.activeInstrument.userData.bubbleX, 2) + 
                Math.pow(this.activeInstrument.userData.bubbleY, 2)
            );

            if (currentRadius > maxRadius) {
                const ratio = maxRadius / currentRadius;
                this.activeInstrument.userData.bubbleX *= ratio;
                this.activeInstrument.userData.bubbleY *= ratio;
            }

            this.updateBubbleUI();
            this.checkLeveled();
        };

        // Left and Right screws affect X axis mostly, Back screw affects Y axis
        this.btnLeft.addEventListener('click', () => adjustScrew(-5, 2));
        this.btnRight.addEventListener('click', () => adjustScrew(5, 2));
        this.btnBack.addEventListener('click', () => adjustScrew(0, -5));
    }

    start(instrument) {
        this.activeInstrument = instrument;
        this.isActive = true;
        this.playerControls.unlock(); // Free mouse

        this.ui.classList.remove('hidden');
        document.getElementById('inventory').classList.add('hidden');

        this.updateBubbleUI();
    }

    stop() {
        this.isActive = false;
        this.activeInstrument = null;
        this.ui.classList.add('hidden');
        document.getElementById('inventory').classList.remove('hidden');
        this.playerControls.lock(); // Re-lock mouse
    }

    updateBubbleUI() {
        if (!this.activeInstrument) return;
        
        // Base center is 50%, 50% translates
        // Max offset is ~60px, mapping that to pixels
        const bx = this.activeInstrument.userData.bubbleX;
        const by = this.activeInstrument.userData.bubbleY;

        this.bubble.style.transform = `translate(calc(-50% + ${bx}px), calc(-50% + ${by}px))`;
    }

    checkLeveled() {
        if (!this.activeInstrument) return;
        
        const dist = Math.sqrt(
            Math.pow(this.activeInstrument.userData.bubbleX, 2) + 
            Math.pow(this.activeInstrument.userData.bubbleY, 2)
        );

        // Tolerance for being "leveled"
        if (dist < 5) {
            this.bubble.style.backgroundColor = 'rgba(0, 255, 0, 0.8)';
            this.activeInstrument.userData.isLeveled = true;
            console.log("Instrument leveled!");
            
            // Auto close after 1 sec
            setTimeout(() => {
                if (this.isActive && this.activeInstrument?.userData.isLeveled) {
                    this.stop();
                }
            }, 1000);
        } else {
            this.bubble.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
            this.activeInstrument.userData.isLeveled = false;
        }
    }
}
