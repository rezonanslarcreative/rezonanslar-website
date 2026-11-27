(() => {
  'use strict';
  const section = document.querySelector('[data-artist-shorts]');
  if (!section) return;
  const slug = section.dataset.artistShorts;
  const grid = section.querySelector('.shorts-grid');
  const status = section.querySelector('[role="status"]');
  fetch('../../data/youtube-shorts.json').then(r => {
    if (!r.ok) throw new Error('Unavailable');
    return r.json();
  }).then(data => {
    const videos = data[slug]?.videos || [];
    if (!videos.length) throw new Error('Empty');
    for (const video of videos) {
      if (!/^[A-Za-z0-9_-]{11}$/.test(video.id)) continue;
      const card = document.createElement('article');
      card.className = 'shorts-card';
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
        grid.querySelectorAll('iframe').forEach(frame => frame.replaceWith(frame._poster));
        const frame = document.createElement('iframe');
        frame.src = 'https://www.youtube-nocookie.com/embed/' + video.id + '?autoplay=1&playsinline=1';
        frame.title = video.title;
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame._poster = button;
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
  }).catch(() => {
    status.dataset.en = 'Videos are currently unavailable here. Visit the YouTube channel below.';
    status.dataset.tr = 'Videolar şu anda burada gösterilemiyor. Aşağıdaki YouTube kanalından izleyebilirsiniz.';
    status.textContent = status.dataset[document.documentElement.lang === 'en' ? 'en' : 'tr'];
  });
})();
