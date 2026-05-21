// Sky Runner 3D - Main Entry Point
import { Game } from './game/Game.js';

let game = null;
let selectedDifficulty = 'medium';

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Create game instance
  game = new Game();
  
  // Expose to window for debugging
  window.game = game;
  
  // Setup difficulty selection
  setupDifficultyButtons();
  
  // Setup touch controls
  setupTouchControls();
  
  console.log('%c🎮 Sky Runner 3D', 'color: #ff6b35; font-size: 20px; font-weight: bold;');
  console.log('%cReady to play!', 'color: #4a90d9;');
  console.log('%cControls: A/D or Arrow Keys to move, W/Space to jump, R to restart, M to mute', 'color: #aaa;');
});

function setupDifficultyButtons() {
  const buttons = document.querySelectorAll('.level-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all
      buttons.forEach(b => b.classList.remove('active'));
      // Add active to clicked
      btn.classList.add('active');
      selectedDifficulty = btn.dataset.level;
      
      // Update game difficulty
      if (game) {
        game.selectedDifficulty = selectedDifficulty;
      }
      
      console.log('Selected difficulty:', selectedDifficulty);
    });
  });
}

function setupTouchControls() {
  const leftBtn = document.getElementById('touch-left');
  const rightBtn = document.getElementById('touch-right');
  const jumpBtn = document.getElementById('touch-jump');
  
  if (!game) return;
  
  // Left button
  leftBtn?.addEventListener('touchstart', (e) => {
    e.preventDefault();
    game.player.input.left = true;
  });
  leftBtn?.addEventListener('touchend', (e) => {
    e.preventDefault();
    game.player.input.left = false;
  });
  
  // Right button
  rightBtn?.addEventListener('touchstart', (e) => {
    e.preventDefault();
    game.player.input.right = true;
  });
  rightBtn?.addEventListener('touchend', (e) => {
    e.preventDefault();
    game.player.input.right = false;
  });
  
  // Jump button
  jumpBtn?.addEventListener('touchstart', (e) => {
    e.preventDefault();
    game.player.input.jump = true;
  });
  jumpBtn?.addEventListener('touchend', (e) => {
    e.preventDefault();
    game.player.input.jump = false;
  });
}

// Handle WebGL context loss
document.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  console.warn('WebGL context lost. Attempting to restore...');
});

document.addEventListener('webglcontextrestored', () => {
  console.log('WebGL context restored.');
  if (window.game) {
    window.game.dispose();
    window.game = new Game();
  }
});

// Prevent default spacebar scrolling
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') {
    e.preventDefault();
  }
});