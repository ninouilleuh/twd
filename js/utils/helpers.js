// ==================== FORMATTING HELPERS ====================
function formatTime(h, m) {
  const hh = String(Math.floor(h)).padStart(2, '0');
  const mm = String(Math.floor(m)).padStart(2, '0');
  return hh + ':' + mm;
}

function getTimeClass(h) {
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 12) return 'morning';
  if (h >= 12 && h < 14) return 'noon';
  if (h >= 14 && h < 18) return 'afternoon';
  if (h >= 18 && h < 20) return 'dusk';
  if (h >= 20 && h < 23) return 'night';
  return 'midnight';
}

function getTimeIcon(h) {
  return TIME_ICONS[getTimeClass(h)] || '🌙';
}

// ==================== CANON HELPERS ====================
function getCanonEvent(day) {
  let best = TWD_TIMELINE[0];
  for (const ev of TWD_TIMELINE) {
    if (ev.day <= day) best = ev;
  }
  return best;
}

function getNextCanonEvent(day) {
  for (const ev of TWD_TIMELINE) {
    if (ev.day > day) return ev;
  }
  return null;
}

// ==================== WEIGHT / ENCUMBRANCE ====================
function getItemWeight(name) {
  if (typeof name === 'object' && name !== null) {
    if (name.weight) return name.weight;
    name = name.name || '';
  }
  const l = (name || '').toLowerCase();
  for (const [k,w] of Object.entries(ITEM_WEIGHTS)) {
    if (l.includes(k)) return w;
  }
  return ITEM_WEIGHTS.default;
}

function calcWeight() {
  normalizeInventory();
  return gameState.inventory.items.reduce((s,i) => s + ((i.weight || getItemWeight(i)) * (i.quantity || 1)), 0);
}

function calcCapacity() {
  const base = 15;
  const str = gameState.character.strength * 3;
  const h = (gameState.stats.sante / 100) * 10;
  const st = (gameState.stats.stamina / 100) * 5;
  return Math.floor(base + str + h + st);
}

function getEncLevel(w, c) {
  const r = w / c;
  if (r >= 1.3) return {level:3, name:'Écrasé', color:'#ff4444', cls:'critical'};
  if (r >= 1.0) return {level:2, name:'Surchargé', color:'#ff4444', cls:'warning'};
  if (r >= 0.7) return {level:1, name:'Chargé', color:'#ffbb33', cls:'warning'};
  return {level:0, name:'Léger', color:'#66cc66', cls:'ok'};
}

function getEncEffects(lvl) {
  const fx = {
    0: {t:'✓ Charge normale', d:'Aucun malus.', drain:0, noise:0, combat:0},
    1: {t:'⚠ Chargé', d:'-10% endurance/tour. Bruit +15%. Vitesse réduite.', drain:10, noise:15, combat:-5},
    2: {t:'☠ Surchargé', d:'-25% endurance/tour. Bruit +30%. Malus combat -15%. Risque blessure fuite.', drain:25, noise:30, combat:-15},
    3: {t:'💀 Écrasé', d:'-40% endurance/tour. Immobile ou quasi. Bruit +50%. Combat impossible.', drain:40, noise:50, combat:-30}
  };
  return fx[lvl];
}

// ==================== ITEM TYPE INFERENCE ====================
function inferItemType(name) {
  const l = name.toLowerCase();
  if (/sac|cartable/i.test(l)) return 'sac';
  if (/couteau|hache|bat|fusil|pistolet|arme|machette|gun|ak|m4|shotgun|carabine|arbalète|arc|barre|marteau|gourdin/i.test(l)) return 'arme';
  if (/conserve|pain|fruit|viande|riz|chocolat|noix|rations|nourriture|eau|boisson|jus/i.test(l)) return 'nourriture';
  if (/bandage|medic|kit|soin|antibio|morphine|désinfectant|pansement|seringue/i.test(l)) return 'medicament';
  if (/t-shirt|pantalon|veste|chaussure|chemise|pull|manteau|jean|boot|bott/i.test(l)) return 'vetement';
  if (/lampe|radio|talkie|corde|boussole|carte|outil|scie|marteau|couteau suisse/i.test(l)) return 'outil';
  return 'divers';
}

// ==================== HISTORY HELPER ====================
function getRecentHistory() {
  if (gameState.history.length === 0) return "- Début de l'aventure.";
  return gameState.history.slice(-3).map(h =>
    "- Tour " + h.tour + " (J" + h.day + " " + formatTime(h.hour, h.minute) + " - " + h.location + "): " + h.summary
  ).join("\n");
}

// ==================== SECTION EXTRACTOR ====================
function extractSection(text, sectionName) {
  const startMarker = '[' + sectionName + ']';
  const startIdx = text.indexOf(startMarker);
  if (startIdx === -1) return '';

  const afterStart = text.substring(startIdx + startMarker.length);

  // Find next section marker [SOMETHING] or end of text
  let endIdx = afterStart.length;
  const nextBracket = afterStart.indexOf('\n[');
  if (nextBracket !== -1) {
    endIdx = nextBracket;
  }

  return afterStart.substring(0, endIdx).trim();
}
