// ==================== HUD TIME MODULE ====================
// Responsible for: time badges, weather, location info, canon banner

const HUDTime = {
  update() {
    this.updateBadges();
    this.updateLocationInfo();
    this.updateCanonBanner();
  },

  updateBadges() {
    const dayBadge = document.getElementById('dayBadge');
    const timeBadge = document.getElementById('timeBadge');
    const locBadge = document.getElementById('locBadge');
    const canonBadge = document.getElementById('canonBadge');

    if (dayBadge) dayBadge.textContent = 'JOUR ' + gameState.day;
    if (timeBadge) timeBadge.innerHTML = '<span class="time-icon">' + getTimeIcon(gameState.hour) + '</span> ' + formatTime(gameState.hour, gameState.minute);
    if (locBadge) locBadge.textContent = '📍 ' + (gameState.currentLocation || 'Inconnu');

    const canon = getCanonEvent(gameState.day);
    if (canonBadge) canonBadge.textContent = '🎬 Canon: ' + (canon ? canon.canonEvent : 'Aucun événement connu');
  },

  updateLocationInfo() {
    const locName = document.getElementById('locationName');
    const locMeta = document.getElementById('locationMeta');
    const weatherDisplay = document.getElementById('weatherDisplay');

    if (locName) locName.textContent = gameState.currentLocation || 'Inconnu';
    if (locMeta) locMeta.textContent = gameState.locationMeta || 'Aucune donnée';
    if (weatherDisplay) weatherDisplay.textContent = 'Météo: ' + (gameState.weather || 'Inconnue');

    const canon = getCanonEvent(gameState.day);
    if (canon) {
      const dangerEl = document.getElementById('dangerLevel');
      const visEl = document.getElementById('visibilityLevel');
      const shelterEl = document.getElementById('shelterLevel');
      const seasonEl = document.getElementById('seasonDisplay');

      if (dangerEl) {
        dangerEl.textContent = canon.danger;
        dangerEl.style.color = canon.danger === 'Extrême' ? 'var(--alert)' : canon.danger === 'Élevé' ? 'var(--caution)' : 'var(--safe)';
      }
      if (visEl) visEl.textContent = canon.visibility;
      if (shelterEl) shelterEl.textContent = canon.shelter;
      if (seasonEl) seasonEl.textContent = canon.season;
    }
  },

  updateCanonBanner() {
    const bannerText = document.getElementById('canonBannerText');
    const canon = getCanonEvent(gameState.day);
    if (bannerText) bannerText.textContent = canon ? canon.canonEvent : 'Aucun événement canon à ce stade.';
  }
};
