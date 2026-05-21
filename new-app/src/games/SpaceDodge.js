// Space Dodge 3D - Dodging asteroids in space
import * as THREE from 'three';

export class SpaceDodge {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();
    
    // Game state
    this.state = 'start'; // start, playing, gameover
    this.score = 0;
    this.lives = 3;
    this.speed = 20;
    this.distance = 0;
    
    // Player
    this.player = null;
    this.playerVelocity = { x: 0, y: 0 };
    
    // Asteroids
    this.asteroids = [];
    this.asteroidSpawnRate = 0.5;
    this.lastSpawnTime = 0;
    
    // Input
    this.keys = { left: false, right: false, up: false, down: false };
    
    this.init();
  }

  init() {
    this.initRenderer();
    this.initScene();
    this.initCamera();
    this.initLighting();
    this.createPlayer();
    this.createUI();
    this.setupInput();
    this.animate();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);
    
    window.addEventListener('resize', () => this.onResize());
  }

  initScene() {
    this.scene = new THREE.Scene();
    
    // Space background
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#000011');
    gradient.addColorStop(1, '#000022');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 512);
    
    const texture = new THREE.CanvasTexture(canvas);
    this.scene.background = texture;
    
    // Stars
    this.createStars();
  }

  createStars() {
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    
    for (let i = 0; i < 2000; i++) {
      positions.push(
        (Math.random() - 0.5) * 300,
        (Math.random() - 0.5) * 300,
        (Math.random() - 0.5) * 300
      );
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.2,
      transparent: true,
      opacity: 0.6
    });
    
    const stars = new THREE.Points(geometry, material);
    this.scene.add(stars);
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 5, 15);
    this.camera.lookAt(0, 0, 0);
  }

  initLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambient);
    
    const directional = new THREE.DirectionalLight(0xffffff, 0.8);
    directional.position.set(5, 10, 5);
    this.scene.add(directional);
  }

  createPlayer() {
    // Spaceship geometry
    const geometry = new THREE.ConeGeometry(0.8, 2, 4);
    const material = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x00ffff,
      emissiveIntensity: 0.3,
      metalness: 0.8,
      roughness: 0.2
    });
    
    this.player = new THREE.Mesh(geometry, material);
    this.player.rotation.x = -Math.PI / 2;
    this.player.position.set(0, 0, 0);
    this.player.castShadow = true;
    this.scene.add(this.player);
    
    // Engine glow
    const glowGeometry = new THREE.SphereGeometry(0.3, 8, 8);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.5
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.y = -1;
    this.player.add(glow);
  }

  createUI() {
    // HUD
    this.hud = document.createElement('div');
    this.hud.id = 'space-dodge-hud';
    this.hud.innerHTML = `
      <div class="hud-item">
        <span class="label">SCORE</span>
        <span class="value" id="sd-score">0</span>
      </div>
      <div class="hud-item">
        <span class="label">LIVES</span>
        <span class="value" id="sd-lives">❤️❤️❤️</span>
      </div>
    `;
    this.hud.style.cssText = `
      position: absolute;
      top: 20px;
      left: 20px;
      right: 20px;
      display: flex;
      justify-content: space-between;
      font-family: 'Orbitron', sans-serif;
      color: #fff;
      z-index: 100;
    `;
    this.container.appendChild(this.hud);
    
    // Start screen
    this.startScreen = document.createElement('div');
    this.startScreen.id = 'sd-start';
    this.startScreen.innerHTML = `
      <h1 style="font-family: 'Orbitron'; font-size: 3rem; color: #00ffff; text-shadow: 0 0 20px #00ffff;">SPACE DODGE</h1>
      <p style="color: #888;">تفادي النيازك في الفضاء</p>
      <div style="margin-top: 30px; color: #666;">
        <p>← → أو A D للتحرك</p>
        <p>↑ ↓ للتحرك للأعلى والأسفل</p>
      </div>
      <p class="blink" style="margin-top: 30px; color: #fff;">PRESS SPACE TO START</p>
    `;
    this.startScreen.style.cssText = `
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(0,0,20,0.9);
      font-family: 'Orbitron', sans-serif;
      color: #fff;
      z-index: 200;
    `;
    this.container.appendChild(this.startScreen);
    
    // Game over screen
    this.gameoverScreen = document.createElement('div');
    this.gameoverScreen.id = 'sd-gameover';
    this.gameoverScreen.innerHTML = `
      <h1 style="font-family: 'Orbitron'; font-size: 3rem; color: #ff0066;">GAME OVER</h1>
      <p style="font-size: 1.5rem;">SCORE: <span id="sd-final-score">0</span></p>
      <p style="margin-top: 20px; color: #888;">PRESS R TO RESTART</p>
    `;
    this.gameoverScreen.style.cssText = `
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(0,0,20,0.9);
      font-family: 'Orbitron', sans-serif;
      color: #fff;
      z-index: 200;
    `;
    this.container.appendChild(this.gameoverScreen);
  }

  setupInput() {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      
      if (key === ' ' && this.state === 'start') {
        this.startGame();
        return;
      }
      
      if (key === 'r' && this.state === 'gameover') {
        this.restartGame();
        return;
      }
      
      if (this.state !== 'playing') return;
      
      if (key === 'a' || key === 'arrowleft') this.keys.left = true;
      if (key === 'd' || key === 'arrowright') this.keys.right = true;
      if (key === 'w' || key === 'arrowup') this.keys.up = true;
      if (key === 's' || key === 'arrowdown') this.keys.down = true;
    });
    
    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      
      if (key === 'a' || key === 'arrowleft') this.keys.left = false;
      if (key === 'd' || key === 'arrowright') this.keys.right = false;
      if (key === 'w' || key === 'arrowup') this.keys.up = false;
      if (key === 's' || key === 'arrowdown') this.keys.down = false;
    });
  }

  startGame() {
    this.state = 'playing';
    this.score = 0;
    this.lives = 3;
    this.speed = 20;
    this.distance = 0;
    this.asteroids = [];
    
    this.player.position.set(0, 0, 0);
    
    this.startScreen.style.display = 'none';
    this.gameoverScreen.style.display = 'none';
    this.hud.style.display = 'flex';
    
    this.updateUI();
  }

  restartGame() {
    // Remove all asteroids
    for (const asteroid of this.asteroids) {
      this.scene.remove(asteroid.mesh);
    }
    this.asteroids = [];
    
    this.startGame();
  }

  spawnAsteroid() {
    const size = Math.random() * 1.5 + 0.5;
    const geometry = new THREE.IcosahedronGeometry(size, 0);
    const material = new THREE.MeshStandardMaterial({
      color: Math.random() > 0.5 ? 0x888888 : 0x664422,
      roughness: 0.8,
      metalness: 0.3
    });
    
    const asteroid = new THREE.Mesh(geometry, material);
    
    // Random position ahead of player
    asteroid.position.set(
      (Math.random() - 0.5) * 30,
      (Math.random() - 0.5) * 20,
      -100
    );
    
    asteroid.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    
    asteroid.userData = {
      velocity: {
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: this.speed + Math.random() * 10
      },
      rotationSpeed: {
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: (Math.random() - 0.5) * 2
      },
      size
    };
    
    this.scene.add(asteroid);
    this.asteroids.push(asteroid);
  }

  update(deltaTime) {
    if (this.state !== 'playing') return;
    
    // Update player movement
    const moveSpeed = 15;
    if (this.keys.left) this.player.position.x -= moveSpeed * deltaTime;
    if (this.keys.right) this.player.position.x += moveSpeed * deltaTime;
    if (this.keys.up) this.player.position.y += moveSpeed * deltaTime;
    if (this.keys.down) this.player.position.y -= moveSpeed * deltaTime;
    
    // Clamp player position
    this.player.position.x = Math.max(-12, Math.min(12, this.player.position.x));
    this.player.position.y = Math.max(-8, Math.min(8, this.player.position.y));
    
    // Tilt player based on movement
    this.player.rotation.z = THREE.MathUtils.lerp(
      this.player.rotation.z,
      (this.keys.right ? 0.3 : 0) + (this.keys.left ? -0.3 : 0),
      0.1
    );
    this.player.rotation.x = -Math.PI / 2 + THREE.MathUtils.lerp(
      this.player.rotation.x + Math.PI / 2,
      (this.keys.up ? -0.2 : 0) + (this.keys.down ? 0.2 : 0),
      0.1
    ) - Math.PI / 2;
    
    // Spawn asteroids
    this.lastSpawnTime += deltaTime;
    if (this.lastSpawnTime > this.asteroidSpawnRate) {
      this.spawnAsteroid();
      this.lastSpawnTime = 0;
      
      // Increase difficulty
      this.asteroidSpawnRate = Math.max(0.1, this.asteroidSpawnRate - 0.01);
      this.speed += 0.5;
    }
    
    // Update asteroids
    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const asteroid = this.asteroids[i];
      
      asteroid.position.x += asteroid.userData.velocity.x * deltaTime;
      asteroid.position.y += asteroid.userData.velocity.y * deltaTime;
      asteroid.position.z += asteroid.userData.velocity.z * deltaTime;
      
      asteroid.rotation.x += asteroid.userData.rotationSpeed.x * deltaTime;
      asteroid.rotation.y += asteroid.userData.rotationSpeed.y * deltaTime;
      asteroid.rotation.z += asteroid.userData.rotationSpeed.z * deltaTime;
      
      // Check collision with player
      const dist = this.player.position.distanceTo(asteroid.position);
      if (dist < asteroid.userData.size + 0.8) {
        this.lives--;
        this.scene.remove(asteroid);
        this.asteroids.splice(i, 1);
        
        if (this.lives <= 0) {
          this.gameOver();
        }
        
        this.updateUI();
        continue;
      }
      
      // Remove if passed player
      if (asteroid.position.z > 20) {
        this.scene.remove(asteroid);
        this.asteroids.splice(i, 1);
        this.score += 10;
        this.updateUI();
      }
    }
    
    // Update distance
    this.distance += this.speed * deltaTime;
    this.score += deltaTime * 10;
    this.updateUI();
  }

  updateUI() {
    const scoreEl = document.getElementById('sd-score');
    const livesEl = document.getElementById('sd-lives');
    
    if (scoreEl) scoreEl.textContent = Math.floor(this.score);
    if (livesEl) livesEl.textContent = '❤️'.repeat(this.lives);
  }

  gameOver() {
    this.state = 'gameover';
    this.gameoverScreen.style.display = 'flex';
    
    const finalScore = document.getElementById('sd-final-score');
    if (finalScore) finalScore.textContent = Math.floor(this.score);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    
    const deltaTime = this.clock.getDelta();
    this.update(deltaTime);
    
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  dispose() {
    this.renderer.dispose();
    this.container.innerHTML = '';
  }
}