// Game initialization
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameOverScreen = document.getElementById('gameOver');
const winnerText = document.getElementById('winnerText');
const restartBtn = document.getElementById('restartBtn');

// Set canvas dimensions
function resizeCanvas() {
    const gameArea = canvas.parentElement;
    canvas.width = gameArea.clientWidth;
    canvas.height = gameArea.clientHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Game variables
let gameRunning = true;
let selectedWeapon = 'fist';
const weapons = {
    fist: { damage: 10, range: 30, color: '#95a5a6' },
    sword: { damage: 25, range: 60, color: '#3498db' },
    spear: { damage: 20, range: 80, color: '#9b59b6' },
    hammer: { damage: 35, range: 40, color: '#e67e22' }
};

// Players
const player1 = {
    x: 100,
    y: 300,
    width: 20,
    height: 60,
    color: '#3498db',
    health: 100,
    maxHealth: 100,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    jumpPower: 15,
    isJumping: false,
    isBlocking: false,
    facingRight: true,
    attackCooldown: 0,
    weapon: 'fist'
};

const player2 = {
    x: 700,
    y: 300,
    width: 20,
    height: 60,
    color: '#e74c3c',
    health: 100,
    maxHealth: 100,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    jumpPower: 15,
    isJumping: false,
    isBlocking: false,
    facingRight: false,
    attackCooldown: 0,
    weapon: 'fist'
};

// Physics
const gravity = 0.5;
const groundY = 350;
const friction = 0.8;

// Control state tracking
const keys = {
    p1: { left: false, right: false, up: false, down: false },
    p2: { left: false, right: false, up: false, down: false }
};

// Initialize controls
function setupControls() {
    // Player 1 Controls
    document.getElementById('p1Left').addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys.p1.left = true;
    });
    document.getElementById('p1Left').addEventListener('touchend', () => keys.p1.left = false);
    document.getElementById('p1Left').addEventListener('mousedown', () => keys.p1.left = true);
    document.getElementById('p1Left').addEventListener('mouseup', () => keys.p1.left = false);

    document.getElementById('p1Right').addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys.p1.right = true;
    });
    document.getElementById('p1Right').addEventListener('touchend', () => keys.p1.right = false);
    document.getElementById('p1Right').addEventListener('mousedown', () => keys.p1.right = true);
    document.getElementById('p1Right').addEventListener('mouseup', () => keys.p1.right = false);

    document.getElementById('p1Up').addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys.p1.up = true;
    });
    document.getElementById('p1Up').addEventListener('touchend', () => keys.p1.up = false);
    document.getElementById('p1Up').addEventListener('mousedown', () => keys.p1.up = true);
    document.getElementById('p1Up').addEventListener('mouseup', () => keys.p1.up = false);

    document.getElementById('p1Down').addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys.p1.down = true;
    });
    document.getElementById('p1Down').addEventListener('touchend', () => keys.p1.down = false);
    document.getElementById('p1Down').addEventListener('mousedown', () => keys.p1.down = true);
    document.getElementById('p1Down').addEventListener('mouseup', () => keys.p1.down = false);

    // Player 2 Controls
    document.getElementById('p2Left').addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys.p2.left = true;
    });
    document.getElementById('p2Left').addEventListener('touchend', () => keys.p2.left = false);
    document.getElementById('p2Left').addEventListener('mousedown', () => keys.p2.left = true);
    document.getElementById('p2Left').addEventListener('mouseup', () => keys.p2.left = false);

    document.getElementById('p2Right').addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys.p2.right = true;
    });
    document.getElementById('p2Right').addEventListener('touchend', () => keys.p2.right = false);
    document.getElementById('p2Right').addEventListener('mousedown', () => keys.p2.right = true);
    document.getElementById('p2Right').addEventListener('mouseup', () => keys.p2.right = false);

    document.getElementById('p2Up').addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys.p2.up = true;
    });
    document.getElementById('p2Up').addEventListener('touchend', () => keys.p2.up = false);
    document.getElementById('p2Up').addEventListener('mousedown', () => keys.p2.up = true);
    document.getElementById('p2Up').addEventListener('mouseup', () => keys.p2.up = false);

    document.getElementById('p2Down').addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys.p2.down = true;
    });
    document.getElementById('p2Down').addEventListener('touchend', () => keys.p2.down = false);
    document.getElementById('p2Down').addEventListener('mousedown', () => keys.p2.down = true);
    document.getElementById('p2Down').addEventListener('mouseup', () => keys.p2.down = false);

    // Action buttons
    document.getElementById('p1Attack').addEventListener('click', () => attack(player1, player2));
    document.getElementById('p2Attack').addEventListener('click', () => attack(player2, player1));
    
    document.getElementById('p1Jump').addEventListener('click', () => jump(player1));
    document.getElementById('p2Jump').addEventListener('click', () => jump(player2));
    
    document.getElementById('p1Block').addEventListener('touchstart', (e) => {
        e.preventDefault();
        player1.isBlocking = true;
    });
    document.getElementById('p1Block').addEventListener('touchend', () => player1.isBlocking = false);
    document.getElementById('p1Block').addEventListener('mousedown', () => player1.isBlocking = true);
    document.getElementById('p1Block').addEventListener('mouseup', () => player1.isBlocking = false);
    
    document.getElementById('p2Block').addEventListener('touchstart', (e) => {
        e.preventDefault();
        player2.isBlocking = true;
    });
    document.getElementById('p2Block').addEventListener('touchend', () => player2.isBlocking = false);
    document.getElementById('p2Block').addEventListener('mousedown', () => player2.isBlocking = true);
    document.getElementById('p2Block').addEventListener('mouseup', () => player2.isBlocking = false);

    // Weapon selection
    document.querySelectorAll('.weapon-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.weapon-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedWeapon = btn.dataset.weapon;
            player1.weapon = selectedWeapon;
            player2.weapon = selectedWeapon;
        });
    });

    // Restart button
    restartBtn.addEventListener('click', restartGame);
}

// Draw stickman
function drawStickman(player) {
    // Body
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x - player.width/2, player.y - player.height, player.width, player.height);
    
    // Head
    ctx.beginPath();
    ctx.arc(player.x, player.y - player.height - 15, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Arms
    ctx.lineWidth = 4;
    ctx.strokeStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - player.height + 20);
    ctx.lineTo(player.x + (player.facingRight ? 25 : -25), player.y - player.height + 40);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - player.height + 20);
    ctx.lineTo(player.x + (player.facingRight ? -25 : 25), player.y - player.height + 40);
    ctx.stroke();
    
    // Legs
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(player.x + (player.facingRight ? 15 : -15), player.y + 30);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(player.x + (player.facingRight ? -15 : 15), player.y + 30);
    ctx.stroke();
    
    // Weapon
    if (player.attackCooldown > 0) {
        ctx.strokeStyle = weapons[player.weapon].color;
        ctx.lineWidth = 6;
        ctx.beginPath();
        const weaponX = player.x + (player.facingRight ? 35 : -35);
        const weaponY = player.y - player.height + 40;
        ctx.moveTo(player.x + (player.facingRight ? 25 : -25), player.y - player.height + 40);
        ctx.lineTo(weaponX, weaponY);
        ctx.stroke();
        
        // Weapon head
        ctx.fillStyle = weapons[player.weapon].color;
        ctx.beginPath();
        ctx.arc(weaponX, weaponY, 8, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Blocking shield
    if (player.isBlocking) {
        ctx.fillStyle = 'rgba(52, 152, 219, 0.5)';
        ctx.beginPath();
        const shieldX = player.x + (player.facingRight ? 40 : -40);
        ctx.arc(shieldX, player.y - player.height + 40, 20, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Draw game elements
function draw() {
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0c2461');
    gradient.addColorStop(1, '#1e3799');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw ground
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
    
    // Draw ground pattern
    ctx.strokeStyle = '#2ecc71';
    ctx.lineWidth = 2;
    for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, groundY);
        ctx.lineTo(i + 10, groundY + 10);
        ctx.stroke();
    }
    
    // Draw players
    drawStickman(player1);
    drawStickman(player2);
    
    // Draw health bars in-game
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(20, 20, 200, 20);
    ctx.fillRect(canvas.width - 220, 20, 200, 20);
    
    ctx.fillStyle = '#3498db';
    ctx.fillRect(22, 22, (player1.health / player1.maxHealth) * 196, 16);
    
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(canvas.width - 218, 22, (player2.health / player2.maxHealth) * 196, 16);
    
    ctx.fillStyle = 'white';
    ctx.font = '14px Arial';
    ctx.fillText(`P1: ${Math.max(0, player1.health)} HP`, 25, 36);
    ctx.fillText(`P2: ${Math.max(0, player2.health)} HP`, canvas.width - 215, 36);
}

// Update game logic
function update() {
    if (!gameRunning) return;
    
    // Update player 1 movement
    if (keys.p1.left) {
        player1.velocityX = -player1.speed;
        player1.facingRight = false;
    }
    if (keys.p1.right) {
        player1.velocityX = player1.speed;
        player1.facingRight = true;
    }
    if (keys.p1.up && !player1.isJumping) {
        player1.velocityY = -player1.jumpPower;
        player1.isJumping = true;
    }
    
    // Update player 2 movement
    if (keys.p2.left) {
        player2.velocityX = -player2.speed;
        player2.facingRight = false;
    }
    if (keys.p2.right) {
        player2.velocityX = player2.speed;
        player2.facingRight = true;
    }
    if (keys.p2.up && !player2.isJumping) {
        player2.velocityY = -player2.jumpPower;
        player2.isJumping = true;
    }
    
    // Apply physics
    player1.velocityY += gravity;
    player2.velocityY += gravity;
    
    player1.x += player1.velocityX;
    player1.y += player1.velocityY;
    
    player2.x += player2.velocityX;
    player2.y += player2.velocityY;
    
    // Apply friction
    player1.velocityX *= friction;
    player2.velocityX *= friction;
    
    // Boundary checks
    player1.x = Math.max(player1.width/2, Math.min(canvas.width - player1.width/2, player1.x));
    player2.x = Math.max(player2.width/2, Math.min(canvas.width - player2.width/2, player2.x));
    
    // Ground collision
    if (player1.y > groundY) {
        player1.y = groundY;
        player1.velocityY = 0;
        player1.isJumping = false;
    }
    
    if (player2.y > groundY) {
        player2.y = groundY;
        player2.velocityY = 0;
        player2.isJumping = false;
    }
    
    // Update cooldowns
    if (player1.attackCooldown > 0) player1.attackCooldown--;
    if (player2.attackCooldown > 0) player2.attackCooldown--;
    
    // Update UI health bars
    document.getElementById('healthP1').style.width = `${(player1.health / player1.maxHealth) * 100}%`;
    document.getElementById('healthP2').style.width = `${(player2.health / player2.maxHealth) * 100}%`;
    
    // Check win condition
    if (player1.health <= 0 || player2.health <= 0) {
        gameRunning = false;
        gameOverScreen.style.display = 'flex';
        winnerText.textContent = player1.health > player2.health ? 
            '🎉 Player 1 (Blue) Wins!' : '🎉 Player 2 (Red) Wins!';
    }
}

// Attack function
function attack(attacker, defender) {
    if (attacker.attackCooldown > 0) return;
    
    attacker.attackCooldown = 30;
    
    const weapon = weapons[attacker.weapon];
    const attackRange = weapon.range;
    
    // Check if defender is in range
    const distance = Math.sqrt(
        Math.pow(attacker.x - defender.x, 2) + 
        Math.pow(attacker.y - defender.y, 2)
    );
    
    if (distance < attackRange) {
        let damage = weapon.damage;
        
        // Check if defender is blocking in the right direction
        if (defender.isBlocking) {
            const attackerFromRight = attacker.x > defender.x;
            if ((defender.facingRight && !attackerFromRight) || 
                (!defender.facingRight && attackerFromRight)) {
                damage *= 0.3; // Reduce damage when blocking
            }
        }
        
        defender.health -= damage;
        
        // Knockback effect
        const knockback = 10;
        defender.velocityX += (defender.x < attacker.x ? -knockback : knockback);
        defender.velocityY -= knockback / 2;
    }
}

// Jump function
function jump(player) {
    if (!player.isJumping) {
        player.velocityY = -player.jumpPower;
        player.isJumping = true;
    }
}

// Restart game
function restartGame() {
    player1.x = 100;
    player1.y = 300;
    player1.health = 100;
    player1.velocityX = 0;
    player1.velocityY = 0;
    
    player2.x = canvas.width - 100;
    player2.y = 300;
    player2.health = 100;
    player2.velocityX = 0;
    player2.velocityY = 0;
    
    gameRunning = true;
    gameOverScreen.style.display = 'none';
    
    keys.p1 = { left: false, right: false, up: false, down: false };
    keys.p2 = { left: false, right: false, up: false, down: false };
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Touch events for mobile
document.addEventListener('touchstart', (e) => {
    e.preventDefault();
}, { passive: false });

// Initialize and start game
setupControls();
gameLoop();

// Keyboard support for desktop
document.addEventListener('keydown', (e) => {
    switch(e.key.toLowerCase()) {
        case 'a': keys.p1.left = true; break;
        case 'd': keys.p1.right = true; break;
        case 'w': keys.p1.up = true; break;
        case 's': keys.p1.down = true; break;
        case 'arrowleft': keys.p2.left = true; break;
        case 'arrowright': keys.p2.right = true; break;
        case 'arrowup': keys.p2.up = true; break;
        case 'arrowdown': keys.p2.down = true; break;
    }
});

document.addEventListener('keyup', (e) => {
    switch(e.key.toLowerCase()) {
        case 'a': keys.p1.left = false; break;
        case 'd': keys.p1.right = false; break;
        case 'w': keys.p1.up = false; break;
        case 's': keys.p1.down = false; break;
        case 'arrowleft': keys.p2.left = false; break;
        case 'arrowright': keys.p2.right = false; break;
        case 'arrowup': keys.p2.up = false; break;
        case 'arrowdown': keys.p2.down = false; break;
    }
});