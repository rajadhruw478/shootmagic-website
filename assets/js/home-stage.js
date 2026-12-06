// Home full-screen 2-video slide showcase (Album Maxx <-> MotionBook) + synced below-fold full product pages.
(() => {
  const stage = document.getElementById('home-stage');
  if (!stage) return;

  const track = stage.querySelector('.home-stage-track');
  const slides = [...stage.querySelectorAll('.home-stage-slide')];
  const videos = [...stage.querySelectorAll('[data-home-video]')];
  const dots = [...stage.querySelectorAll('[data-home-dot]')];
  const panelAlbum = document.getElementById('home-panel-album-maxx');
  const panelMotion = document.getElementById('home-panel-motionbook');
  if (!track || slides.length < 2) return;

  let activeIndex = 0;
  let inactivityTimer = null;

  // Ensure silent autoplay policy compliance across all browsers.
  videos.forEach((video, i) => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.addEventListener('canplay', () => {
      if (i === activeIndex && video.paused) {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    });
  });

  function syncPanels(index) {
    if (panelAlbum) panelAlbum.hidden = index !== 0;
    if (panelMotion) panelMotion.hidden = index !== 1;
  }

  function syncVideos(index) {
    videos.forEach((video, i) => {
      if (i === index) {
        video.muted = true;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
    });
  }

  function goToSlide(index, animateTitle = true) {
    activeIndex = ((index % slides.length) + slides.length) % slides.length;
    track.style.transform = 'translateX(-' + (activeIndex * 100) + '%)';
    slides.forEach((slide, i) => {
      const active = i === activeIndex;
      slide.setAttribute('aria-hidden', String(!active));
      if (active && animateTitle) {
        slide.classList.remove('is-active');
        void slide.offsetWidth; // replay cinematic title animation cleanly on slide enter
        slide.classList.add('is-active');
      } else {
        slide.classList.toggle('is-active', active);
      }
    });
    dots.forEach((dot, i) => {
      const selected = i === activeIndex;
      dot.classList.toggle('is-active', selected);
      dot.setAttribute('aria-selected', String(selected));
    });
    syncVideos(activeIndex);
    syncPanels(activeIndex);
  }

  // Auto-switch every 8s when there is no click on screen; resets on click/dot click; pauses while scrolled down.
  function scheduleNextSwitch() {
    if (inactivityTimer) window.clearTimeout(inactivityTimer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    inactivityTimer = window.setTimeout(() => {
      if (window.scrollY <= 110) {
        goToSlide(activeIndex + 1, true);
      }
      scheduleNextSwitch();
    }, 8000);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', event => {
      event.stopPropagation();
      goToSlide(i, true);
      scheduleNextSwitch();
    });
  });

  stage.addEventListener('pointerdown', () => {
    syncVideos(activeIndex);
    scheduleNextSwitch();
  });
  window.addEventListener('scroll', () => {
    if (window.scrollY <= 110) scheduleNextSwitch();
  }, { passive: true });

  // MotionBook top-right auth bar: Login + Join Free -> Open Dashboard if logged into app.shootmagic.in
  const cfg = window.SHOOTMAGIC_CONFIG || {};
  const authGuest = stage.querySelector('[data-mb-auth="guest"]');
  const authLogged = stage.querySelector('[data-mb-auth="logged"]');

  function setLoggedIn(isLoggedIn) {
    if (!authGuest || !authLogged) return;
    authGuest.hidden = Boolean(isLoggedIn);
    authLogged.hidden = !isLoggedIn;
  }

  function hasSessionCookie() {
    const c = document.cookie || '';
    return /(?:^|;\s*)(shootmagic_logged_in|mb_logged_in|shootmagic_session|mb_user)=([^;]+)/i.test(c);
  }

  if (hasSessionCookie()) {
    setLoggedIn(true);
  } else if (cfg.motionbookAuthCheckUrl) {
    fetch(cfg.motionbookAuthCheckUrl, { credentials: 'include' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && (data.loggedIn || data.authenticated || data.user)) {
          setLoggedIn(true);
        }
      })
      .catch(() => {});
  }

  goToSlide(0, true);
  scheduleNextSwitch();
})();
