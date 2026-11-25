(() => {
  'use strict';

  const works = window.ARTWORKS || [];
  const collection = document.querySelector('#collection');
  const viewer = document.querySelector('#viewer');
  const detailImage = document.querySelector('#detail-image');
  const viewButtons = [...document.querySelectorAll('[data-view]')];
  const search = document.querySelector('#work-search');
  const pageSelect = document.querySelector('#page-select');
  const pageSize = 12;
  const searchText = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replaceAll('colour', 'color');
  const searchable = works.map(work => searchText([work.title, work.year, work.medium].join(' ')));
  let matches = works;
  let page = 0;
  let detailWorks = works;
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

  function renderPage() {
    const total = matches.length;
    const pages = Math.ceil(total / pageSize);
    const offset = page * pageSize;
    const end = Math.min(offset + pageSize, total);
    collection.replaceChildren(...matches.slice(offset, end).map(renderCard));
    document.querySelector('#result-count').textContent = total ? (offset + 1) + '–' + end + ' of ' + total : '0 works';
    document.querySelector('.empty-results').hidden = total !== 0;
    document.querySelector('.archive-pages').hidden = pages <= 1;
    pageSelect.replaceChildren(...Array.from({length: pages}, (_, i) => new Option(String(i + 1), String(i))));
    pageSelect.value = String(page);
    document.querySelector('#page-total').textContent = 'of ' + pages;
    document.querySelector('#page-previous').disabled = page === 0;
    document.querySelector('#page-next').disabled = page + 1 >= pages;
  }

  function changePage(next) {
    if (next < 0 || next >= Math.ceil(matches.length / pageSize)) return;
    page = next;
    renderPage();
    collection.querySelector('button')?.focus({preventScroll:true});
    document.getElementById('works').scrollIntoView({behavior:'instant'});
  }

  function matchingWorks(query) {
    const terms = searchText(query || '').trim().split(/\s+/).filter(Boolean);
    return terms.length ? works.filter((_, i) => terms.every(term => searchable[i].includes(term))) : works;
  }

  function searchWorks() {
    matches = matchingWorks(search.value);
    page = 0;
    renderPage();
  }

  function updateDetail(index) {
    const work = detailWorks[index];
    selectedIndex = index;
    detailImage.alt = work.alt || work.title;
    detailImage.src = work.src;
    document.querySelector('#detail-title').textContent = work.title;
    document.querySelector('#detail-meta').textContent = [work.year, work.medium, work.size].filter(Boolean).join(' · ');
    document.querySelector('#detail-source').href = work.source;
    document.querySelector('#detail-position').textContent = (index + 1) + ' / ' + detailWorks.length;
    document.querySelector('#previous').disabled = detailWorks.length < 2;
    document.querySelector('#next').disabled = detailWorks.length < 2;
    if (!viewer.open) {
      viewer.showModal();
      document.querySelector('#close-viewer').focus({preventScroll: true});
    }
  }

  function syncLocation() {
    const id = location.hash.slice('#work/'.length);
    if (location.hash.startsWith('#work/')) {
      detailWorks = matchingWorks(history.state?.galleryQuery);
      if (!detailWorks.some(work => work.id === id)) detailWorks = works;
    }
    const index = location.hash.startsWith('#work/') ? detailWorks.findIndex(work => work.id === id) : -1;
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
      detailWorks = works;
    }
  }

  function closeDetail() {
    if (history.state?.openedArtwork || history.state?.fromCollection) {
      history.back();
    } else {
      const work = detailWorks[selectedIndex];
      history.replaceState(null, '', '#works');
      syncLocation();
      if (work) {
        if (!matches.includes(work)) {
          search.value = '';
          matches = works;
        }
        page = Math.floor(matches.indexOf(work) / pageSize);
        renderPage();
      }
      document.getElementById('works').scrollIntoView({behavior:'instant'});
      const returnCard = [...collection.children].find(card => card.dataset.work === work?.id);
      returnCard?.focus({preventScroll:true});
    }
  }

  function step(direction) {
    if (!viewer.open || detailWorks.length < 2) return;
    const index = (selectedIndex + direction + detailWorks.length) % detailWorks.length;
    history.replaceState(history.state, '', '#work/' + detailWorks[index].id);
    updateDetail(index);
  }

  renderPage();
  document.querySelector('.work-count').textContent = works.length ? '(' + works.length + ')' : '';
  search.addEventListener('input', searchWorks);
  document.querySelector('#all-works').addEventListener('click', () => {
    search.value = '';
    searchWorks();
  });
  document.querySelector('#clear-search').addEventListener('click', () => {
    search.value = '';
    searchWorks();
    search.focus();
  });
  pageSelect.addEventListener('change', () => changePage(Number(pageSelect.value)));
  document.querySelector('#page-previous').addEventListener('click', () => changePage(page - 1));
  document.querySelector('#page-next').addEventListener('click', () => changePage(page + 1));

  function openWork(id, trigger) {
    if (!works.some(work => work.id === id)) return;
    opener = trigger;
    history.pushState({openedArtwork:true, galleryQuery:collection.contains(trigger) ? search.value : ''}, '', '#work/' + id);
    syncLocation();
  }
  document.addEventListener('click', event => {
    const card = event.target.closest('button[data-work]');
    if (card && !viewer.open) openWork(card.dataset.work, card);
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

  const print = document.querySelector('.footer-print');
  const shuffle = document.querySelector('#random-work');
  if (works.length) {
    let current = Math.max(0, works.findIndex(work => work.id === 'poppy'));
    function showPrint() {
      const work = works[current];
      print.querySelector('img').src = work.thumb || work.src;
      print.querySelector('.footer-print-caption').textContent = [work.title, work.year].filter(Boolean).join(', ');
      print.setAttribute('aria-label', 'Open ' + work.title);
      print.dataset.work = work.id;
      print.hidden = false;
    }
    showPrint();
    shuffle.addEventListener('click', () => {
      if (works.length > 1) current = (current + 1 + Math.floor(Math.random() * (works.length - 1))) % works.length;
      showPrint();
      openWork(works[current].id, shuffle);
    });
  } else {
    shuffle.hidden = true;
  }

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
