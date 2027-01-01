const header = document.querySelector('.site-header');
if (header) {
  const updateHeaderHeight = () => {
    document.documentElement.style.setProperty('--site-header-height', `${header.getBoundingClientRect().height}px`);
  };
  updateHeaderHeight();
  new ResizeObserver(updateHeaderHeight).observe(header);
}

const video = document.querySelector('#sonic-hero-video');
if (video) {
  video.defaultMuted = true;
  video.muted = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.autoplay = false;
    video.pause();
  } else {
    void video.play().catch(() => undefined);
  }
}
