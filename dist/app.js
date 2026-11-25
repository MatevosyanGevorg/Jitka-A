(() => {
  'use strict';

  const works = window.ARTWORKS || [];
  const collection = document.querySelector('#collection');
  const viewer = document.querySelector('#viewer');
  const detailImage = document.querySelector('#detail-image');
  const viewButtons = [...document.querySelectorAll('[data-view]')];
  let selectedIndex = -1;
  let opener;

  function makeElement(tag, className, content) {
    const el = document.createElement(tag);
    el.className = className;
    if (content) el.textContent = content;
    return el;
  }

  function renderCard(work) {
    const card = makeElement('button', 'art-card');
    card.type = 'button';
    card.dataset.work = work.id;
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-label', [work.title, work.year, 'View artwork'].filter(Boolean).join(', '));
    const mount = makeElement('span', 'art-mount');
    const img = document.createElement('img');
    img.src = work.thumb || work.src;
    if (work.thumb && work.src && work.width && work.thumbWidth) {
      img.srcset = work.thumb + ' ' + work.thumbWidth + 'w, ' + work.src + ' ' + work.width + 'w';
      img.sizes = '(max-width: 800px) 42vw, 27vw';
    }
    img.alt = '';
    img.width = work.width;
    img.height = work.height;
    img.loading = 'lazy';
    img.decoding = 'async';
    mount.append(img);
    const caption = makeElement('span', 'art-caption');
    caption.append(makeElement('span', 'art-title', work.title), makeElement('span', 'art-year', String(work.year || '')));
    card.append(mount, caption, makeElement('span', 'art-medium', work.medium));
    return card;
  }

  function updateDetail(index) {
    const work = works[index];
    selectedIndex = index;
    detailImage.alt = work.alt || work.title;
    detailImage.src = work.src;
    document.querySelector('#detail-title').textContent = work.title;
    document.querySelector('#detail-meta').textContent = [work.year, work.medium, work.size].filter(Boolean).join(' · ');
    document.querySelector('#detail-source').href = work.source;
    document.querySelector('#detail-position').textContent = (index + 1) + ' / ' + works.length;
    if (!viewer.open) {
      viewer.showModal();
      document.querySelector('#close-viewer').focus({preventScroll: true});
    }
  }

  function syncLocation() {
    const id = location.hash.slice('#work/'.length);
    const index = location.hash.startsWith('#work/') ? works.findIndex(work => work.id === id) : -1;
    if (index !== -1) {
      updateDetail(index);
    } else if (viewer.open) {
      viewer.close();
      const returnTarget = opener;
      if (returnTarget?.isConnected) {
        returnTarget.focus({preventScroll:true});
        // Fragment history can move focus again after popstate has fired.
        requestAnimationFrame(() => {
          if (!viewer.open) returnTarget.focus({preventScroll:true});
        });
      }
      opener = null;
      selectedIndex = -1;
    }
  }

  function closeDetail() {
    if (history.state?.fromCollection) {
      history.back();
    } else {
      history.replaceState(null, '', '#works');
      syncLocation();
      document.getElementById('works').scrollIntoView({behavior:'instant'});
      collection.querySelector('button')?.focus({preventScroll:true});
    }
  }

  function step(direction) {
    if (!viewer.open || !works.length) return;
    const index = (selectedIndex + direction + works.length) % works.length;
    history.replaceState(history.state, '', '#work/' + works[index].id);
    updateDetail(index);
  }

  collection.replaceChildren(...works.map(renderCard));
  document.querySelector('.work-count').textContent = works.length ? '(' + works.length + ')' : '';
  collection.addEventListener('click', e => {
    const card = e.target.closest('[data-work]');
    if (!card) return;
    opener = card;
    history.pushState({fromCollection:true}, '', '#work/' + card.dataset.work);
    syncLocation();
  });
  viewButtons.forEach(button => button.addEventListener('click', () => {
    collection.dataset.mode = button.dataset.view;
    viewButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
  document.querySelector('#close-viewer').addEventListener('click', closeDetail);
  document.querySelector('#previous').addEventListener('click', () => step(-1));
  document.querySelector('#next').addEventListener('click', () => step(1));
  viewer.addEventListener('cancel', event => { event.preventDefault(); closeDetail(); });
  viewer.addEventListener('click', event => { if (event.target === viewer) closeDetail(); });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  window.addEventListener('hashchange', syncLocation);
  window.addEventListener('popstate', syncLocation);
  syncLocation();

  const control = document.querySelector('.motion-control');
  if (works.length && typeof window.mountArtOrbit === 'function') {
    const orbit = window.mountArtOrbit(document.querySelector('.orbit-stage'), works);
    const syncMotion = () => {
      const label = orbit.paused ? 'Play motion' : 'Pause motion';
      control.setAttribute('aria-label', label);
      control.querySelector('.motion-label').textContent = label;
      control.querySelector('use').setAttribute('href', orbit.paused ? '#i-play' : '#i-pause');
    };
    control.addEventListener('click', () => { orbit.setPaused(!orbit.paused); syncMotion(); });
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', syncMotion);
    syncMotion();
  } else {
    control.hidden = true;
  }
})();
