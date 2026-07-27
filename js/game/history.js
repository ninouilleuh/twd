// ==================== HISTORY / JOURNAL ====================

function showHistory() {
  const content = document.getElementById('historyContent');
  if (gameState.history.length === 0) {
    content.innerHTML = '<p style="color:#888;text-align:center;">Aucun tour enregistré.</p>';
  } else {
    content.innerHTML = gameState.history.map(h =>
      '<div class="log-entry tour">' +
      '<div class="log-time">Tour ' + h.tour + ' - J' + h.day + ' ' + formatTime(h.hour, h.minute) + ' - 📍 ' + (h.location || '?') + '</div>' +
      '<div style="margin-bottom:8px;"><strong>Action:</strong> ' + h.action + '</div>' +
      '<div style="color:#bbb;">' + h.summary + '</div>' +
      '<div style="margin-top:8px;font-size:0.8rem;color:#777;font-family:"Roboto Mono",monospace;">' +
      'S:' + h.stats.sante + ' E:' + h.stats.stamina + ' M:' + h.stats.mental + ' | Charge:' + h.weight + 'kg (' + h.encumbrance + ')' +
      '</div>' +
      (h.canonInfluence ? '<div style="margin-top:6px;font-size:0.8rem;color:var(--info);">🎬 ' + h.canonInfluence + '</div>' : '') +
      '</div>'
    ).reverse().join('');
  }
  document.getElementById('historyModal').classList.add('active');
}

function closeHistory() { document.getElementById('historyModal').classList.remove('active'); }
