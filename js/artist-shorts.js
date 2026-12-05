(() => {
  'use strict';
  const section = document.querySelector('[data-artist-shorts]');
  if (!section) return;
  const slug = section.dataset.artistShorts;
  const grid = section.querySelector('.shorts-grid');
  const status = section.querySelector('[role="status"]');
  const base = new URL('../../', document.baseURI);
  const channelData = fetch(new URL('data/youtube-shorts.json', base)).then(r => {
    if (!r.ok) throw new Error('Unavailable');
    return r.json();
  }).catch(() => ({}));
  const recentPublications = import('./shorts-publications.js?v=20261128')
    .then(module => module.loadPublicShorts(base)).catch(() => []);
  Promise.all([channelData, recentPublications]).then(([data, publications]) => {
    const candidates = [...publications.filter(entry => entry.slug === slug), ...(data[slug]?.videos || [])];
    const unique = new Map();
    for (const video of candidates) {
      if (video && /^[A-Za-z0-9_-]{11}$/.test(video.id) && !unique.has(video.id)) {
        unique.set(video.id, video);
      }
    }
    const videos = [...unique.values()];
    if (!videos.length) throw new Error('Empty');

    let active;
    for (const [index, video] of videos.entries()) {
      const card = document.createElement('article');
      card.className = 'shorts-card';
      card.id = 'short-' + video.id;
      const player = document.createElement('div');
      player.className = 'shorts-player';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'shorts-play';
      button.setAttribute('aria-label', video.title + ' — YouTube');
      const image = document.createElement('img');
      image.src = 'https://i.ytimg.com/vi/' + video.id + '/hqdefault.jpg';
      image.alt = ''; image.loading = 'lazy'; image.decoding = 'async';
      const label = document.createElement('span');
      label.textContent = '▶';
      button.append(image, label);
      button.addEventListener('click', () => {
        if (active) active.frame.replaceWith(active.poster);
        const frame = document.createElement('iframe');
        const embed = new URL('https://www.youtube-nocookie.com/embed/' + video.id);
        embed.searchParams.set('autoplay', '1');
        embed.searchParams.set('playsinline', '1');
        const following = [...videos.slice(index + 1), ...videos.slice(0, index)];
        if (following.length) {
          embed.searchParams.set('playlist', following.map(item => item.id).join(','));
          embed.searchParams.set('loop', '1');
        }
        frame.src = embed.href;
        frame.title = document.documentElement.lang === 'en'
          ? 'Artist Shorts — ' + video.title : 'Sanatçı Shorts — ' + video.title;
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        active = { frame, poster: button };
        button.replaceWith(frame);
        frame.focus();
      });
      player.append(button);
      const title = document.createElement('h3'); title.textContent = video.title;
      const link = document.createElement('a');
      link.href = 'https://www.youtube.com/shorts/' + video.id;
      link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.textContent = 'YouTube';
      link.setAttribute('aria-label', video.title + ' — YouTube (yeni sekme / new tab)');
      card.append(player, title, link); grid.append(card);
    }
    status.hidden = true;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'shorts-motion';
    toggle.dataset.tr = 'Otomatik akış';
    toggle.dataset.en = 'Auto scroll';
    toggle.textContent = toggle.dataset[document.documentElement.lang === 'en' ? 'en' : 'tr'];
    let auto = !reduceMotion.matches;
    toggle.setAttribute('aria-pressed', String(auto));
    grid.before(toggle);
    toggle.addEventListener('click', () => {
      auto = !auto;
      toggle.setAttribute('aria-pressed', String(auto));
    });
    reduceMotion.addEventListener('change', event => {
      auto = !event.matches;
      toggle.setAttribute('aria-pressed', String(auto));
    });
    let last = 0;
    let delta = 0;
    function flow(now) {
      const elapsed = last ? Math.min(now - last, 50) : 0;
      last = now;
      const end = grid.scrollWidth - grid.clientWidth;
      toggle.hidden = end <= 1;
      if (auto && !active && end > 1 && !grid.matches(':hover, :focus-within') && !document.hidden) {
        delta += elapsed * .025;
        if (delta >= 1) {
          grid.scrollLeft = grid.scrollLeft >= end - 1 ? 0 : grid.scrollLeft + Math.floor(delta);
          delta %= 1;
        }
      }
      requestAnimationFrame(flow);
    }
    requestAnimationFrame(flow);
    const anchor = /^#short-([A-Za-z0-9_-]{11})$/.exec(location.hash);
    if (anchor) document.getElementById('short-' + anchor[1])?.scrollIntoView();
  }).catch(() => {
    status.dataset.en = 'Videos are currently unavailable here. Visit the YouTube channel below.';
    status.dataset.tr = 'Videolar şu anda burada gösterilemiyor. Aşağıdaki YouTube kanalından izleyebilirsiniz.';
    status.textContent = status.dataset[document.documentElement.lang === 'en' ? 'en' : 'tr'];
  });
})();
