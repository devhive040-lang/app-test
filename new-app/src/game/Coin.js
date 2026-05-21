// Coin and collectible management
import * as THREE from 'three';
import { randomRange, randomInt } from '../utils/helpers.js';

export class CoinManager {
  constructor(scene, physics) {
    this.scene = scene;
    this.physics = physics;
    
    // Coin settings
    this.coins = [];
    this.diamonds = [];
    this.collectedCoins = 0;
    this.collectedDiamonds = 0;
    
    // Spawn settings
    this.coinSpawnChance = 0.7;
    this.diamondSpawnChance = 0.1;
    this.coinsPerPlatform = 3;
    
    // Materials
    this.coinMaterial = null;
    this.diamondMaterial = null;
    
    this.createMaterials();
  }

  createMaterials() {
    // Coin material - golden metallic
    this.coinMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffd700,
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.2,
    });
    
    // Diamond material - cyan glowing
    this.diamondMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x00ffff,
      emissiveIntensity: 0.6,
      metalness: 0.9,
      roughness: 0.1,
    });
  }

  /**
   * Spawn coins on a platform
   */
  spawnOnPlatform(platform) {
    const { x, y, z } = platform.position;
    const { width, depth } = platform.userData;
    
    // Skip if platform is breaking
    if (platform.userData.isBreaking) return;
    
    // Spawn regular coins
    if (Math.random() < this.coinSpawnChance) {
      const coinCount = randomInt(1, this.coinsPerPlatform);
      
      for (let i = 0; i < coinCount; i++) {
        const coinX = x + randomRange(-width / 3, width / 3);
        const coinY = y + 1.5;
        const coinZ = z + randomRange(-depth / 3, depth / 3);
        
        this.createCoin(coinX, coinY, coinZ);
      }
    }
    
    // Spawn diamond (rare)
    if (Math.random() < this.diamondSpawnChance) {
      const diamondX = x + randomRange(-width / 4, width / 4);
      const diamondY = y + 2;
      const diamondZ = z + randomRange(-depth / 4, depth / 4);
      
      this.createDiamond(diamondX, diamondY, diamondZ);
    }
  }

  /**
   * Create a coin
   */
  createCoin(x, y, z) {
    // Coin geometry - flat cylinder
    const geometry = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16);
    const mesh = new THREE.Mesh(geometry, this.coinMaterial.clone());
    
    mesh.position.set(x, y, z);
    mesh.rotation.x = Math.PI / 2;
    mesh.castShadow = true;
    
    // Add coin data
    mesh.userData = {
      type: 'coin',
      value: 10,
      collected: false,
      rotationSpeed: 2,
    };
    
    // Create physics body (trigger)
    this.physics.createSphere({
      id: `coin-${mesh.id}`,
      radius: 0.5,
      position: { x, y, z },
      material: 'coin',
      isTrigger: true,
    });
    
    // Add to scene
    this.scene.add(mesh);
    this.coins.push(mesh);
    
    return mesh;
  }

  /**
   * Create a diamond
   */
  createDiamond(x, y, z) {
    // Diamond geometry - octahedron
    const geometry = new THREE.OctahedronGeometry(0.5);
    const mesh = new THREE.Mesh(geometry, this.diamondMaterial.clone());
    
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    
    // Add diamond data
    mesh.userData = {
      type: 'diamond',
      value: 50,
      collected: false,
      rotationSpeed: 3,
    };
    
    // Create physics body (trigger)
    this.physics.createSphere({
      id: `diamond-${mesh.id}`,
      radius: 0.6,
      position: { x, y, z },
      material: 'coin',
      isTrigger: true,
    });
    
    // Add to scene
    this.scene.add(mesh);
    this.diamonds.push(mesh);
    
    return mesh;
  }

  /**
   * Update coins and diamonds
   */
  update(deltaTime, playerPosition) {
    // Update coin rotation
    for (const coin of this.coins) {
      if (!coin.userData.collected) {
        coin.rotation.z += coin.userData.rotationSpeed * deltaTime;
      }
    }
    
    // Update diamond rotation and bob
    for (const diamond of this.diamonds) {
      if (!diamond.userData.collected) {
        diamond.rotation.y += diamond.userData.rotationSpeed * deltaTime;
        diamond.position.y += Math.sin(diamond.rotation.y * 2) * 0.01;
      }
    }
    
    // Check for collection
    this.checkCollection(playerPosition);
  }

  /**
   * Check if player collected any coins
   */
  checkCollection(playerPosition) {
    const collectionRadius = 1.5;
    
    // Check coins
    for (const coin of this.coins) {
      if (coin.userData.collected) continue;
      
      const dx = coin.position.x - playerPosition.x;
      const dy = coin.position.y - playerPosition.y;
      const dz = coin.position.z - playerPosition.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      
      if (distance < collectionRadius) {
        this.collectCoin(coin);
      }
    }
    
    // Check diamonds
    for (const diamond of this.diamonds) {
      if (diamond.userData.collected) continue;
      
      const dx = diamond.position.x - playerPosition.x;
      const dy = diamond.position.y - playerPosition.y;
      const dz = diamond.position.z - playerPosition.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      
      if (distance < collectionRadius) {
        this.collectDiamond(diamond);
      }
    }
  }

  /**
   * Collect a coin
   */
  collectCoin(coin) {
    coin.userData.collected = true;
    this.collectedCoins++;
    
    // Create collection effect
    this.createCollectionEffect(coin.position, 0xffd700);
    
    // Remove coin
    this.removeCoin(coin);
    
    // Return score value
    return coin.userData.value;
  }

  /**
   * Collect a diamond
   */
  collectDiamond(diamond) {
    diamond.userData.collected = true;
    this.collectedDiamonds++;
    
    // Create collection effect
    this.createCollectionEffect(diamond.position, 0x00ffff);
    
    // Remove diamond
    this.removeDiamond(diamond);
    
    // Return score value
    return diamond.userData.value;
  }

  /**
   * Create collection particle effect
   */
  createCollectionEffect(position, color) {
    const particleCount = 15;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;
      
      velocities.push({
        x: (Math.random() - 0.5) * 0.2,
        y: Math.random() * 0.2,
        z: (Math.random() - 0.5) * 0.2,
      });
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      color,
      size: 0.3,
      transparent: true,
      opacity: 1,
    });
    
    const particles = new THREE.Points(geometry, material);
    this.scene.add(particles);
    
    // Animate particles
    let frame = 0;
    const animate = () => {
      frame++;
      const positions = particles.geometry.attributes.position.array;
      
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] += velocities[i].x;
        positions[i * 3 + 1] += velocities[i].y;
        positions[i * 3 + 2] += velocities[i].z;
        velocities[i].y -= 0.01; // Gravity
      }
      
      particles.geometry.attributes.position.needsUpdate = true;
      material.opacity -= 0.03;
      
      if (frame < 30) {
        requestAnimationFrame(animate);
      } else {
        this.scene.remove(particles);
        geometry.dispose();
        material.dispose();
      }
    };
    
    animate();
  }

  /**
   * Remove coin
   */
  removeCoin(coin) {
    this.scene.remove(coin);
    this.physics.removeBody(`coin-${coin.id}`);
    coin.geometry.dispose();
    coin.material.dispose();
    
    const index = this.coins.indexOf(coin);
    if (index > -1) {
      this.coins.splice(index, 1);
    }
  }

  /**
   * Remove diamond
   */
  removeDiamond(diamond) {
    this.scene.remove(diamond);
    this.physics.removeBody(`diamond-${diamond.id}`);
    diamond.geometry.dispose();
    diamond.material.dispose();
    
    const index = this.diamonds.indexOf(diamond);
    if (index > -1) {
      this.diamonds.splice(index, 1);
    }
  }

  /**
   * Remove old collectibles
   */
  removeOld(playerZ) {
    // Remove coins behind player
    this.coins = this.coins.filter(coin => {
      if (coin.position.z < playerZ - 20) {
        this.removeCoin(coin);
        return false;
      }
      return true;
    });
    
    // Remove diamonds behind player
    this.diamonds = this.diamonds.filter(diamond => {
      if (diamond.position.z < playerZ - 20) {
        this.removeDiamond(diamond);
        return false;
      }
      return true;
    });
  }

  /**
   * Get total score from collectibles
   */
  getScore() {
    return this.collectedCoins * 10 + this.collectedDiamonds * 50;
  }

  /**
   * Reset collectibles
   */
  reset() {
    // Remove all coins
    for (const coin of [...this.coins]) {
      this.removeCoin(coin);
    }
    this.coins = [];
    
    // Remove all diamonds
    for (const diamond of [...this.diamonds]) {
      this.removeDiamond(diamond);
    }
    this.diamonds = [];
    
    this.collectedCoins = 0;
    this.collectedDiamonds = 0;
  }

  /**
   * Dispose
   */
  dispose() {
    this.reset();
    this.coinMaterial.dispose();
    this.diamondMaterial.dispose();
  }
}