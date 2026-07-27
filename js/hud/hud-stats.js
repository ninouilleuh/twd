// ==================== HUD STATS MODULE ====================
// Responsible for: health bars, stamina, mental, hunger, thirst, noise

const HUDStats = {
  update() {
    this.updateStat('sante', gameState.stats.sante, 100, true);
    this.updateStat('stamina', gameState.stats.stamina, 100, true);
    this.updateStat('mental', gameState.stats.mental, 100, true);
    this.updateStat('faim', gameState.stats.faim, 100, false);
    this.updateStat('soif', gameState.stats.soif, 100, false);
    this.updateStat('bruit', gameState.stats.bruit, 100, false);
  },

  updateStat(key, value, max, higherIsBetter) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    const valEl = document.getElementById('val-' + key);
    const bar = document.getElementById('bar-' + key);
    const row = document.getElementById('row-' + key);
    const icon = document.getElementById('icon-' + key);

    if (valEl) valEl.textContent = Math.floor(value) + '/' + max;
    if (bar) bar.style.width = pct + '%';

    let color = '#66cc66', status = '', rowClass = 'stat-row ok';

    if (higherIsBetter) {
      if (pct <= 25) { color = '#ff4444'; rowClass = 'stat-row critical'; status = '☠'; }
      else if (pct <= 50) { color = '#ffbb33'; rowClass = 'stat-row warning'; status = '⚠'; }
      else { color = '#66cc66'; rowClass = 'stat-row ok'; status = '✓'; }
    } else {
      if (key === 'bruit') {
        if (pct >= 70) { color = '#ff4444'; rowClass = 'stat-row critical'; status = '☠'; }
        else if (pct >= 40) { color = '#ffbb33'; rowClass = 'stat-row warning'; status = '⚠'; }
        else { color = '#66cc66'; rowClass = 'stat-row ok'; status = '✓'; }
      } else {
        if (pct <= 20) { color = '#ff4444'; rowClass = 'stat-row critical'; status = '☠'; }
        else if (pct <= 40) { color = '#ffbb33'; rowClass = 'stat-row warning'; status = '⚠'; }
        else { color = '#66cc66'; rowClass = 'stat-row ok'; status = '✓'; }
      }
    }

    if (bar) bar.style.background = color;
    if (row) row.className = rowClass;
    if (icon) icon.textContent = status;
  }
};
