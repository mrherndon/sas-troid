// Game Configuration
const CONFIG = {
    WIDTH: 800,
    HEIGHT: 600,
    TILE_SIZE: 32,
    GRAVITY: 0.5,
    MAX_FALL_SPEED: 12,
    PLAYER_SPEED: 4,
    PLAYER_JUMP: -12,
    COLORS: {
        PURPLE: '#8b2a5b',
        MAROON: '#5a1a3b',
        YELLOW: '#ffcc00',
        DARK_PURPLE: '#4a1a4a',
        SALAMANDER_BODY: '#8b2a5b',
        SALAMANDER_SPOTS: '#ffcc00',
        BACKGROUND: '#1a0a1a'
    }
};

// Game State
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.titleScreen = document.getElementById('titleScreen');
        this.gameScreen = document.getElementById('gameScreen');
        this.pauseMenu = document.getElementById('pauseMenu');
        
        this.running = false;
        this.paused = false;
        this.keys = {};
        this.lastTime = 0;
        
        this.player = null;
        this.camera = { x: 0, y: 0 };
        this.world = null;
        this.enemies = [];
        this.projectiles = [];
        this.items = [];
        this.particles = [];
        
        this.score = 0;
        this.health = 100;
        this.maxHealth = 100;
        this.ammo = Infinity;
        this.collectedItems = [];
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Menu buttons
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('continueBtn').addEventListener('click', () => this.loadGame());
        document.getElementById('controlsBtn').addEventListener('click', () => this.showControls());
        document.getElementById('backBtn').addEventListener('click', () => this.hideControls());
        document.getElementById('resumeBtn').addEventListener('click', () => this.resume());
        document.getElementById('saveBtn').addEventListener('click', () => this.saveGame());
        document.getElementById('quitBtn').addEventListener('click', () => this.quitToMenu());
        
        // Keyboard
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (e.key === 'Escape') {
                if (this.running && !this.paused) {
                    this.pause();
                } else if (this.paused) {
                    this.resume();
                }
            }
            // Prevent arrow key scrolling
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Check for saved game
        this.updateContinueButton();
    }
    
    updateContinueButton() {
        const hasSave = localStorage.getItem('sasTroidSave') !== null;
        document.getElementById('continueBtn').disabled = !hasSave;
    }
    
    showControls() {
        document.querySelector('.menu').classList.add('hidden');
        document.getElementById('controlsInfo').classList.remove('hidden');
    }
    
    hideControls() {
        document.querySelector('.menu').classList.remove('hidden');
        document.getElementById('controlsInfo').classList.add('hidden');
    }
    
    newGame() {
        this.titleScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
        this.initGame();
        this.start();
    }
    
    initGame() {
        // Create player (salamander)
        this.player = new Player(100, 400);
        
        // Create world
        this.world = new World();
        
        // Spawn enemies
        this.enemies = [
            new Enemy(400, 400, 'crawler'),
            new Enemy(600, 300, 'flyer'),
            new Enemy(800, 450, 'crawler'),
            new Enemy(1200, 200, 'flyer'),
            new Enemy(1500, 400, 'crawler')
        ];
        
        // Place items
        this.items = [
            new Item(300, 350, 'health'),
            new Item(700, 250, 'powerup'),
            new Item(1000, 400, 'health'),
            new Item(1400, 300, 'ammo')
        ];
        
        this.projectiles = [];
        this.particles = [];
        this.health = 100;
        this.score = 0;
    }
    
    start() {
        this.running = true;
        this.paused = false;
        this.lastTime = performance.now();
        this.gameLoop();
    }
    
    pause() {
        this.paused = true;
        this.pauseMenu.classList.remove('hidden');
    }
    
    resume() {
        this.paused = false;
        this.pauseMenu.classList.add('hidden');
        this.lastTime = performance.now();
    }
    
    quitToMenu() {
        this.running = false;
        this.paused = false;
        this.gameScreen.classList.add('hidden');
        this.pauseMenu.classList.add('hidden');
        this.titleScreen.classList.remove('hidden');
    }
    
    saveGame() {
        const saveData = {
            playerX: this.player.x,
            playerY: this.player.y,
            health: this.health,
            score: this.score,
            collectedItems: this.collectedItems,
            enemies: this.enemies.map(e => ({ x: e.x, y: e.y, type: e.type, alive: e.alive })),
            items: this.items.map(i => ({ x: i.x, y: i.y, type: i.type, collected: i.collected }))
        };
        
        localStorage.setItem('sasTroidSave', JSON.stringify(saveData));
        alert('Game Saved!');
        this.updateContinueButton();
    }
    
    loadGame() {
        const saveData = localStorage.getItem('sasTroidSave');
        if (!saveData) {
            alert('No save data found!');
            return;
        }
        
        const data = JSON.parse(saveData);
        
        this.titleScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
        
        this.player = new Player(data.playerX, data.playerY);
        this.health = data.health;
        this.score = data.score;
        this.collectedItems = data.collectedItems || [];
        
        this.world = new World();
        
        this.enemies = data.enemies.map(e => {
            const enemy = new Enemy(e.x, e.y, e.type);
            enemy.alive = e.alive;
            return enemy;
        });
        
        this.items = data.items.map(i => {
            const item = new Item(i.x, i.y, i.type);
            item.collected = i.collected;
            return item;
        });
        
        this.projectiles = [];
        this.particles = [];
        
        this.start();
    }
    
    gameLoop(currentTime) {
        if (!this.running) return;
        
        const deltaTime = (currentTime - this.lastTime) / 16.67; // Normalize to ~60fps
        this.lastTime = currentTime;
        
        if (!this.paused) {
            this.update(deltaTime);
            this.render();
        }
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update(deltaTime) {
        // Update player
        this.player.update(this.keys, this.world, deltaTime);
        
        // Update camera to follow player
        this.camera.x = this.player.x - CONFIG.WIDTH / 2 + this.player.width / 2;
        this.camera.y = this.player.y - CONFIG.HEIGHT / 2 + this.player.height / 2;
        
        // Clamp camera to world bounds
        this.camera.x = Math.max(0, Math.min(this.camera.x, this.world.width - CONFIG.WIDTH));
        this.camera.y = Math.max(0, Math.min(this.camera.y, this.world.height - CONFIG.HEIGHT));
        
        // Player shooting
        if (this.keys['z'] && this.player.canShoot()) {
            const direction = this.player.facingRight ? 1 : -1;
            const projectile = new Projectile(
                this.player.x + (direction > 0 ? this.player.width : 0),
                this.player.y + this.player.height / 2,
                direction
            );
            this.projectiles.push(projectile);
            this.player.shootCooldown = 15;
        }
        
        // Update enemies
        this.enemies.forEach(enemy => {
            if (enemy.alive) {
                enemy.update(this.world, this.player, deltaTime);
                
                // Check collision with player
                if (this.checkCollision(this.player, enemy)) {
                    this.takeDamage(10);
                    enemy.knockback(this.player.x < enemy.x ? 1 : -1);
                }
            }
        });
        
        // Update projectiles
        this.projectiles = this.projectiles.filter(proj => {
            proj.update(deltaTime);
            
            // Check collision with enemies
            for (let enemy of this.enemies) {
                if (enemy.alive && this.checkCollision(proj, enemy)) {
                    enemy.takeDamage(25);
                    this.createParticles(proj.x, proj.y, CONFIG.COLORS.YELLOW);
                    if (!enemy.alive) {
                        this.score += 100;
                    }
                    return false;
                }
            }
            
            // Check collision with world
            if (this.world.checkCollision(proj)) {
                this.createParticles(proj.x, proj.y, CONFIG.COLORS.YELLOW);
                return false;
            }
            
            return !proj.dead;
        });
        
        // Update items
        this.items.forEach(item => {
            if (!item.collected && this.checkCollision(this.player, item)) {
                item.collect();
                this.collectItem(item);
            }
        });
        
        // Update particles
        this.particles = this.particles.filter(p => {
            p.update(deltaTime);
            return p.life > 0;
        });
        
        // Update HUD
        this.updateHUD();
        
        // Check if player fell off the world
        if (this.player.y > this.world.height) {
            this.takeDamage(50);
            this.player.x = 100;
            this.player.y = 400;
            this.player.velY = 0;
        }
    }
    
    render() {
        const ctx = this.ctx;
        
        // Clear screen
        ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
        ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        
        // Save context state
        ctx.save();
        
        // Apply camera transform
        ctx.translate(-this.camera.x, -this.camera.y);
        
        // Render world
        this.world.render(ctx, this.camera);
        
        // Render items
        this.items.forEach(item => {
            if (!item.collected) {
                item.render(ctx);
            }
        });
        
        // Render enemies
        this.enemies.forEach(enemy => {
            if (enemy.alive) {
                enemy.render(ctx);
            }
        });
        
        // Render projectiles
        this.projectiles.forEach(proj => proj.render(ctx));
        
        // Render particles
        this.particles.forEach(p => p.render(ctx));
        
        // Render player
        this.player.render(ctx);
        
        // Restore context
        ctx.restore();
        
        // Render minimap
        this.renderMinimap();
    }
    
    renderMinimap() {
        const minimap = document.getElementById('minimap');
        const ctx = this.ctx;
        const mmX = CONFIG.WIDTH - 160;
        const mmY = 10;
        const mmWidth = 150;
        const mmHeight = 100;
        const scale = mmWidth / this.world.width;
        
        ctx.fillStyle = 'rgba(42, 10, 42, 0.8)';
        ctx.fillRect(mmX, mmY, mmWidth, mmHeight);
        
        ctx.strokeStyle = CONFIG.COLORS.PURPLE;
        ctx.lineWidth = 2;
        ctx.strokeRect(mmX, mmY, mmWidth, mmHeight);
        
        // Player position
        const playerMmX = mmX + this.player.x * scale;
        const playerMmY = mmY + this.player.y * scale;
        ctx.fillStyle = CONFIG.COLORS.YELLOW;
        ctx.fillRect(playerMmX - 2, playerMmY - 2, 4, 4);
        
        // Enemies
        this.enemies.forEach(enemy => {
            if (enemy.alive) {
                const enemyMmX = mmX + enemy.x * scale;
                const enemyMmY = mmY + enemy.y * scale;
                ctx.fillStyle = '#ff0000';
                ctx.fillRect(enemyMmX - 1, enemyMmY - 1, 2, 2);
            }
        });
    }
    
    updateHUD() {
        const healthPercent = (this.health / this.maxHealth) * 100;
        document.getElementById('healthFill').style.width = healthPercent + '%';
    }
    
    checkCollision(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }
    
    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        this.createParticles(this.player.x + this.player.width / 2, this.player.y, '#ff0000');
        
        if (this.health <= 0) {
            this.gameOver();
        }
    }
    
    collectItem(item) {
        this.collectedItems.push(item.type);
        
        switch(item.type) {
            case 'health':
                this.health = Math.min(this.maxHealth, this.health + 30);
                break;
            case 'powerup':
                this.maxHealth += 20;
                this.health += 20;
                break;
            case 'ammo':
                // Future: increase ammo if not infinite
                break;
        }
        
        this.createParticles(item.x, item.y, CONFIG.COLORS.YELLOW);
    }
    
    createParticles(x, y, color) {
        for (let i = 0; i < 8; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }
    
    gameOver() {
        alert('Game Over! Score: ' + this.score);
        this.quitToMenu();
    }
}

// Player (Salamander) Class
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 32;
        this.height = 24;
        this.velX = 0;
        this.velY = 0;
        this.onGround = false;
        this.facingRight = true;
        this.animFrame = 0;
        this.animTimer = 0;
        this.shootCooldown = 0;
    }
    
    update(keys, world, deltaTime) {
        // Horizontal movement
        this.velX = 0;
        if (keys['ArrowLeft']) {
            this.velX = -CONFIG.PLAYER_SPEED;
            this.facingRight = false;
        }
        if (keys['ArrowRight']) {
            this.velX = CONFIG.PLAYER_SPEED;
            this.facingRight = true;
        }
        
        // Apply velocity
        this.x += this.velX * deltaTime;
        
        // Check horizontal collisions
        if (world.checkCollision(this)) {
            this.x -= this.velX * deltaTime;
        }
        
        // Vertical movement
        if (keys[' '] && this.onGround) {
            this.velY = CONFIG.PLAYER_JUMP;
        }
        
        // Apply gravity
        this.velY += CONFIG.GRAVITY * deltaTime;
        this.velY = Math.min(this.velY, CONFIG.MAX_FALL_SPEED);
        
        this.y += this.velY * deltaTime;
        
        // Check vertical collisions
        this.onGround = false;
        if (world.checkCollision(this)) {
            if (this.velY > 0) {
                // Falling - snap to ground
                this.y = Math.floor(this.y / CONFIG.TILE_SIZE) * CONFIG.TILE_SIZE;
                this.velY = 0;
                this.onGround = true;
            } else {
                // Moving up - hit ceiling
                this.y -= this.velY * deltaTime;
                this.velY = 0;
            }
        }
        
        // Animation
        if (this.velX !== 0) {
            this.animTimer += deltaTime;
            if (this.animTimer > 5) {
                this.animFrame = (this.animFrame + 1) % 4;
                this.animTimer = 0;
            }
        } else {
            this.animFrame = 0;
        }
        
        // Shooting cooldown
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
        }
    }
    
    canShoot() {
        return this.shootCooldown <= 0;
    }
    
    render(ctx) {
        ctx.save();
        
        // Flip sprite if facing left
        if (!this.facingRight) {
            ctx.translate(this.x + this.width, this.y);
            ctx.scale(-1, 1);
        } else {
            ctx.translate(this.x, this.y);
        }
        
        // Draw salamander body
        ctx.fillStyle = CONFIG.COLORS.SALAMANDER_BODY;
        
        // Body
        ctx.fillRect(4, 8, 24, 12);
        
        // Head
        ctx.fillRect(24, 6, 8, 14);
        
        // Legs (animated)
        const legOffset = Math.sin(this.animFrame * Math.PI / 2) * 2;
        ctx.fillRect(8, 20 + legOffset, 4, 4);
        ctx.fillRect(16, 20 - legOffset, 4, 4);
        
        // Tail
        ctx.fillRect(0, 10, 6, 8);
        
        // Spots (yellow)
        ctx.fillStyle = CONFIG.COLORS.SALAMANDER_SPOTS;
        ctx.fillRect(8, 10, 3, 3);
        ctx.fillRect(14, 12, 3, 3);
        ctx.fillRect(20, 10, 3, 3);
        
        // Eye
        ctx.fillStyle = CONFIG.COLORS.YELLOW;
        ctx.fillRect(26, 10, 2, 2);
        
        ctx.restore();
    }
}

// Enemy Class
class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'crawler' or 'flyer'
        this.width = 28;
        this.height = 24;
        this.velX = 0;
        this.velY = 0;
        this.health = 50;
        this.alive = true;
        this.direction = -1;
        this.animFrame = 0;
        this.animTimer = 0;
        this.knockbackTimer = 0;
    }
    
    update(world, player, deltaTime) {
        if (!this.alive) return;
        
        if (this.knockbackTimer > 0) {
            this.knockbackTimer -= deltaTime;
            return;
        }
        
        // Simple AI
        if (this.type === 'crawler') {
            this.velX = this.direction * 2;
            this.x += this.velX * deltaTime;
            
            // Apply gravity
            this.velY += CONFIG.GRAVITY * deltaTime;
            this.y += this.velY * deltaTime;
            
            // Check collisions
            if (world.checkCollision(this)) {
                if (this.velY > 0) {
                    this.y = Math.floor(this.y / CONFIG.TILE_SIZE) * CONFIG.TILE_SIZE;
                    this.velY = 0;
                }
                if (this.velX !== 0) {
                    this.direction *= -1;
                }
            }
        } else if (this.type === 'flyer') {
            // Fly towards player
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 50) {
                this.velX = (dx / dist) * 1.5;
                this.velY = (dy / dist) * 1.5;
                this.x += this.velX * deltaTime;
                this.y += this.velY * deltaTime;
            }
        }
        
        // Animation
        this.animTimer += deltaTime;
        if (this.animTimer > 10) {
            this.animFrame = (this.animFrame + 1) % 2;
            this.animTimer = 0;
        }
    }
    
    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.alive = false;
        }
    }
    
    knockback(direction) {
        this.velX = direction * 5;
        this.knockbackTimer = 10;
    }
    
    render(ctx) {
        if (!this.alive) return;
        
        ctx.fillStyle = CONFIG.COLORS.MAROON;
        
        if (this.type === 'crawler') {
            // Body
            ctx.fillRect(this.x, this.y + 8, 28, 12);
            // Legs
            ctx.fillRect(this.x + 4, this.y + 20, 4, 4);
            ctx.fillRect(this.x + 20, this.y + 20, 4, 4);
            // Eye
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(this.x + 22, this.y + 12, 3, 3);
        } else {
            // Flying enemy - circular
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 12, 0, Math.PI * 2);
            ctx.fill();
            
            // Wings
            ctx.fillStyle = CONFIG.COLORS.DARK_PURPLE;
            const wingOffset = this.animFrame === 0 ? 0 : 4;
            ctx.fillRect(this.x, this.y + 8 - wingOffset, 8, 8);
            ctx.fillRect(this.x + 20, this.y + 8 - wingOffset, 8, 8);
            
            // Eye
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(this.x + 12, this.y + 10, 4, 4);
        }
    }
}

// Projectile Class
class Projectile {
    constructor(x, y, direction) {
        this.x = x;
        this.y = y;
        this.width = 8;
        this.height = 4;
        this.velX = direction * 8;
        this.dead = false;
        this.lifespan = 100;
    }
    
    update(deltaTime) {
        this.x += this.velX * deltaTime;
        this.lifespan -= deltaTime;
        if (this.lifespan <= 0) {
            this.dead = true;
        }
    }
    
    render(ctx) {
        ctx.fillStyle = CONFIG.COLORS.YELLOW;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Trail effect
        ctx.fillStyle = 'rgba(255, 204, 0, 0.5)';
        ctx.fillRect(this.x - this.velX * 0.5, this.y, this.width, this.height);
    }
}

// Item Class
class Item {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.type = type; // 'health', 'ammo', 'powerup'
        this.collected = false;
        this.animTimer = 0;
    }
    
    collect() {
        this.collected = true;
    }
    
    render(ctx) {
        if (this.collected) return;
        
        this.animTimer += 0.1;
        const yOffset = Math.sin(this.animTimer) * 3;
        
        ctx.fillStyle = this.type === 'health' ? '#00ff00' : 
                       this.type === 'powerup' ? CONFIG.COLORS.YELLOW :
                       '#00ffff';
        
        // Draw item based on type
        if (this.type === 'health') {
            // Cross
            ctx.fillRect(this.x + 8, this.y + yOffset, 4, 20);
            ctx.fillRect(this.x, this.y + 8 + yOffset, 20, 4);
        } else if (this.type === 'powerup') {
            // Star
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
                const x = this.x + 10 + Math.cos(angle) * 10;
                const y = this.y + 10 + yOffset + Math.sin(angle) * 10;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
        } else {
            // Circle
            ctx.beginPath();
            ctx.arc(this.x + 10, this.y + 10 + yOffset, 8, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Particle Class
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.velX = (Math.random() - 0.5) * 4;
        this.velY = (Math.random() - 0.5) * 4 - 2;
        this.life = 30;
        this.color = color;
    }
    
    update(deltaTime) {
        this.x += this.velX * deltaTime;
        this.y += this.velY * deltaTime;
        this.velY += 0.2 * deltaTime;
        this.life -= deltaTime;
    }
    
    render(ctx) {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life / 30;
        ctx.fillRect(this.x, this.y, 3, 3);
        ctx.globalAlpha = 1;
    }
}

// World/Map Class
class World {
    constructor() {
        this.width = 2400;
        this.height = 800;
        this.tiles = [];
        this.generateMap();
    }
    
    generateMap() {
        const tilesX = Math.ceil(this.width / CONFIG.TILE_SIZE);
        const tilesY = Math.ceil(this.height / CONFIG.TILE_SIZE);
        
        // Initialize empty map
        for (let y = 0; y < tilesY; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < tilesX; x++) {
                this.tiles[y][x] = 0;
            }
        }
        
        // Create ground
        for (let x = 0; x < tilesX; x++) {
            this.tiles[tilesY - 1][x] = 1;
            this.tiles[tilesY - 2][x] = 1;
        }
        
        // Create platforms
        this.createPlatform(5, 17, 8);
        this.createPlatform(15, 14, 6);
        this.createPlatform(25, 16, 7);
        this.createPlatform(35, 13, 5);
        this.createPlatform(45, 15, 8);
        this.createPlatform(55, 12, 6);
        
        // Create walls/obstacles
        this.createWall(20, 20, 3);
        this.createWall(40, 20, 4);
        this.createWall(60, 20, 2);
    }
    
    createPlatform(x, y, length) {
        for (let i = 0; i < length; i++) {
            if (this.tiles[y] && x + i < this.tiles[y].length) {
                this.tiles[y][x + i] = 1;
            }
        }
    }
    
    createWall(x, yStart, height) {
        for (let i = 0; i < height; i++) {
            if (this.tiles[yStart - i] && this.tiles[yStart - i][x] !== undefined) {
                this.tiles[yStart - i][x] = 1;
            }
        }
    }
    
    checkCollision(entity) {
        const startX = Math.floor(entity.x / CONFIG.TILE_SIZE);
        const endX = Math.ceil((entity.x + entity.width) / CONFIG.TILE_SIZE);
        const startY = Math.floor(entity.y / CONFIG.TILE_SIZE);
        const endY = Math.ceil((entity.y + entity.height) / CONFIG.TILE_SIZE);
        
        for (let y = startY; y <= endY; y++) {
            for (let x = startX; x <= endX; x++) {
                if (this.tiles[y] && this.tiles[y][x] === 1) {
                    return true;
                }
            }
        }
        return false;
    }
    
    render(ctx, camera) {
        const startX = Math.floor(camera.x / CONFIG.TILE_SIZE);
        const endX = Math.ceil((camera.x + CONFIG.WIDTH) / CONFIG.TILE_SIZE);
        const startY = Math.floor(camera.y / CONFIG.TILE_SIZE);
        const endY = Math.ceil((camera.y + CONFIG.HEIGHT) / CONFIG.TILE_SIZE);
        
        for (let y = Math.max(0, startY); y < Math.min(this.tiles.length, endY + 1); y++) {
            for (let x = Math.max(0, startX); x < Math.min(this.tiles[y].length, endX + 1); x++) {
                if (this.tiles[y][x] === 1) {
                    const tileX = x * CONFIG.TILE_SIZE;
                    const tileY = y * CONFIG.TILE_SIZE;
                    
                    // Draw tile with gradient
                    const gradient = ctx.createLinearGradient(tileX, tileY, tileX, tileY + CONFIG.TILE_SIZE);
                    gradient.addColorStop(0, CONFIG.COLORS.PURPLE);
                    gradient.addColorStop(1, CONFIG.COLORS.MAROON);
                    ctx.fillStyle = gradient;
                    ctx.fillRect(tileX, tileY, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
                    
                    // Border
                    ctx.strokeStyle = CONFIG.COLORS.DARK_PURPLE;
                    ctx.lineWidth = 1;
                    ctx.strokeRect(tileX, tileY, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
                    
                    // Decorative pattern
                    ctx.fillStyle = CONFIG.COLORS.YELLOW;
                    ctx.globalAlpha = 0.2;
                    ctx.fillRect(tileX + 2, tileY + 2, 4, 4);
                    ctx.fillRect(tileX + CONFIG.TILE_SIZE - 6, tileY + CONFIG.TILE_SIZE - 6, 4, 4);
                    ctx.globalAlpha = 1;
                }
            }
        }
        
        // Draw background gradient
        const bgGradient = ctx.createLinearGradient(0, 0, 0, this.height);
        bgGradient.addColorStop(0, '#2a0a2a');
        bgGradient.addColorStop(1, '#1a0a1a');
        ctx.fillStyle = bgGradient;
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillRect(camera.x, camera.y, CONFIG.WIDTH, CONFIG.HEIGHT);
        ctx.globalCompositeOperation = 'source-over';
    }
}

// Initialize game when page loads
let game;
window.addEventListener('load', () => {
    game = new Game();
});
