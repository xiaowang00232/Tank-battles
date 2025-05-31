// Game constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const TANK_SIZE = 40;
const BULLET_SIZE = 8;
const TANK_SPEED = 3;
const BULLET_SPEED = 7;

// Game variables
let canvas, ctx;
let playerTank;
let bullets = [];
let enemies = [];
let score = 0;
let targetScore = 2000;

// Tank class
class Tank {
    constructor(x, y, color, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.isPlayer = isPlayer;
        this.direction = 'up'; // up, down, left, right
        this.speed = TANK_SPEED;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + TANK_SIZE/2, this.y + TANK_SIZE/2);
        
        // Draw tank body (rounded rectangle)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.roundRect(-TANK_SIZE/2, -TANK_SIZE/2, TANK_SIZE, TANK_SIZE, 5);
        ctx.fill();
        
        // Draw tank tracks (lines on sides)
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-TANK_SIZE/2 + 5, -TANK_SIZE/2 + 5);
        ctx.lineTo(-TANK_SIZE/2 + 5, TANK_SIZE/2 - 5);
        ctx.moveTo(TANK_SIZE/2 - 5, -TANK_SIZE/2 + 5);
        ctx.lineTo(TANK_SIZE/2 - 5, TANK_SIZE/2 - 5);
        ctx.stroke();
        
        // Draw tank barrel based on direction
        ctx.fillStyle = '#333';
        switch(this.direction) {
            case 'up':
                ctx.fillRect(-3, -TANK_SIZE/2 - 15, 6, 15);
                break;
            case 'down':
                ctx.fillRect(-3, TANK_SIZE/2, 6, 15);
                break;
            case 'left':
                ctx.fillRect(-TANK_SIZE/2 - 15, -3, 15, 6);
                break;
            case 'right':
                ctx.fillRect(TANK_SIZE/2, -3, 15, 6);
                break;
        }
        
        // Draw tank hatch (circle on top)
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    update() {
        if (this.isPlayer) return; // Player movement handled by keyboard
        
        // Randomly change direction (5% chance)
        if (Math.random() < 0.05) {
            const directions = ['up', 'down', 'left', 'right'];
            this.direction = directions[Math.floor(Math.random() * directions.length)];
        }
        
        // Enemy tank AI - bounce off edges
        this.move();
        
        // Check if hit edge and reverse direction
        if (this.x <= 0 && this.direction === 'left') {
            this.direction = 'right';
        } else if (this.x >= CANVAS_WIDTH - TANK_SIZE && this.direction === 'right') {
            this.direction = 'left';
        } else if (this.y <= 0 && this.direction === 'up') {
            this.direction = 'down';
        } else if (this.y >= CANVAS_HEIGHT/2 - TANK_SIZE && this.direction === 'down') {
            this.direction = 'up';
        }
    }

    move() {
        switch(this.direction) {
            case 'up':
                this.y = Math.max(0, this.y - this.speed);
                break;
            case 'down':
                this.y = Math.min(CANVAS_HEIGHT - TANK_SIZE, this.y + this.speed);
                break;
            case 'left':
                this.x = Math.max(0, this.x - this.speed);
                break;
            case 'right':
                this.x = Math.min(CANVAS_WIDTH - TANK_SIZE, this.x + this.speed);
                break;
        }
    }

    shoot() {
        let bulletX, bulletY;
        switch(this.direction) {
            case 'up':
                bulletX = this.x + TANK_SIZE/2 - BULLET_SIZE/2;
                bulletY = this.y - BULLET_SIZE;
                break;
            case 'down':
                bulletX = this.x + TANK_SIZE/2 - BULLET_SIZE/2;
                bulletY = this.y + TANK_SIZE;
                break;
            case 'left':
                bulletX = this.x - BULLET_SIZE;
                bulletY = this.y + TANK_SIZE/2 - BULLET_SIZE/2;
                break;
            case 'right':
                bulletX = this.x + TANK_SIZE;
                bulletY = this.y + TANK_SIZE/2 - BULLET_SIZE/2;
                break;
        }
        bullets.push(new Bullet(bulletX, bulletY, this.direction, this.isPlayer));
    }
}

// Bullet class
class Bullet {
    constructor(x, y, direction, isPlayerBullet) {
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.isPlayerBullet = isPlayerBullet;
        this.speed = BULLET_SPEED;
        this.size = BULLET_SIZE;
    }

    update() {
        switch(this.direction) {
            case 'up': this.y -= this.speed; break;
            case 'down': this.y += this.speed; break;
            case 'left': this.x -= this.speed; break;
            case 'right': this.x += this.speed; break;
        }
    }

    draw() {
        ctx.fillStyle = this.isPlayerBullet ? '#0f0' : '#f00';
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }

    isOutOfBounds() {
        return this.x < 0 || this.x > CANVAS_WIDTH || 
               this.y < 0 || this.y > CANVAS_HEIGHT;
    }
}

// Initialize game
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Create player tank
    playerTank = new Tank(
        CANVAS_WIDTH/2 - TANK_SIZE/2, 
        CANVAS_HEIGHT - TANK_SIZE - 10,
        '#0f0',
        true
    );
    
    // Create some enemy tanks
    for (let i = 0; i < 3; i++) {
        enemies.push(new Tank(
            Math.random() * (CANVAS_WIDTH - TANK_SIZE),
            Math.random() * (CANVAS_HEIGHT/2),
            '#f00'
        ));
    }
    
    // Set up keyboard controls
    setupControls();
    
    // Start game loop
    gameLoop();
}

// Keyboard controls
function setupControls() {
    document.addEventListener('keydown', (e) => {
        switch(e.key) {
            case 'ArrowUp': 
                playerTank.direction = 'up';
                playerTank.move();
                break;
            case 'ArrowDown':
                playerTank.direction = 'down';
                playerTank.move();
                break;
            case 'ArrowLeft':
                playerTank.direction = 'left';
                playerTank.move();
                break;
            case 'ArrowRight':
                playerTank.direction = 'right';
                playerTank.move();
                break;
            case ' ': 
                playerTank.shoot(); 
                break;
        }
    });
}

// Main game loop
function gameLoop() {
    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Update and draw player
    playerTank.draw();
    
    // Update and draw enemies
    enemies.forEach(enemy => {
        enemy.update();
        enemy.draw();
    });
    
    // Update and draw bullets
    bullets.forEach((bullet, index) => {
        bullet.update();
        bullet.draw();
        
        // Remove bullets that are out of bounds
        if (bullet.isOutOfBounds()) {
            bullets.splice(index, 1);
        }
    });
    
    // Check collisions
    checkCollisions();
    
    // Update score display
    document.getElementById('score').textContent = score;
    
    // Continue game loop
    requestAnimationFrame(gameLoop);
}

// Check for collisions
function checkCollisions() {
    // Check player bullets hitting enemies
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        if (!bullet.isPlayerBullet) continue;
        
        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            if (isColliding(bullet, enemy)) {
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 100;
                // Spawn new enemy
                enemies.push(new Tank(
                    Math.random() * (CANVAS_WIDTH - TANK_SIZE),
                    Math.random() * (CANVAS_HEIGHT/2),
                    '#f00'
                ));
                break;
            }
        }
    }
    
    // Check enemy bullets hitting player
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        if (bullet.isPlayerBullet) continue;
        
        if (isColliding(bullet, playerTank)) {
            bullets.splice(i, 1);
            gameOver();
            break;
        }
    }
    
    // Check win condition
    if (score >= targetScore) {
        showWin();
        return;
    }
}

// Check collision between two objects
function isColliding(obj1, obj2) {
    return obj1.x < obj2.x + TANK_SIZE &&
           obj1.x + obj1.size > obj2.x &&
           obj1.y < obj2.y + TANK_SIZE &&
           obj1.y + obj1.size > obj2.y;
}

// Game over
function gameOver() {
    alert(`Game Over! Your score: ${score}`);
    document.location.reload();
}

// Show win screen
function showWin() {
    // Fill canvas with yellow-orange gradient
    const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#ffcc00');
    gradient.addColorStop(1, '#ff6600');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw WIN text
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('YOU WIN!', CANVAS_WIDTH/2, CANVAS_HEIGHT/2 - 50);
    
    // Draw score
    ctx.font = '36px Arial';
    ctx.fillText(`Final Score: ${score}`, CANVAS_WIDTH/2, CANVAS_HEIGHT/2 + 50);
    
    // Draw restart prompt
    ctx.font = '24px Arial';
    ctx.fillText('Press F5 to play again', CANVAS_WIDTH/2, CANVAS_HEIGHT/2 + 120);
}

// Start the game when page loads
window.onload = function() {
    const scoreInput = document.getElementById('targetScore');
    const scoreError = document.getElementById('scoreError');
    
    scoreInput.addEventListener('input', function() {
        const value = parseInt(this.value);
        if (isNaN(value) || value % 100 !== 0) {
            scoreError.textContent = '只能是100的倍数';
        } else {
            scoreError.textContent = '';
        }
    });

    document.getElementById('startGame').addEventListener('click', function() {
        const inputScore = parseInt(scoreInput.value);
        if (isNaN(inputScore)) {
            scoreError.textContent = '请输入有效数字';
            return;
        }
        if (inputScore % 100 !== 0) {
            scoreError.textContent = '只能是100的倍数';
            return;
        }
        targetScore = inputScore;
        document.getElementById('settings').style.display = 'none';
        document.querySelector('.game-container').style.display = 'block';
        init();
    });
};
