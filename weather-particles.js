const canvas = document.getElementById('climate-canvas');
const ctx = canvas.getContext('2d');

let w = canvas.width = window.innerWidth;
let h = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
});

// Primary global state tracker
let globalClimateState = localStorage.getItem('climate_mode_override') || 'warm';

class ClimateParticle {
    constructor() {
        this.reset();
        this.y = Math.random() * h;
    }

    reset() {
        this.x = Math.random() * w;
        this.y = -20;
        this.size = Math.random() * 4 + 2;
        this.speedY = Math.random() * 2 + 0.8;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.alpha = Math.random() * 0.35 + 0.15;

        if (globalClimateState === 'rainy') {
            this.color = '96, 165, 250'; // Soft Cobalt Blue Drops
            this.speedY = Math.random() * 4 + 4; // Faster rain slants
            this.speedX = -0.6;
        } else if (globalClimateState === 'snowy') {
            this.color = '255, 255, 255'; // Falling Ice Crystals
            this.speedY = Math.random() * 1 + 0.4; // Soft floating speeds
            this.speedX = Math.sin(Math.random() * 2) * 0.4;
        } else {
            this.color = '251, 113, 133'; // Sunny Pink/Golden Rays
            this.speedY = Math.random() * 0.5 + 0.2; // Slow heat waves
            this.speedX = (Math.random() - 0.5) * 0.1;
        }
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;

        if (this.y > h + 15 || this.x < -15 || this.x > w + 15) {
            this.reset();
        }
    }

    draw() {
        ctx.beginPath();
        if (globalClimateState === 'rainy') {
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - 1, this.y + this.size * 3);
            ctx.strokeStyle = `rgba(${this.color}, ${this.alpha})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
        } else {
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
            ctx.shadowBlur = globalClimateState === 'warm' ? 10 : 0;
            ctx.shadowColor = `rgba(${this.color}, ${this.alpha})`;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }
}

const activeClimateParticles = Array.from({ length: 45 }, () => new ClimateParticle());

// Triggers active dynamic updates
function updateAestheticMode(mode) {
    globalClimateState = mode;
    localStorage.setItem('climate_mode_override', mode);
    
    // Switch document variables
    if (mode === 'rainy') {
        document.body.className = 'climate-rainy';
    } else if (mode === 'snowy') {
        document.body.className = 'climate-snowy';
    } else {
        document.body.className = 'climate-warm';
    }

    activeClimateParticles.forEach(p => p.reset());
}

function startEngineLoop() {
    ctx.clearRect(0, 0, w, h);
    activeClimateParticles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(startEngineLoop);
}

// Initial paint execution
document.body.className = `climate-${globalClimateState}`;
startEngineLoop();