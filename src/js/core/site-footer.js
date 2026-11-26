/* Neural Quest — site-footer.js
   Fills the empty <footer class="site-footer" id="site-footer"></footer> tag
   every page leaves in place, with one shared preamble (brand, links,
   disclaimer) followed by that page's own extra sentence — so the required
   links and disclaimer can never drift out of sync across pages, without a
   build step or server-side include.

   `prefix` handles pages one directory deep (the lessons/ pages): pass '../'
   there so the footer's links resolve correctly instead of looking for
   about.html inside lessons/. */

const NQFooter = {
  init(extraLine, prefix) {
    const el = document.getElementById('site-footer');
    if (!el) return;
    const p = prefix || '';
    el.innerHTML = `
      <div class="site-footer-top">
        <div class="site-footer-brand">
          <span class="dot"></span> Neural Quest
          <p>Learn AI by watching it learn.</p>
        </div>
        <div class="site-footer-links">
          <a href="${p}research.html">Research</a>
          <a href="${p}safety-privacy.html">Privacy</a>
          <a href="${p}settings.html#reading">Accessibility</a>
          <a href="${p}about.html">Credits</a>
          <a href="${p}eysc.html">EYSC</a>
          <a href="${p}index.html?judge=1" title="A compact overview for judges, teachers, and exhibitions">Exhibition Mode</a>
        </div>
      </div>
      <div class="site-footer-bottom">
        <p>Student project, Applied Technology School — not a certified educational or commercial product.</p>
        ${extraLine ? `<p>${extraLine}</p>` : ''}
      </div>
    `;
  },
};
