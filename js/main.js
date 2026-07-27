// ==================== MAIN ENTRY POINT ====================
// This is the last script loaded. It initializes everything.

function saveGame() {
  exportSave();
  saveToLocal();
  alert('Partie sauvegardée !');
}

function loadGame() { document.getElementById('fileInput').click(); }

function handleFileLoad(event) {
  const file = event.target.files[0];
  if (!file) return;
  importSave(file, function(success) {
    if (success) {
      document.getElementById('charCreation').style.display = 'none';
      document.getElementById('gameArea').style.display = 'block';
      applyTheme();
      updateHUD();
      alert('Partie chargée !');
    } else {
      alert('Fichier invalide.');
    }
  });
}

// Auto-load on startup
document.addEventListener('DOMContentLoaded', function() {
  initTabs(); // ← AJOUTE CECI
  if (loadFromLocal()) {
    if (confirm('Une sauvegarde locale existe. La charger ?')) {
      document.getElementById('charCreation').style.display = 'none';
      document.getElementById('gameArea').style.display = 'block';
      applyTheme();
      updateHUD();
    }
  }
});

// Escape key closes modals
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeHistory(); closeTimeline(); }
});
