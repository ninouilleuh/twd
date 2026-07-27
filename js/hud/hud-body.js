// ==================== HUD BODY MODULE ====================
// Responsible for: body SVG rendering, injury visualization

const HUDBody = {
  update() {
    this.render(gameState.body, 'bodyDisplay');
  },

  render(bodyData, containerId) {
    const b = bodyData || gameState.body || {};
    const getCls = (part) => {
      const st = (b[part] || {}).status || 'healthy';
      return 'body-part ' + st;
    };

    const svg = `<svg viewBox="0 0 120 280" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="25" rx="18" ry="22" class="${getCls('tete')}" stroke-width="1.5"/>
      <text x="60" y="28" class="body-label">Tête</text>
      <rect x="54" y="46" width="12" height="8" fill="rgba(100,100,100,0.2)" stroke="rgba(100,100,100,0.3)" stroke-width="1"/>
      <path d="M 40 54 L 80 54 L 85 130 L 35 130 Z" class="${getCls('torse')}" stroke-width="1.5"/>
      <text x="60" y="95" class="body-label">Torse</text>
      <path d="M 38 58 L 20 75 L 15 110" class="${getCls('bras_gauche')}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <text x="12" y="85" class="body-label">BG</text>
      <path d="M 82 58 L 100 75 L 105 110" class="${getCls('bras_droit')}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <text x="100" y="85" class="body-label">BD</text>
      <circle cx="14" cy="115" r="6" class="${getCls('main_gauche')}" stroke-width="1.5"/>
      <text x="14" y="118" class="body-label" style="font-size:5px">MG</text>
      <circle cx="106" cy="115" r="6" class="${getCls('main_droite')}" stroke-width="1.5"/>
      <text x="106" y="118" class="body-label" style="font-size:5px">MD</text>
      <path d="M 42 128 L 35 200 L 32 240" class="${getCls('jambe_gauche')}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <text x="28" y="180" class="body-label">JG</text>
      <path d="M 78 128 L 85 200 L 88 240" class="${getCls('jambe_droite')}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <text x="92" y="180" class="body-label">JD</text>
      <ellipse cx="30" cy="248" rx="10" ry="5" class="${getCls('pied_gauche')}" stroke-width="1.5"/>
      <text x="30" y="251" class="body-label" style="font-size:5px">PG</text>
      <ellipse cx="90" cy="248" rx="10" ry="5" class="${getCls('pied_droit')}" stroke-width="1.5"/>
      <text x="90" y="251" class="body-label" style="font-size:5px">PD</text>
    </svg>`;

    if (containerId === 'preview') {
      return '<div class="body-svg-container">' + svg + '</div>';
    }
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = '<div class="body-svg-container">' + svg + '</div>';
  }
};
