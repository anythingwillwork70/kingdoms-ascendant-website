(() => {
  const home = document.getElementById('page-home');
  const host = home.querySelector('.ka-showcase');
  const slides = Array.from(host.querySelectorAll('img'));
  const video = document.getElementById('ka-hero-video');
  const pause = document.getElementById('ka-pause');
  const caption = document.getElementById('ka-caption');
  const tag = home.querySelector('.ka-preview-tag');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const unavailableSlides = new Set();
  const stillLabel = 'UE5.9 development screenshots';
  let selected = 0;
  let current = 0;
  let timer;
  let paused = reducedMotion.matches;
  const failedVideos = new Set();
  let activeVideoSource = '';

  function canRotate() {
    return !paused && !document.hidden && home.classList.contains('active');
  }

  function clipForCurrent() { return slides[current].dataset.videoSrc || (current === 0 ? video.dataset.src : '') || ''; }
  function canPlayVideo() { const source = clipForCurrent(); return Boolean(source) && !failedVideos.has(source) && canRotate(); }

  function hideVideo() {
    video.classList.remove('is-playing');
    tag.textContent = stillLabel;
  }

  function updatePlayback() {
    clearTimeout(timer);
    if (canPlayVideo()) {
      const source = clipForCurrent();
      if (source !== activeVideoSource) {
        video.pause(); hideVideo();
        activeVideoSource = source;
        video.poster = slides[current].src || video.dataset.poster;
        video.src = source;
      }
      video.play().catch(hideVideo);
    } else {
      video.pause();
      hideVideo();
    }

    if (canRotate() && unavailableSlides.size < slides.length - 1) {
      timer = setTimeout(() => step(1), canPlayVideo() ? 25000 : 7500);
    }
  }

  video.addEventListener('playing', () => {
    if (!canPlayVideo()) {
      video.pause();
      return;
    }
    video.classList.add('is-playing');
    tag.textContent = 'UE5.9 development gameplay footage';
  });
  video.addEventListener('pause', hideVideo);
  video.addEventListener('waiting', hideVideo);
  video.addEventListener('error', () => {
    if (activeVideoSource) failedVideos.add(activeVideoSource);
    hideVideo();
  });

  async function step(direction) {
    clearTimeout(timer);
    if (unavailableSlides.size === slides.length) return;
    do {
      selected = (selected + direction + slides.length) % slides.length;
    } while (unavailableSlides.has(selected));

    const next = selected;
    const incoming = slides[next];
    if (!incoming.hasAttribute('src')) incoming.src = incoming.dataset.src;
    try {
      await incoming.decode();
    } catch {
      unavailableSlides.add(next);
      if (selected === next) updatePlayback();
      return;
    }

    if (selected !== next) return;
    if (current !== next) {
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-previous', i === current);
        slide.classList.toggle('is-active', i === next);
      });
      current = next;
      caption.textContent = incoming.dataset.caption;
    }
    updatePlayback();
  }

  function setPaused(next) {
    paused = next;
    pause.textContent = paused ? 'Play' : 'Pause';
    pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    caption.setAttribute('aria-live', paused ? 'polite' : 'off');
    updatePlayback();
  }

  document.getElementById('ka-prev').addEventListener('click', () => step(-1));
  document.getElementById('ka-next').addEventListener('click', () => step(1));
  pause.addEventListener('click', () => setPaused(!paused));
  reducedMotion.addEventListener('change', event => setPaused(event.matches));
  document.addEventListener('visibilitychange', updatePlayback);
  const originalShowPage = window.showPage;
  window.showPage = function (...args) {
    originalShowPage(...args);
    updatePlayback();
  };

  const gallery = document.getElementById('ka-steam-shot');
  const choices = Array.from(document.querySelectorAll('.ka-steam-thumbs button'));
  let requested = choices[0];
  choices.forEach(button => {
    button.addEventListener('click', async () => {
      requested = button;
      const thumbnail = button.querySelector('img');
      try {
        await thumbnail.decode();
      } catch {
        return;
      }
      if (requested !== button) return;
      gallery.src = thumbnail.src;
      gallery.alt = button.dataset.shotAlt;
      choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    });
  });

  setPaused(paused);
})();
