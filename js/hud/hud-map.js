// ==================== HUD MAP MODULE ====================
// Responsible for: mini-map rendering, player position

const HUDMap = {
  update() {
    this.render();
  },

  render() {
    const container = document.getElementById('miniMap');
    if (!container) return;

    const currentLoc = (gameState.currentLocation || '').toLowerCase();
    const currentDay = gameState.day;

    // Find active node
    let activeNode = null;
    for (const node of MAP_NODES) {
      if (currentLoc.includes(node.label.toLowerCase()) || currentLoc.includes(node.id)) {
        activeNode = node.id;
        break;
      }
    }
    if (!activeNode) {
      const canon = getCanonEvent(currentDay);
      if (canon) {
        for (const node of MAP_NODES) {
          if (canon.location === node.loc || canon.locName.toLowerCase().includes(node.label.toLowerCase())) {
            activeNode = node.id;
            break;
          }
        }
      }
    }

    let svg = '<svg viewBox="0 0 1000 450" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect width="1000" height="450" fill="rgba(0,0,0,0.2)" rx="6"/>';

    // Draw paths
    MAP_PATHS.forEach(path => {
      const n1 = MAP_NODES.find(n => n.id === path[0]);
      const n2 = MAP_NODES.find(n => n.id === path[1]);
      if (n1 && n2) {
        const isActive = activeNode && (path[0] === activeNode || path[1] === activeNode);
        svg += '<line x1="' + n1.x + '" y1="' + n1.y + '" x2="' + n2.x + '" y2="' + n2.y + '" class="map-path' + (isActive ? ' active' : '') + '"/>';
      }
    });

    // Draw nodes
    MAP_NODES.forEach(node => {
      if (!node.label) return;
      const isActive = node.id === activeNode;
      svg += '<g class="map-node ' + (isActive ? 'active' : 'past') + '">';
      svg += '<circle cx="' + node.x + '" cy="' + node.y + '" r="' + (isActive ? '8' : '5') + '" fill="' + (isActive ? 'var(--info)' : '#555') + '" stroke="' + (isActive ? 'var(--info)' : '#444') + '" stroke-width="' + (isActive ? '3' : '1') + '"/>';
      svg += '<text x="' + node.x + '" y="' + (node.y + 18) + '" class="map-label">' + node.label + '</text>';
      svg += '</g>';
    });

    // Player marker
    if (activeNode) {
      const node = MAP_NODES.find(n => n.id === activeNode);
      if (node) {
        svg += '<circle cx="' + node.x + '" cy="' + node.y + '" r="12" fill="none" stroke="var(--blood)" stroke-width="2" opacity="0.8">';
        svg += '<animate attributeName="r" values="12;14;12" dur="2s" repeatCount="indefinite"/>';
        svg += '<animate attributeName="opacity" values="0.8;0.4;0.8" dur="2s" repeatCount="indefinite"/>';
        svg += '</circle>';
      }
    }

    svg += '</svg>';
    container.innerHTML = '<div class="map-container">' + svg + '</div>';
  }
};
