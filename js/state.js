// ==================== GAME STATE V2 ====================
// Character enrichi: skills, backstory, traits, nickname

let gameState = {
  character: {
    name: '',
    nickname: '',
    job: '',
    trait: '',
    strength: 5,
    gear: [],
    age: 30,
    height: 175,
    weight: 75,
    skills: {
      combat: 0,
      survie: 0,
      medecine: 0,
      furtivite: 0,
      reparation: 0,
      negociation: 0,
      tir: 0,
      athletisme: 0
    },
    backstory: '',
    traits: []
  },
  stats: { sante:100, stamina:100, mental:100, faim:50, soif:50, bruit:10 },
  body: {
    tete: { status:'healthy', severity:0, description:'' },
    torse: { status:'healthy', severity:0, description:'' },
    bras_gauche: { status:'healthy', severity:0, description:'' },
    bras_droit: { status:'healthy', severity:0, description:'' },
    main_gauche: { status:'healthy', severity:0, description:'' },
    main_droite: { status:'healthy', severity:0, description:'' },
    jambe_gauche: { status:'healthy', severity:0, description:'' },
    jambe_droite: { status:'healthy', severity:0, description:'' },
    pied_gauche: { status:'healthy', severity:0, description:'' },
    pied_droit: { status:'healthy', severity:0, description:'' }
  },
  inventory: { items:[], ammo:0 },
  group: [],
  day: 0,
  hour: 6,
  minute: 0,
  scenario: '',
  currentLocation: '',
  locationMeta: '',
  weather: '',
  season: '',
  history: [],
  lastNarration: '',
  lastEffects: [],
  canonEvent: '',
  timelineIndex: 0,
  encumbrance: { current:0, max:25, level:0 },
  hungerDays: 0,
  thirstDays: 0
};

// Temp state for character creation
let tempCharState = null;

// ==================== NORMALIZATION ====================
function normalizeItem(item) {
  if (typeof item === 'string') {
    return {
      name: item, type: 'divers', brand: '', color: '', usage: 100, weight: getItemWeight(item),
      quantity: 1, maxQuantity: 1, details: '', peremption: '', raw: item
    };
  }
  if (typeof item === 'object' && item !== null) {
    if (!item.weight) item.weight = getItemWeight(item.name || '');
    if (!item.type) item.type = 'divers';
    if (!item.usage && item.usage !== 0) item.usage = 100;
    if (!item.quantity && item.quantity !== 0) item.quantity = 1;
    if (!item.maxQuantity) item.maxQuantity = item.quantity || 1;
    return item;
  }
  return { name:'Objet inconnu', type:'divers', brand:'', color:'', usage:100, weight:0.5, quantity:1, maxQuantity:1, details:'', peremption:'', raw:'' };
}

function normalizeInventory() {
  gameState.inventory.items = gameState.inventory.items.map(normalizeItem);
}

function normalizeBody() {
  if (!gameState.body) {
    gameState.body = {};
    BODY_PARTS.forEach(p => { gameState.body[p] = { status:'healthy', severity:0, description:'' }; });
  }
  BODY_PARTS.forEach(p => {
    if (!gameState.body[p]) gameState.body[p] = { status:'healthy', severity:0, description:'' };
  });
}

// ==================== PERSISTENCE ====================
function saveToLocal() {
  if (gameState.character.name) {
    normalizeInventory();
    normalizeBody();
    localStorage.setItem('twd-rpg-canon-save', JSON.stringify(gameState));
  }
}

function loadFromLocal() {
  const saved = localStorage.getItem('twd-rpg-canon-save');
  if (saved) {
    try {
      gameState = JSON.parse(saved);
      normalizeInventory();
      normalizeBody();
      // Assure la compatibilité avec les anciennes sauvegardes
      if (!gameState.character.skills) {
        gameState.character.skills = {
          combat: 0, survie: 0, medecine: 0, furtivite: 0,
          reparation: 0, negociation: 0, tir: 0, athletisme: 0
        };
      }
      if (!gameState.character.traits) gameState.character.traits = [];
      if (!gameState.character.backstory) gameState.character.backstory = '';
      if (!gameState.character.nickname) gameState.character.nickname = '';
      return true;
    } catch(e) { return false; }
  }
  return false;
}

function exportSave() {
  normalizeInventory();
  normalizeBody();
  const data = JSON.stringify(gameState);
  const blob = new Blob([data], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'twd-canon-' + (gameState.character.name || 'save') + '-j' + gameState.day + '.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importSave(file, callback) {
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      gameState = data;
      normalizeInventory();
      normalizeBody();
      // Compatibilité anciennes saves
      if (!gameState.character.skills) {
        gameState.character.skills = {
          combat: 0, survie: 0, medecine: 0, furtivite: 0,
          reparation: 0, negociation: 0, tir: 0, athletisme: 0
        };
      }
      if (!gameState.character.traits) gameState.character.traits = [];
      if (!gameState.character.backstory) gameState.character.backstory = '';
      if (!gameState.character.nickname) gameState.character.nickname = '';
      callback(true);
    } catch(err) { callback(false); }
  };
  reader.readAsText(file);
}

// Auto-save every 15 seconds
setInterval(saveToLocal, 15000);
