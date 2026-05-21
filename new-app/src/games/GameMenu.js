// Game Menu - Main menu for selecting games
import * as THREE from 'three';

export class GameMenu {
  constructor(container, onSelectGame) {
    this.container = container;
    this.onSelectGame = onSelectGame;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();
    this.selectedIndex = 0;
    this.games = [
      {
        id: 'sky-runner',
        title: 'SKY RUNNER',
        subtitle: '3D Platformer',
        description: 'اقفز على المنصات وجمع العملات',
        icon: '🏃',
        color: 0xff6b35
      },
      {
        id: 'space-dodge',
        title: 'SPACE DODGE',
        subtitle: 'Space Survival',
        description: 'تفادي النيازك في الفضاء',
        icon: '🚀',
        color: 0x00ffff
      },
      {
        id: 'cube-blaster',
        title: 'CUBE BLASTER',
        subtitle: 'Shooter',
        description: 'أطلق على المكعبات المعادية',
        icon: '🔫',
        color: 0xff00ff
      }
    ];
    
    this.init();
  }

  init() {
    this.initRenderer();
    this.initScene();
    this.initCamera();
    this.initLighting();
    this.createTitle();
    this.createGameCards();
    this.animate();
    this.setupInput();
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
    gradient.addColorStop(0, '#0a0a1a');
    gradient.addColorStop(0.5, '#1a1a3a');
    gradient.addColorStop(1, '#0a0a1a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 512);
    
    const texture = new THREE.CanvasTexture(canvas);
    this.scene.background = texture;
    
    // Add stars
    this.createStars();
  }

  createStars() {
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    
    for (let i = 0; i < 1000; i++) {
      positions.push(
        (Math.random() - 0.5) * 200,
        (Math.random() - 0.5) * 200,
        (Math.random() - 0.5) * 200
      );
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.3,
      transparent: true,
      opacity: 0.8
    });
    
    const stars = new THREE.Points(geometry, material);
    this.scene.add(stars);
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.z = 15;
  }

  initLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambient);
    
    const point = new THREE.PointLight(0xffffff, 1);
    point.position.set(0, 10, 10);
    this.scene.add(point);
  }

  createTitle() {
    // Create floating title text using HTML
    const titleDiv = document.createElement('div');
    titleDiv.innerHTML = `
      <h1 style="
        font-family: 'Orbitron', sans-serif;
        font-size: 4rem;
        color: #fff;
        text-align: center;
        margin-bottom: 10px;
        text-shadow: 0 0 20px #00ffff, 0 0 40px #00ffff;
      ">GAME COLLECTION</h1>
      <p style="
        font-family: 'Orbitron', sans-serif;
        font-size: 1.2rem;
        color: #aaa;
        text-align: center;
      ">اختر لعبتك المفضلة</p>
    `;
    titleDiv.style.cssText = 'position: absolute; top: 5%; left: 0; right: 0; z-index: 100;';
    this.container.appendChild(titleDiv);
  }

  createGameCards() {
    this.gameCards = [];
    const spacing = 8;
    const startX = -spacing;
    
    this.games.forEach((game, index) => {
      const card = document.createElement('div');
      card.className = 'game-card';
      card.innerHTML = `
        <div class="game-icon" style="font-size: 4rem;">${game.icon}</div>
        <h2 style="font-family: 'Orbitron', sans-serif; font-size: 1.5rem; margin: 10px 0;">${game.title}</h2>
        <p style="color: #888; font-size: 0.9rem;">${game.subtitle}</p>
        <p style="color: #666; font-size: 0.8rem; margin-top: 10px;">${game.description}</p>
      `;
      
      card.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) translateX(${index * spacing - spacing}px);
        background: linear-gradient(135deg, rgba(30,30,50,0.9), rgba(20,20,40,0.9));
        border: 2px solid #333;
        border-radius: 15px;
        padding: 30px;
        width: 220px;
        text-align: center;
        color: #fff;
        cursor: pointer;
        transition: all 0.3s ease;
        z-index: 10;
      `;
      
      card.dataset.index = index;
      this.container.appendChild(card);
      this.gameCards.push(card);
    });
    
    this.updateSelection();
  }

  updateSelection() {
    this.gameCards.forEach((card, index) => {
      if (index === this.selectedIndex) {
        card.style.border = `3px solid #${this.games[index].color.toString(16).padStart(6, '0')}`;
        card.style.transform = `translate(-50%, -50%) translateX(${index * 8 - 8}px) scale(1.1)`;
        card.style.boxShadow = `0 0 30px #${this.games[index].color.toString(16).padStart(6, '0')}50`;
      } else {
        card.style.border = '2px solid #333';
        card.style.transform = `translate(-50%, -50%) translateX(${index * 8 - 8}px) scale(1)`;
        card.style.boxShadow = 'none';
      }
    });
  }

  setupInput() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'd') {
        this.selectedIndex = Math.min(this.selectedIndex + 1, this.games.length - 1);
        this.updateSelection();
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        this.selectedIndex = Math.max(this.selectedIndex - 1, 0);
        this.updateSelection();
      } else if (e.key === 'Enter' || e.key === ' ') {
        this.selectGame();
      }
    });
  }

  selectGame() {
    const selectedGame = this.games[this.selectedIndex];
    console.log('Selected game:', selectedGame.id);
    this.onSelectGame(selectedGame.id);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    
    const delta = this.clock.getDelta();
    
    // Rotate stars slowly
    if (this.scene.children[0]) {
      this.scene.children[0].rotation.y += delta * 0.02;
    }
    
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