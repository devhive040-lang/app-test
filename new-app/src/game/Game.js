// Main Game class for Sky Runner 3D
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

import { Physics } from '../physics/Physics.js';
import { Player } from './Player.js';
import { PlatformManager } from './Platform.js';
import { CoinManager } from './Coin.js';
import { ObstacleManager } from './Obstacle.js';
import { AudioManager } from './AudioManager.js';
import { UIManager } from '../ui/UIManager.js';

export class Game {
  constructor() {
    // Three.js components
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.composer = null;
    
    // Game systems
    this.physics = null;
    this.player = null;
    this.platforms = null;
    this.coins = null;
    this.obstacles = null;
    this.audio = null;
    this.ui = null;
    
    // Game state
    this.state = 'start'; // start, playing, paused, gameover
    this.score = 0;
    this.distance = 0;
    this.startTime = 0;
    this.elapsedTime = 0;
    this.lastPlatformSpawned = null;
    
    // Timing
    this.clock = new THREE.Clock();
    this.lastTime = 0;
    
    // Input
    this.keys = {};
    this.selectedDifficulty = 'medium';
    this.lastRestartTime = 0;
    
    // Initialize
    this.init();
  }

  init() {
    this.initRenderer();
    this.initScene();
    this.initCamera();
    this.initLighting();
    this.initPostProcessing();
    this.initGameSystems();
    this.initUI();
    this.initInput();
    this.initAudio();
    
    // Show start screen
    this.ui.showStartScreen();
    
    // Start render loop
    this.animate();
  }

  initRenderer() {
    const canvas = document.getElementById('game-canvas');
    
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    
    // Handle resize
    window.addEventListener('resize', () => this.onResize());
  }

  initScene() {
    this.scene = new THREE.Scene();
    
    // Sky gradient background
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#87ceeb');
    gradient.addColorStop(0.5, '#b0c4de');
    gradient.addColorStop(1, '#f0f8ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 512);
    
    const texture = new THREE.CanvasTexture(canvas);
    this.scene.background = texture;
    
    // Fog
    this.scene.fog = new THREE.Fog(0x87ceeb, 50, 200);
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 8, 12);
    this.camera.lookAt(0, 0, 0);
  }

  initLighting() {
    // Ambient light
    const ambient = new THREE.AmbientLight(0xb0c4de, 0.4);
    this.scene.add(ambient);
    
    // Hemisphere light
    const hemisphere = new THREE.HemisphereLight(0x87ceeb, 0x3d5c5c, 0.3);
    this.scene.add(hemisphere);
    
    // Directional light (sun)
    const sun = new THREE.DirectionalLight(0xffffff, 1.0);
    sun.position.set(10, 20, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 100;
    sun.shadow.camera.left = -30;
    sun.shadow.camera.right = 30;
    sun.shadow.camera.top = 30;
    sun.shadow.camera.bottom = -30;
    this.scene.add(sun);
    
    // Ground plane (invisible, for shadows)
    const groundGeometry = new THREE.PlaneGeometry(500, 500);
    const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.3 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -5;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  initPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    
    // Render pass
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);
    
    // Bloom pass
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.5, // strength
      0.4, // radius
      0.85 // threshold
    );
    this.composer.addPass(bloomPass);
    
    // FXAA pass
    const fxaaPass = new ShaderPass(FXAAShader);
    fxaaPass.uniforms['resolution'].value.set(
      1 / window.innerWidth,
      1 / window.innerHeight
    );
    this.composer.addPass(fxaaPass);
  }

  initGameSystems() {
    // Physics
    this.physics = new Physics();
    
    // Platforms
    this.platforms = new PlatformManager(this.scene, this.physics);
    this.platforms.init();
    
    // Player (needs platforms reference)
    this.player = new Player(this.scene, this.physics, this.platforms);
    this.player.onJump = () => this.audio.play('jump');
    this.player.onDeath = () => this.onPlayerDeath();
    
    // Coins
    this.coins = new CoinManager(this.scene, this.physics);
    
    // Obstacles
    this.obstacles = new ObstacleManager(this.scene, this.physics);
    
    // Spawn initial collectibles and obstacles
    this.spawnInitialObjects();
  }

  spawnInitialObjects() {
    // Spawn coins on initial platforms
    for (const platform of this.platforms.platforms) {
      this.coins.spawnOnPlatform(platform);
      this.obstacles.spawnOnPlatform(platform, this.platforms.difficulty);
    }
  }

  initUI() {
    this.ui = new UIManager();
  }

  initAudio() {
    this.audio = new AudioManager();
  }

  initInput() {
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));
  }

  onKeyDown(event) {
    const key = event.key.toLowerCase();
    
    // Handle game state transitions
    if (key === ' ' && this.state === 'start') {
      this.startGame(this.selectedDifficulty);
      return;
    }
    
    // Restart from gameover or pause state
    if (key === 'r' && (this.state === 'gameover' || this.state === 'paused')) {
      console.log('R pressed, restarting...');
      this.restartGame();
      return;
    }
    
    if (key === 'escape' && this.state === 'playing') {
      this.pauseGame();
      return;
    }
    
    if (key === 'escape' && this.state === 'pause') {
      this.resumeGame();
      return;
    }
    
    // Allow restart from pause state
    if (key === 'r' && this.state === 'pause') {
      console.log('R pressed from pause, restarting...');
      this.restartGame();
      return;
    }
    
    if (key === 'm') {
      const muted = this.audio.toggleMute();
      console.log(muted ? 'Audio muted' : 'Audio unmuted');
      return;
    }
    
    // Pass to player
    if (this.state === 'playing') {
      this.player.handleInput(key, true);
    }
  }

  onKeyUp(event) {
    const key = event.key.toLowerCase();
    
    if (this.state === 'playing') {
      this.player.handleInput(key, false);
    }
  }

  startGame(difficulty = 'medium') {
    this.audio.init();
    this.audio.resume();
    
    this.state = 'playing';
    this.score = 0;
    this.distance = 0;
    this.startTime = performance.now();
    this.elapsedTime = 0;
    
    // Set player difficulty
    this.player.setDifficulty(difficulty);
    this.platforms.setDifficulty(difficulty);
    
    // Reset player position to start on first platform
    this.player.position = { x: 0, y: 1.5, z: 0 };
    this.player.velocity = { x: 0, y: 0, z: 0 };
    this.player.isGrounded = true;
    this.player.isDead = false;
    
    // Reset physics body
    this.physics.setPosition('player', this.player.position);
    this.physics.setVelocity('player', this.player.velocity);
    
    this.ui.showGame();
    this.ui.reset();
  }

  pauseGame() {
    this.state = 'paused';
    this.ui.showPause();
  }

  resumeGame() {
    this.state = 'playing';
    this.ui.hidePause();
    this.startTime = performance.now() - this.elapsedTime * 1000;
  }

  restartGame() {
    console.log('=== RESTARTING GAME ===');
    
    // Use page reload for reliable restart - this ensures clean state
    window.location.reload();
  }

  onPlayerDeath() {
    this.state = 'gameover';
    this.audio.play('death');
    
    this.ui.showGameOver(
      this.score,
      this.distance,
      this.coins.collectedCoins
    );
  }

  update() {
    if (this.state !== 'playing') return;
    
    const deltaTime = this.clock.getDelta();
    this.elapsedTime = (performance.now() - this.startTime) / 1000;
    
    // Update physics
    this.physics.update(deltaTime);
    
    // Update player (skip if dead)
    if (!this.player.isDead) {
      this.player.update(deltaTime, this.camera);
    }
    
    // Update platforms
    this.platforms.update(deltaTime, this.player.position.z);
    
    // Update coins
    this.coins.update(deltaTime, this.player.position);
    
    // Update obstacles
    this.obstacles.update(deltaTime);
    
    // Check obstacle collision
    if (this.obstacles.checkCollision(this.player.position, this.player.size)) {
      this.player.die();
    }
    
    // Update distance
    this.distance = Math.max(this.distance, this.player.position.z);
    
    // Update score (distance + collectibles)
    this.score = Math.floor(this.distance) + this.coins.getScore();
    
    // Time bonus every 30 seconds
    this.score += Math.floor(this.elapsedTime / 30) * 100;
    
    // Increase difficulty over time
    this.platforms.increaseDifficulty();
    
    // Spawn new collectibles and obstacles on new platforms
    this.spawnNewObjects();
    
    // Remove old objects
    this.coins.removeOld(this.player.position.z);
    this.obstacles.removeOld(this.player.position.z);
    
    // Update UI
    this.ui.updateScore(this.score);
    this.ui.updateDistance(this.distance);
    this.ui.updateCoins(this.coins.collectedCoins);
    this.ui.updateTimer(this.elapsedTime);
  }

  spawnNewObjects() {
    // Check for new platforms and spawn objects on them
    const platforms = this.platforms.platforms;
    for (const platform of platforms) {
      if (platform.position.z > (this.lastPlatformSpawned || 0)) {
        this.lastPlatformSpawned = platform.position.z;
        this.coins.spawnOnPlatform(platform);
        this.obstacles.spawnOnPlatform(platform, this.platforms.difficulty);
      }
    }
  }

  render() {
    this.composer.render();
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    
    this.update();
    this.render();
  }

  onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
  }

  clearSceneObjects() {
    // Remove all coin meshes from scene
    if (this.coins && this.coins.coins) {
      for (const coin of this.coins.coins) {
        if (coin.mesh && coin.mesh.parent) {
          this.scene.remove(coin.mesh);
        }
      }
    }
    
    // Remove all obstacle meshes from scene
    if (this.obstacles && this.obstacles.obstacles) {
      for (const obstacle of this.obstacles.obstacles) {
        if (obstacle.mesh && obstacle.mesh.parent) {
          this.scene.remove(obstacle.mesh);
        }
      }
    }
  }

  dispose() {
    this.player?.dispose();
    this.platforms?.dispose();
    this.coins?.dispose();
    this.obstacles?.dispose();
    this.physics?.dispose();
    this.audio?.dispose();
    
    this.renderer.dispose();
    this.composer.dispose();
  }
}