// ==================== CHARACTER CREATION V3 ====================
// Fix: template literals (backticks) pour éviter les apostrophes non échappées
// Suppression du paramètre "Force"
// Ajout du champ "Passé / Histoire" écrit librement par le joueur

function updateStartInfo() {
  const scenario = document.getElementById('startScenario').value;
  const info = START_SCENARIOS[scenario];
  if (info) {
    document.getElementById('startTimelineInfo').innerHTML = info.text;
  }
}

function generateCharPrompt() {
  const name = document.getElementById('charName').value.trim() || 'Inconnu';
  const job = document.getElementById('charJob').value.trim() || 'Survivant';
  const trait = document.getElementById('charTrait').value.trim() || 'Adaptable';
  const age = document.getElementById('charAge').value || '30';
  const height = document.getElementById('charHeight').value || '175';
  const weight = document.getElementById('charWeight').value || '75';
  const backstory = document.getElementById('charBackstory').value.trim() || '';
  const gearRaw = document.getElementById('charGear').value.split(',').map(s => s.trim()).filter(s => s);
  const scenario = document.getElementById('startScenario').value;

  const scenarioMap = {hospital:0, camp:14, cdc:30, farm:60, prison:90, woodbury:120, road:150, terminus:180, alexandria:210, sanctuary:240};
  const startDay = scenarioMap[scenario] || 0;
  const canon = getCanonEvent(startDay);

  const prompt = `╔════════════════════════════════════════════════════════════════╗
║     TWD RPG - GENERATION DE PERSONNAGE                       ║
╚════════════════════════════════════════════════════════════════╝

Tu es le Maître du Jeu d\'un RPG The Walking Dead. Le joueur a fourni des infos basiques.
Tu dois ENRICHIR et DETAILLER le personnage, son équipement, et DEDUIRE ses compétences de son background.

INFOS DE BASE DU JOUEUR :
- Nom : ${name}
- Métier d\'avant : ${job}
- Trait principal : ${trait}
- Âge : ${age} ans
- Taille : ${height} cm
- Poids : ${weight} kg
- Passé / Histoire : ${backstory || '(non précisé, déduis du métier)'}
- Équipement brut : ${gearRaw.join(', ') || 'Aucun'}
- Point de départ : ${scenario} (Jour ${startDay})
- Contexte : ${canon ? canon.desc : "Début de l'apocalypse"}

REGLE IMPORTANTE : les compétences ne sont PAS choisies par le joueur. Tu les DEDUIS de son métier, son âge, son physique et SON PASSÉ.
Exemples : un militaire a du combat et du tir élevés. Un médecin a de la médecine. Un livreur a de l\'athlétisme. Quelqu\'un qui ne va jamais à la salle a une force physique faible. Quelqu\'un avec un passé de cambrioleur a de la furtivité.

FORMAT OBLIGATOIRE DE TA REPONSE :

[PERSONNAGE]
Nom=XXX
Surnom=XXX
Age=XX
Taille=XXXcm
Poids=XXkg
Metier=XXX
Trait=XXX
Description physique=(2-3 phrases: corpulence, traits distinctifs, cicatrices, allure...)
Histoire breve=(2-3 phrases: que faisait-il avant? comment a-t-il survécu au début?)
Backstory=(passé complet, 3-4 phrases)
Traits=XXX, XXX, XXX (3-5 traits de personnalité séparés par des virgules)

[COMPETENCES]
combat=XX (0-100, déduit du métier, du passé et du physique)
survie=XX (0-100, déduit de l\'expérience de vie)
medecine=XX (0-100, déduit du métier et des connaissances)
furtivite=XX (0-100, déduit du caractère, du passé et de l\'expérience)
reparation=XX (0-100, déduit du métier et des hobbies)
negociation=XX (0-100, déduit du caractère et du métier)
tir=XX (0-100, déduit de l\'expérience avec les armes)
athletisme=XX (0-100, déduit du physique et des activités)

[CORPS]
tete=healthy|hurt|injured|critical (description breve si blessé)
torse=healthy|hurt|injured|critical
bras_gauche=healthy|hurt|injured|critical
bras_droit=healthy|hurt|injured|critical
main_gauche=healthy|hurt|injured|critical
main_droite=healthy|hurt|injured|critical
jambe_gauche=healthy|hurt|injured|critical
jambe_droite=healthy|hurt|injured|critical
pied_gauche=healthy|hurt|injured|critical
pied_droit=healthy|hurt|injured|critical

[EQUIPEMENT]
Pour CHAQUE objet, utilise ce format EXACT :
+ Nom | Type:xxx | Marque:xxx | Couleur:xxx | Usage:XX% | Poids:X.Xkg | Quantite:X | QuantiteMax:X | [details specifiques] | Peremption:xxx

Détails selon le type :
- Sac: Capacite, Portage(dos/main/epaule), Tache, Lavable, Odeur, Condition
- Arme: Calibre, Munitions, Etat, Accessoires
- Nourriture: Ouvert(oui/non), Temperature stockage, Type conservation, Peremption en jours
- Medicament: Dosage, Forme, Conservation, Peremption
- Vetement: Taille, Matiere, Tache, Lavable, Odeur, Protection
- Outil: Materiau, Etat, Fonction

[NOTES]
(Conseils au joueur sur son build, forces et faiblesses)`;

  document.getElementById('charPromptDisplay').textContent = prompt;
  document.getElementById('creationStep1').style.display = 'none';
  document.getElementById('creationStep2').style.display = 'block';
}

function copyCharPrompt() {
  const text = document.getElementById('charPromptDisplay').textContent;
  const btn = document.querySelector('#creationStep2 .btn');
  navigator.clipboard.writeText(text).then(() => {
    if (btn) {
      const originalText = btn.textContent;
      btn.textContent = '✓ Copié !';
      setTimeout(() => btn.textContent = originalText, 2000);
    }
  });
}

function backToStep1() {
  document.getElementById('creationStep1').style.display = 'block';
  document.getElementById('creationStep2').style.display = 'none';
  document.getElementById('creationStep3').style.display = 'none';
}

function backToStep2() {
  document.getElementById('creationStep2').style.display = 'block';
  document.getElementById('creationStep3').style.display = 'none';
}

function parseCharAIResponse() {
  const raw = document.getElementById('charAIResponse').value;
  if (!raw.trim()) { alert("Colle d'abord la réponse de l'IA !"); return; }

  const persoText = extractSection(raw, 'PERSONNAGE');
  const competencesText = extractSection(raw, 'COMPETENCES');
  const corpsText = extractSection(raw, 'CORPS');
  const equipText = extractSection(raw, 'EQUIPEMENT');

  // Parse personnage
  const perso = {};
  if (persoText) {
    persoText.split('\n').forEach(line => {
      const m = line.match(/^([A-Za-z\s_]+)[:=]\s*(.+)$/);
      if (m) {
        const key = m[1].trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '_');
        perso[key] = m[2].trim();
      }
    });
  }

  // Parse compétences (déduites par l'IA)
  const skills = {};
  const skillKeys = ['combat','survie','medecine','furtivite','reparation','negociation','tir','athletisme'];
  if (competencesText) {
    competencesText.split('\n').forEach(line => {
      const m = line.match(/^([a-z_]+)[:=]\s*(\d+)/i);
      if (m) {
        const key = m[1].trim().toLowerCase();
        const val = parseInt(m[2]);
        if (skillKeys.includes(key) && !isNaN(val)) {
          skills[key] = Math.max(0, Math.min(100, val));
        }
      }
    });
  }
  skillKeys.forEach(k => { if (!skills[k]) skills[k] = 10; });

  // Parse traits
  let traits = [];
  if (perso.traits) {
    traits = perso.traits.split(/[,|]/).map(t => t.trim()).filter(t => t);
  }

  // Parse corps
  const body = {};
  BODY_PARTS.forEach(p => { body[p] = { status:'healthy', severity:0, description:'' }; });
  if (corpsText) {
    corpsText.split('\n').forEach(line => {
      const m = line.match(/^([a-z_]+)[:=]\s*(.+)$/i);
      if (m) {
        const part = m[1].trim().toLowerCase();
        const val = m[2].trim();
        if (BODY_PARTS.includes(part)) {
          const status = val.split(/[\s|]/)[0].toLowerCase();
          const desc = val.includes('(') ? val.substring(val.indexOf('(')+1, val.indexOf(')')) : '';
          body[part] = { status, severity: status==='critical'?3:status==='injured'?2:status==='hurt'?1:0, description: desc };
        }
      }
    });
  }

  // Parse équipement
  const items = [];
  if (equipText) {
    equipText.split('\n').forEach(line => {
      const parsed = parseLootLine(line);
      if (parsed && parsed.action === 'add') {
        items.push(parsed.item);
      }
    });
  }

  tempCharState = {
    name: perso.nom || perso.name || document.getElementById('charName').value.trim() || 'Inconnu',
    nickname: perso.surnom || '',
    age: parseInt(perso.age) || parseInt(document.getElementById('charAge').value) || 30,
    height: parseInt(perso.taille) || parseInt(document.getElementById('charHeight').value) || 175,
    weight: parseFloat(perso.poids) || parseFloat(document.getElementById('charWeight').value) || 75,
    job: perso.metier || perso.job || document.getElementById('charJob').value.trim() || 'Survivant',
    trait: perso.trait || document.getElementById('charTrait').value.trim() || 'Adaptable',
    description: perso['description_physique'] || '',
    story: perso['histoire_breve'] || '',
    backstory: perso.backstory || perso['histoire_breve'] || '',
    skills: skills,
    traits: traits,
    body: body,
    items: items,
    gearRaw: document.getElementById('charGear').value.split(',').map(s => s.trim()).filter(s => s)
  };

  renderCharPreview();
  document.getElementById('creationStep2').style.display = 'none';
  document.getElementById('creationStep3').style.display = 'block';
}

function renderCharPreview() {
  const s = tempCharState;
  let html = '<div class="game-grid two-col">';
  html += '<div>';
  html += '<div style="font-size:1.2rem;color:var(--accent);margin-bottom:8px;font-family:Roboto Mono;">' + s.name + (s.nickname ? ' "' + s.nickname + '"' : '') + '</div>';
  html += '<div style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:4px;">' + s.age + ' ans | ' + s.height + 'cm | ' + s.weight + 'kg</div>';
  html += '<div style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:4px;">' + s.job + ' | ' + s.trait + '</div>';
  if (s.description) html += '<div style="font-size:0.8rem;color:#aaa;margin-top:8px;font-style:italic;">' + s.description + '</div>';
  if (s.backstory) html += '<div style="font-size:0.8rem;color:#888;margin-top:6px;">' + s.backstory + '</div>';
  if (s.traits && s.traits.length) {
    html += '<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;">';
    s.traits.forEach(t => {
      html += '<span style="padding:3px 10px;background:rgba(255,255,255,0.04);border:1px solid var(--border);border-radius:4px;font-size:0.7rem;color:var(--text-secondary);">' + t + '</span>';
    });
    html += '</div>';
  }
  html += '</div>';
  html += '<div>';
  html += '<div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:6px;text-transform:uppercase;letter-spacing:1px;">Corps</div>';
  html += HUDBody.render(s.body, 'preview');
  html += '</div>';
  html += '</div>';

  // Mini aperçu des compétences
  if (s.skills) {
    html += '<div style="margin-top:15px;padding-top:12px;border-top:1px solid var(--border);">';
    html += '<div style="font-size:0.75rem;color:var(--text-secondary);text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;">Compétences déduites</div>';
    html += '<div class="game-grid two-col" style="gap:8px;">';
    const skillLabels = {combat:'Combat',survie:'Survie',medecine:'Médecine',furtivite:'Furtivité',reparation:'Réparation',negociation:'Négociation',tir:'Tir',athletisme:'Athlétisme'};
    Object.entries(s.skills).forEach(([k,v]) => {
      const color = v >= 70 ? 'var(--safe)' : v >= 40 ? 'var(--caution)' : 'var(--alert)';
      html += '<div style="display:flex;align-items:center;gap:8px;font-size:0.75rem;">';
      html += '<span style="width:80px;color:var(--text-secondary);">' + (skillLabels[k] || k) + '</span>';
      html += '<div style="flex:1;height:5px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden;"><div style="width:' + v + '%;height:100%;background:' + color + ';border-radius:3px;"></div></div>';
      html += '<span style="width:24px;text-align:right;font-family:Roboto Mono;">' + v + '</span>';
      html += '</div>';
    });
    html += '</div></div>';
  }

  document.getElementById('charPreview').innerHTML = html;

  let invHtml = '<div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:6px;text-transform:uppercase;letter-spacing:1px;">Équipement (' + s.items.length + ' objets)</div>';
  s.items.forEach(item => {
    invHtml += '<div class="item-detail-card">';
    invHtml += '<div class="item-header"><span class="item-name">' + item.name + '</span><span class="item-type">' + item.type + '</span></div>';
    if (item.brand) invHtml += '<div class="item-detail-row"><span class="label">Marque</span><span class="value">' + item.brand + '</span></div>';
    if (item.color) invHtml += '<div class="item-detail-row"><span class="label">Couleur</span><span class="value">' + item.color + '</span></div>';
    invHtml += '<div class="item-detail-row"><span class="label">Usage</span><span class="value">' + item.usage + '%</span></div>';
    invHtml += '<div class="item-detail-row"><span class="label">Poids</span><span class="value">' + (item.weight || 0.5).toFixed(1) + 'kg x' + (item.quantity || 1) + '</span></div>';
    if (item.peremption) invHtml += '<div class="item-detail-row"><span class="label">Péremption</span><span class="value" style="color:var(--caution)">' + item.peremption + '</span></div>';
    if (item.details) invHtml += '<div style="margin-top:6px;font-size:0.75rem;color:#888;">' + item.details.replace(/\|/g, ' | ') + '</div>';
    invHtml += '</div>';
  });
  document.getElementById('charInventoryPreview').innerHTML = invHtml;
}

function finalizeCharacter() {
  if (!tempCharState) { alert("Génère d'abord les détails avec l'IA !"); return; }

  const scenario = document.getElementById('startScenario').value;
  const startHour = parseInt(document.getElementById('startHour').value) || 6;
  const scenarioMap = {hospital:0, camp:14, cdc:30, farm:60, prison:90, woodbury:120, road:150, terminus:180, alexandria:210, sanctuary:240};
  const startDay = scenarioMap[scenario] || 0;
  const canon = getCanonEvent(startDay);

  gameState.character = {
    name: tempCharState.name,
    nickname: tempCharState.nickname || '',
    job: tempCharState.job,
    trait: tempCharState.trait,
    strength: 5,
    gear: tempCharState.gearRaw,
    age: tempCharState.age,
    height: tempCharState.height,
    weight: tempCharState.weight,
    description: tempCharState.description,
    story: tempCharState.story,
    backstory: tempCharState.backstory || '',
    skills: tempCharState.skills || {},
    traits: tempCharState.traits || []
  };
  gameState.body = tempCharState.body;
  gameState.scenario = scenario;
  gameState.day = startDay;
  gameState.hour = startHour;
  gameState.minute = 0;
  gameState.currentLocation = canon ? canon.locName : 'Zone inconnue';
  gameState.locationMeta = canon ? canon.desc : 'Position non déterminée';
  gameState.weather = canon ? canon.weather : 'Inconnue';
  gameState.season = canon ? canon.season : 'Été';
  gameState.canonEvent = canon ? canon.canonEvent : '';
  gameState.inventory.items = tempCharState.items;
  gameState.timelineIndex = TWD_TIMELINE.findIndex(e => e.day === startDay);
  if (gameState.timelineIndex < 0) gameState.timelineIndex = 0;

  if (tempCharState.items.some(i => /revolver|pistolet|fusil|gun|carabine|shotgun/i.test(i.name))) {
    gameState.inventory.ammo = 6;
  }

  document.getElementById('charCreation').style.display = 'none';
  document.getElementById('gameArea').style.display = 'block';

  applyTheme();
  updateHUD();
}
