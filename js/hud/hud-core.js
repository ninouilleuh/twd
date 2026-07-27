// ==================== HUD CORE - ORCHESTRATOR ====================
// This module coordinates all HUD updates. Call updateHUD() after any state change.

function updateHUD() {
  normalizeInventory();
  normalizeBody();

  // Update all HUD modules
  HUDStats.update();
  HUDBody.update();
  HUDInventory.update();
  HUDMap.update();
  HUDTime.update();
  HUDAtmosphere.update();

  HUDCharacter.update();
  // Critical pulse on stats panel
  const panel = document.getElementById('hudLeftPanel');
  if (gameState.stats.sante <= 25 || gameState.stats.mental <= 20 || gameState.encumbrance.level >= 2) {
    panel.classList.add('critical-pulse');
  } else {
    panel.classList.remove('critical-pulse');
  }
}

// Alias for backward compatibility
function updateDisplay() { updateHUD(); }

// ==================== THEME APPLIER ====================
function applyTheme() {
  const body = document.body;
  const classes = body.className.split(' ').filter(c => !c.startsWith('time-') && !c.startsWith('loc-'));
  body.className = classes.join(' ');

  const timeClass = 'time-' + getTimeClass(gameState.hour);
  body.classList.add(timeClass);

  const loc = (gameState.currentLocation || '').toLowerCase();
  let locClass = 'loc-default';
  if (loc.includes('atlanta')) locClass = 'loc-atlanta';
  else if (loc.includes('prison')) locClass = 'loc-prison';
  else if (loc.includes('ferme') || loc.includes('greene') || loc.includes('farm')) locClass = 'loc-farm';
  else if (loc.includes('woodbury')) locClass = 'loc-woodbury';
  else if (loc.includes('alexandria')) locClass = 'loc-alexandria';
  else if (loc.includes('sanctuary')) locClass = 'loc-sanctuary';
  else if (loc.includes('terminus')) locClass = 'loc-terminus';
  else if (loc.includes('cdc')) locClass = 'loc-cdc';
  else if (loc.includes('hopital') || loc.includes('hospital')) locClass = 'loc-hospital';
  else if (loc.includes('foret') || loc.includes('forest')) locClass = 'loc-forest';
  else if (loc.includes('camp')) locClass = 'loc-camp';
  else if (loc.includes('route') || loc.includes('road') || loc.includes('autoroute') || loc.includes('highway')) locClass = 'loc-road';

  body.classList.add(locClass);
}
