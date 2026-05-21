// Player controller for Sky Runner 3D
import * as THREE from 'three';
import { clamp, lerp } from '../utils/helpers.js';

export class Player {
  constructor(scene, physics, platforms) {
    this.scene = scene;
    this.physics = physics;
    this.platforms = platforms;
    
    // Player properties
    this.size = { width: 1, height: 1, depth: 1 };
    this.position = { x: 0, y: 5, z: 0 };
    this.velocity = { x: 0, y: 0, z: 0 };
    
    // Movement settings - will be set by difficulty
    this.moveSpeed = 8;
    this.jumpForce = 18;
    this.airControl = 0.5;
    this.gravity = -25;
    this.forwardSpeed = 6;
    
    // Difficulty settings
    this.difficultySettings = {
      easy: { speed: 5, jumpForce: 12, gravity: -20, gapMax: 4 },
      medium: { speed: 6, jumpForce: 14, gravity: -22, gapMax: 5 },
      hard: { speed: 8, jumpForce: 16, gravity: -25, gapMax: 6 }
    };
    this.currentDifficulty = 'medium';
    this.setDifficulty(this.currentDifficulty);
    
    // State
    this.isGrounded = false;
    this.canJump = true;
    this.isDead = false;
    
    // Input state
    this.input = {
      left: false,
      right: false,
      jump: false,
    };
    
    // Visual
    this.mesh = null;
    this.glowMesh = null;
    this.particles = [];
    
    // Camera follow - behind and above player (negative Z = behind)
    this.cameraOffset = { x: 0, y: 6, z: -10 };
    this.cameraLookOffset = { x: 0, y: 0, z: 0 };
    
    this.createMesh();
    this.createPhysicsBody();
  }
  
  setDifficulty(level) {
    const settings = this.difficultySettings[level] || this.difficultySettings.medium;
    this.forwardSpeed = settings.speed;
    this.jumpForce = settings.jumpForce;
    this.gravity = settings.gravity;
    this.currentDifficulty = level;
  }

  createMesh() {
    // Main player cube
    const geometry = new THREE.BoxGeometry(
      this.size.width,
      this.size.height,
      this.size.depth
    );
    
    const material = new THREE.MeshStandardMaterial({
      color: 0xff6b35,
      emissive: 0xff6b35,
      emissiveIntensity: 0.3,
      metalness: 0.3,
      roughness: 0.4,
    });
    
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.position.set(
      this.position.x,
      this.position.y,
      this.position.z
    );
    
    // Glow effect
    const glowGeometry = new THREE.BoxGeometry(
      this.size.width * 1.1,
      this.size.height * 1.1,
      this.size.depth * 1.1
    );
    
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xff6b35,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide,
    });
    
    this.glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    this.mesh.add(this.glowMesh);
    
    // Add to scene
    this.scene.add(this.mesh);
  }

  createPhysicsBody() {
    this.physics.createBox({
      id: 'player',
      width: this.size.width,
      height: this.size.height,
      depth: this.size.depth,
      mass: 1,
      position: this.position,
      material: 'player',
    });
  }

  /**
   * Handle input
   */
  handleInput(key, pressed) {
    switch (key) {
      case 'a':
      case 'arrowleft':
        this.input.right = pressed;
        break;
      case 'd':
      case 'arrowright':
        this.input.left = pressed;
        break;
      case 'w':
      case 'arrowup':
      case ' ':
        this.input.jump = pressed;
        break;
    }
  }

  /**
   * Update player
   */
  update(deltaTime, camera) {
    if (this.isDead) return;

    this.handleMovement(deltaTime);
    this.handleJump();
    this.updatePhysics(deltaTime);
    this.updateVisuals();
    this.updateCamera(camera);
  }

  handleMovement(deltaTime) {
    const moveForce = this.isGrounded ? this.moveSpeed : this.moveSpeed * this.airControl;
    
    let targetVelX = 0;
    
    if (this.input.left) {
      targetVelX = -moveForce;
    } else if (this.input.right) {
      targetVelX = moveForce;
    }
    
    // Smooth movement
    this.velocity.x = lerp(this.velocity.x, targetVelX, 0.2);
  }

  handleJump() {
    if (this.input.jump && this.isGrounded && this.canJump) {
      this.velocity.y = this.jumpForce;
      this.isGrounded = false;
      this.canJump = false;
      
      // Trigger jump sound
      this.onJump?.();
      
      // Create jump particles
      this.createJumpParticles();
    }
    
    // Reset jump when key released
    if (!this.input.jump) {
      this.canJump = true;
    }
  }

  updatePhysics(deltaTime) {
    // Don't update if dead
    if (this.isDead) return;
    
    // Apply gravity
    this.velocity.y += this.gravity * deltaTime;
    
    // Auto-run forward (positive Z direction)
    this.velocity.z = this.forwardSpeed;
    
    // Calculate new position
    let newX = this.position.x + this.velocity.x * deltaTime;
    let newY = this.position.y + this.velocity.y * deltaTime;
    let newZ = this.position.z + this.velocity.z * deltaTime;
    
    // Check for platform collision
    let onPlatform = false;
    const playerBottom = newY - 0.5;
    
    const platforms = this.platforms?.platforms;
    
    // Debug log
    if (Math.random() < 0.01) {
      console.log('UpdatePhysics - Player Y:', newY, 'Platforms:', platforms?.length || 0);
    }
    
    // If no platforms, just fall
    if (!platforms || platforms.length === 0) {
      console.log('No platforms!');
      this.isGrounded = false;
      this.position.x = newX;
      this.position.y = newY;
      this.position.z = newZ;
      
      if (this.position.y < -10 && !this.isDead) {
        this.die();
      }
      return;
    }
    
    // Find the closest platform below the player
    let closestPlatform = null;
    let closestDist = Infinity;
    
    for (const platform of platforms) {
      if (platform.userData.broken) continue;
      
      const p = platform.position;
      const halfW = platform.userData.width / 2;
      const halfD = platform.userData.depth / 2;
      
      // Check if player is within platform X/Z bounds
      const inXBounds = Math.abs(newX - p.x) <= halfW + 0.5;
      const inZBounds = Math.abs(newZ - p.z) <= halfD + 0.5;
      
      if (inXBounds && inZBounds) {
        const platformTop = p.y + 0.5;
        const distToPlatform = playerBottom - platformTop;
        
        // Check if this is a valid landing spot
        if (distToPlatform >= -0.5 && distToPlatform <= 1.0 && this.velocity.y <= 0) {
          if (distToPlatform < closestDist) {
            closestDist = distToPlatform;
            closestPlatform = platform;
          }
        }
      }
    }
    
    // If we found a platform to land on
    if (closestPlatform) {
      const p = closestPlatform.position;
      const platformTop = p.y + 0.5;
      newY = platformTop + 0.5;
      this.velocity.y = 0;
      onPlatform = true;
      
      // Handle breaking platform
      if (closestPlatform.userData.isBreaking && !closestPlatform.userData.breaking) {
        closestPlatform.userData.breaking = true;
        closestPlatform.userData.time = 0;
      }
    }
    
    this.isGrounded = onPlatform;
    
    // Update position
    this.position.x = newX;
    this.position.y = newY;
    this.position.z = newZ;
    
    // Check for fall death (only if not already dead)
    if (this.position.y < -10 && !this.isDead) {
      this.die();
    }
  }

  updateVisuals() {
    // Update mesh position
    this.mesh.position.set(
      this.position.x,
      this.position.y,
      this.position.z
    );
    
    // Rotate glow based on velocity
    this.glowMesh.rotation.y += 0.02;
    this.glowMesh.rotation.x += 0.01;
    
    // Scale based on velocity
    const speed = Math.abs(this.velocity.y);
    const scale = 1 + speed * 0.01;
    this.glowMesh.scale.set(scale, scale, scale);
  }

  updateCamera(camera) {
    if (!camera) return;
    
    // Smooth camera follow
    const targetX = this.position.x + this.cameraOffset.x;
    const targetY = this.position.y + this.cameraOffset.y;
    const targetZ = this.position.z + this.cameraOffset.z;
    
    camera.position.x = lerp(camera.position.x, targetX, 0.1);
    camera.position.y = lerp(camera.position.y, targetY, 0.1);
    camera.position.z = lerp(camera.position.z, targetZ, 0.1);
    
    // Look at player
    camera.lookAt(
      this.position.x + this.cameraLookOffset.x,
      this.position.y + this.cameraLookOffset.y,
      this.position.z + this.cameraLookOffset.z
    );
  }

  createJumpParticles() {
    // Simple particle effect on jump
    const particleCount = 10;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = this.position.x + (Math.random() - 0.5);
      positions[i * 3 + 1] = this.position.y - 0.5;
      positions[i * 3 + 2] = this.position.z + (Math.random() - 0.5);
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.2,
      transparent: true,
      opacity: 0.8,
    });
    
    const particles = new THREE.Points(geometry, material);
    this.scene.add(particles);
    
    // Animate and remove
    const animate = () => {
      const positions = particles.geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] -= 0.1;
      }
      particles.geometry.attributes.position.needsUpdate = true;
      material.opacity -= 0.05;
      
      if (material.opacity > 0) {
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
   * Get player bounding box
   */
  getBoundingBox() {
    return {
      min: {
        x: this.position.x - this.size.width / 2,
        y: this.position.y - this.size.height / 2,
        z: this.position.z - this.size.depth / 2,
      },
      max: {
        x: this.position.x + this.size.width / 2,
        y: this.position.y + this.size.height / 2,
        z: this.position.z + this.size.depth / 2,
      },
    };
  }

  /**
   * Die
   */
  die() {
    if (this.isDead) return;
    
    this.isDead = true;
    this.onDeath?.();
  }

  /**
   * Reset player
   */
  reset(platforms) {
    console.log('Player reset called, platforms:', platforms ? platforms.platforms.length : 'none');
    
    // Spawn player on top of the first platform
    // First platform is at x=0, y=0, z=0 with size 12x12
    // Player should be at y=1.5 (center of player is y=1, top is y=2, bottom is y=0)
    this.position = { x: 0, y: 1.5, z: 0 };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.isGrounded = true; // Start grounded on first platform
    this.isDead = false;
    this.input = { left: false, right: false, jump: false };
    
    if (platforms) {
      this.platforms = platforms;
    }
    
    console.log('Player platforms count:', this.platforms?.platforms?.length);
    
    // Reset physics body
    this.physics.setPosition('player', this.position);
    this.physics.setVelocity('player', this.velocity);
    
    console.log('Player reset complete, isDead:', this.isDead, 'position:', this.position, 'isGrounded:', this.isGrounded);
  }

  /**
   * Dispose
   */
  dispose() {
    this.scene.remove(this.mesh);
    this.physics.removeBody('player');
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}