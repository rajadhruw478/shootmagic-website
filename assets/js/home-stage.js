// Home full-screen infinite right-to-left 2-video carousel (Album Maxx <-> MotionBook) + synced below-fold pages.
(() => {
  const stage = document.getElementById('home-stage');
  if (!stage) return;

  const track = stage.querySelector('.home-stage-track');
  const origSlides = [...stage.querySelectorAll('.home-stage-slide')];
  const dotsWrap = stage.querySelector('.home-stage-dots');
  const dots = [...stage.querySelectorAll('[data-home-dot]')];
  const panelAlbum = document.getElementById('home-panel-album-maxx');
  const panelMotion = document.getElementById('home-panel-motionbook');
  if (!track || origSlides.length < 2) return;

  // Clone Slide 0 at the end of track for seamless infinite right-to-left looping (0 -> 1 -> clone0 -> snap 0).
  const cloneSlide = origSlides[0].cloneNode(true);
  cloneSlide.classList.remove('is-active');
  cloneSlide.setAttribute('aria-hidden', 'true');
  cloneSlide.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  const cloneVideo = cloneSlide.querySelector('video');
  if (cloneVideo) cloneVideo.setAttribute('data-home-video', '2');
  track.appendChild(cloneSlide);

  const allSlides = [...origSlides, cloneSlide];
  const videos = [...track.querySelectorAll('.home-stage-video')];

  let activeLogical = 0; // 0 = Album Maxx, 1 = MotionBook
  let visualIndex = 0;   // 0, 1, or 2 (clone of 0)
  let isTransitioning = false;
  let inactivityTimer = null;

  // Silent autoplay policy setup for all videos (including loop clone).
  videos.forEach(video => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.addEventListener('canplay', () => {
      if (video.paused) {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    });
  });

  function playAllVisibleVideos(targetVisual) {
    videos.forEach((video, i) => {
      video.muted = true;
      if (i === targetVisual || (targetVisual === 2 && i === 0)) {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    });
  }

  function syncPanels(logicalIndex) {
    if (panelAlbum) panelAlbum.hidden = logicalIndex !== 0;
    if (panelMotion) panelMotion.hidden = logicalIndex !== 1;
  }

  function updateDots(logicalIndex) {
    dots.forEach((dot, i) => {
      const selected = i === logicalIndex;
      dot.classList.toggle('is-active', selected);
      dot.setAttribute('aria-selected', String(selected));
    });
  }

  function replaySlideEntrance(slideEl) {
    if (!slideEl) return;
    slideEl.classList.remove('is-active', 'is-snapped');
    void slideEl.offsetWidth;
    slideEl.classList.add('is-active');
  }

  function advanceRightToLeft() {
    if (isTransitioning) return;

    const nextLogical = activeLogical === 0 ? 1 : 0;
    const nextVisual = activeLogical === 0 ? 1 : 2; // 0 -> 1 (-100%), or 1 -> 2 (-200% RTL!)

    activeLogical = nextLogical;
    visualIndex = nextVisual;
    isTransitioning = true;

    track.style.transition = '';
    track.style.transform = 'translateX(-' + (visualIndex * 100) + '%)';

    allSlides.forEach((slide, i) => {
      const isVisibleTarget = i === visualIndex;
      slide.setAttribute('aria-hidden', String(!isVisibleTarget));
      if (isVisibleTarget) {
        replaySlideEntrance(slide);
      } else {
        slide.classList.remove('is-active', 'is-snapped');
      }
    });

    updateDots(activeLogical);
    syncVideosWrap(visualIndex);
    syncPanels(activeLogical);

    window.setTimeout(() => {
      if (visualIndex === 2) {
        // Silently snap from clone (2) back to real Slide 0 without transition or re-animating title.
        track.style.transition = 'none';
        visualIndex = 0;
        track.style.transform = 'translateX(0%)';
        origSlides[0].classList.add('is-active', 'is-snapped');
        origSlides[0].setAttribute('aria-hidden', 'false');
        cloneSlide.classList.remove('is-active');
        cloneSlide.setAttribute('aria-hidden', 'true');
        void track.offsetWidth;
        track.style.transition = '';
      }
      isTransitioning = false;
    }, 820);
  }

  function syncVideosWrap(targetVisual) {
    playAllVisibleVideos(targetVisual);
  }

  // Auto-switch every 8s right-to-left when there is no click on screen; pauses while scrolled down.
  function scheduleNextSwitch() {
    if (inactivityTimer) window.clearTimeout(inactivityTimer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    inactivityTimer = window.setTimeout(() => {
      if (window.scrollY <= 110) {
        advanceRightToLeft();
      }
      scheduleNextSwitch();
    }, 8000);
  }

  // Clicking ANYWHERE inside the bottom dot bar switches the active screen right-to-left immediately.
  if (dotsWrap) {
    dotsWrap.addEventListener('click', event => {
      event.stopPropagation();
      advanceRightToLeft();
      scheduleNextSwitch();
    });
  }

  stage.addEventListener('pointerdown', () => {
    playAllVisibleVideos(visualIndex);
    scheduleNextSwitch();
  });
  window.addEventListener('scroll', () => {
    if (window.scrollY <= 110) scheduleNextSwitch();
  }, { passive: true });

  // MotionBook top-right auth bar: Login + Join Free -> Open Dashboard if logged into app.shootmagic.in
  const cfg = window.SHOOTMAGIC_CONFIG || {};
  const authGuest = track.querySelector('[data-mb-auth="guest"]');
  const authLogged = track.querySelector('[data-mb-auth="logged"]');
  const loginBtn = track.querySelector('.mb-auth-login');
  const joinBtn = track.querySelector('.mb-auth-join');
  const dashBtn = track.querySelector('.mb-auth-dash');
  if (loginBtn && cfg.motionbookLoginUrl) loginBtn.href = cfg.motionbookLoginUrl;
  if (joinBtn && cfg.motionbookJoinUrl) joinBtn.href = cfg.motionbookJoinUrl;
  if (dashBtn && cfg.motionbookDashboardUrl) dashBtn.href = cfg.motionbookDashboardUrl;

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

  // Initialize Slide 0 cleanly
  origSlides[0].classList.add('is-active');
  updateDots(0);
  syncPanels(0);
  playAllVisibleVideos(0);
  scheduleNextSwitch();
})();
