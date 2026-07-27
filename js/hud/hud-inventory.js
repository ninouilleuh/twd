// ==================== HUD INVENTORY MODULE V2 ====================
// Fix: tooltip global en position:fixed pour éviter d'être coupé par overflow des tabs

const HUDInventory = {
  _tooltipEl: null,

  _getTooltipEl() {
    if (!this._tooltipEl) {
      const el = document.createElement('div');
      el.id = 'hud-inv-tooltip';
      el.className = 'inv-tooltip-global';
      el.style.display = 'none';
      document.body.appendChild(el);
      this._tooltipEl = el;
    }
    return this._tooltipEl;
  },

  update() {
    this.renderInventory();
    this.renderWeight();
    this.renderQuickInfo();
  },

  renderInventory() {
    const inv = document.getElementById('inventoryDisplay');
    if (!inv) return;
    inv.innerHTML = '';

    gameState.inventory.items.forEach((item, idx) => {
      const tag = document.createElement('div');
      tag.className = 'inv-tag';
      const type = (item.type || 'divers').toLowerCase();
      if (type === 'arme' || /couteau|hache|bat|fusil|pistolet|arme|machette|gun|ak|m4|shotgun|carabine|arbalète|arc|barre|marteau|gourdin/i.test(item.name)) tag.classList.add('weapon');
      else if (type === 'nourriture' || /conserve|pain|fruit|viande|riz|chocolat|noix|rations|eau|boisson/i.test(item.name)) tag.classList.add('food');
      else if (type === 'medicament' || /bandage|medic|kit|soin|antibio|morphine|désinfectant|pansement|seringue/i.test(item.name)) tag.classList.add('med');

      const w = item.weight || getItemWeight(item);
      const usage = item.usage !== undefined ? item.usage : 100;
      const usageColor = usage > 70 ? '#66cc66' : usage > 30 ? '#ffbb33' : '#ff4444';
      const qty = item.quantity || 1;
      const maxQty = item.maxQuantity || qty;

      tag.innerHTML = item.name + ' <span class="qty">' + qty + '/' + maxQty + '</span>' +
        '<span class="weight">' + w.toFixed(1) + 'kg</span>' +
        '<span class="usage" style="color:' + usageColor + '">(' + usage + '%)</span>';

      // Tooltip HTML (pas injecté dans le DOM de l'item)
      let tipHtml = '<div style="margin-bottom:6px;"><strong style="color:var(--accent);">' + item.name + '</strong></div>';
      if (item.brand) tipHtml += '<div>Marque: ' + item.brand + '</div>';
      if (item.color) tipHtml += '<div>Couleur: ' + item.color + '</div>';
      tipHtml += '<div>Usage: <span style="color:' + usageColor + '">' + usage + '%</span></div>';
      tipHtml += '<div>Quantité: ' + qty + '/' + maxQty + '</div>';
      tipHtml += '<div>Poids unitaire: ' + w.toFixed(1) + 'kg (total: ' + (w * qty).toFixed(1) + 'kg)</div>';
      tipHtml += '<div>Type: ' + (item.type || 'divers') + '</div>';
      if (item.peremption) tipHtml += '<div style="color:var(--caution);margin-top:4px;">Péremption: ' + item.peremption + '</div>';
      if (item.details) tipHtml += '<div style="margin-top:6px;padding-top:6px;border-top:1px solid var(--border);color:var(--text-secondary);font-size:0.75rem;">' + item.details.replace(/\|/g, '<br>') + '</div>';

      // Events tooltip global
      tag.addEventListener('mouseenter', (e) => {
        const tt = this._getTooltipEl();
        tt.innerHTML = tipHtml;
        tt.style.display = 'block';
        this._positionTooltip(tag);
      });
      tag.addEventListener('mouseleave', () => {
        this._getTooltipEl().style.display = 'none';
      });
      tag.addEventListener('mousemove', () => {
        this._positionTooltip(tag);
      });

      inv.appendChild(tag);
    });
  },

  _positionTooltip(targetEl) {
    const tt = this._getTooltipEl();
    const rect = targetEl.getBoundingClientRect();
    const ttRect = tt.getBoundingClientRect();
    const pad = 10;

    // Par défaut: à gauche de l'item
    let left = rect.left - ttRect.width - pad;
    let top = rect.top;

    // Si pas assez de place à gauche, mettre à droite
    if (left < pad) {
      left = rect.right + pad;
    }
    // Si dépasse à droite, mettre au-dessus
    if (left + ttRect.width > window.innerWidth - pad) {
      left = rect.left;
      top = rect.top - ttRect.height - pad;
    }
    // Si dépasse en haut, mettre en dessous
    if (top < pad) {
      top = rect.bottom + pad;
    }

    tt.style.left = left + 'px';
    tt.style.top = top + 'px';
  },

  renderWeight() {
    const baseWeight = gameState.character.weight || 75;
    let weightMod = 0;
    if (gameState.stats.faim < 20) weightMod -= 2;
    if (gameState.stats.faim < 10) weightMod -= 3;
    if (gameState.stats.soif < 15) weightMod -= 1;
    if (gameState.hungerDays > 3) weightMod -= Math.floor(gameState.hungerDays / 3) * 2;
    const currentBodyWeight = Math.max(40, baseWeight + weightMod);

    const bwEl = document.getElementById('bodyWeightDisplay');
    if (bwEl) {
      bwEl.textContent = currentBodyWeight + 'kg';
      bwEl.style.color = weightMod < -8 ? 'var(--alert)' : weightMod < -4 ? 'var(--caution)' : 'var(--text-primary)';
    }

    const tw = calcWeight();
    const cap = calcCapacity();
    const enc = getEncLevel(tw, cap);
    const eff = getEncEffects(enc.level);
    gameState.encumbrance = {current: tw, max: cap, level: enc.level};

    const wDisplay = document.getElementById('weightDisplay');
    if (wDisplay) { wDisplay.textContent = tw.toFixed(1) + ' kg'; wDisplay.style.color = enc.color; }

    const capDisplay = document.getElementById('capacityDisplay');
    if (capDisplay) capDisplay.textContent = cap;

    const encText = document.getElementById('encumbranceText');
    if (encText) { encText.textContent = enc.name; encText.style.color = enc.color; }

    const wpct = Math.min(100, (tw / cap) * 100);
    const wb = document.getElementById('weightBar');
    if (wb) { wb.style.width = wpct + '%'; wb.style.background = enc.color; }

    const ebox = document.getElementById('encumbranceBox');
    if (ebox) {
      ebox.className = 'encumbrance-box ' + enc.cls;
      const title = document.getElementById('encumbranceTitle');
      const desc = document.getElementById('encumbranceDesc');
      if (title) title.textContent = eff.t;
      if (desc) desc.textContent = eff.d;
    }
  },

  renderQuickInfo() {
    const ammoEl = document.getElementById('ammoDisplay');
    const groupEl = document.getElementById('groupDisplay');
    if (ammoEl) ammoEl.textContent = gameState.inventory.ammo;
    if (groupEl) groupEl.textContent = gameState.group.length > 0 ? gameState.group.join(', ') : 'Seul';
  }
};
