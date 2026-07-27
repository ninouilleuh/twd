// ==================== HUD ATMOSPHERE MODULE ====================
// Responsible for: weather particles, background themes, atmospheric effects

const HUDAtmosphere = {
  update() {
    applyTheme();
    this.generateParticles();
  },

  generateParticles() {
    const weatherLayer = document.getElementById('weatherLayer');
    if (!weatherLayer) return;
    weatherLayer.innerHTML = '';

    const weather = (gameState.weather || '').toLowerCase();
    const loc = (gameState.currentLocation || '').toLowerCase();
    const hour = gameState.hour;
    const isNight = hour >= 20 || hour < 6;

    // Rain
    if (weather.includes('pluie') || weather.includes('averse') || weather.includes('déluge') || weather.includes('orage')) {
      const count = weather.includes('déluge') || weather.includes('orage') ? 100 : 50;
      for (let i = 0; i < count; i++) {
        const drop = document.createElement('div');
        drop.className = 'particle rain-drop';
        drop.style.left = Math.random() * 100 + '%';
        drop.style.animationDuration = (0.4 + Math.random() * 0.4) + 's';
        drop.style.animationDelay = Math.random() * 2 + 's';
        weatherLayer.appendChild(drop);
      }
    }

    // Snow
    if (weather.includes('neige') || weather.includes('blizzard')) {
      const count = weather.includes('blizzard') ? 80 : 40;
      for (let i = 0; i < count; i++) {
        const flake = document.createElement('div');
        flake.className = 'particle snow-flake';
        flake.style.left = Math.random() * 100 + '%';
        const size = 2 + Math.random() * 4;
        flake.style.width = size + 'px';
        flake.style.height = size + 'px';
        flake.style.animationDuration = (2 + Math.random() * 3) + 's';
        flake.style.animationDelay = Math.random() * 3 + 's';
        weatherLayer.appendChild(flake);
      }
    }

    // Dust
    if (weather.includes('poussière') || weather.includes('sable') || loc.includes('route') || loc.includes('autoroute') || loc.includes('highway')) {
      for (let i = 0; i < 30; i++) {
        const dust = document.createElement('div');
        dust.className = 'particle dust-particle';
        dust.style.left = Math.random() * 100 + '%';
        dust.style.top = Math.random() * 100 + '%';
        dust.style.animationDuration = (4 + Math.random() * 4) + 's';
        dust.style.animationDelay = Math.random() * 4 + 's';
        weatherLayer.appendChild(dust);
      }
    }

    // Ash/Smoke
    if (weather.includes('cendre') || weather.includes('fumée') || loc.includes('terminus') || loc.includes('sanctuary') || weather.includes('feu')) {
      for (let i = 0; i < 40; i++) {
        const ash = document.createElement('div');
        ash.className = 'particle ash-particle';
        ash.style.left = Math.random() * 100 + '%';
        ash.style.animationDuration = (3 + Math.random() * 3) + 's';
        ash.style.animationDelay = Math.random() * 3 + 's';
        weatherLayer.appendChild(ash);
      }
    }

    // Fireflies
    if (isNight && (loc.includes('camp') || loc.includes('forêt') || loc.includes('forest') || loc.includes('ferme') || loc.includes('farm'))) {
      for (let i = 0; i < 20; i++) {
        const fly = document.createElement('div');
        fly.className = 'particle firefly';
        fly.style.left = Math.random() * 100 + '%';
        fly.style.top = (40 + Math.random() * 60) + '%';
        fly.style.animationDuration = (2 + Math.random() * 3) + 's';
        fly.style.animationDelay = Math.random() * 3 + 's';
        weatherLayer.appendChild(fly);
      }
    }

    // Fog
    if (weather.includes('brume') || weather.includes('brouillard') || weather.includes('fog') || weather.includes('mist') ||
        loc.includes('ferme') || loc.includes('farm') || loc.includes('forêt') || loc.includes('forest') || loc.includes('hospital')) {
      const fog = document.createElement('div');
      fog.style.cssText = 'position:absolute;top:0;left:-10%;width:120%;height:100%;background:linear-gradient(90deg,transparent,rgba(200,200,200,0.06),transparent);animation:fog-drift 10s ease-in-out infinite alternate;';
      weatherLayer.appendChild(fog);
    }
  }
};
