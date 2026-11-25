/* Paintings follow an inward spiral at an even distance per second. Smaller
   scales and a central fade keep the artist's name clear as work recedes. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const composition = {
    passageSeconds: 112,
    openingSeconds: 3.2,
    turns: 2.28,
    depthAtEntry: 1.21,
    depthAtExit: 0.015,
    scaleBySlot: [1.06, 0.62, 0.86, 0.58, 1.07, 0.75, 0.55, 0.97, 0.70, 0.83],
    angleBySlot: [-4, 2, -5, 4, -2, 3, -1, 4, -3, 5],
  };
  // Scroll response measured in the Cosmos hero. Cap the peak for our larger paintings.
  const scrollMotion = {
    trackingSeconds: 0.022,
    glideSeconds: 0.227,
    addedSpeedAt1000pxPerSecond: 8,
    maxAddedSpeed: 12,
  };

  const clamp = (value, low, high) => Math.min(high, Math.max(value, low));
  const fract = value => value - Math.floor(value);

  function makePath(width, height, narrow) {
    const cx = width * 0.5;
    const cy = height * 0.505;
    const rx = width * (narrow ? 0.565 : 0.485);
    const ry = height * (narrow ? 0.34 : 0.378);
    const samples = [];
    let distance = 0;
    for (let i = 0; i <= 640; i++) {
      const t = i / 640;
      const angle = Math.PI * 1.01 + TAU * composition.turns * t;
      const depth = composition.depthAtEntry + (composition.depthAtExit - composition.depthAtEntry) * t;
      const x = cx + Math.cos(angle) * rx * depth;
      const y = cy + Math.sin(angle) * ry * depth;
      const previous = samples[i - 1];
      if (previous) distance += Math.hypot(x - previous.x, y - previous.y);
      samples.push({x, y, angle, depth, distance});
    }
    return {samples, distance};
  }

  function alongPath(path, progress) {
    const target = progress * path.distance;
    const points = path.samples;
    let start = 0;
    let end = points.length - 1;
    while (end - start > 1) {
      const middle = (start + end) >> 1;
      if (points[middle].distance < target) start = middle;
      else end = middle;
    }
    const a = points[start];
    const b = points[end];
    const part = (target - a.distance) / (b.distance - a.distance);
    return {
      x: a.x + (b.x - a.x) * part,
      y: a.y + (b.y - a.y) * part,
      angle: a.angle + (b.angle - a.angle) * part,
      depth: a.depth + (b.depth - a.depth) * part,
    };
  }

  window.mountArtOrbit = function mountArtOrbit(stage, artworks) {
    stage.setAttribute('aria-hidden', 'true');
    const works = artworks.filter(work => work && work.src);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reducedMotion.matches;
    let visible = true;
    const particles = [];
    const waitingWorks = [...works];
    let path;
    let frame = 0;
    let lastTime = 0;
    let elapsed = 0;
    let progress = 0;
    let scrollVelocity = 0;
    let glideVelocity = 0;
    let scrollPosition = window.scrollY;
    let baseSize = 0;

    function paint() {
      if (!path) return;
      particles.forEach((item, index) => {
        const phase = fract(progress + (index + 0.37) / particles.length);
        if (phase < item.lastPhase && waitingWorks.length) {
          waitingWorks.push(item.work);
          changeWork(item, waitingWorks.shift(), index);
        }
        item.lastPhase = phase;
        const {x, y, angle, depth} = alongPath(path, phase);
        const position = index % composition.angleBySlot.length;
        const tilt = (12 + 20 * Math.max(0, 1 - depth)) * Math.sin(angle * 2 - 0.6) +
          6 * Math.cos(angle) + composition.angleBySlot[position];
        const scale = 0.13 + 0.86 * Math.pow(depth, 1.5);
        const haze = clamp((depth - 0.20) / 0.60, 0, 1);
        const visibility = Math.min(1, phase / 0.026) * haze;
        item.image.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%,-50%) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        item.image.style.opacity = item.loaded ? String(visibility) : '0';
      });
    }

    function sizeItem(item, index, base) {
      const ratio = item.ratio;
      const size = base * composition.scaleBySlot[index % composition.scaleBySlot.length];
      const w = Math.min(size * 1.22, size * Math.sqrt(ratio));
      const h = Math.min(size * 1.15, w / ratio);
      item.image.style.width = `${h * ratio}px`;
      item.image.style.height = `${h}px`;
    }

    function changeWork(item, work, index) {
      item.work = work;
      item.ratio = work.width / work.height || 1;
      item.loaded = false;
      const image = item.image;
      image.onload = () => {
        item.ratio = image.naturalWidth / image.naturalHeight || item.ratio;
        item.loaded = true;
        sizeItem(item, index, baseSize);
        paint();
      };
      image.src = work.thumb || work.src;
      if (image.complete && image.naturalWidth) {
        item.loaded = true;
        item.ratio = image.naturalWidth / image.naturalHeight;
      }
      sizeItem(item, index, baseSize);
    }

    function resize() {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      const narrow = width < 650;
      path = makePath(width, height, narrow);
      const count = Math.min(works.length, narrow ? 12 : 16);
      baseSize = narrow
        ? Math.min(width * 0.355, height * 0.215, 185)
        : Math.min(width * 0.18, height * 0.265, 270);

      if (particles.length !== count) {
        // Keep the queue when the device rotates or the window crosses a breakpoint.
        for (const item of particles.splice(count)) {
          item.image.onload = null;
          item.image.remove();
          waitingWorks.push(item.work);
        }
        for (const item of particles) item.lastPhase = -1;
        while (particles.length < count) {
          const index = particles.length;
          const image = document.createElement('img');
          image.className = 'orbit-print';
          image.alt = '';
          image.draggable = false;
          image.decoding = 'async';
          const item = {image, lastPhase: -1};
          changeWork(item, waitingWorks.shift(), index);
          stage.appendChild(image);
          particles.push(item);
        }
      }
      particles.forEach((item, index) => sizeItem(item, index, baseSize));
      paint();
    }

    function tick(now) {
      frame = 0;
      const frameSeconds = lastTime ? (now - lastTime) / 1000 : 0;
      const dt = Math.min(frameSeconds, 0.075);
      lastTime = now;
      elapsed += dt;
      const currentY = window.scrollY;
      const input = frameSeconds > 0 ? Math.abs(currentY - scrollPosition) / frameSeconds : 0;
      scrollPosition = currentY;
      // Sample native scrolling once per frame, for wheels, keys, touch and inertial flings.
      scrollVelocity += (input - scrollVelocity) * -Math.expm1(-dt / scrollMotion.trackingSeconds);
      glideVelocity += (scrollVelocity - glideVelocity) * -Math.expm1(-dt / scrollMotion.glideSeconds);
      const boost = Math.min(scrollMotion.maxAddedSpeed,
        glideVelocity * scrollMotion.addedSpeedAt1000pxPerSecond / 1000);
      const intro = Math.max(0, 1 - elapsed / composition.openingSeconds);
      const rate = (1 + intro * intro * 1.35 + boost) / composition.passageSeconds;
      progress = fract(progress + rate * dt);
      paint();
      frame = window.requestAnimationFrame(tick);
    }

    function refresh() {
      window.cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      scrollVelocity = 0;
      glideVelocity = 0;
      scrollPosition = window.scrollY;
      if (visible && !paused && !document.hidden && particles.length) {
        frame = window.requestAnimationFrame(tick);
      }
    }

    function setPaused(value) {
      paused = Boolean(value);
      refresh();
    }
    const changePreference = event => setPaused(event.matches);
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(stage);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    visibilityObserver.observe(stage);
    document.addEventListener('visibilitychange', refresh);
    reducedMotion.addEventListener('change', changePreference);
    resize();
    refresh();

    return {
      get paused() { return paused; },
      setPaused,
      destroy() {
        window.cancelAnimationFrame(frame);
        sizeObserver.disconnect();
        visibilityObserver.disconnect();
        document.removeEventListener('visibilitychange', refresh);
        reducedMotion.removeEventListener('change', changePreference);
        for (const item of particles) {
          item.image.onload = null;
          item.image.remove();
        }
      },
    };
  };
})();
