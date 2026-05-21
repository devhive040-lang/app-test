// Physics wrapper using Cannon-es
import * as CANNON from 'cannon-es';
import { Vector3 } from 'three';

export class Physics {
  constructor() {
    this.world = null;
    this.bodies = new Map();
    this.materials = {};
    this.debug = false;
    this.init();
  }

  init() {
    // Create physics world
    this.world = new CANNON.World();
    this.world.gravity.set(0, -30, 0);
    this.world.broadphase = new CANNON.NaiveBroadphase();
    this.world.solver.iterations = 10;
    this.world.allowSleep = true;

    // Create materials
    this.createMaterials();
  }

  createMaterials() {
    // Player material
    this.materials.player = new CANNON.Material('player');
    
    // Platform material
    this.materials.platform = new CANNON.Material('platform');
    
    // Coin material (for trigger detection)
    this.materials.coin = new CANNON.Material('coin');
    
    // Obstacle material
    this.materials.obstacle = new CANNON.Material('obstacle');

    // Contact materials
    const playerPlatform = new CANNON.ContactMaterial(
      this.materials.player,
      this.materials.platform,
      {
        friction: 0.0,
        restitution: 0.0,
      }
    );
    this.world.addContactMaterial(playerPlatform);

    const playerCoin = new CANNON.ContactMaterial(
      this.materials.player,
      this.materials.coin,
      {
        friction: 0.0,
        restitution: 0.0,
      }
    );
    this.world.addContactMaterial(playerCoin);

    const playerObstacle = new CANNON.ContactMaterial(
      this.materials.player,
      this.materials.obstacle,
      {
        friction: 0.0,
        restitution: 0.0,
      }
    );
    this.world.addContactMaterial(playerObstacle);
  }

  /**
   * Create a physics body
   */
  createBody(options) {
    const {
      id,
      shape,
      mass = 0,
      position = { x: 0, y: 0, z: 0 },
      material = 'player',
      isTrigger = false,
      onCollide = null,
    } = options;

    const body = new CANNON.Body({
      mass,
      shape,
      position: new CANNON.Vec3(position.x, position.y, position.z),
      material: this.materials[material] || this.materials.player,
      isTrigger,
    });

    body.id = id;
    body.onCollide = onCollide;

    this.world.addBody(body);
    this.bodies.set(id, body);

    return body;
  }

  /**
   * Create a box shape body
   */
  createBox(options) {
    const { width, height, depth, ...rest } = options;
    const shape = new CANNON.Box(new CANNON.Vec3(width / 2, height / 2, depth / 2));
    return this.createBody({ shape, ...rest });
  }

  /**
   * Create a sphere shape body
   */
  createSphere(options) {
    const { radius, ...rest } = options;
    const shape = new CANNON.Sphere(radius);
    return this.createBody({ shape, ...rest });
  }

  /**
   * Remove a body from the world
   */
  removeBody(id) {
    const body = this.bodies.get(id);
    if (body) {
      this.world.removeBody(body);
      this.bodies.delete(id);
    }
  }

  /**
   * Get body by ID
   */
  getBody(id) {
    return this.bodies.get(id);
  }

  /**
   * Update physics simulation
   */
  update(deltaTime) {
    // Fixed timestep for stability
    const fixedTimeStep = 1 / 60;
    const maxSubSteps = 3;
    this.world.step(fixedTimeStep, deltaTime, maxSubSteps);
  }

  /**
   * Apply impulse to body
   */
  applyImpulse(id, impulse, worldPoint = null) {
    const body = this.bodies.get(id);
    if (body) {
      const impulseVec = new CANNON.Vec3(impulse.x, impulse.y, impulse.z);
      if (worldPoint) {
        const point = new CANNON.Vec3(worldPoint.x, worldPoint.y, worldPoint.z);
        body.applyImpulse(impulseVec, point);
      } else {
        body.applyImpulse(impulseVec);
      }
    }
  }

  /**
   * Apply force to body
   */
  applyForce(id, force) {
    const body = this.bodies.get(id);
    if (body) {
      const forceVec = new CANNON.Vec3(force.x, force.y, force.z);
      body.applyForce(forceVec);
    }
  }

  /**
   * Set velocity of body
   */
  setVelocity(id, velocity) {
    const body = this.bodies.get(id);
    if (body) {
      body.velocity.set(velocity.x, velocity.y, velocity.z);
    }
  }

  /**
   * Get velocity of body
   */
  getVelocity(id) {
    const body = this.bodies.get(id);
    if (body) {
      return {
        x: body.velocity.x,
        y: body.velocity.y,
        z: body.velocity.z,
      };
    }
    return { x: 0, y: 0, z: 0 };
  }

  /**
   * Set position of body
   */
  setPosition(id, position) {
    const body = this.bodies.get(id);
    if (body) {
      body.position.set(position.x, position.y, position.z);
    }
  }

  /**
   * Get position of body
   */
  getPosition(id) {
    const body = this.bodies.get(id);
    if (body) {
      return {
        x: body.position.x,
        y: body.position.y,
        z: body.position.z,
      };
    }
    return { x: 0, y: 0, z: 0 };
  }

  /**
   * Check if body is on ground
   */
  isOnGround(id) {
    const body = this.bodies.get(id);
    if (!body) return false;

    // Check if velocity is upward (jumping)
    if (body.velocity.y > 1) return false;
    
    const playerPos = body.position;
    const playerBottom = playerPos.y - 0.5;
    
    // Simple check: is there a platform directly below?
    for (const [bodyId, platformBody] of this.bodies) {
      if (!bodyId.includes('platform')) continue;
      
      // Check if player is roughly above this platform
      const dx = Math.abs(platformBody.position.x - playerPos.x);
      const dz = Math.abs(platformBody.position.z - playerPos.z);
      
      // Platform is 4x4, so half is 2
      if (dx > 2.5 || dz > 2.5) continue;
      
      // Platform top surface
      const platformTop = platformBody.position.y + 0.5;
      const distance = playerBottom - platformTop;
      
      // If feet are slightly above or at platform top, we're grounded
      if (distance > -0.2 && distance < 0.5) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Get all bodies in a region
   */
  getBodiesInRadius(center, radius) {
    const results = [];
    const radiusSq = radius * radius;

    for (const [id, body] of this.bodies) {
      const dx = body.position.x - center.x;
      const dy = body.position.y - center.y;
      const dz = body.position.z - center.z;
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq < radiusSq) {
        results.push({ id, body, distance: Math.sqrt(distSq) });
      }
    }

    return results;
  }

  /**
   * Clear all bodies
   */
  clear() {
    for (const [id] of this.bodies) {
      this.removeBody(id);
    }
  }

  /**
   * Enable/disable debug mode
   */
  setDebug(enabled) {
    this.debug = enabled;
  }

  /**
   * Dispose physics world
   */
  dispose() {
    this.clear();
    this.world = null;
    this.bodies.clear();
  }
}