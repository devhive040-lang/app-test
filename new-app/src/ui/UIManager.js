// UI Manager for Sky Runner 3D
import { formatTime, formatNumber } from '../utils/helpers.js';

export class UIManager {
  constructor() {
    // DOM Elements
    this.elements = {
      // HUD
      hud: document.getElementById('hud'),
      scoreDisplay: document.getElementById('score-display'),
      distanceDisplay: document.getElementById('distance-display'),
      coinsDisplay: document.getElementById('coins-display'),
      timerDisplay: document.getElementById('timer-display'),
      
      // Screens
      startScreen: document.getElementById('start-screen'),
      gameoverScreen: document.getElementById('gameover-screen'),
      pauseScreen: document.getElementById('pause-screen'),
      
      // Buttons
      restartBtn: document.getElementById('restart-btn'),
      pauseRestartBtn: document.getElementById('pause-restart-btn'),
      
      // Values
      highScoreValue: document.getElementById('high-score-value'),
      finalScoreValue: document.getElementById('final-score-value'),
      finalDistanceValue: document.getElementById('final-distance-value'),
      finalCoinsValue: document.getElementById('final-coins-value'),
      gameoverHighScore: document.getElementById('gameover-high-score'),
      newHighScore: document.getElementById('new-high-score'),
    };
    
    // State
    this.currentScreen = 'start';
    this.highScore = this.loadHighScore();
    
    // Setup button listeners
    this.setupButtonListeners();
    
    // Update high score display
    this.updateHighScoreDisplay();
  }

  /**
   * Setup button event listeners
   */
  setupButtonListeners() {
    // Restart button on game over screen
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        window.game?.restartGame();
      });
    }

    // Restart button on pause screen
    const pauseRestartBtn = document.getElementById('pause-restart-btn');
    if (pauseRestartBtn) {
      pauseRestartBtn.addEventListener('click', () => {
        window.game?.restartGame();
      });
    }
  }

  /**
   * Load high score from localStorage
   */
  loadHighScore() {
    try {
      const saved = localStorage.getItem('skyRunnerHighScore');
      return saved ? parseInt(saved, 10) : 0;
    } catch (e) {
      return 0;
    }
  }

  /**
   * Save high score to localStorage
   */
  saveHighScore(score) {
    try {
      localStorage.setItem('skyRunnerHighScore', score.toString());
    } catch (e) {
      console.warn('Could not save high score');
    }
  }

  /**
   * Show start screen
   */
  showStartScreen() {
    this.hideAllScreens();
    this.elements.startScreen.classList.remove('hidden');
    this.elements.hud.classList.add('hidden');
    this.currentScreen = 'start';
    this.updateHighScoreDisplay();
  }

  /**
   * Show game screen (HUD)
   */
  showGame() {
    this.hideAllScreens();
    this.elements.hud.classList.remove('hidden');
    this.currentScreen = 'game';
  }

  /**
   * Show game over screen
   */
  showGameOver(score, distance, coins) {
    this.hideAllScreens();
    this.elements.gameoverScreen.classList.remove('hidden');
    this.elements.hud.classList.add('hidden');
    this.currentScreen = 'gameover';
    
    // Update values
    this.elements.finalScoreValue.textContent = formatNumber(score);
    this.elements.finalDistanceValue.textContent = Math.floor(distance);
    this.elements.finalCoinsValue.textContent = coins;
    
    // Check for new high score
    if (score > this.highScore) {
      this.highScore = score;
      this.saveHighScore(this.highScore);
      this.elements.newHighScore.classList.remove('hidden');
    } else {
      this.elements.newHighScore.classList.add('hidden');
    }
    
    this.elements.gameoverHighScore.textContent = formatNumber(this.highScore);
  }

  /**
   * Show pause screen
   */
  showPause() {
    if (this.currentScreen !== 'game') return;
    
    this.elements.pauseScreen.classList.remove('hidden');
    this.currentScreen = 'pause';
  }

  /**
   * Hide pause screen
   */
  hidePause() {
    this.elements.pauseScreen.classList.add('hidden');
    this.currentScreen = 'game';
  }

  /**
   * Hide all screens
   */
  hideAllScreens() {
    this.elements.startScreen.classList.add('hidden');
    this.elements.gameoverScreen.classList.add('hidden');
    this.elements.pauseScreen.classList.add('hidden');
  }

  /**
   * Update score display
   */
  updateScore(score, animate = true) {
    const scoreValue = this.elements.scoreDisplay.querySelector('.value');
    scoreValue.textContent = formatNumber(score);
    
    if (animate) {
      this.animateScore();
    }
  }

  /**
   * Animate score change
   */
  animateScore() {
    const scoreValue = this.elements.scoreDisplay.querySelector('.value');
    scoreValue.classList.add('score-pop');
    
    setTimeout(() => {
      scoreValue.classList.remove('score-pop');
    }, 300);
  }

  /**
   * Update distance display
   */
  updateDistance(distance) {
    const distanceValue = this.elements.distanceDisplay.querySelector('.value');
    distanceValue.textContent = `${Math.floor(distance)}m`;
  }

  /**
   * Update coins display
   */
  updateCoins(count) {
    const coinsValue = this.elements.coinsDisplay.querySelector('.value');
    coinsValue.textContent = count;
  }

  /**
   * Update timer display
   */
  updateTimer(seconds) {
    const timerValue = this.elements.timerDisplay.querySelector('.value');
    timerValue.textContent = formatTime(seconds);
  }

  /**
   * Update high score display
   */
  updateHighScoreDisplay() {
    this.elements.highScoreValue.textContent = formatNumber(this.highScore);
  }

  /**
   * Get current screen
   */
  getCurrentScreen() {
    return this.currentScreen;
  }

  /**
   * Get high score
   */
  getHighScore() {
    return this.highScore;
  }

  /**
   * Reset UI
   */
  reset() {
    this.updateScore(0, false);
    this.updateDistance(0);
    this.updateCoins(0);
    this.updateTimer(0);
  }
}