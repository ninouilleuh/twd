// ==================== LOOT PARSER ====================
function parseLootLine(line) {
  line = line.trim();
  if (!line) return null;

  // Add new item: + Nom | Type:xxx | Marque:xxx | ...
  if (line.startsWith('+')) {
    const content = line.substring(1).trim();
    const parts = content.split('|').map(p => p.trim());
    const name = parts[0];
    const obj = {
      name, type: 'divers', brand: '', color: '', usage: 100, weight: 0.5,
      quantity: 1, maxQuantity: 1, details: '', peremption: '', raw: line
    };

    for (let i = 1; i < parts.length; i++) {
      const part = parts[i];
      const colonIdx = part.indexOf(':');
      if (colonIdx === -1) continue;
      const key = part.substring(0, colonIdx).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const val = part.substring(colonIdx + 1).trim();

      if (key === 'type') obj.type = val;
      else if (key === 'marque') obj.brand = val;
      else if (key === 'couleur') obj.color = val;
      else if (key === 'usage') obj.usage = parseInt(val.replace('%','').trim()) || 100;
      else if (key === 'poids') {
        const m = val.match(/([\d.,]+)/);
        obj.weight = m ? parseFloat(m[1].replace(',','.')) : 0.5;
      }
      else if (key === 'quantite') obj.quantity = parseFloat(val.replace(',','.')) || 1;
      else if (key === 'quantitemax') obj.maxQuantity = parseFloat(val.replace(',','.')) || obj.quantity || 1;
      else if (key === 'peremption' || key === 'expiration') obj.peremption = val;
      else {
        obj.details += (obj.details ? ' | ' : '') + part;
      }
    }
    return { action: 'add', item: obj };
  }

  // Remove item: - Nom
  if (line.startsWith('-')) {
    return { action: 'remove', name: line.substring(1).trim() };
  }

  // Modify quantity: ~ Nom | Quantite:+/-X
  if (line.startsWith('~')) {
    const content = line.substring(1).trim();
    const pipeIdx = content.indexOf('|');
    if (pipeIdx === -1) return null;
    const name = content.substring(0, pipeIdx).trim();
    const modPart = content.substring(pipeIdx + 1).trim();
    const m = modPart.match(/quantite[:=]\s*([+-]?[\d.,]+)/i);
    if (m) {
      return { action: 'modify', name, delta: parseFloat(m[1].replace(',','.')) };
    }
  }

  return null;
}

// ==================== APPLY LOOT TO INVENTORY ====================
function applyLoot(lootText) {
  if (!lootText) return;
  normalizeInventory();

  lootText.split('\n').forEach(line => {
    const parsed = parseLootLine(line);
    if (!parsed) return;

    if (parsed.action === 'add') {
      const existingIdx = gameState.inventory.items.findIndex(
        i => i.name.toLowerCase() === parsed.item.name.toLowerCase()
      );
      if (existingIdx >= 0) {
        gameState.inventory.items[existingIdx] = parsed.item;
      } else {
        gameState.inventory.items.push(parsed.item);
      }
      // Check for ammo in item name
      const ammoM = parsed.item.name.match(/(\d+)\s*(munitions|balles|cartouches)/i);
      if (ammoM) gameState.inventory.ammo += parseInt(ammoM[1]);
    } 
    else if (parsed.action === 'remove') {
      gameState.inventory.items = gameState.inventory.items.filter(
        i => i.name.toLowerCase() !== parsed.name.toLowerCase()
      );
    } 
    else if (parsed.action === 'modify') {
      const idx = gameState.inventory.items.findIndex(
        i => i.name.toLowerCase() === parsed.name.toLowerCase()
      );
      if (idx >= 0) {
        const item = gameState.inventory.items[idx];
        item.quantity = (item.quantity || 1) + parsed.delta;
        if (item.quantity <= 0) {
          gameState.inventory.items.splice(idx, 1);
        }
      }
    }
  });
}
