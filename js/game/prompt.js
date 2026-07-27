// ==================== PROMPT GENERATION ====================

function generatePrompt() {
  const action = document.getElementById('playerAction').value.trim();
  if (!action) { alert('Décris d\'abord ton action !'); return; }

  const canon = getCanonEvent(gameState.day);
  const nextCanon = getNextCanonEvent(gameState.day);
  const enc = gameState.encumbrance;
  const eff = getEncEffects(enc.level);

  let canonContext = '';
  if (canon) {
    canonContext = "ÉVÉNEMENT CANON ACTUEL (Jour " + canon.day + " - " + canon.title + "):\n" +
      "- Lieu canon : " + canon.locName + "\n" +
      "- Description : " + canon.desc + "\n" +
      "- Personnages présents dans la série : " + canon.characters.join(', ') + "\n" +
      "- Événement clé : " + canon.canonEvent + "\n\n" +
      "RÈGLE D\'ALTÉRATION CANON :\n" +
      "Le joueur PEUT altérer l\'histoire canon. Par exemple :\n" +
      "- S\'il sauve Amy avant l\'attaque du camp, elle survit.\n" +
      "- S\'il tue le Gouverneur plus tôt, la prison ne tombe pas de la même façon.\n" +
      "- MAIS les conséquences doivent être logiques et créer de nouveaux problèmes.\n" +
      "- Si un personnage canon meurt quand même, explique pourquoi.\n";
  }
  if (nextCanon) {
    canonContext += "\nPROCHAIN ÉVÉNEMENT CANON (Jour " + nextCanon.day + " - " + nextCanon.title + "):\n" +
      nextCanon.canonEvent + "\n" +
      "Le joueur peut tenter de l\'influencer, l\'accélérer, le retarder ou l\'empêcher.\n";
  }

  normalizeInventory();
  const invText = gameState.inventory.items.map(i => {
    let line = "- " + i.name + " (~" + (i.weight || getItemWeight(i)).toFixed(1) + "kg x" + (i.quantity || 1) + ")";
    if (i.brand) line += " [" + i.brand + "]";
    if (i.color) line += " {" + i.color + "}";
    if (i.usage !== undefined && i.usage !== 100) line += " (Usage:" + i.usage + "%)";
    if (i.quantity > 1 || i.maxQuantity > 1) line += " [Qté:" + i.quantity + "/" + i.maxQuantity + "]";
    if (i.peremption) line += " <Péremption:" + i.peremption + ">";
    return line;
  }).join("\n");

  normalizeBody();
  let bodyText = "";
  BODY_PARTS.forEach(p => {
    const part = gameState.body[p];
    if (part && part.status !== 'healthy') {
      bodyText += "- " + p.replace(/_/g, ' ') + ": " + part.status + (part.description ? " (" + part.description + ")" : "") + "\n";
    }
  });
  if (!bodyText) bodyText = "- Aucune blessure.";

  const prompt = "╔════════════════════════════════════════════════════════════════╗\n" +
    "║     THE WALKING DEAD - RPG CANON (Série TV)                  ║\n" +
    "╚════════════════════════════════════════════════════════════════╝\n\n" +
    "RÈGLES STRICTES - OBLIGATOIRES :\n" +
    "- Tu es le Maître du Jeu d\'un RPG survival-horror basé sur la SÉRIE TV The Walking Dead (AMC).\n" +
    "- Chaque réponse DOIT contenir EXACTEMENT ces sections :\n" +
    "  [NARRATION], [STATS], [EFFETS], [CHOIX], [LOOT], [LIEU], [HEURE], [MÉTÉO], [CORPS]\n" +
    "- Le joueur peut mourir. La mort est définitive.\n" +
    "- Le bruit attire les rôdeurs : Bruit > 50 = risque, > 80 = attaque imminente.\n\n" +
    canonContext + "\n" +
    "SYSTÈME D\'OBJETS DÉTAILLÉS - OBLIGATOIRE :\n" +
    "Chaque objet DOIT être décrit avec ces propriétés dans [LOOT] :\n" +
    "Format: + Nom | Type:xxx | Marque:xxx | Couleur:xxx | Usage:XX% | Poids:X.Xkg | Quantite:X | QuantiteMax:X | [details] | Peremption:xxx\n" +
    "OU: - Nom (pour retirer un objet)\n" +
    "OU: ~ Nom | Quantite:+/-X (pour modifier la quantité d\'un objet existant)\n\n" +
    "IMPORTANT - CONSOMMATION :\n" +
    "Si le joueur mange/boit/utilise un objet, la quantité DOIT diminuer.\n" +
    "Exemple: il mange une conserve -> ~ Conserve de haricots | Quantite:-1\n" +
    "Exemple: il boit de l\'eau -> ~ Gourde | Quantite:-0.3\n" +
    "Si Quantite atteint 0, l\'objet est retiré automatiquement.\n\n" +
    "SYSTÈME DE CORPS - BLESSURES LOCALISÉES :\n" +
    "Dans [CORPS], indique l\'état de chaque partie du corps :\n" +
    "Format: partie=healthy|hurt|injured|critical (description)\n" +
    "Parties: tete, torse, bras_gauche, bras_droit, main_gauche, main_droite, jambe_gauche, jambe_droite, pied_gauche, pied_droit\n" +
    "- healthy = sain\n" +
    "- hurt = contusion/écorchure (malus léger)\n" +
    "- injured = fracture/blessure ouverte (malus modéré)\n" +
    "- critical = blessure grave/menace vitale (malus sévère)\n\n" +
    "SYSTÈME DE POIDS CORPOREL :\n" +
    "- Poids de base: " + (gameState.character.weight || 75) + "kg\n" +
    "- Si Faim < 20 pendant plusieurs jours -> perte de poids\n" +
    "- Si Faim < 10 -> perte de poids accélérée\n" +
    "- Si Soif < 15 -> déshydratation, perte de poids\n" +
    "- Mentionne dans [EFFETS] si le personnage a maigri.\n\n" +
    "SYSTÈME DE POIDS - CRITIQUE :\n" +
    "- Capacité de portage : " + enc.max + " kg (force " + gameState.character.strength + ", santé " + gameState.stats.sante + ", endurance " + gameState.stats.stamina + ")\n" +
    "- Poids actuel : " + enc.current.toFixed(1) + " kg\n" +
    "- Niveau de charge : " + getEncLevel(enc.current, enc.max).name + "\n" +
    (enc.level >= 1 ? "- Malus endurance: -" + eff.drain + "%/tour physique. Bruit +" + eff.noise + " si mouvement.\n" : "") +
    (enc.level >= 2 ? "- Malus combat: " + eff.combat + "%. Risque blessure en fuite.\n" : "") +
    (enc.level >= 3 ? "- IMMOBILITÉ PARTIELLE. Impossible de courir. Blessure quasi-certaine si mouvement.\n" : "") +
    "\n" +
    "CONTEXTE DU TOUR :\n" +
    "- Jour : " + gameState.day + " | Heure : " + formatTime(gameState.hour, gameState.minute) + "\n" +
    "- Lieu actuel : " + (gameState.currentLocation || 'Inconnu') + "\n" +
    "- Saison : " + (gameState.season || 'Été') + " | Météo actuelle : " + (gameState.weather || 'Inconnue') + "\n\n" +
    "PERSONNAGE :\n" +
    "- Nom : " + gameState.character.name + "\n" +
    "- Âge : " + (gameState.character.age || '?') + " ans | Taille : " + (gameState.character.height || '?') + "cm | Poids : " + (gameState.character.weight || '?') + "kg\n" +
    "- Avant : " + gameState.character.job + "\n" +
    "- Trait : " + gameState.character.trait + "\n" +
    "- Force : " + gameState.character.strength + "/10\n" +
    "- Groupe : " + (gameState.group.length > 0 ? gameState.group.join(', ') : 'Seul') + "\n\n" +
    "STATS :\n" +
    "- Santé : " + gameState.stats.sante + "/100\n" +
    "- Endurance : " + gameState.stats.stamina + "/100\n" +
    "- Mental : " + gameState.stats.mental + "/100\n" +
    "- Faim : " + gameState.stats.faim + "/100\n" +
    "- Soif : " + gameState.stats.soif + "/100\n" +
    "- Bruit : " + gameState.stats.bruit + "/100\n\n" +
    "CORPS ACTUEL :\n" + bodyText + "\n" +
    "INVENTAIRE (" + enc.current.toFixed(1) + " kg / " + enc.max + " kg) :\n" +
    invText + "\n" +
    "- Munitions : " + gameState.inventory.ammo + "\n\n" +
    "HISTORIQUE RÉCENT :\n" +
    getRecentHistory() + "\n\n" +
    "ACTION DU JOUEUR :\n" +
    "\"" + action + "\"\n\n" +
    "FORMAT OBLIGATOIRE :\n\n" +
    "[NARRATION]\n" +
    "(3-5 phrases immersives, style TWD. Mentionne le lieu, les sons, les odeurs, la météo.)\n\n" +
    "[STATS]\n" +
    "Sante=XX\n" +
    "Endurance=XX\n" +
    "Mental=XX\n" +
    "Faim=XX\n" +
    "Soif=XX\n" +
    "Bruit=XX\n\n" +
    "[EFFETS]\n" +
    "(états actifs : blessé, caché, traqué, affamé, déshydraté, panique, infecté, en surcharge, maigri...)\n\n" +
    "[CHOIX]\n" +
    "1. (Option A - coût endurance estimé)\n" +
    "2. (Option B)\n" +
    "3. (Option C)\n\n" +
    "[LOOT]\n" +
    "(+objet avec détails complets | -objet à retirer | ~objet | Quantite:+/-X)\n\n" +
    "[LIEU]\n" +
    "(Nom précis si changement, sinon répète)\n\n" +
    "[HEURE]\n" +
    "(HH:MM - avance le temps logiquement selon l\'action)\n\n" +
    "[MÉTÉO]\n" +
    "(Conditions météo actuelles - sois créatif: pluie, neige, brume, poussière, cendres, vent, orage...)\n\n" +
    "[CORPS]\n" +
    "tete=healthy|hurt|injured|critical (description)\n" +
    "torse=...\n" +
    "bras_gauche=...\n" +
    "bras_droit=...\n" +
    "main_gauche=...\n" +
    "main_droite=...\n" +
    "jambe_gauche=...\n" +
    "jambe_droite=...\n" +
    "pied_gauche=...\n" +
    "pied_droit=...\n\n" +
    "[CANON]\n" +
    "(Décris comment l\'action du joueur a influencé - ou non - l\'événement canon du moment.)";

  document.getElementById('promptDisplay').textContent = prompt;
  document.getElementById('promptModal').classList.add('active');
}

function closeModal() { document.getElementById('promptModal').classList.remove('active'); }

function copyPrompt() {
  const text = document.getElementById('promptDisplay').textContent;
  const btn = document.querySelector('#promptModal .btn.blood');
  navigator.clipboard.writeText(text).then(() => {
    if (btn) {
      const originalText = btn.textContent;
      btn.textContent = '✓ Copié !';
      setTimeout(() => btn.textContent = originalText, 2000);
    }
  });
}
