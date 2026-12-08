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

  // Screen 2 Center Interactive Dummy 3D Album Showcase (auto-rotate + clickable dots/arrows + click to open original album)
  const demoStage = track.querySelector('#mb-demo-stage');
  const demoTrack = track.querySelector('#mb-demo-track');
  const demoDots = track.querySelector('#mb-demo-dots');
  const demoPrev = track.querySelector('.mb-demo-arrow.is-prev');
  const demoNext = track.querySelector('.mb-demo-arrow.is-next');
  const defaultAlbumUrl = cfg.motionbookAlbumUrl || 'https://app.shootmagic.in/view/2bce3cc5de0f4fcab10530263478d39c';
  const demoAlbums = Array.isArray(cfg.motionbookDemoAlbums) && cfg.motionbookDemoAlbums.length
    ? cfg.motionbookDemoAlbums
    : [
        { title: 'Royal Wedding', subtitle: '3D Gold Keepsake Book', image: 'assets/img/demo-albums/royal-wedding.jpg', url: defaultAlbumUrl },
        { title: 'Pre-Wedding Story', subtitle: 'Golden Sunset Spreads', image: 'assets/img/demo-albums/pre-wedding.jpg', url: defaultAlbumUrl },
        { title: 'Wedding Ceremony', subtitle: 'Flat Pages · Magic Glow', image: 'assets/img/demo-albums/reception.jpg', url: defaultAlbumUrl },
        { title: 'Ring Ceremony', subtitle: 'Luxury Editorial Flipbook', image: 'assets/img/demo-albums/engagement.jpg', url: defaultAlbumUrl },
        { title: 'Baby Milestone', subtitle: 'Warm Studio Memory Book', image: 'assets/img/demo-albums/baby-milestone.jpg', url: defaultAlbumUrl }
      ];

  if (demoStage && demoTrack && demoDots && demoAlbums.length) {
    let demoActive = Math.min(2, demoAlbums.length - 1);
    let demoTimer = null;
    const DEMO_DELAY = 3200;
    const demoCards = [];

    demoAlbums.forEach((album, index) => {
      const card = document.createElement('a');
      card.className = 'mb-demo-card';
      card.href = album.url || defaultAlbumUrl;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.setAttribute('aria-label', `Open ${album.title || 'MotionBook Album'} in browser`);

      const img = document.createElement('img');
      img.src = album.image;
      img.alt = album.title || 'Sample wedding album';
      img.loading = 'eager';

      const scrim = document.createElement('span');
      scrim.className = 'mb-demo-card-scrim';
      scrim.setAttribute('aria-hidden', 'true');

      const chip = document.createElement('span');
      chip.className = 'mb-demo-play-chip';
      chip.setAttribute('aria-hidden', 'true');
      chip.innerHTML = '<i class="bi bi-play-fill"></i> View Live';

      const meta = document.createElement('span');
      meta.className = 'mb-demo-card-meta';
      const strong = document.createElement('strong');
      strong.textContent = album.title || `Album ${index + 1}`;
      const small = document.createElement('small');
      small.textContent = album.subtitle || 'Open 3D Flipbook';
      meta.appendChild(strong);
      meta.appendChild(small);

      card.appendChild(img);
      card.appendChild(scrim);
      card.appendChild(chip);
      card.appendChild(meta);
      card.addEventListener('click', event => {
        event.stopPropagation();
        scheduleNextSwitch();
      });
      demoTrack.appendChild(card);
      demoCards.push(card);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'mb-demo-dot';
      dot.setAttribute('aria-label', `Show ${album.title || `Album ${index + 1}`}`);
      dot.addEventListener('click', event => {
        event.stopPropagation();
        showDemoAlbum(index);
        restartDemoAuto();
        scheduleNextSwitch();
      });
      demoDots.appendChild(dot);
    });

    function showDemoAlbum(index) {
      demoActive = ((index % demoAlbums.length) + demoAlbums.length) % demoAlbums.length;
      const mobileSpacing = window.innerWidth < 640 ? 92 : 146;

      demoCards.forEach((card, cardIndex) => {
        let offset = cardIndex - demoActive;
        if (offset > demoAlbums.length / 2) offset -= demoAlbums.length;
        if (offset < -demoAlbums.length / 2) offset += demoAlbums.length;

        const distance = Math.abs(offset);
        const x = offset * mobileSpacing;
        const scale = offset === 0 ? 1 : distance === 1 ? 0.8 : 0.62;
        const rotate = offset * -9;
        const y = distance === 0 ? -4 : distance === 1 ? 10 : 22;
        const opacity = distance > 2 ? 0 : distance === 2 ? 0.56 : 1;
        const zIndex = 10 - distance;

        card.style.transform = `translate3d(${x}px, ${y}px, ${-distance * 95}px) rotateY(${rotate}deg) scale(${scale})`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(zIndex);
        card.style.filter = offset === 0 ? 'brightness(1.06)' : 'brightness(.72)';
        card.classList.toggle('is-active', offset === 0);
        card.classList.toggle('is-hidden', distance > 2);
        card.setAttribute('aria-current', offset === 0 ? 'true' : 'false');
        card.tabIndex = distance > 2 ? -1 : 0;
      });

      [...demoDots.children].forEach((dot, dotIndex) => {
        dot.setAttribute('aria-current', dotIndex === demoActive ? 'true' : 'false');
      });
    }

    function stopDemoAuto() {
      if (demoTimer) window.clearInterval(demoTimer);
      demoTimer = null;
    }
    function startDemoAuto() {
      stopDemoAuto();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      demoTimer = window.setInterval(() => showDemoAlbum(demoActive + 1), DEMO_DELAY);
    }
    function restartDemoAuto() {
      stopDemoAuto();
      startDemoAuto();
    }

    if (demoPrev) {
      demoPrev.addEventListener('click', event => {
        event.stopPropagation();
        showDemoAlbum(demoActive - 1);
        restartDemoAuto();
        scheduleNextSwitch();
      });
    }
    if (demoNext) {
      demoNext.addEventListener('click', event => {
        event.stopPropagation();
        showDemoAlbum(demoActive + 1);
        restartDemoAuto();
        scheduleNextSwitch();
      });
    }

    let demoTouchX = 0;
    demoStage.addEventListener('touchstart', event => {
      demoTouchX = event.changedTouches[0].clientX;
    }, { passive: true });
    demoStage.addEventListener('touchend', event => {
      const delta = event.changedTouches[0].clientX - demoTouchX;
      if (Math.abs(delta) > 36) {
        showDemoAlbum(demoActive + (delta < 0 ? 1 : -1));
        restartDemoAuto();
        scheduleNextSwitch();
      }
    }, { passive: true });

    demoStage.addEventListener('mouseenter', () => {
      stopDemoAuto();
      scheduleNextSwitch();
    });
    demoStage.addEventListener('mouseleave', startDemoAuto);
    demoStage.addEventListener('pointerdown', event => {
      event.stopPropagation();
      scheduleNextSwitch();
    });
    window.addEventListener('resize', () => showDemoAlbum(demoActive));

    showDemoAlbum(demoActive);
    startDemoAuto();
  }

  function setLoggedIn(isLoggedIn) {
    if (!authGuest || !authLogged) return;
    authGuest.hidden = Boolean(isLoggedIn);
    authLogged.hidden = !isLoggedIn;
  }

  function hasSessionCookie() {
    const c = document.cookie || '';
    return /(?:^|;\s*)shootmagic_logged_in=(?:1|true)(?:;|$)/i.test(c);
  }

  if (hasSessionCookie()) {
    setLoggedIn(true);
  } else {
    setLoggedIn(false);
    if (cfg.motionbookAuthCheckUrl) {
      fetch(cfg.motionbookAuthCheckUrl, { credentials: 'include' })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
          if (data && (data.loggedIn || data.authenticated || data.user)) {
            setLoggedIn(true);
          }
        })
        .catch(() => {});
    }
  }

  // Initialize Slide 0 cleanly
  origSlides[0].classList.add('is-active');
  updateDots(0);
  syncPanels(0);
  playAllVisibleVideos(0);
  scheduleNextSwitch();

  // Pause hero carousel auto-advance briefly when user interacts inside Screen 1 feature cards
  stage.querySelectorAll('.am-intro-cards').forEach(nav => {
    nav.addEventListener('mouseenter', () => {
      if (inactivityTimer) window.clearTimeout(inactivityTimer);
    });
    nav.addEventListener('mouseleave', () => scheduleNextSwitch());
    nav.addEventListener('pointerdown', e => {
      e.stopPropagation();
      scheduleNextSwitch();
    });
  });

  // Animated gold particles for Screen 1 intro (renders on both real Slide 0 and its infinite RTL clone)
  const particleCanvases = [...stage.querySelectorAll('.am-intro-particles')];
  if (particleCanvases.length) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const states = particleCanvases.map(canvas => ({
      canvas,
      ctx: canvas.getContext('2d'),
      w: 0,
      h: 0,
      items: []
    })).filter(s => s.ctx);

    let particleFrame = 0;

    function resizeParticles() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      states.forEach(s => {
        const host = s.canvas.parentElement;
        const rect = host ? host.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
        s.w = Math.max(1, Math.round(rect.width));
        s.h = Math.max(1, Math.round(rect.height));
        s.canvas.width = Math.round(s.w * dpr);
        s.canvas.height = Math.round(s.h * dpr);
        s.canvas.style.width = `${s.w}px`;
        s.canvas.style.height = `${s.h}px`;
        s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(75, Math.max(28, Math.floor(s.w / 20)));
        s.items = Array.from({ length: count }, () => ({
          x: Math.random() * s.w,
          y: Math.random() * s.h,
          r: Math.random() * 1.6 + 0.35,
          vy: Math.random() * 0.34 + 0.08,
          vx: (Math.random() - 0.5) * 0.18,
          a: Math.random() * 0.5 + 0.12,
          p: Math.random() * 6.28
        }));
      });
    }

    function drawParticles(t = 0) {
      states.forEach(s => {
        const { ctx, w, h, items } = s;
        ctx.clearRect(0, 0, w, h);
        for (const q of items) {
          q.y -= q.vy;
          q.x += q.vx;
          if (q.y < -5) {
            q.y = h + 5;
            q.x = Math.random() * w;
          }
          if (q.x < -5) q.x = w + 5;
          if (q.x > w + 5) q.x = -5;
          const pulse = 0.65 + Math.sin(t * 0.001 + q.p) * 0.35;
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,${Math.floor(178 + q.r * 20)},42,${q.a * pulse})`;
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(255,180,30,.7)';
          ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      });
      if (!reduced) particleFrame = window.requestAnimationFrame(drawParticles);
    }

    resizeParticles();
    if (reduced) drawParticles(0);
    else particleFrame = window.requestAnimationFrame(drawParticles);

    window.addEventListener('resize', () => {
      window.cancelAnimationFrame(particleFrame);
      resizeParticles();
      if (reduced) drawParticles(0);
      else particleFrame = window.requestAnimationFrame(drawParticles);
    });
  }
})();
