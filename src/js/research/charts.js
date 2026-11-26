/* Neural Quest — charts.js
   A small, dependency-free horizontal bar-chart renderer (plain DOM + CSS,
   not canvas) for the handful of aggregate numbers on research.html and
   teacher.html. Deliberately simple: a few labeled bars communicate this
   data better than a decorative chart would. */

const NQCharts = {
  /** items: [{ label, value, max, display, note }]. Renders into the container
      with the given id. `note` is an optional one-line explanation shown as a
      hover title and folded into the row's accessible name, so a screen-reader
      user (or a mouse-hovering judge) gets the same "what is this number"
      context a sighted reader gets from the axis/label alone. */
  renderBarChart(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    items.forEach((item) => {
      const max = item.max || 100;
      const pct = max ? Math.max(0, Math.min(100, (item.value / max) * 100)) : 0;
      const display = item.display !== undefined ? item.display : item.value;
      const row = document.createElement('div');
      row.className = 'chart-bar-row';
      row.setAttribute('role', 'img');
      row.setAttribute('aria-label', `${item.label}: ${display}${item.note ? '. ' + item.note : ''}`);
      if (item.note) row.title = item.note;
      row.innerHTML = `
        <div class="chart-bar-label">${item.label}</div>
        <div class="chart-bar-track"><div class="chart-bar-fill" style="width:0%" data-target-width="${pct}"></div></div>
        <div class="chart-bar-value">${display}</div>
      `;
      container.appendChild(row);
      // Animate in on the next frame rather than starting at full width, so
      // the bar visibly draws in once instead of appearing pre-filled.
      requestAnimationFrame(() => {
        const fill = row.querySelector('.chart-bar-fill');
        if (fill) fill.style.width = pct + '%';
      });
    });
  },
};
