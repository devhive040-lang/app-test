// Platform generation and management
import * as THREE from 'three';
import { randomRange, randomInt } from '../utils/helpers.js';

export class PlatformManager {
  constructor(scene, physics) {
    this.scene = scene;
    this.physics = physics;
    
    // Platform settings
    this.platforms = [];
    this.nextZ = 0;
    this.platformWidth = 5;
    this.platformDepth = 5;
    this.platformHeight = 1;
    this.gapMin = 2;
    this.gapMax = 5;
    this.difficulty = 1;
    
    // Difficulty settings
    this.difficultySettings = {
      easy: { gapMin: 2, gapMax: 3, movingChance: 0.05, breakingChance: 0.02 },
      medium: { gapMin: 2, gapMax: 4, movingChance: 0.1, breakingChance: 0.05 },
      hard: { gapMin: 3, gapMax: 5, movingChance: 0.15, breakingChance: 0.1 }
    };
    this.currentDifficulty = 'medium';
    
    // Platform types
    this.types = ['static', 'moving', 'breaking'];
    
    // Materials
    this.materials = {};
    this.createMaterials();
    
    // Pool for recycling
    this.platformPool = [];
  }

  createMaterials() {
    // Static platform material
    this.materials.static = new THREE.MeshStandardMaterial({
      color: 0x8b7355,
      roughness: 0.8,
      metalness: 0.2,
    });
    
    // Moving platform material
    this.materials.moving = new THREE.MeshStandardMaterial({
      color: 0x4a90d9,
      roughness: 0.3,
      metalness: 0.7,
      emissive: 0x4a90d9,
      emissiveIntensity: 0.2,
    });
    
    // Breaking platform material
    this.materials.breaking = new THREE.MeshStandardMaterial({
      color: 0xa0522d,
      roughness: 0.9,
      metalness: 0.1,
    });
  }

  /**
   * Initialize platforms
   */
  init(startCount = 20) {
    // Create starting platform at Z = 0 (larger and lower)
    this.createPlatform({
      x: 0,
      y: 0,
      z: 0,
      type: 'static',
      width: 12,
      depth: 12,
    });
    
    // Generate initial platforms ahead (positive Z)
    for (let i = 1; i < startCount; i++) {
      this.generateNextPlatform();
    }
  }
  
  setDifficulty(level) {
    const settings = this.difficultySettings[level] || this.difficultySettings.medium;
    this.gapMin = settings.gapMin;
    this.gapMax = settings.gapMax;
    this.currentDifficulty = level;
  }

  /**
   * Create a platform
   */
  createPlatform(options) {
    const {
      x = 0,
      y = 0,
      z = 0,
      type = 'static',
      width = this.platformWidth,
      depth = this.platformDepth,
    } = options;
    
    // Get material based on type
    const material = this.materials[type] || this.materials.static;
    
    // Create geometry
    const geometry = new THREE.BoxGeometry(width, this.platformHeight, depth);
    const mesh = new THREE.Mesh(geometry, material.clone());
    
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    // Add platform data
    mesh.userData = {
      type,
      width,
      depth,
      isBreaking: type === 'breaking',
      breaking: false,
      broken: false,
      moving: type === 'moving',
      moveAxis: Math.random() > 0.5 ? 'x' : 'y',
      moveSpeed: randomRange(1, 3),
      moveAmplitude: randomRange(2, 4),
      originalX: x,
      originalY: y,
      time: Math.random() * Math.PI * 2,
    };
    
    // Add to scene
    this.scene.add(mesh);
    this.platforms.push(mesh);
    
    // Create physics body
    this.physics.createBox({
      id: `platform-${mesh.id}`,
      width,
      height: this.platformHeight,
      depth,
      position: { x, y, z },
      material: 'platform',
    });
    
    return mesh;
  }

  /**
   * Generate next platform
   */
  generateNextPlatform() {
    // Calculate gap based on difficulty
    const gap = randomRange(this.gapMin + this.difficulty * 0.2, this.gapMax + this.difficulty * 0.3);
    
    // Calculate position - generate in POSITIVE Z direction (forward from camera)
    const lastPlatform = this.platforms[this.platforms.length - 1];
    const lastZ = lastPlatform ? lastPlatform.position.z : -5;
    const lastY = lastPlatform ? lastPlatform.position.y : 0;
    const lastDepth = lastPlatform ? lastPlatform.userData.depth : this.platformDepth;
    
    // Use the actual depth of the last platform for gap calculation
    const newZ = lastZ + lastDepth / 2 + gap + this.platformDepth / 2;
    const newY = lastY + randomRange(-1.5, 1.5);
    const newX = randomRange(-3, 3);
    
    // Clamp Y to not go too low
    const clampedY = Math.max(-3, Math.min(3, newY));
    
    // Determine platform type based on difficulty settings
    let type = 'static';
    const rand = Math.random();
    const settings = this.difficultySettings[this.currentDifficulty];
    
    if (rand < (settings?.movingChance || 0.2)) {
      type = 'moving';
    } else if (rand < (settings?.movingChance || 0.2) + (settings?.breakingChance || 0.15)) {
      type = 'breaking';
    }
    
    // Create platform
    this.createPlatform({
      x: newX,
      y: clampedY,
      z: newZ,
      type,
    });
    
    this.nextZ = newZ;
  }

  /**
   * Update platforms
   */
  update(deltaTime, playerZ) {
    // Update moving platforms
    for (const platform of this.platforms) {
      if (platform.userData.moving && !platform.userData.broken) {
        this.updateMovingPlatform(platform, deltaTime);
      }
      
      if (platform.userData.isBreaking && platform.userData.breaking && !platform.userData.broken) {
        this.updateBreakingPlatform(platform, deltaTime);
      }
    }
    
    // Remove platforms behind player
    this.removeOldPlatforms(playerZ);
    
    // Generate new platforms ahead
    this.generateAhead(playerZ);
  }

  /**
   * Update moving platform
   */
  updateMovingPlatform(platform, deltaTime) {
    const data = platform.userData;
    data.time += deltaTime * data.moveSpeed;
    
    if (data.moveAxis === 'x') {
      platform.position.x = data.originalX + Math.sin(data.time) * data.moveAmplitude;
    } else {
      platform.position.y = data.originalY + Math.sin(data.time) * data.moveAmplitude;
    }
    
    // Update physics body position
    const bodyId = `platform-${platform.id}`;
    this.physics.setPosition(bodyId, {
      x: platform.position.x,
      y: platform.position.y,
      z: platform.position.z,
    });
  }

  /**
   * Update breaking platform
   */
  updateBreakingPlatform(platform, deltaTime) {
    const data = platform.userData;
    data.time += deltaTime;
    
    // Shake effect
    platform.position.x += (Math.random() - 0.5) * 0.1;
    
    // Break after 0.5 seconds
    if (data.time > 0.5) {
      this.breakPlatform(platform);
    }
  }

  /**
   * Break platform
   */
  breakPlatform(platform) {
    const data = platform.userData;
    data.broken = true;
    
    // Remove physics body
    this.physics.removeBody(`platform-${platform.id}`);
    
    // Create falling animation
    const fall = () => {
      platform.position.y -= 0.3;
      platform.rotation.x += 0.1;
      platform.rotation.z += 0.05;
      platform.material.opacity -= 0.05;
      platform.material.transparent = true;
      
      if (platform.position.y > -20) {
        requestAnimationFrame(fall);
      } else {
        this.removePlatform(platform);
      }
    };
    
    fall();
  }

  /**
   * Player landed on breaking platform
   */
  onPlayerLand(platform) {
    if (platform.userData.isBreaking && !platform.userData.breaking) {
      platform.userData.breaking = true;
      platform.userData.time = 0;
    }
  }

  /**
   * Remove old platforms
   */
  removeOldPlatforms(playerZ) {
    const removeThreshold = playerZ - 20;
    
    this.platforms = this.platforms.filter(platform => {
      if (platform.position.z < removeThreshold) {
        this.removePlatform(platform);
        return false;
      }
      return true;
    });
  }

  /**
   * Remove platform
   */
  removePlatform(platform) {
    this.scene.remove(platform);
    this.physics.removeBody(`platform-${platform.id}`);
    platform.geometry.dispose();
    platform.material.dispose();
  }

  /**
   * Generate platforms ahead of player
   */
  generateAhead(playerZ) {
    const generateThreshold = playerZ + 50;
    
    while (this.nextZ < generateThreshold) {
      this.generateNextPlatform();
    }
  }

  /**
   * Increase difficulty
   */
  increaseDifficulty() {
    this.difficulty = Math.min(10, this.difficulty + 0.5);
  }

  /**
   * Reset platforms
   */
  reset() {
    // Remove all platforms
    for (const platform of [...this.platforms]) {
      this.removePlatform(platform);
    }
    this.platforms = [];
    this.nextZ = 0;
    this.difficulty = 1;
    
    // Reinitialize
    this.init();
  }

  /**
   * Dispose
   */
  dispose() {
    for (const platform of [...this.platforms]) {
      this.removePlatform(platform);
    }
    
    for (const material of Object.values(this.materials)) {
      material.dispose();
    }
  }
}