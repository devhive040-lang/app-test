// Obstacle management - spikes and hazards
import * as THREE from 'three';
import { randomRange, randomInt } from '../utils/helpers.js';

export class ObstacleManager {
  constructor(scene, physics) {
    this.scene = scene;
    this.physics = physics;
    
    // Obstacle settings
    this.obstacles = [];
    this.spawnStartDistance = 100; // Start spawning after this distance
    this.spawnChance = 0.3;
    
    // Materials
    this.spikeMaterial = null;
    
    this.createMaterials();
  }

  createMaterials() {
    // Spike material - red glowing
    this.spikeMaterial = new THREE.MeshStandardMaterial({
      color: 0xff3333,
      emissive: 0xff3333,
      emissiveIntensity: 0.5,
      metalness: 0.5,
      roughness: 0.3,
    });
  }

  /**
   * Spawn obstacle on a platform
   */
  spawnOnPlatform(platform, difficulty) {
    // Only spawn after certain distance
    if (platform.position.z < this.spawnStartDistance) return;
    
    // Check spawn chance based on difficulty
    const adjustedChance = this.spawnChance + (difficulty - 1) * 0.05;
    if (Math.random() > adjustedChance) return;
    
    // Skip if platform is breaking
    if (platform.userData.isBreaking) return;
    
    const { x, y, z } = platform.position;
    const { width, depth } = platform.userData;
    
    // Create spike obstacle
    const spikeCount = randomInt(1, 3);
    
    for (let i = 0; i < spikeCount; i++) {
      const spikeX = x + randomRange(-width / 4, width / 4);
      const spikeY = y + 0.5;
      const spikeZ = z + randomRange(-depth / 4, depth / 4);
      
      this.createSpike(spikeX, spikeY, spikeZ);
    }
  }

  /**
   * Create a spike obstacle
   */
  createSpike(x, y, z) {
    // Spike geometry - cone
    const geometry = new THREE.ConeGeometry(0.3, 1, 8);
    const mesh = new THREE.Mesh(geometry, this.spikeMaterial.clone());
    
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    
    // Add obstacle data
    mesh.userData = {
      type: 'spike',
      lethal: true,
    };
    
    // Create physics body (trigger)
    this.physics.createSphere({
      id: `obstacle-${mesh.id}`,
      radius: 0.4,
      position: { x, y: y + 0.3, z },
      material: 'obstacle',
      isTrigger: true,
    });
    
    // Add to scene
    this.scene.add(mesh);
    this.obstacles.push(mesh);
    
    return mesh;
  }

  /**
   * Update obstacles
   */
  update(deltaTime) {
    // Animate obstacles (subtle pulse)
    const time = performance.now() * 0.001;
    
    for (const obstacle of this.obstacles) {
      const scale = 1 + Math.sin(time * 3 + obstacle.position.x) * 0.1;
      obstacle.scale.set(scale, 1, scale);
    }
  }

  /**
   * Check collision with player
   */
  checkCollision(playerPosition, playerSize) {
    const collisionRadius = playerSize.width / 2 + 0.3;
    
    for (const obstacle of this.obstacles) {
      const dx = obstacle.position.x - playerPosition.x;
      const dy = obstacle.position.y - playerPosition.y;
      const dz = obstacle.position.z - playerPosition.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      
      if (distance < collisionRadius) {
        return true; // Collision detected
      }
    }
    
    return false;
  }

  /**
   * Remove old obstacles
   */
  removeOld(playerZ) {
    this.obstacles = this.obstacles.filter(obstacle => {
      if (obstacle.position.z < playerZ - 20) {
        this.removeObstacle(obstacle);
        return false;
      }
      return true;
    });
  }

  /**
   * Remove obstacle
   */
  removeObstacle(obstacle) {
    this.scene.remove(obstacle);
    this.physics.removeBody(`obstacle-${obstacle.id}`);
    obstacle.geometry.dispose();
    obstacle.material.dispose();
  }

  /**
   * Reset obstacles
   */
  reset() {
    for (const obstacle of [...this.obstacles]) {
      this.removeObstacle(obstacle);
    }
    this.obstacles = [];
  }

  /**
   * Dispose
   */
  dispose() {
    this.reset();
    this.spikeMaterial.dispose();
  }
}