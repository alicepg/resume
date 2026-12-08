{
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Text may contain [link text](https://...) or [email](mailto:...)
  const fmt = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\[([^\]]+)\]\(((?:https?:|mailto:)[^)\s]+)\)/g, (m, t, u) =>
    `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);

  const ICONS = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z"/></svg>'
  };

  const entry = e => {
    const d = e.details && e.details.length;
    return `<article class="entry">
      <div class="head"><div><div class="etitle">${fmt(e.title)}</div>${e.subtitle ? `<div class="esub">${fmt(e.subtitle)}</div>` : ''}</div>${e.date ? `<span class="edate">${esc(e.date)}</span>` : ''}</div>
      ${e.text ? `<p class="etext">${fmt(e.text)}</p>` : ''}
      ${d ? `<button class="more" type="button" aria-expanded="false">Details</button><ul class="details" hidden>${e.details.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>` : ''}
    </article>`;
  };

  const group = g => `<div class="grp">${g.heading ? `<h3>${esc(g.heading)}</h3>` : ''}${g.note ? `<p class="gnote">${fmt(g.note)}</p>` : ''}${
    g.items ? `<ul class="items">${g.items.map(i => `<li>${fmt(i)}</li>`).join('')}</ul>` : (g.entries || []).map(entry).join('')
  }</div>`;

  const render = p => `<section class="page"><h2>${esc(p.heading || p.title)}</h2>${
    p.type === 'groups' ? (p.groups || []).map(group).join('') :
    p.type === 'entries' ? (p.entries || []).map(entry).join('') : (p.paragraphs || []).map(t => `<p>${fmt(t)}</p>`).join('')
  }</section>`;

  fetch('content.json', {cache: 'no-cache'}).then(r => r.json()).then(c => {
    const s = c.site, pages = c.pages;
    document.title = s.name;
    document.getElementById('name').textContent = s.name;
    document.getElementById('aff').innerHTML = s.affiliation.map(esc).join('<br>');
    document.getElementById('icons').innerHTML =
      (s.email ? `<a href="mailto:${esc(s.email)}" aria-label="Email">${ICONS.mail}</a>` : '') +
      (s.linkedin ? `<a href="${esc(s.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">${ICONS.linkedin}</a>` : '');
    document.getElementById('foot').innerHTML = `<span>${esc(s.footer || '')}</span><span class="flinks">${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ''}${s.linkedin ? `<a href="${esc(s.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}</span>`;
    const nav = document.getElementById('nav'), main = document.getElementById('main');
    nav.innerHTML = pages.map(p => `<a href="#${esc(p.id)}" data-id="${esc(p.id)}">${esc(p.title)}</a>`).join('');

    let current = null;
    const show = () => {
      let id = location.hash.slice(1);
      if (!pages.some(p => p.id === id)) id = pages[0].id;
      if (id === current) return;
      const first = current === null;
      current = id;
      main.innerHTML = render(pages.find(p => p.id === id));
      nav.querySelectorAll('a').forEach(a => a.dataset.id === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      if (!first) { window.scrollTo(0, 0); }
    };
    main.addEventListener('click', e => {
      const b = e.target.closest('.more');
      if (!b) return;
      const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      b.nextElementSibling.hidden = open;
    });
    window.addEventListener('hashchange', show);
    show();
  }).catch(() => {
    document.getElementById('main').innerHTML = '<p>The content could not be loaded. Check that content.json is in the same folder as index.html.</p>';
  });
}
