// ==================== AI RESPONSE PARSER V3 ====================
// Fix: template literals pour éviter les apostrophes non échappées
// Ajoute le parsing de la section [PERSONNAGE]

function parseAIResponse() {
  const raw = document.getElementById('aiResponse').value;
  if (!raw.trim()) { alert("Colle d'abord la réponse de l'IA !"); return; }

  const narration = extractSection(raw, 'NARRATION');
  const statsText = extractSection(raw, 'STATS');
  const effects = extractSection(raw, 'EFFETS');
  const choices = extractSection(raw, 'CHOIX');
  const loot = extractSection(raw, 'LOOT');
  const lieu = extractSection(raw, 'LIEU');
  const heure = extractSection(raw, 'HEURE');
  const meteo = extractSection(raw, 'MÉTÉO') || extractSection(raw, 'METEO');
  const corpsText = extractSection(raw, 'CORPS');
  const canonSection = extractSection(raw, 'CANON');
  const persoSection = extractSection(raw, 'PERSONNAGE');

  // Parse stats
  const newStats = { ...gameState.stats };
  const statMap = {
    'Sante': 'sante', 'Santé': 'sante', 'PV': 'sante', 'Vie': 'sante',
    'Endurance': 'stamina', 'Stamina': 'stamina', 'Fatigue': 'stamina',
    'Mental': 'mental', 'Morale': 'mental', 'Psy': 'mental',
    'Faim': 'faim', 'Hunger': 'faim',
    'Soif': 'soif', 'Thirst': 'soif',
    'Bruit': 'bruit', 'Noise': 'bruit', 'Niveau de Bruit': 'bruit'
  };
  if (statsText) {
    statsText.split('\n').forEach(line => {
      const m = line.match(/([A-Za-z\s]+)[:=]\s*(-?\d+)/);
      if (m) {
        const key = m[1].trim();
        const val = parseInt(m[2]);
        if (statMap[key] && !isNaN(val)) {
          newStats[statMap[key]] = Math.max(0, Math.min(100, val));
        }
      }
    });
  }

  // Track hunger/thirst days
  if (newStats.faim < 20) gameState.hungerDays++;
  else gameState.hungerDays = 0;
  if (newStats.soif < 15) gameState.thirstDays++;
  else gameState.thirstDays = 0;

  // Parse loot
  applyLoot(loot);

  // Parse ammo from raw text
  const ammoM = raw.match(/munitions[:=]\s*(\d+)/i);
  if (ammoM) gameState.inventory.ammo = parseInt(ammoM[1]);

  // Parse location
  if (lieu && lieu.trim().length > 2) {
    gameState.currentLocation = lieu.trim();
    gameState.locationMeta = 'Mis à jour au tour ' + (gameState.history.length + 1);
  } else {
    const patterns = [
      /tu es (?:dans|sur|a|au|aux) ([^.]+)/i,
      /vous (?:êtes|arrivez) (?:dans|sur|a|au|aux) ([^.]+)/i,
      /(?:zone|lieu|endroit)[: ]+([^.]+)/i
    ];
    for (const p of patterns) {
      const m = narration.match(p);
      if (m) { gameState.currentLocation = m[1].trim(); gameState.locationMeta = 'Détecté via narration'; break; }
    }
  }

  // Parse time
  if (heure) {
    const tm = heure.match(/(\d{1,2})[:hH](\d{0,2})/);
    if (tm) {
      gameState.hour = parseInt(tm[1]);
      gameState.minute = parseInt(tm[2] || 0);
      if (gameState.hour >= 24) { gameState.hour -= 24; gameState.day++; }
    }
  } else {
    const act = document.getElementById('playerAction').value.toLowerCase();
    if (/dormir|reposer|camper|nuit/i.test(act)) { gameState.hour = 6; gameState.minute = 0; gameState.day++; }
    else if (/courir|sprint|fuir|urgence/i.test(act)) { gameState.minute += 15; }
    else if (/marcher|déplacer|voyager|route/i.test(act)) { gameState.minute += 45; }
    else if (/fouiller|explorer|rechercher/i.test(act)) { gameState.minute += 30; }
    else if (/combat|tuer|défendre|attaquer/i.test(act)) { gameState.minute += 20; }
    else { gameState.minute += 15; }
    while (gameState.minute >= 60) { gameState.minute -= 60; gameState.hour++; }
    if (gameState.hour >= 24) { gameState.hour -= 24; gameState.day++; }
  }

  // Parse weather
  if (meteo) gameState.weather = meteo.trim();

  // Parse body injuries
  normalizeBody();
  if (corpsText) {
    corpsText.split('\n').forEach(line => {
      const m = line.match(/^([a-z_]+)[:=]\s*(.+)$/i);
      if (m) {
        const part = m[1].trim().toLowerCase();
        const val = m[2].trim();
        if (BODY_PARTS.includes(part)) {
          const status = val.split(/[\s|]/)[0].toLowerCase();
          const desc = val.includes('(') ? val.substring(val.indexOf('(')+1, val.indexOf(')')) : '';
          gameState.body[part] = {
            status,
            severity: status==='critical'?3:status==='injured'?2:status==='hurt'?1:0,
            description: desc
          };
        }
      }
    });
  }

  // Parse section [PERSONNAGE]
  if (persoSection) {
    const skillMap = {
      'combat': 'combat', 'survie': 'survie', 'medecine': 'medecine',
      'furtivite': 'furtivite', 'reparation': 'reparation',
      'negociation': 'negociation', 'tir': 'tir', 'athletisme': 'athletisme'
    };
    persoSection.split('\n').forEach(line => {
      const skillMatch = line.match(/^([a-z_]+)[:=]\s*(\d+)/i);
      if (skillMatch) {
        const key = skillMatch[1].trim().toLowerCase();
        const val = parseInt(skillMatch[2]);
        if (skillMap[key] && !isNaN(val)) {
          gameState.character.skills[skillMap[key]] = Math.max(0, Math.min(100, val));
        }
      }
      const nickMatch = line.match(/surnom[:=]\s*(.+)/i);
      if (nickMatch) gameState.character.nickname = nickMatch[1].trim();
      const bioMatch = line.match(/(?:backstory|passe|histoire|bio)[:=]\s*(.+)/i);
      if (bioMatch) gameState.character.backstory = bioMatch[1].trim();
      const traitMatch = line.match(/(?:traits?)[:=]\s*(.+)/i);
      if (traitMatch) {
        gameState.character.traits = traitMatch[1].split(/[,|]/).map(t => t.trim()).filter(t => t);
      }
    });
  }

  // Apply encumbrance penalties
  const tw = calcWeight();
  const cap = calcCapacity();
  const enc = getEncLevel(tw, cap);
  const eff = getEncEffects(enc.level);
  const actL = document.getElementById('playerAction').value.toLowerCase();
  const isPhys = /courir|fuir|marcher|déplacer|combat|frapper|monter|descendre|sprint|charger|escalader/i.test(actL);
  if (isPhys && enc.level >= 1) {
    newStats.stamina = Math.max(0, newStats.stamina - eff.drain);
    newStats.bruit = Math.min(100, newStats.bruit + eff.noise);
  }
  if (enc.level >= 3 && isPhys && Math.random() > 0.5) {
    newStats.sante = Math.max(0, newStats.sante - 5);
  }

  // Body injury penalties
  const legInjured = (gameState.body.jambe_gauche?.severity || 0) >= 2 || (gameState.body.jambe_droite?.severity || 0) >= 2;
  const armInjured = (gameState.body.bras_gauche?.severity || 0) >= 2 || (gameState.body.bras_droit?.severity || 0) >= 2;
  if (legInjured && isPhys) {
    newStats.stamina = Math.max(0, newStats.stamina - 10);
    newStats.bruit = Math.min(100, newStats.bruit + 10);
  }
  if (armInjured && /combat|frapper|tirer|lancer/i.test(actL)) {
    newStats.stamina = Math.max(0, newStats.stamina - 5);
  }

  // Update state
  gameState.stats = newStats;
  gameState.lastNarration = narration;
  gameState.lastEffects = effects ? effects.split('\n').filter(e => e.trim()) : [];
  if (canonSection) gameState.canonEvent = canonSection.trim();

  const cev = getCanonEvent(gameState.day);
  if (cev) gameState.season = cev.season;

  gameState.history.push({
    tour: gameState.history.length + 1,
    day: gameState.day,
    hour: gameState.hour,
    minute: gameState.minute,
    location: gameState.currentLocation,
    action: document.getElementById('playerAction').value,
    summary: narration.substring(0, 120) + '...',
    stats: { ...newStats },
    effects: [...gameState.lastEffects],
    weight: tw,
    encumbrance: enc.name,
    canonInfluence: canonSection ? canonSection.substring(0, 100) + '...' : 'Aucune influence canon notée'
  });

  // Build last turn HTML
  renderLastTurn(narration, effects, choices, canonSection, enc, tw);

  document.getElementById('aiResponse').value = '';
  document.getElementById('playerAction').value = '';

  applyTheme();
  updateHUD();
}

function renderLastTurn(narration, effects, choices, canonSection, enc, tw) {
  let turnHtml = '<div style="color:var(--text-primary);margin-bottom:10px;line-height:1.6;">' + narration.replace(/\n/g, '<br>') + '</div>';
  turnHtml += (gameState.currentLocation ? '<div style="color:var(--accent);font-size:0.85rem;margin-bottom:8px;">📍 ' + gameState.currentLocation + ' | ' + formatTime(gameState.hour, gameState.minute) + ' | Jour ' + gameState.day + '</div>' : '');

  // Body injuries summary
  const injuredParts = BODY_PARTS.filter(p => gameState.body[p] && gameState.body[p].status !== 'healthy');
  if (injuredParts.length > 0) {
    turnHtml += '<div style="margin-top:8px;padding:8px;background:rgba(180,40,40,0.1);border-left:3px solid var(--alert);border-radius:0 6px 6px 0;font-size:0.8rem;">';
    turnHtml += '<strong style="color:var(--alert);">☠ Blessures:</strong> ';
    turnHtml += injuredParts.map(p => p.replace(/_/g, ' ') + ' (' + gameState.body[p].status + ')').join(', ');
    turnHtml += '</div>';
  }

  if (effects) turnHtml += '<div style="color:var(--caution);font-size:0.85rem;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);"><strong>Effets:</strong> ' + effects.replace(/\n/g, ', ') + '</div>';
  if (choices) turnHtml += '<div style="color:var(--text-secondary);font-size:0.85rem;margin-top:10px;font-style:italic;"><strong>Options:</strong><br>' + choices.replace(/\n/g, '<br>') + '</div>';
  if (canonSection) turnHtml += '<div style="color:var(--info);font-size:0.85rem;margin-top:10px;padding:10px;background:rgba(68,136,204,0.08);border-left:3px solid var(--info);border-radius:0 6px 6px 0;"><strong>🎬 Influence Canon:</strong><br>' + canonSection.replace(/\n/g, '<br>') + '</div>';
  if (enc.level >= 2) turnHtml += '<div style="color:var(--alert);font-size:0.85rem;margin-top:10px;">⚠ <strong>Surcharge détectée :</strong> ' + enc.name + ' (' + tw.toFixed(1) + 'kg). Malus appliqués.</div>';

  document.getElementById('lastTurnContent').innerHTML = turnHtml;
}
