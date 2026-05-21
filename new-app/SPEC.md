# 🎮 Sky Runner 3D - Specification Document

## 1. Project Overview

**Project Name:** Sky Runner 3D  
**Type:** 3D Platformer Game  
**Core Functionality:** Endless runner platformer where player jumps between floating platforms, collects coins, avoids obstacles, and tries to achieve the highest score  
**Target Users:** Casual gamers, web game enthusiasts

---

## 2. Technical Stack

| Component | Technology |
|-----------|------------|
| 3D Rendering | Three.js (r158) |
| Physics Engine | Cannon-es |
| Audio | Web Audio API |
| Build Tool | Vite |
| Language | JavaScript (ES6+) |

---

## 3. Visual & Rendering Specification

### Scene Setup
- **Camera:** Third-person follow camera with smooth lerping
- **Lighting:**
  - Ambient light (intensity: 0.4, color: #b0c4de)
  - Directional light (intensity: 1.0, position: [10, 20, 10], shadows enabled)
  - Hemisphere light (sky: #87ceeb, ground: #3d5c5c, intensity: 0.3)
- **Environment:** 
  - Sky gradient (light blue to white)
  - Fog (color: #87ceeb, near: 50, far: 200)
  - Ground plane (infinite, grass texture)

### Materials & Effects
- **Player:** Glossy material with emissive glow, color: #ff6b35 (orange-red)
- **Platforms:** 
  - Normal platforms: Stone texture, color: #8b7355
  - Moving platforms: Metallic, color: #4a90d9
  - Breaking platforms: Cracked texture, color: #a0522d
- **Coins:** Golden metallic with rotation animation, emissive glow
- **Obstacles:** Red glowing spikes, emissive material
- **Particles:** 
  - Coin collection: Golden sparkles
  - Jump: White dust cloud
  - Death: Red explosion

### Post-Processing
- Bloom (threshold: 0.8, strength: 0.5)
- Ambient Occlusion (SSAO)
- Anti-aliasing (FXAA)

---

## 4. Game Mechanics Specification

### Player Controls
| Key | Action |
|-----|--------|
| A / ← | Move Left |
| D / → | Move Right |
| W / ↑ | Jump |
| Space | Jump (alternative) |
| R | Restart game |

### Physics Parameters
- **Gravity:** -30 units/s²
- **Jump Force:** 15 units
- **Move Speed:** 8 units/s
- **Air Control:** 0.3 (reduced control while airborne)
- **Player Size:** 1x1x1 unit cube

### Platform Types
1. **Static Platform:** Normal ground, doesn't move
2. **Moving Platform:** Moves horizontally or vertically (amplitude: 3 units, speed: 2 units/s)
3. **Breaking Platform:** Breaks 0.5s after player lands on it

### Collectibles
- **Gold Coins:** +10 points, rotate at 2 rad/s
- **Diamond:** +50 points, rare spawn (10% chance)

### Obstacles
- **Spikes:** Instant death on contact
- **Moving Obstacles:** Patrol patterns

### Scoring System
- Distance traveled: 1 point per unit
- Coin collected: +10 points
- Diamond collected: +50 points
- Time bonus: +100 points per 30 seconds survived

---

## 5. Level Design

### Infinite Generation
- Platforms spawn ahead of player
- Difficulty increases over time:
  - Level 1-3: Mostly static platforms, few coins
  - Level 4-6: Moving platforms appear, more coins
  - Level 7+: Breaking platforms, obstacles, diamonds

### Platform Spacing
- Horizontal gap: 2-5 units (increases with difficulty)
- Vertical variation: ±2 units from baseline

---

## 6. User Interface

### HUD Elements
- **Score:** Top-left, large font, animated on change
- **Distance:** Top-center
- **Coins:** Top-right with coin icon
- **Timer:** Below score

### Menus
- **Start Screen:** Title, "Press SPACE to Start", high score display
- **Game Over:** Final score, high score, "Press R to Restart"
- **Pause:** ESC to pause, resume/restart options

### Visual Style
- Font: "Orbitron" (Google Fonts) - futuristic gaming font
- Colors: White text with dark shadow
- Animations: Score pop effect, smooth transitions

---

## 7. Audio Specification

### Sound Effects
- **Jump:** Whoosh sound (synthesized)
- **Coin Collect:** Bright chime (synthesized)
- **Diamond Collect:** Magical sparkle (synthesized)
- **Death:** Impact sound (synthesized)
- **Background:** Ambient electronic music (optional, can be muted)

### Implementation
- Web Audio API with oscillators
- Volume control
- Mute toggle (M key)

---

## 8. Testing Specification

### Unit Tests
- Player movement calculations
- Physics simulation accuracy
- Score calculation
- Platform generation logic

### Integration Tests
- Player-platform collision detection
- Coin collection mechanics
- Game state transitions (start → play → game over → restart)

### Performance Tests
- Frame rate stability (target: 60 FPS)
- Memory usage monitoring
- Platform pooling efficiency

### Visual Tests
- All platform types render correctly
- Particle effects display
- UI elements update properly
- Camera follows player smoothly

---

## 9. Acceptance Criteria

### Must Have
- [ ] Player can move left/right and jump
- [ ] Physics works (gravity, collisions)
- [ ] Platforms generate infinitely
- [ ] Coins can be collected
- [ ] Score updates correctly
- [ ] Game over on fall or obstacle hit
- [ ] Restart functionality works
- [ ] Runs at 60 FPS on modern hardware

### Should Have
- [ ] Moving platforms
- [ ] Breaking platforms
- [ ] Diamonds (rare collectibles)
- [ ] Spikes (obstacles)
- [ ] Sound effects
- [ ] High score persistence (localStorage)

### Nice to Have
- [ ] Multiple difficulty levels
- [ ] Power-ups
- [ ] Leaderboard
- [ ] Mobile touch controls

---

## 10. File Structure

```
/workspace/
├── index.html
├── package.json
├── vite.config.js
├── SPEC.md
└── src/
    ├── main.js          # Entry point
    ├── game/
    │   ├── Game.js      # Main game class
    │   ├── Player.js    # Player controller
    │   ├── Platform.js # Platform generation
    │   ├── Coin.js      # Collectibles
    │   ├── Obstacle.js  # Hazards
    │   └── AudioManager.js
    ├── ui/
    │   └── UIManager.js
    ├── physics/
    │   └── Physics.js   # Cannon-es wrapper
    ├── utils/
    │   └── helpers.js
    └── styles/
        └── main.css
```

---

*Document Version: 1.0*  
*Created: 2026*