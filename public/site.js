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
