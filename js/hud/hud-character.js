// ==================== HUD CHARACTER MODULE ====================
// Fiche perso : nom, âge, taille, poids, métier, compétences, passé, traits

const HUDCharacter = {
  update() {
    this.renderSheet();
  },

  renderSheet() {
    const container = document.getElementById('characterSheet');
    if (!container) return;

    const c = gameState.character || {};

    container.innerHTML = `
      <div class="char-sheet">
        <!-- Identité -->
        <div class="char-section">
          <div class="char-field">
            <span class="char-label">Nom</span>
            <span class="char-value">${c.name || 'Inconnu'}</span>
          </div>
          <div class="char-field">
            <span class="char-label">Surnom</span>
            <span class="char-value">${c.nickname || '—'}</span>
          </div>
          <div class="char-field">
            <span class="char-label">Âge</span>
            <span class="char-value">${c.age || '?'} ans</span>
          </div>
          <div class="char-field">
            <span class="char-label">Taille</span>
            <span class="char-value">${c.height || '?'} cm</span>
          </div>
          <div class="char-field">
            <span class="char-label">Poids</span>
            <span class="char-value">${c.weight || '?'} kg</span>
          </div>
          <div class="char-field">
            <span class="char-label">Métier (avant)</span>
            <span class="char-value">${c.job || 'Inconnu'}</span>
          </div>
        </div>

        <!-- Compétences -->
        <div class="char-section">
          <div class="hud-panel-title" style="margin:16px 0 10px 0;font-size:0.7rem;">Compétences</div>
          ${this.renderSkills(c.skills || {})}
        </div>

        <!-- Passé -->
        <div class="char-section">
          <div class="hud-panel-title" style="margin:16px 0 10px 0;font-size:0.7rem;">Passé</div>
          <div class="char-bio">${c.backstory || 'Aucun passé enregistré.'}</div>
        </div>

        <!-- Traits -->
        <div class="char-section">
          <div class="hud-panel-title" style="margin:16px 0 10px 0;font-size:0.7rem;">Traits</div>
          <div class="char-traits">${this.renderTraits(c.traits || [])}</div>
        </div>
      </div>
    `;
  },

  renderSkills(skills) {
    const skillList = [
      {key: 'combat',    label: 'Combat'},
      {key: 'survie',    label: 'Survie'},
      {key: 'medecine',  label: 'Médecine'},
      {key: 'furtivite', label: 'Furtivité'},
      {key: 'reparation',label: 'Réparation'},
      {key: 'negociation',label:'Négociation'},
      {key: 'tir',       label: 'Tir'},
      {key: 'athletisme',label: 'Athlétisme'},
    ];

    return skillList.map(s => {
      const val = Math.min(100, Math.max(0, skills[s.key] || 0));
      const color = val >= 70 ? 'var(--safe, #66cc66)' : val >= 40 ? 'var(--caution, #ffbb33)' : 'var(--alert, #ff4444)';
      return `
        <div class="char-skill">
          <span class="char-skill-name">${s.label}</span>
          <div class="char-skill-bar"><div class="char-skill-fill" style="width:${val}%;background:${color}"></div></div>
          <span class="char-skill-val">${val}</span>
        </div>
      `;
    }).join('');
  },

  renderTraits(traits) {
    if (!traits || !traits.length) {
      return '<span style="color:var(--text-secondary);font-size:0.75rem;font-style:italic;">Aucun trait particulier.</span>';
    }
    return traits.map(t => `<span class="char-trait">${t}</span>`).join('');
  }
};

// ==================== TABS HANDLER ====================
// À appeler une fois au chargement : initTabs()
function initTabs() {
  document.querySelectorAll('.hud-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.tab;
      if (!targetId) return;

      // Désactive tout
      document.querySelectorAll('.hud-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.hud-tab-content').forEach(c => c.classList.remove('active'));

      // Active le cliqué
      tab.classList.add('active');
      const target = document.getElementById(targetId);
      if (target) target.classList.add('active');
    });
  });
}
