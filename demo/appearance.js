// Shared demo navigation. All pages use Revelation's Manuscript theme.
(() => {
  'use strict';
  const menu = document.querySelector('.hamburger');
  const links = document.getElementById('sections');
  const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
  const close = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    if (isOpen()) return close();
    menu.setAttribute('aria-expanded', 'true');
    links.querySelector('a').focus({ preventScroll: true });
  });
  links.addEventListener('click', close);
  const dismiss = e => {
    if (isOpen() && !links.contains(e.target) && !menu.contains(e.target)) close();
  };
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) {
      close();
      menu.focus({ preventScroll: true });
    }
  });
  matchMedia('(max-width: 61rem)').addEventListener('change', close);

  if (!document.body.classList.contains('presentation')) return;
  const header = document.querySelector('.appbar');
  const videos = document.getElementById('videos');
  const project = document.querySelector('.project');
  const roadmap = document.getElementById('roadmap');
  let selected;
  function setTab() {
    const top = Math.max(0, header.getBoundingClientRect().bottom) + 32;
    const plans = roadmap.getBoundingClientRect();
    let section = 'overview';
    if (videos.getBoundingClientRect().top <= top) section = 'library';
    if (project.getBoundingClientRect().top <= top) section = 'about';
    if (plans.top <= top && plans.bottom > top) section = 'road';
    if (selected === section) return;
    selected = section;
    for (const link of links.children) {
      if (link.dataset.section === selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target || !project.contains(target)) return;
    for (let item = target; item !== project; item = item.parentElement) {
      if (item instanceof HTMLDetailsElement) item.open = true;
    }
  }
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor && !e.ctrlKey && !e.metaKey && !e.shiftKey) reveal(anchor.hash);
  });
  window.addEventListener('hashchange', () => reveal(location.hash));
  window.addEventListener('scroll', setTab, { passive: true });
  window.addEventListener('pageshow', setTab);
  const resize = new ResizeObserver(setTab);
  for (const area of [header, document.querySelector('.opening'), videos, project, roadmap]) {
    resize.observe(area);
  }
  reveal(location.hash);
  setTab();
})();
