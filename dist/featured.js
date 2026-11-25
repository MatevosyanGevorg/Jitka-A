(() => {
  'use strict';

  const section = document.querySelector('#featured');
  const body = section?.querySelector('.featured-body');
  const works = window.ARTWORKS || [];
  if (!body || !works.length) return;

  // These motifs are named in the artist's titles. Each preview opens the same
  // catalogue record and viewer as its counterpart in Selected works.
  const motifs = [
    { key: 'orchids', title: 'Orchids', match: /\borchids?\b/i, first: ['orchid', 'blue-orchid'] },
    { key: 'roses', title: 'Roses', match: /\broses?\b/i, first: ['wild-roses', 'white-roses'] },
    { key: 'poppies', title: 'Poppies', match: /\bpopp(?:y|ies)\b/i, first: ['poppy'] },
    { key: 'botanicals', title: 'Botanical studies', match: /\bherbal\b/i, first: ['herbal'] },
    { key: 'gardens', title: 'Frosted gardens', match: /\bfrosted garden\b/i, first: [] },
    { key: 'landscapes', title: 'Landscapes', match: /\blandscape\b/i, first: ['horizontal-landscape'] }
  ];

  function choosePaintings(motif) {
    const matches = works.filter(work => work.src && motif.match.test(work.title));
    const examples = motif.first.map(id => matches.find(work => work.id === id)).filter(Boolean);
    // Distinct titles and years make more useful visual comparisons when a
    // series contains many separately catalogued paintings with the same name.
    const byYear = [...matches].sort((a, b) => (a.year || 0) - (b.year || 0));
    for (const work of byYear) {
      if (examples.length === 3) break;
      if (!examples.some(example => example.title.toLowerCase() === work.title.toLowerCase())) examples.push(work);
    }
    for (const work of byYear) {
      if (examples.length === 3) break;
      if (!examples.includes(work)) examples.push(work);
    }
    return examples;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function image(work) {
    const img = document.createElement('img');
    img.alt = '';
    img.width = work.width;
    img.height = work.height;
    img.decoding = 'async';
    img.loading = 'lazy';
    return img;
  }

  const groups = motifs.map(motif => ({ ...motif, examples: choosePaintings(motif) }))
    .filter(motif => motif.examples.length);
  if (!groups.length) return;

  const list = element('div', 'featured-list');
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Painting motifs');
  list.setAttribute('aria-orientation', 'vertical');
  const stage = element('div', 'featured-stage');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const heading = section.querySelector('#featured-heading');
  const header = element('div', 'featured-heading');
  const control = element('button', 'featured-playback');
  control.type = 'button';
  const controlLabel = element('span', 'featured-playback-label');
  const controlIcon = element('span', 'featured-playback-icon');
  controlIcon.setAttribute('aria-hidden', 'true');
  controlIcon.innerHTML = '<svg class="icon"><use href="#i-pause"></use></svg>';
  control.append(controlLabel, controlIcon);
  heading.before(header);
  header.append(heading, control);
  control.hidden = groups.length < 2;

  let current = -1;
  let playing = !reducedMotion.matches && finePointer.matches;
  let onScreen = false;
  let hovered = false;
  let timer;

  function schedule(delay = 3000) {
    window.clearTimeout(timer);
    if (!playing || groups.length < 2 || !onScreen || document.hidden || hovered || body.contains(document.activeElement)) return;
    timer = window.setTimeout(() => {
      activate((current + 1) % groups.length);
      schedule();
    }, delay);
  }

  function setPlaying(value) {
    playing = value;
    const label = value ? 'Pause preview' : 'Play preview';
    controlLabel.textContent = label;
    control.setAttribute('aria-label', label);
    controlIcon.querySelector('use').setAttribute('href', value ? '#i-pause' : '#i-play');
    schedule();
  }

  function activate(index) {
    if (index === current) return;
    current = index;
    groups.forEach((group, i) => {
      const active = i === index;
      group.tab.setAttribute('aria-selected', String(active));
      group.tab.tabIndex = active ? 0 : -1;
      group.panel.inert = !active;
      group.panel.setAttribute('aria-hidden', String(!active));
      if (active && !group.loaded) {
        group.examples.forEach((work, slot) => {
          const img = group.images[slot];
          img.src = work.thumb || work.src;
        });
        group.loaded = true;
      }
    });
  }

  groups.forEach((group, i) => {
    const tab = element('button', 'featured-tab');
    tab.type = 'button';
    tab.id = 'motif-' + group.key;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'preview-' + group.key);
    const swatch = element('span', 'featured-swatch');
    swatch.setAttribute('aria-hidden', 'true');
    const thumb = image(group.examples[0]);
    thumb.src = group.examples[0].thumb || group.examples[0].src;
    swatch.append(thumb);
    tab.append(swatch, element('span', 'featured-name', group.title));
    tab.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && finePointer.matches) activate(i);
    });
    tab.addEventListener('focus', () => activate(i));
    tab.addEventListener('click', () => {
      activate(i);
      setPlaying(false);
    });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown') next = (i + 1) % groups.length;
      if (event.key === 'ArrowUp') next = (i - 1 + groups.length) % groups.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = groups.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      groups[next].tab.focus();
    });
    group.tab = tab;
    list.append(tab);

    const panel = element('div', 'featured-panel');
    panel.id = 'preview-' + group.key;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    group.panel = panel;
    group.images = [];
    group.examples.forEach(work => {
      const card = element('button', 'featured-art');
      card.type = 'button';
      card.dataset.work = work.id;
      card.setAttribute('aria-haspopup', 'dialog');
      card.setAttribute('aria-label', ['View ' + work.title, work.year, work.size].filter(Boolean).join(', '));
      const mount = element('span', 'featured-print');
      const img = image(work);
      mount.append(img);
      const caption = element('span', 'featured-caption');
      caption.append(element('span', 'featured-work-title', work.title));
      if (work.year) caption.append(element('span', 'featured-work-year', String(work.year)));
      card.append(mount, caption);
      panel.append(card);
      group.images.push(img);
    });
    stage.append(panel);
  });

  body.append(list, stage);
  activate(0);
  section.hidden = false;
  setPlaying(playing);
  control.addEventListener('click', () => setPlaying(!playing));
  stage.addEventListener('click', event => {
    // Keep the opening work available for focus when its viewer closes.
    if (event.target.closest('.featured-art')) setPlaying(false);
  });
  body.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; schedule(); }
  });
  body.addEventListener('pointerleave', () => { hovered = false; schedule(5500); });
  body.addEventListener('focusin', () => window.clearTimeout(timer));
  body.addEventListener('focusout', () => queueMicrotask(() => schedule(5500)));
  document.addEventListener('visibilitychange', () => schedule());
  reducedMotion.addEventListener('change', () => setPlaying(!reducedMotion.matches && finePointer.matches));
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting && entry.intersectionRatio >= .15;
    schedule();
  }, { threshold: [0, .15] });
  observer.observe(section);
})();
