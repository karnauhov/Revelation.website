(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const locale = byId('locale');
  const here = new URL(location.href);
  const gallery = byId('gallery');
  const film = byId('film');
  const presentation = document.body.classList.contains('presentation');
  locale.value = lang;
  locale.addEventListener('change', () => {
    const file = film ? film.dataset.id + '.html' : 'index.html';
    const dest = new URL(presentation ? locale.value + '.html' : '../' + locale.value + '/' + file, here);
    dest.search = location.search;
    dest.searchParams.delete('audio');
    dest.searchParams.delete('cc');
    if (presentation) dest.hash = location.hash;
    if (film) {
      dest.searchParams.delete('t');
      if (current() > 0) dest.searchParams.set('t', translatedTime(clamp(current()), locale.value).toFixed(2));
    }
    location.assign(dest);
  });

  if (gallery) {
    const cards = [...gallery.querySelectorAll('.card')];
    const prev = byId('prev'), next = byId('next');
    let position = 0;
    const stride = () => cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    function update() {
      const end = gallery.scrollWidth - gallery.clientWidth;
      byId('pager').hidden = end <= 2;
      if (end <= 2) return;
      position = Math.round(gallery.scrollLeft / stride());
      const shown = Math.min(cards.length, Number(getComputedStyle(gallery).getPropertyValue('--n')) || 1);
      const first = position + 1;
      const last = Math.min(cards.length, position + shown);
      byId('count').textContent = (first === last ? first : first + '-' + last) + ' / ' + cards.length;
      prev.disabled = gallery.scrollLeft <= 2;
      next.disabled = gallery.scrollLeft >= end - 2;
    }
    function step(delta) {
      gallery.scrollTo({
        left: (position + delta) * stride(),
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    }
    prev.onclick = () => step(-1);
    next.onclick = () => step(1);
    gallery.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      cards[cards.indexOf(document.activeElement) + (e.key === 'ArrowLeft' ? -1 : 1)]?.focus();
    };
    gallery.addEventListener('scroll', update, {passive:true});
    new ResizeObserver(update).observe(gallery);
    update();
  }

  if (!film) return;

  // One localized MP4 and one subtitle track are declared in the document.
  // Obsolete edition overrides must not change what a localized link plays.
  // The narration varies in length. Keep the same chapter as languages change.
  const timings = {
    "sources": {
      "ru": [
        0.0,
        11.0,
        27.75,
        46.1,
        62.2,
        77.8,
        95.9,
        111.0,
        124
      ],
      "uk": [
        0.0,
        11.8,
        29.95,
        48.75,
        64.6,
        81.3,
        98.8,
        114.65,
        127
      ],
      "en": [
        0.0,
        10.55,
        29.0,
        44.7,
        60.3,
        75.75,
        92.5,
        107.8,
        120
      ],
      "es": [
        0.0,
        12.2,
        30.75,
        47.95,
        66.25,
        83.4,
        101.4,
        118.25,
        131
      ]
    },
    "dictionary": {
      "ru": [
        0.0,
        9.95,
        23.95,
        38.25,
        54.8,
        72.7,
        88.15,
        102
      ],
      "uk": [
        0.0,
        11.2,
        24.65,
        38.8,
        53.75,
        72.15,
        86.95,
        102
      ],
      "en": [
        0.0,
        10.1,
        24.45,
        37.85,
        51.4,
        67.5,
        81.4,
        94
      ],
      "es": [
        0.0,
        12.9,
        27.75,
        43.25,
        58.6,
        76.8,
        91.9,
        104
      ]
    },
    "search": {
      "ru": [
        0.0,
        11.9,
        28.9,
        46.25,
        66.85,
        82.3,
        98.7,
        115.55,
        129.75,
        145
      ],
      "uk": [
        0.0,
        11.55,
        27.85,
        42.9,
        62.5,
        75.75,
        92.8,
        107.4,
        122.2,
        135
      ],
      "en": [
        0.0,
        12.25,
        28.9,
        43.55,
        59.9,
        73.6,
        87.65,
        102.55,
        116.4,
        129
      ],
      "es": [
        0.0,
        13.2,
        30.85,
        46.45,
        66.45,
        80.95,
        96.85,
        113.8,
        127.85,
        141
      ]
    },
    "reading": {
      "ru": [
        0.0,
        11.05,
        27.1,
        42.65,
        58.1,
        75.0,
        90.6,
        105.5,
        119.95,
        134.0,
        147
      ],
      "uk": [
        0.0,
        11.1,
        27.25,
        41.6,
        58.05,
        74.95,
        91.5,
        105.6,
        119.9,
        135.4,
        148
      ],
      "en": [
        0.0,
        10.0,
        24.75,
        40.65,
        54.2,
        70.1,
        82.45,
        96.45,
        108.85,
        122.85,
        133
      ],
      "es": [
        0.0,
        12.5,
        29.9,
        46.7,
        63.8,
        82.95,
        97.7,
        114.7,
        130.35,
        144.8,
        157
      ]
    }
  };
  function translatedTime(seconds, destination) {
    const versions = timings[film.dataset.id];
    const from = versions?.[lang], to = versions?.[destination];
    if (!from || !to) return seconds;
    const i = from.findIndex((end, n) => n > 0 && seconds < end);
    if (i < 0) return to[to.length - 1] - 0.1;
    const position = (seconds - from[i - 1]) / (from[i] - from[i - 1]);
    return to[i - 1] + position * (to[i] - to[i - 1]);
  }
  const feedback = byId('feedback');
  const chapters = [...document.querySelectorAll('[data-start]')];
  const params = here.searchParams;
  if (params.has('audio') || params.has('cc')) {
    params.delete('audio');
    params.delete('cc');
    history.replaceState(null, '', here);
  }
  const clamp = n => Number.isFinite(n) ? Math.min(+film.dataset.seconds - 0.1, Math.max(0, n)) : 0;
  let seekTo = clamp(Number(params.get('t')));
  function current() {
    return film.readyState ? film.currentTime : seekTo;
  }
  function link(atTime) {
    const url = new URL(here.href);
    url.searchParams.delete('t');
    if (atTime && current() > 0) url.searchParams.set('t', clamp(current()).toFixed(2));
    return url;
  }
  let activeChapter;
  function refresh() {
    const seconds = current();
    byId('position').textContent = Math.floor(seconds/60) + ':' + String(Math.floor(seconds%60)).padStart(2,'0');
    const active = chapters.find((b, i) => !chapters[i+1] || seconds < Number(chapters[i+1].dataset.start));
    if (active && active !== activeChapter) {
      activeChapter?.removeAttribute('aria-current');
      activeChapter = active;
      active.setAttribute('aria-current','true');
      // Keep the landscape chapter pane in sync without scrolling the page.
      const pane = active.closest('.cue');
      if (pane.scrollHeight > pane.clientHeight && !pane.matches(':focus-within,:hover')) {
        const rect = active.getBoundingClientRect(), box = pane.getBoundingClientRect();
        if (rect.top < box.top || rect.bottom > box.bottom) pane.scrollTop += rect.top - box.top - 8;
      }
    }
  }
  function restoreTime() {
    if (seekTo) film.currentTime = seekTo;
    refresh();
  }
  film.onloadedmetadata = restoreTime;
  film.onerror = () => { byId('media-error').hidden = false; };
  const track = film.querySelector('track');
  track.onerror = () => { feedback.textContent = track.dataset.error; };
  if (film.error) film.onerror();
  if (film.readyState) restoreTime();
  else if (seekTo) film.preload = 'metadata';
  for (const chapter of chapters) chapter.onclick = () => {
    seekTo = +chapter.dataset.start;
    if (film.error) {
      byId('media-error').hidden = true;
      film.load();
    }
    if (film.readyState) film.currentTime = seekTo;
    film.play().catch(() => { if (film.error) film.onerror(); });
    history.replaceState(null, '', link(true));
    refresh();
    const box = film.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    if (box.top < top - 8 || box.bottom > window.innerHeight) film.scrollIntoView({block:'start'});
  };
  film.ontimeupdate = refresh;

  byId('share').onclick = async () => {
    const url = link(byId('timed').checked).href;
    const manual = byId('manual');
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(url);
      feedback.textContent = feedback.dataset.copied;
    } catch {
      feedback.textContent = feedback.dataset.select;
      manual.hidden = false;
      manual.value = url;
      manual.select();
    }
  };
  byId('timed').onchange = () => { feedback.textContent = ''; byId('manual').hidden = true; };
  refresh();
})();
