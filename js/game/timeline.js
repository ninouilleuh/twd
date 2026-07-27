// ==================== TIMELINE DISPLAY ====================

function showTimeline() {
  const content = document.getElementById('timelineContent');
  content.innerHTML = '<p style="color:var(--text-secondary);margin-bottom:15px;font-size:0.85rem;">Ligne du temps canon de la série TV. Le joueur est actuellement au <strong>Jour ' + gameState.day + '</strong>.</p>';

  TWD_TIMELINE.forEach(ev => {
    const div = document.createElement('div');
    div.className = 'timeline-entry';
    if (ev.day < gameState.day) div.classList.add('past');
    else if (ev.day === gameState.day) div.classList.add('active');
    else div.classList.add('future');

    div.innerHTML = '<strong style="color:' + (ev.day === gameState.day ? 'var(--info)' : 'inherit') + '">J' + ev.day + ' - ' + ev.title + '</strong><br>' +
      '<span style="font-size:0.8rem;color:var(--text-secondary)">📍 ' + ev.locName + ' | ' + ev.canonEvent + '</span>';
    content.appendChild(div);
  });

  document.getElementById('timelineModal').classList.add('active');
}

function closeTimeline() { document.getElementById('timelineModal').classList.remove('active'); }
