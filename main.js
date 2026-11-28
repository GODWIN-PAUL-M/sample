(function () {
  'use strict';

  /* ── GUARD: wait for DOM ──────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    if (typeof gsap === 'undefined') return;

    /* ── 1. REGISTER PLUGINS & ICONS ────────────────────────── */
    gsap.registerPlugin(ScrollTrigger);
    if (typeof lucide !== 'undefined') lucide.createIcons();

    /* ── 2. LENIS SMOOTH SCROLL ─────────────────────────────── */
    var lenis = null;
    if (typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.2,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2
      });
      lenis.on('scroll', ScrollTrigger.update);
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }

    /* ── 3. CUSTOM CURSOR ───────────────────────────────────── */
    var cursor = document.getElementById('cursor');
    var follower = document.getElementById('cursor-follower');
    if (cursor && follower) {
      var mouseX = window.innerWidth / 2;
      var mouseY = window.innerHeight / 2;
      var followerX = mouseX;
      var followerY = mouseY;

      document.addEventListener('mousemove', function (e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        gsap.set(cursor, { x: mouseX, y: mouseY });
      });

      (function animateFollower() {
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;
        gsap.set(follower, { x: followerX, y: followerY });
        requestAnimationFrame(animateFollower);
      })();

      var interactiveEls = document.querySelectorAll('a, button, .work-item, .service-item, .marquee-item');
      interactiveEls.forEach(function (el) {
        el.addEventListener('mouseenter', function () {
          gsap.to(cursor, { scale: 2.5, duration: 0.3, ease: 'power2.out' });
          gsap.to(follower, { scale: 2, opacity: 0.6, duration: 0.4, ease: 'power2.out' });
        });
        el.addEventListener('mouseleave', function () {
          gsap.to(cursor, { scale: 1, duration: 0.3, ease: 'power2.out' });
          gsap.to(follower, { scale: 1, opacity: 1, duration: 0.4, ease: 'power2.out' });
        });
      });

      document.addEventListener('mouseleave', function () {
        gsap.to([cursor, follower], { opacity: 0, duration: 0.3 });
      });
      document.addEventListener('mouseenter', function () {
        gsap.to([cursor, follower], { opacity: 1, duration: 0.3 });
      });
    }

    /* ── 4. NAVBAR ──────────────────────────────────────────── */
    var navbar = document.getElementById('navbar');
    var hamburger = document.querySelector('.nav-hamburger');
    var navMenu = document.querySelector('.nav-menu');
    var menuLinks = document.querySelectorAll('.nav-menu-links a');
    var menuOpen = false;

    if (navbar) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 80) {
          navbar.classList.add('navbar--scrolled');
        } else {
          navbar.classList.remove('navbar--scrolled');
        }
      }, { passive: true });
    }

    function openMenu() {
      if (!navMenu || !hamburger) return;
      menuOpen = true;
      navMenu.classList.add('is-open');
      hamburger.setAttribute('aria-expanded', 'true');
      var spans = hamburger.querySelectorAll('span');
      gsap.to(spans[0], { rotation: 45, y: 7.5, duration: 0.4, ease: 'power2.inOut' });
      gsap.to(spans[1], { opacity: 0, x: -10, duration: 0.2 });
      gsap.to(spans[2], { rotation: -45, y: -7.5, duration: 0.4, ease: 'power2.inOut' });
      gsap.fromTo(menuLinks,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.07, duration: 0.65, ease: 'power3.out', delay: 0.25 }
      );
    }

    function closeMenu() {
      if (!navMenu || !hamburger) return;
      menuOpen = false;
      navMenu.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      var spans = hamburger.querySelectorAll('span');
      gsap.to(spans[0], { rotation: 0, y: 0, duration: 0.4, ease: 'power2.inOut' });
      gsap.to(spans[1], { opacity: 1, x: 0, duration: 0.3, delay: 0.1 });
      gsap.to(spans[2], { rotation: 0, y: 0, duration: 0.4, ease: 'power2.inOut' });
    }

    if (hamburger) hamburger.addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });
    menuLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
        if (lenis) setTimeout(function () { lenis.scrollTo(link.getAttribute('href'), { offset: -80 }); }, 400);
      });
    });

    /* ── 5. HERO ENTRANCE ───────────────────────────────────── */
    var heroLines = document.querySelectorAll('#hero .hero-line');
    heroLines.forEach(function (line) {
      var indent = line.getAttribute('data-indent') || '0vw';
      line.style.paddingLeft = indent;
    });

    var heroTl = gsap.timeline({ delay: 0.15 });
    var eyebrow = document.querySelector('.hero-eyebrow');
    if (eyebrow) {
      heroTl.fromTo(eyebrow, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
    }

    if (typeof SplitType !== 'undefined' && heroLines.length) {
      heroLines.forEach(function (line, i) {
        var split = new SplitType(line, { types: 'chars' });
        gsap.set(split.chars, { transformPerspective: 600 });
        heroTl.fromTo(split.chars,
          { y: '110%', opacity: 0, rotateX: -40 },
          { y: '0%', opacity: 1, rotateX: 0, stagger: 0.02, duration: 0.9, ease: 'expo.out' },
          i === 0 ? '-=0.4' : '-=0.75'
        );
      });
    } else {
      heroTl.fromTo(heroLines,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.1, duration: 0.9, ease: 'expo.out' },
        '-=0.4'
      );
    }

    var heroImageBlock = document.querySelector('.hero-image-block');
    if (heroImageBlock) {
      heroTl.fromTo(heroImageBlock,
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'expo.inOut' },
        '-=1.2'
      );
    }

    var heroContent = document.querySelector('.hero-content');
    if (heroContent) {
      heroTl.fromTo(heroContent, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.5');
    }

    var heroScrollHint = document.querySelector('.hero-scroll-hint');
    if (heroScrollHint) {
      heroTl.fromTo(heroScrollHint, { opacity: 0 }, { opacity: 1, duration: 0.6 }, '-=0.3');
    }

    /* ── 6. TICKER ──────────────────────────────────────────── */
    var tickerTrack = document.querySelector('.ticker-track');
    if (tickerTrack) {
      gsap.to(tickerTrack, { x: '-50%', duration: 30, repeat: -1, ease: 'none' });
    }

    /* ── 7. HERO MOUSE PARALLAX ─────────────────────────────── */
    var heroSection = document.getElementById('hero');
    if (heroSection && heroImageBlock) {
      heroSection.addEventListener('mousemove', function (e) {
        var rect = heroSection.getBoundingClientRect();
        var cx = rect.width / 2;
        var cy = rect.height / 2;
        var dx = e.clientX - rect.left - cx;
        var dy = e.clientY - rect.top - cy;
        gsap.to(heroImageBlock, { x: dx * 0.022, y: dy * 0.014, duration: 1, ease: 'power2.out' });
        var headline = document.querySelector('.hero-headline');
        if (headline) gsap.to(headline, { x: dx * -0.007, y: dy * -0.004, duration: 1, ease: 'power2.out' });
        if (eyebrow) gsap.to(eyebrow, { x: dx * 0.004, duration: 1, ease: 'power2.out' });
      });

      heroSection.addEventListener('mouseleave', function () {
        gsap.to([heroImageBlock, '.hero-headline', eyebrow], { x: 0, y: 0, duration: 0.8, ease: 'power2.out' });
      });
    }

    /* ── 8. SCROLL PARALLAX ON HERO IMAGE ───────────────────── */
    if (heroImageBlock) {
      var heroImg = heroImageBlock.querySelector('img');
      if (heroImg) {
        gsap.to(heroImg, {
          y: 100,
          ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1.8 }
        });
      }
    }

    /* ── 9. SECTION HEADING REVEALS ─────────────────────────── */
    document.querySelectorAll('.work-header h2, #services .work-header h2, #process .work-header h2').forEach(function (heading) {
      if (typeof SplitType !== 'undefined') {
        var split = new SplitType(heading, { types: 'chars' });
        gsap.fromTo(split.chars,
          { y: '110%', opacity: 0 },
          {
            y: '0%', opacity: 1, stagger: 0.014, duration: 0.85, ease: 'expo.out',
            scrollTrigger: { trigger: heading, start: 'top 88%', toggleActions: 'play none none none' }
          }
        );
      } else {
        gsap.fromTo(heading, { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out',
            scrollTrigger: { trigger: heading, start: 'top 88%', toggleActions: 'play none none none' }
          }
        );
      }
    });

    document.querySelectorAll('.section-num, .about-header .section-num').forEach(function (el) {
      gsap.fromTo(el, { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none none' }
        }
      );
    });

    /* ── 10. WORK ITEMS ─────────────────────────────────────── */
    document.querySelectorAll('.work-item').forEach(function (item, i) {
      gsap.fromTo(item, { opacity: 0, y: 80 },
        { opacity: 1, y: 0, duration: 1, ease: 'expo.out', delay: (i % 2) * 0.12,
          scrollTrigger: { trigger: item, start: 'top 90%', toggleActions: 'play none none none' }
        }
      );
    });

    /* ── 11. CASE STUDY CINEMATIC SEQUENCE ──────────────────── */
    var csPin = document.querySelector('.case-study-pin');
    var wireframeStage = document.querySelector('.cs-stage[data-stage="wireframe"]');
    var designStage = document.querySelector('.cs-stage[data-stage="design"]');
    var liveStage = document.querySelector('.cs-stage[data-stage="live"]');
    var csLines = document.querySelectorAll('#wireframe-svg .cs-line');
    var csLabel = document.querySelector('.cs-label');
    var csCounter = document.querySelector('.cs-counter');
    var csProgressFill = document.querySelector('.cs-progress-fill');
    var designFocal = document.querySelector('.cs-design-focal');
    var blockHero = document.querySelector('.cs-block--hero');
    var blockContent = document.querySelector('.cs-block--content');
    var blockAccent = document.querySelector('.cs-block--accent');
    var browserFrame = document.querySelector('.cs-browser-frame');

    if (csPin && wireframeStage && designStage && liveStage) {
      /* Init SVG draw-on */
      csLines.forEach(function (line) {
        var len = 0;
        try { len = line.getTotalLength(); } catch (e) {
          /* Fallback for rect/line without getTotalLength */
          var bbox = line.getBBox ? line.getBBox() : { width: 100, height: 100 };
          len = bbox.width * 2 + bbox.height * 2;
          if (!len) len = 400;
        }
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
      });

      var csTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#case-study',
          start: 'top top',
          end: '+=300%',
          scrub: 1.5,
          pin: csPin,
          anticipatePin: 1
        }
      });

      /* Phase 1 — WIREFRAME */
      csTl
        .to(wireframeStage, { opacity: 1, duration: 0.08 }, 0)
        .to(csLines, { strokeDashoffset: 0, stagger: 0.01, duration: 0.3, ease: 'none' }, 0.03)
        .to(csProgressFill, { width: '33%', duration: 0.33, ease: 'none' }, 0)
        .add(function () {
          if (csLabel) csLabel.textContent = 'WIREFRAME';
          if (csCounter) csCounter.textContent = '01 / 03';
        }, 0.01);

      /* Phase 2 — DESIGN */
      csTl
        .to(wireframeStage, { opacity: 0, duration: 0.07 }, 0.3)
        .to(designStage, { opacity: 1, duration: 0.08 }, 0.31)
        .fromTo(designFocal, { scale: 1 }, { scale: 1.75, duration: 0.32, ease: 'power2.inOut' }, 0.31)
        .to(blockHero, { clipPath: 'inset(0% 0 0 0)', duration: 0.14, ease: 'power2.out' }, 0.37)
        .to(blockContent, { clipPath: 'inset(0 0% 0 0)', duration: 0.12, ease: 'power2.out' }, 0.44)
        .to(blockAccent, { clipPath: 'inset(0 0% 0 0)', duration: 0.12, ease: 'power2.out' }, 0.48)
        .to(csProgressFill, { width: '66%', duration: 0.33, ease: 'none' }, 0.33)
        .add(function () {
          if (csLabel) csLabel.textContent = 'DESIGN';
          if (csCounter) csCounter.textContent = '02 / 03';
        }, 0.33);

      /* Phase 3 — LIVE */
      csTl
        .to(designStage, { opacity: 0, duration: 0.07 }, 0.64)
        .to(designFocal, { scale: 1, duration: 0.07 }, 0.64)
        .to(liveStage, { opacity: 1, duration: 0.09 }, 0.65)
        .to(browserFrame, { clipPath: 'inset(0 0 0% 0)', duration: 0.3, ease: 'expo.out' }, 0.67)
        .to(csProgressFill, { width: '100%', duration: 0.34, ease: 'none' }, 0.66)
        .add(function () {
          if (csLabel) csLabel.textContent = 'LIVE SITE';
          if (csCounter) csCounter.textContent = '03 / 03';
        }, 0.66);
    }

    /* ── 12. SERVICES ───────────────────────────────────────── */
    document.querySelectorAll('.service-item').forEach(function (item, i) {
      gsap.fromTo(item, { opacity: 0, x: -60 },
        { opacity: 1, x: 0, duration: 0.75, ease: 'expo.out',
          scrollTrigger: { trigger: item, start: 'top 92%', toggleActions: 'play none none none' }
        }
      );
    });

    /* ── 13. PROCESS PROGRESS LINE ──────────────────────────── */
    var processLineFill = document.querySelector('.process-line-fill');
    var processStepsCol = document.querySelector('.process-steps-col');
    if (processLineFill && processStepsCol) {
      gsap.to(processLineFill, {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: processStepsCol,
          start: 'top 60%',
          end: 'bottom 60%',
          scrub: 1.2
        }
      });
    }

    document.querySelectorAll('.process-step').forEach(function (step) {
      gsap.fromTo(step, { opacity: 0, x: 60 },
        { opacity: 1, x: 0, duration: 0.8, ease: 'expo.out',
          scrollTrigger: { trigger: step, start: 'top 90%', toggleActions: 'play none none none' }
        }
      );
    });

    /* ── 14. ABOUT WORD REVEAL ──────────────────────────────── */
    var aboutWords = document.querySelectorAll('.about-statement .word');
    if (aboutWords.length) {
      gsap.to(aboutWords, {
        opacity: 1,
        stagger: 0.035,
        ease: 'none',
        scrollTrigger: {
          trigger: '.about-statement',
          start: 'top 72%',
          end: 'bottom 32%',
          scrub: 1.2
        }
      });
    }

    /* ── 15. STAT COUNTERS ──────────────────────────────────── */
    document.querySelectorAll('.stat-number').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var obj = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: function () {
          gsap.to(obj, {
            val: target,
            duration: 2,
            ease: 'power2.out',
            onUpdate: function () { el.textContent = Math.round(obj.val); }
          });
        }
      });
    });

    /* ── 16. ABOUT IMAGE PARALLAX ───────────────────────────── */
    var aboutImg = document.querySelector('.about-image img');
    if (aboutImg) {
      gsap.fromTo(aboutImg, { y: 40 }, {
        y: -40, ease: 'none',
        scrollTrigger: { trigger: '.about-image', start: 'top bottom', end: 'bottom top', scrub: 1.8 }
      });
    }

    /* ── 17. ABOUT SECTION ENTRANCE ─────────────────────────── */
    var aboutHeader = document.querySelector('.about-header h2');
    if (aboutHeader) {
      if (typeof SplitType !== 'undefined') {
        var aboutSplit = new SplitType(aboutHeader, { types: 'chars' });
        gsap.fromTo(aboutSplit.chars,
          { y: '110%', opacity: 0 },
          { y: '0%', opacity: 1, stagger: 0.015, duration: 0.85, ease: 'expo.out',
            scrollTrigger: { trigger: aboutHeader, start: 'top 88%', toggleActions: 'play none none none' }
          }
        );
      }
    }

    /* ── 18. DUAL MARQUEE ───────────────────────────────────── */
    var marqueeRows = document.querySelectorAll('.marquee-row');
    if (marqueeRows.length >= 2) {
      var track1 = marqueeRows[0].querySelector('.marquee-track');
      var track2 = marqueeRows[1].querySelector('.marquee-track');

      var t1 = null, t2 = null;
      if (track1) {
        t1 = gsap.to(track1, { x: '-50%', duration: 34, repeat: -1, ease: 'none' });
      }
      if (track2) {
        gsap.set(track2, { x: '-50%' });
        t2 = gsap.to(track2, { x: '0%', duration: 28, repeat: -1, ease: 'none' });
      }

      if (t1) {
        marqueeRows[0].addEventListener('mouseenter', function () { t1.pause(); });
        marqueeRows[0].addEventListener('mouseleave', function () { t1.play(); });
      }
      if (t2) {
        marqueeRows[1].addEventListener('mouseenter', function () { t2.pause(); });
        marqueeRows[1].addEventListener('mouseleave', function () { t2.play(); });
      }
    }

    /* ── 19. FINAL CTA HEADLINE ─────────────────────────────── */
    var ctaLines = document.querySelectorAll('#contact .hero-line');
    ctaLines.forEach(function (line) {
      var indent = line.getAttribute('data-indent') || '0vw';
      line.style.paddingLeft = indent;
    });
    if (typeof SplitType !== 'undefined' && ctaLines.length) {
      ctaLines.forEach(function (line, i) {
        var split = new SplitType(line, { types: 'chars' });
        gsap.fromTo(split.chars,
          { y: '110%', opacity: 0 },
          { y: '0%', opacity: 1, stagger: 0.016, duration: 0.85, ease: 'expo.out',
            scrollTrigger: { trigger: line, start: 'top 90%', toggleActions: 'play none none none' }
          }
        );
      });
    } else {
      gsap.fromTo(ctaLines, { y: 60, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.1, duration: 0.85, ease: 'expo.out',
          scrollTrigger: { trigger: '#contact', start: 'top 80%', toggleActions: 'play none none none' }
        }
      );
    }

    /* ── 20. MAGNETIC BUTTON ────────────────────────────────── */
    var magneticBtn = document.querySelector('.cta-magnetic');
    if (magneticBtn) {
      magneticBtn.addEventListener('mousemove', function (e) {
        var rect = magneticBtn.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = (e.clientX - cx) * 0.42;
        var dy = (e.clientY - cy) * 0.42;
        gsap.to(magneticBtn, { x: dx, y: dy, duration: 0.45, ease: 'power2.out' });
      });
      magneticBtn.addEventListener('mouseleave', function () {
        gsap.to(magneticBtn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1.1, 0.4)' });
      });
    }

    /* ── 21. FOOTER ENTRANCE ────────────────────────────────── */
    var footerWordmark = document.querySelector('.footer-wordmark');
    if (footerWordmark) {
      gsap.fromTo(footerWordmark, { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out',
          scrollTrigger: { trigger: footerWordmark, start: 'top 92%', toggleActions: 'play none none none' }
        }
      );
    }

    /* ── 22. CTA SECTION ENTRANCE ───────────────────────────── */
    var ctaEmail = document.querySelector('.cta-email');
    var ctaMagWrapper = document.querySelector('.cta-magnetic-wrapper');
    if (ctaEmail) {
      gsap.fromTo(ctaEmail, { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out',
          scrollTrigger: { trigger: ctaEmail, start: 'top 92%', toggleActions: 'play none none none' }
        }
      );
    }
    if (ctaMagWrapper) {
      gsap.fromTo(ctaMagWrapper, { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out',
          scrollTrigger: { trigger: ctaMagWrapper, start: 'top 92%', toggleActions: 'play none none none' }
        }
      );
    }

    /* ── 23. MATCHMEDIA: MOBILE + REDUCED MOTION ────────────── */
    var mm = gsap.matchMedia();

    mm.add('(max-width: 767px)', function () {
      /* Kill case study pin on mobile */
      ScrollTrigger.getAll().forEach(function (st) {
        if (st.vars && st.vars.pin && document.querySelector('.case-study-pin') &&
            st.vars.pin === document.querySelector('.case-study-pin')) {
          st.kill();
        }
      });
      /* Show all stages statically */
      var allStages = document.querySelectorAll('.cs-stage');
      allStages.forEach(function (s) {
        gsap.set(s, { opacity: 1, position: 'relative', display: 'block' });
      });
      var caseEl = document.getElementById('case-study');
      if (caseEl) caseEl.style.height = 'auto';
      var pinEl = document.querySelector('.case-study-pin');
      if (pinEl) {
        pinEl.style.position = 'static';
        pinEl.style.height = 'auto';
        pinEl.style.flexDirection = 'column';
        pinEl.style.padding = '3rem 1.5rem';
        pinEl.style.gap = '3rem';
      }
      return function () {};
    });

    mm.add('(prefers-reduced-motion: reduce)', function () {
      /* Stop all GSAP animations */
      gsap.globalTimeline.clear();
      ScrollTrigger.getAll().forEach(function (st) { st.kill(); });
      if (lenis) lenis.destroy();
      if (cursor) cursor.style.display = 'none';
      if (follower) follower.style.display = 'none';

      /* Restore element visibility */
      document.querySelectorAll('.hero-line, .hero-eyebrow, .hero-subtext, .hero-ctas, .hero-scroll-hint').forEach(function (el) {
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.clipPath = 'none';
      });
      document.querySelectorAll('.about-statement .word').forEach(function (w) { w.style.opacity = '1'; });
      document.querySelectorAll('.work-item, .service-item, .process-step').forEach(function (el) {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      document.querySelectorAll('.cs-stage').forEach(function (s) { s.style.opacity = '1'; });
      if (tickerTrack) tickerTrack.style.transform = 'none';

      return function () {};
    });

  } /* end init() */

})();
