
document.addEventListener('DOMContentLoaded', () => {
  /* ---- Page loader: name reveal, then curtain away ---- */
  (function initLoader() {
    const loader = document.getElementById('pageLoader');
    if (!loader) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const letters = loader.querySelectorAll('.loader-name span');
    const htmlEl = document.documentElement;
    htmlEl.classList.add('loading-lock');

    letters.forEach((el, i) => {
      el.style.transitionDelay = (reduceMotion ? 0 : i * 35) + 'ms';
    });

    const t = reduceMotion
      ? { lettersIn: 0, roleIn: 60, barIn: 120, leave: 320, done: 500 }
      : { lettersIn: 60, roleIn: 750, barIn: 1000, leave: 3200, done: 4000 };

    setTimeout(() => loader.classList.add('is-letters-in'), t.lettersIn);
    setTimeout(() => loader.classList.add('is-role-in'), t.roleIn);
    setTimeout(() => loader.classList.add('is-bar-in'), t.barIn);
    setTimeout(() => {
      loader.classList.add('is-leaving');
      htmlEl.classList.remove('loading-lock');
    }, t.leave);
    setTimeout(() => loader.classList.add('is-done'), t.done);
  })();

  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  if (!root.getAttribute('data-theme')) {
    root.setAttribute('data-theme', 'dark');
  }
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (err) {}
  });

  /* ---- Animated smooth-scroll for top nav links ---- */
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function animateScrollTo(targetY, duration) {
    const startY = window.scrollY || window.pageYOffset;
    const distance = targetY - startY;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeInOutCubic(progress);
      window.scrollTo(0, startY + distance * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const navEl = document.getElementById('nav');
  document.querySelectorAll('.nav-link, .logo, .mobile-menu-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      closeMobileMenu();
      const navHeight = navEl ? navEl.offsetHeight : 0;
      const targetY = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      animateScrollTo(Math.max(targetY, 0), 900);
      if (history.pushState) history.pushState(null, '', href);
      setActiveNavLink(href);
    });
  });

  /* ---- Scroll-spy: highlight the nav link for whichever section is in view ---- */
  const navSpyLinks = document.querySelectorAll('.nav-link, .mobile-menu-link');
  function setActiveNavLink(hash) {
    navSpyLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === hash);
    });
  }
  const spySections = ['home', 'about', 'resume', 'skills-tools', 'reviews', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if ('IntersectionObserver' in window && spySections.length) {
    const navSpyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNavLink('#' + entry.target.id);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    spySections.forEach((section) => navSpyObserver.observe(section));
  }

  /* ---- Mobile hamburger menu ---- */
  const navBurger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileMenuBackdrop = document.getElementById('mobileMenuBackdrop');

  /* Prevent background scroll while the menu is open WITHOUT touching
     html/body overflow — toggling overflow:hidden on the root element
     resets the page's scroll position back to the top in most browsers,
     which is exactly the "jumps back to top on hamburger click" bug.
     Swallowing wheel/touch scroll events instead keeps the page pinned
     right where it was. */
  function preventBgScrollMenu(e) {
    if (e.target.closest('.mobile-menu')) return;
    e.preventDefault();
  }
  function openMobileMenu() {
    if (!navBurger || !mobileMenu) return;
    navBurger.classList.add('is-open');
    navBurger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    if (mobileMenuBackdrop) mobileMenuBackdrop.classList.add('is-open');
    document.addEventListener('wheel', preventBgScrollMenu, { passive: false });
    document.addEventListener('touchmove', preventBgScrollMenu, { passive: false });
  }
  function closeMobileMenu() {
    if (!navBurger || !mobileMenu) return;
    navBurger.classList.remove('is-open');
    navBurger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    if (mobileMenuBackdrop) mobileMenuBackdrop.classList.remove('is-open');
    document.removeEventListener('wheel', preventBgScrollMenu, { passive: false });
    document.removeEventListener('touchmove', preventBgScrollMenu, { passive: false });
  }
  if (navBurger) {
    navBurger.addEventListener('click', () => {
      if (navBurger.classList.contains('is-open')) closeMobileMenu();
      else openMobileMenu();
    });
  }
  if (mobileMenuBackdrop) mobileMenuBackdrop.addEventListener('click', closeMobileMenu);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 820) closeMobileMenu();
  });

  /* ---- Custom cursor: dot + trailing ring ---- */
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  const labelWrap = document.createElement('div');
  labelWrap.className = 'cursor-label-wrap';
  const label = document.createElement('span');
  label.className = 'cursor-label';
  labelWrap.appendChild(label);
  document.body.appendChild(dot);
  document.body.appendChild(ring);
  document.body.appendChild(labelWrap);

  let mouseX = 0, mouseY = 0;
  let dotX = 0, dotY = 0;
  let ringX = 0, ringY = 0;
  let prevRingX = 0, prevRingY = 0;
  let labelX = 0, labelY = 0;
  let cursorStarted = false;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!cursorStarted) {
      cursorStarted = true;
      dotX = ringX = labelX = mouseX;
      dotY = ringY = labelY = mouseY;
      root.classList.add('custom-cursor');
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    }
  });

  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    if (cursorStarted) {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    }
  });

  /* Every layer eases toward the raw pointer position on each frame instead of
     snapping to it directly — this is what makes the motion feel smooth/fluid
     rather than jittery, with the dot/label tracking tighter than the ring. */
  (function animateCursor() {
    dotX += (mouseX - dotX) * 0.35;
    dotY += (mouseY - dotY) * 0.35;
    labelX += (mouseX - labelX) * 0.35;
    labelY += (mouseY - labelY) * 0.35;
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
    labelWrap.style.transform = `translate(${labelX}px, ${labelY}px)`;

    /* Elastic squish: stretch the ring along its direction of travel based on
       how fast it's currently moving, like a soft blob of jelly being dragged. */
    const vx = ringX - prevRingX;
    const vy = ringY - prevRingY;
    prevRingX = ringX;
    prevRingY = ringY;
    const speed = Math.min(Math.hypot(vx, vy), 40);
    const angle = speed > 0.5 ? Math.atan2(vy, vx) * (180 / Math.PI) : 0;
    const stretch = 1 + (speed / 40) * 0.55;
    const squish = 1 - (speed / 40) * 0.3;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%) rotate(${angle}deg) scale(${stretch}, ${squish}) rotate(${-angle}deg)`;
    requestAnimationFrame(animateCursor);
  })();

  const cursorHoverTargets = document.querySelectorAll(
    'a, button, .link-card, .nav-link, .theme-toggle, .service-item, .resume-item'
  );
  cursorHoverTargets.forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });

  /* ---- "Click to see" cursor label on clickable elements ---- */
  const cursorLabelTargets = document.querySelectorAll('[data-cursor]');
  cursorLabelTargets.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      const text = el.getAttribute('data-cursor');
      if (text.includes('↗')) {
        const word = text.replace('↗', '').trim();
        label.innerHTML = word + ' <span class="cursor-label-arrow">↗</span>';
      } else {
        label.textContent = text;
      }
      label.classList.add('is-active');
      dot.classList.add('is-labelled');
      ring.classList.add('is-labelled');
    });
    el.addEventListener('mouseleave', () => {
      label.classList.remove('is-active');
      dot.classList.remove('is-labelled');
      ring.classList.remove('is-labelled');
    });
  });

  /* ---- Scroll reveal animation ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---- Scroll progress bar ---- */
  const progressBar = document.getElementById('scrollProgress');
  let ticking = false;

  function updateOnScroll() {
    const doc = document.documentElement;
    const scrollTop = doc.scrollTop || document.body.scrollTop;
    const scrollHeight = doc.scrollHeight - doc.clientHeight;
    const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }, { passive: true });
  updateOnScroll();

  /* ---- My Projects: case-study overlay (content is the literal Overlay.png export) ---- */
  const projectModal = document.getElementById('projectModal');
  const projectModalBackdrop = document.getElementById('projectModalBackdrop');
  const projectModalCard = document.getElementById('projectModalCard');
  const projectModalScrollbar = document.getElementById('projectModalScrollbar');
  const projectModalScrollbarThumb = document.getElementById('projectModalScrollbarThumb');

  /* Prevent background scroll while the modal is open WITHOUT touching
     html/body overflow (that breaks position:sticky on the nav elsewhere
     on the page) — just swallow wheel/touch scroll events on the document
     while the modal is up, letting the modal's own internal scroll work. */
  function preventBgScroll(e) {
    if (e.target.closest('.project-modal-card')) return;
    e.preventDefault();
  }

  /* Custom scrollbar: .project-modal-card's native scrollbar is hidden (it was
     rendering outside the card's rounded corners). This thumb is a sibling of
     the scrolling element, so it always stays visually inside the card. */
  function updateProjectScrollbar() {
    if (!projectModalCard || !projectModalScrollbar || !projectModalScrollbarThumb) return;
    const { scrollTop, scrollHeight, clientHeight } = projectModalCard;
    if (scrollHeight <= clientHeight + 1) {
      projectModalScrollbar.classList.add('is-hidden');
      return;
    }
    projectModalScrollbar.classList.remove('is-hidden');
    const trackHeight = projectModalScrollbar.clientHeight;
    const thumbHeight = Math.max((clientHeight / scrollHeight) * trackHeight, 30);
    const maxThumbTop = trackHeight - thumbHeight;
    const scrollableMax = scrollHeight - clientHeight;
    const thumbTop = scrollableMax > 0 ? (scrollTop / scrollableMax) * maxThumbTop : 0;
    projectModalScrollbarThumb.style.height = thumbHeight + 'px';
    projectModalScrollbarThumb.style.top = thumbTop + 'px';
  }

  (function initProjectScrollbarDrag() {
    if (!projectModalCard || !projectModalScrollbarThumb || !projectModalScrollbar) return;
    let dragging = false;
    let startY = 0;
    let startScrollTop = 0;

    function onMove(clientY) {
      const trackHeight = projectModalScrollbar.clientHeight;
      const thumbHeight = projectModalScrollbarThumb.offsetHeight;
      const maxThumbTop = trackHeight - thumbHeight;
      const scrollableMax = projectModalCard.scrollHeight - projectModalCard.clientHeight;
      if (maxThumbTop <= 0 || scrollableMax <= 0) return;
      const deltaY = clientY - startY;
      const deltaScroll = (deltaY / maxThumbTop) * scrollableMax;
      projectModalCard.scrollTop = startScrollTop + deltaScroll;
    }
    function stopDrag() {
      dragging = false;
      projectModalScrollbarThumb.classList.remove('is-dragging');
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', stopDrag);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', stopDrag);
    }
    function onMouseMove(e) { if (dragging) onMove(e.clientY); }
    function onTouchMove(e) { if (dragging && e.touches[0]) onMove(e.touches[0].clientY); }
    function startDrag(clientY) {
      dragging = true;
      startY = clientY;
      startScrollTop = projectModalCard.scrollTop;
      projectModalScrollbarThumb.classList.add('is-dragging');
    }
    projectModalScrollbarThumb.addEventListener('mousedown', (e) => {
      e.preventDefault();
      startDrag(e.clientY);
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', stopDrag);
    });
    projectModalScrollbarThumb.addEventListener('touchstart', (e) => {
      if (!e.touches[0]) return;
      startDrag(e.touches[0].clientY);
      document.addEventListener('touchmove', onTouchMove, { passive: true });
      document.addEventListener('touchend', stopDrag);
    });
    projectModalCard.addEventListener('scroll', updateProjectScrollbar, { passive: true });
    window.addEventListener('resize', updateProjectScrollbar);
  })();

  function openProjectModal(id) {
    if (!projectModal) return;
    if (projectModalCard) projectModalCard.scrollTop = 0;
    projectModal.classList.add('is-open');
    projectModal.setAttribute('aria-hidden', 'false');
    if (projectModalBackdrop) projectModalBackdrop.classList.add('is-open');
    document.addEventListener('wheel', preventBgScroll, { passive: false });
    document.addEventListener('touchmove', preventBgScroll, { passive: false });
    requestAnimationFrame(updateProjectScrollbar);
  }
  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove('is-open');
    projectModal.setAttribute('aria-hidden', 'true');
    if (projectModalBackdrop) projectModalBackdrop.classList.remove('is-open');
    document.removeEventListener('wheel', preventBgScroll, { passive: false });
    document.removeEventListener('touchmove', preventBgScroll, { passive: false });
  }
  document.querySelectorAll('.project-expand').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.project-card');
      const id = card ? card.getAttribute('data-project') : null;
      if (id) openProjectModal(id);
    });
  });
  document.querySelectorAll('.project-modal-collapse-hit').forEach((btn) => {
    btn.addEventListener('click', closeProjectModal);
  });
  if (projectModalBackdrop) projectModalBackdrop.addEventListener('click', closeProjectModal);
  /* Close on any click in the outer overlay area (outside the case-study card itself). */
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProjectModal();
  });

  /* ---- Research list: tap/keyboard toggle for touch + accessibility (hover already works via CSS) ---- */
  document.querySelectorAll('.research-item').forEach((item) => {
    item.addEventListener('click', () => {
      const nowOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', nowOpen);
      item.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.click();
      }
    });
  });

  /* ---- Contact info: click-to-copy email/phone ---- */
  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) {}
    document.body.removeChild(ta);
  }
  document.querySelectorAll('.contact-copy-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const text = btn.getAttribute('data-copy') || '';
      const showCopied = () => {
        btn.classList.add('is-copied');
        clearTimeout(btn._copyTimeout);
        btn._copyTimeout = setTimeout(() => btn.classList.remove('is-copied'), 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied).catch(() => { fallbackCopyText(text); showCopied(); });
      } else {
        fallbackCopyText(text);
        showCopied();
      }
    });
  });

  /* ---- Contact form: send straight to abdulbasitshamim03@gmail.com via Web3Forms (no backend needed) ----
     One-time setup (2 minutes, no account/password):
     1. Go to https://web3forms.com
     2. Enter abdulbasitshamim03@gmail.com and click "Create Access Key"
     3. Check that inbox — Web3Forms instantly emails a free Access Key
     4. Paste that key below in place of YOUR_ACCESS_KEY */
  const WEB3FORMS_ACCESS_KEY = '0a4bd10c-258d-4b34-8cce-9bf64f6e5cd2';

  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactFormStatus');
  function setContactStatus(msg, type) {
    if (!contactStatus) return;
    contactStatus.textContent = msg;
    contactStatus.className = 'contact-form-status' + (type ? ' is-' + type : '');
  }
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('.contact-submit');
      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';
      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const phone = contactForm.phone.value.trim();
      const message = contactForm.message.value.trim();

      if (!WEB3FORMS_ACCESS_KEY.startsWith('YOUR_')) {
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }
        setContactStatus('', '');

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: 'Portfolio Inquiry from ' + (name || 'Website Visitor'),
            name: name,
            email: email,
            phone: phone,
            message: message
          })
        })
          .then((res) => res.json())
          .then((data) => {
            if (!data.success) throw new Error('Send failed');
            contactForm.reset();
            setContactStatus('Thanks! Your message has been sent — I’ll get back to you soon.', 'success');
          })
          .catch(() => {
            setContactStatus('Something went wrong sending your message. Please email me directly at abdulbasitshamim03@gmail.com.', 'error');
          })
          .finally(() => {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = originalBtnHTML; }
          });
      } else {
        /* Fallback while EmailJS isn't configured yet: open the visitor's email client instead. */
        const subject = encodeURIComponent('Portfolio Inquiry from ' + (name || 'Website Visitor'));
        const bodyLines = ['Name: ' + name, 'Email: ' + email, 'Phone: ' + phone, '', message];
        const body = encodeURIComponent(bodyLines.join('\n'));
        window.location.href = 'mailto:abdulbasitshamim03@gmail.com?subject=' + subject + '&body=' + body;
      }
    });
  }
});

/* ---- Resolve de-duplicated inline images ----
   Several images are reused in multiple places (e.g. the same mockup/photo
   shown at different sizes). To avoid embedding identical base64 data more
   than once, only the first occurrence of each repeated image keeps its
   real data URI; every other occurrence carries a lightweight placeholder
   plus a shared data-imgkey. This copies the real data to each placeholder
   once the page loads, in document order, so it always finds the source
   before the copies that need it. */
(function resolveDedupedImages() {
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const seen = {};
  document.querySelectorAll('[data-imgkey]').forEach((el) => {
    const key = el.getAttribute('data-imgkey');
    const isSvgImage = el.tagName.toLowerCase() === 'image';
    const current = isSvgImage
      ? (el.getAttribute('href') || el.getAttributeNS(XLINK_NS, 'href'))
      : el.getAttribute('src');
    if (current && current.indexOf('data:image/gif') !== 0) {
      seen[key] = current;
    } else if (seen[key]) {
      if (isSvgImage) {
        el.setAttribute('href', seen[key]);
        el.setAttributeNS(XLINK_NS, 'href', seen[key]);
      } else {
        el.src = seen[key];
      }
    }
  });
})();

/* ---- Reviews: submit + display, backed by Supabase ----
   Reviews are publicly insertable but only ever readable once approved
   (is_approved = true), which is enforced by Supabase row-level-security
   policies -- new submissions default to unapproved and stay invisible
   until manually approved from the Supabase table editor. */
(function reviewsSection() {
  const SUPABASE_URL = 'https://ercatbfdzkeydclvotct.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyY2F0YmZkemtleWRjbHZvdGN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM3NDkxNzUsImV4cCI6MjA5OTMyNTE3NX0.GfInV5uKgzfPa_hxjIu5DlrvnamPL1BNQF95ujwEbgM';

  const listEl = document.getElementById('reviewsList');
  const form = document.getElementById('reviewForm');
  if (!listEl || !form) return;

  /* Custom scrollbar for the internally-scrolling reviews list, matching the
     HR System case-study modal's scrollbar (same track/thumb + drag logic). */
  const reviewsScrollbar = document.getElementById('reviewsScrollbar');
  const reviewsScrollbarThumb = document.getElementById('reviewsScrollbarThumb');

  function updateReviewsScrollbar() {
    if (!listEl || !reviewsScrollbar || !reviewsScrollbarThumb) return;
    const { scrollTop, scrollHeight, clientHeight } = listEl;
    if (scrollHeight <= clientHeight + 1) {
      reviewsScrollbar.classList.add('is-hidden');
      return;
    }
    reviewsScrollbar.classList.remove('is-hidden');
    const trackHeight = reviewsScrollbar.clientHeight;
    const thumbHeight = Math.max((clientHeight / scrollHeight) * trackHeight, 30);
    const maxThumbTop = trackHeight - thumbHeight;
    const scrollableMax = scrollHeight - clientHeight;
    const thumbTop = scrollableMax > 0 ? (scrollTop / scrollableMax) * maxThumbTop : 0;
    reviewsScrollbarThumb.style.height = thumbHeight + 'px';
    reviewsScrollbarThumb.style.top = thumbTop + 'px';
  }

  (function initReviewsScrollbarDrag() {
    if (!listEl || !reviewsScrollbarThumb || !reviewsScrollbar) return;
    let dragging = false;
    let startY = 0;
    let startScrollTop = 0;

    function onMove(clientY) {
      const trackHeight = reviewsScrollbar.clientHeight;
      const thumbHeight = reviewsScrollbarThumb.offsetHeight;
      const maxThumbTop = trackHeight - thumbHeight;
      const scrollableMax = listEl.scrollHeight - listEl.clientHeight;
      if (maxThumbTop <= 0 || scrollableMax <= 0) return;
      const deltaY = clientY - startY;
      const deltaScroll = (deltaY / maxThumbTop) * scrollableMax;
      listEl.scrollTop = startScrollTop + deltaScroll;
    }
    function stopDrag() {
      dragging = false;
      reviewsScrollbarThumb.classList.remove('is-dragging');
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', stopDrag);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', stopDrag);
    }
    function onMouseMove(e) { if (dragging) onMove(e.clientY); }
    function onTouchMove(e) { if (dragging && e.touches[0]) onMove(e.touches[0].clientY); }
    function startDrag(clientY) {
      dragging = true;
      startY = clientY;
      startScrollTop = listEl.scrollTop;
      reviewsScrollbarThumb.classList.add('is-dragging');
    }
    reviewsScrollbarThumb.addEventListener('mousedown', (e) => {
      e.preventDefault();
      startDrag(e.clientY);
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', stopDrag);
    });
    reviewsScrollbarThumb.addEventListener('touchstart', (e) => {
      if (!e.touches[0]) return;
      startDrag(e.touches[0].clientY);
      document.addEventListener('touchmove', onTouchMove, { passive: true });
      document.addEventListener('touchend', stopDrag);
    });
    listEl.addEventListener('scroll', updateReviewsScrollbar, { passive: true });
    window.addEventListener('resize', updateReviewsScrollbar);
  })();

  /* ---- Just-for-fun drag-to-reorder: any visitor can pick up a review
     card and drop it onto another to swap their positions. Nothing is
     saved anywhere -- it's purely a client-side visual shuffle, and a
     page refresh always puts the reviews back in their normal order. */
  (function initReviewsDragReorder() {
    if (!listEl) return;
    const DRAG_THRESHOLD = 6;
    let candidate = null;
    let dragCard = null;
    let startX = 0, startY = 0;
    let activePointerId = null;

    function cardUnderPoint(x, y, exclude) {
      const stack = document.elementsFromPoint(x, y);
      for (const el of stack) {
        const card = el.closest && el.closest('.review-card');
        if (card && card !== exclude && listEl.contains(card)) return card;
      }
      return null;
    }
    function clearDropTarget() {
      const highlighted = listEl.querySelector('.review-card.is-drop-target');
      if (highlighted) highlighted.classList.remove('is-drop-target');
    }
    function swapCards(a, b) {
      const aParent = a.parentNode, bParent = b.parentNode;
      const aNext = a.nextSibling, bNext = b.nextSibling;
      if (aNext === b) { bParent.insertBefore(b, a); return; }
      if (bNext === a) { aParent.insertBefore(a, b); return; }
      aParent.insertBefore(b, aNext);
      bParent.insertBefore(a, bNext);
    }
    // FLIP-style settle: snap an element back to zero transform, but from
    // wherever it currently visually sits (dx/dy), animating the difference
    // with a springy overshoot so it looks like it drops into place. Keeps
    // `cleanupClass` (which disables the idle float animation) applied
    // until the settle finishes, so the keyframe animation doesn't hijack
    // the transform mid-transition.
    function animateSettle(el, dx, dy, cleanupClass) {
      el.style.transition = 'none';
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transition = 'transform .38s cubic-bezier(.34,1.56,.64,1)';
          el.style.transform = '';
        });
      });
      window.setTimeout(() => {
        el.style.transition = '';
        if (cleanupClass) el.classList.remove(cleanupClass);
      }, 420);
    }
    function animateSwap(a, b) {
      const aOld = a.getBoundingClientRect();
      const bOld = b.getBoundingClientRect();
      a.style.transition = 'none';
      b.style.transition = 'none';
      a.style.transform = '';
      b.style.transform = '';
      b.classList.add('is-settling');
      swapCards(a, b);
      const aNew = a.getBoundingClientRect();
      const bNew = b.getBoundingClientRect();
      animateSettle(a, aOld.left - aNew.left, aOld.top - aNew.top, 'is-dragging');
      animateSettle(b, bOld.left - bNew.left, bOld.top - bNew.top, 'is-settling');
      // Flash a brief highlight on BOTH cards as they land, so it reads
      // clearly as a two-way swap -- the second review visibly takes the
      // dragged one's old spot, not just the dragged one moving.
      a.classList.add('is-landed');
      b.classList.add('is-landed');
      window.setTimeout(() => {
        a.classList.remove('is-landed');
        b.classList.remove('is-landed');
      }, 450);
    }
    function onPointerMove(e) {
      if (!candidate) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragCard) {
        if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
        dragCard = candidate;
        dragCard.classList.add('is-dragging');
        dragCard.style.transition = 'none';
      }
      e.preventDefault();
      // A slight tilt + lift while carrying the card gives it a tactile,
      // "picked up off the table" feel instead of a flat, rigid drag.
      const tilt = Math.max(-8, Math.min(8, dx / 12));
      dragCard.style.transform = `translate(${dx}px, ${dy}px) rotate(${tilt}deg) scale(1.04)`;
      clearDropTarget();
      const target = cardUnderPoint(e.clientX, e.clientY, dragCard);
      if (target) target.classList.add('is-drop-target');
    }
    function endDrag(e) {
      if (candidate && dragCard) {
        // Capture a local reference -- dragCard itself gets reset to null
        // below, but the settle animation's timeout callbacks fire later
        // and need a stable element to act on.
        const card = dragCard;
        const target = cardUnderPoint(e.clientX, e.clientY, card);
        clearDropTarget();
        if (target) {
          // animateSwap keeps the float animation paused on both cards
          // (via 'is-dragging'/'is-settling') until their settle finishes.
          animateSwap(card, target);
        } else {
          // Dropped on empty space: ease back to its own slot instead of
          // snapping instantly, then resume the idle float.
          card.style.transition = 'transform .3s cubic-bezier(.34,1.56,.64,1)';
          card.style.transform = '';
          window.setTimeout(() => {
            card.style.transition = '';
            card.classList.remove('is-dragging');
          }, 320);
        }
        requestAnimationFrame(updateReviewsScrollbar);
      }
      if (activePointerId != null && candidate) {
        try { candidate.releasePointerCapture(activePointerId); } catch (err) { /* noop */ }
      }
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', endDrag);
      document.removeEventListener('pointercancel', endDrag);
      candidate = null;
      dragCard = null;
      activePointerId = null;
    }
    listEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const card = e.target.closest('.review-card');
      if (!card) return;
      candidate = card;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      try { card.setPointerCapture(activePointerId); } catch (err) { /* noop */ }
      document.addEventListener('pointermove', onPointerMove);
      document.addEventListener('pointerup', endDrag);
      document.addEventListener('pointercancel', endDrag);
    });
  })();

  const AVATAR_MALE_1 = 'data:image/webp;base64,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';
  const AVATAR_MALE_2 = 'data:image/webp;base64,UklGRlASAABXRUJQVlA4WAoAAAAQAAAAgwAAgwAAQUxQSPIFAAABb+SgbSRJWld1388f8dxiiIi8nIu6iyNi+cCbYohHqqLI0zAsjcI6x2+UaJBd8TeEuoW3bdsTudG2bT8khQ1jxmEMMzNzHIeZ0/acYwi2w2AsScf+q03d1SUv58eI/k8Aci7OAcDqrj/XH790/2n5/RcqOfVhdPDh5aNb/+haDQDOGRS3iAHQsG5v3+O3rPDbx3171zUAEJFCMhYAevfdGxonyRhCjKrzqWoMIZLk+ND9Q78AgJGiMcsA13609DGSzLIQWeEYsowkPw0c+MkAzhSJOKB548NJkvRBWWUNniSnb21eAzgpChGg8/AQSVVV5lNVST490wmIFIGxwK83XpJZZM6DJ1+cawSMqTkHNF34TobAGgwZ+flEG+BqSwya9o+RMbJGo5IfjzfCSu2IAbb/j1TWdCT/3Q6I1IgRNF3LmClrXD2zm70QUxMW2PKKDCzAQJb3ALYGDOqukFFZiBrJK3UweRPBP4OMysJU5eBaQHIlBju/MWOhZvy8FUZyJMaeJgMLNpAXrUhuBMv7qcrCVWX/ckhOLJbfpWche95dDpsLg7an9Cxoz6dtMDkQtDynZ2F7Pm+BVE2wosTAAg8srYBUSWDv0LPQPe9YSFXELuunZ8F79hsn1TC4yKhFp5GnYKpgsJmBCQxxO2zFLP76rJoC5de/YStkTH2JgUkMLNWLqYhYXKNnIj2vGSsVwe5pr6lQP70JpgIivWNUJlP5+gepgMUtRiY08hrMohy2zERNicZsG9wijDT9x8CkBo40iVnMcXomNuP+RQhaP6imJurrRsjCTjIyuZGXsFAxjZ9V06Nx4jeR+SzOUpngyOuw81jpGGNMU7kDZi6H0/RMcohH4OYQrHyWLA43i5llsJmBifbcCDsL5rYmK+rDZRBA8NMEEz7ZPtcBarqUx2SWDGjSShAY/PyNSfvaA3E4GJlwZdgL5+QefcLoeU8c6oYZUhY4XAesHaemTDm+FtjHjEnPuA/oS18fVj1mSFvg41XdZca0RZa7f2dk4iP/3MqQusANR9IXefwyY/ouPVoK3B+gpk75ZDR9ZPkDl4Dvp5YCX/j/QtWlwBLxy1Jg6v1S4MPb9ClHn1LTN/iAMXWRjy4uBS4fT1/gkQ0M6dv6J2PqIn/vLjOmLbLcveoxQ9oCH69CH7O0ZewD9qVvH7B2nJoy5fhaoG6YIWWBw3Vwco8+ZZ73xDnsDdSEMR6CE/R8TZny288wEJSSpgMigMixpPEAZqF9kgmf+GmuZQ81pirobYPZFhvpk8XNMLOMNA8zpMnz2UrILDgcick6DYc5DTrKjCmKHOsQOxcsrqdJeRYW84r8NhE1PaqfG43MB+ASY3oiT0KwQEHjG42pUf3QujAY2c8sNZ7HxWARTSMMaQkcaloMHLZlUVOicWYzHBZrcJ0xJZG3YLF4aXpNTYdyrFekAgabpr2mQv30bggqKNZco0+F5zXYisBIfYkhDYGlemNQWYu/v1JToPr5b1hU2mJHDCkI3AyDyhucYtSi08iLMKiiONNPX3Se/cusVAMCe4e+2DzvWAiqK1hRYiiywNIKCKotaC3RF5dnqRWC6hu0PaUvKs+nbTDIo8Xyu/TF5Hl3OSzyKVjeT9XiUWX/cgjyKmIvkqFoAnnaGkF+xWDrZ2bFkvHbLhhBngVYO0jV4tDIwbUQQc4N6q6SUYtBI3m1Dgb5t8CeMhmKIJCvtgAWtWgEP97K6LXWNGN2rQliUJsiwPZ/yVhbSv63HTCCmhWLxuMfSY21EiP5bn8TjKCmHdB28jOZhVoIgfx+oQlwqHVjgMbzL0kf8hYz8uWNXwFrUIAiQOeZpyRVNSeqqiSHDncBIihIccCazbemSdIHrZYGT5KTDzc2A05QoMYB5qcDA59IMstCrFQMWUYyfiwdbXfAMoOCFQMAvxy6PzROkjGEqKrzqcYYQiTJ8aF7+3oBwBoUsYgAaFi3t+/xW1b47eO+vesaABgRFLdxDgBWd/2x9ejlR4OjH6ZI5Zf35Sf3Lx1f/2fXagBwTpBzVlA4IDgMAAAQNwCdASqEAIQAPmEokUWkIqGWKU4UQAYEshffUAHprxAF+AD/LWeyJ6TzcrA/p/J53Mx6e7Kdj5g/68dNLzH/t56x/pK/u3qIf2b/VdaH+1XsHfuB6cn7j/CL+6n7k+0P//86I/xn0S+X3+0yZjdvA3RK4tNOXkD/5X2zfLBoOeovYF/lP9X9MLqOP1YRpz6FSkrprXhWsXdL/kb6nRJi1HCn/+e/+ybrftdnIoVJNHL91Xc7BaPB1dnovFQVYXry0r2zG+MIQ+kTk7g8LnXEu0Ce6MiLSVg4QuCbk8gn9fq/UzpoIkE1IIou27/+WH7/AgFFO/U0WUbBjNrU9FyjLNuI6zX2AtkP7ICn8VTwaiAnXk+OpYLsUJ9JvS6FOc5ctLSCubqpwUhVYDT0pgdM81sFfaYqTBxN69Kkq+Nf6ej6xVUprGDasKTVs9wai+bBOTJMHF3XhfnTjcz66i3xwXZQyi5GNAvgBnzUdyBho1zCCcBwk2xbLq2U+LYZeQmbI+XP1k4N8YQ3o4hqyo4vD2naCP77QcJ4kP+rTr7wQtMbiaFB/bRzzNmN9fsumXBPzSiCftIx6NOB4D8U2zJu6AD+3CxvcRTf4T3kFuMjSpfUf/NdoCK8KAoNUe/DEZ2tRA8Rc6RNt27xF4KSlahHhjo1vaNayP5O6Qj+NaGe4x4xOSrvgvYqjHqh6Lvqlc6VW64fwSYyZh9K/8zhHFzrWtAn4Di7GjwM94sou2198gLGcVU5hGKZn4vx1evy19akwZViDatvxDKjpbuTE1VaRH7dTmqMt2e0KwnidzW3biASGafn/6jVNjEILX9ilpejXGxuSx+zM2MdREe2VyZrTDLiQ2FL7vsdMPJOym2SrqAp5fN3vKkwjKYZSb+2z6dX1yFhNJtQs51XnRb6OguqwR8rjujC+seSUMB6uvEitqJpifrbnzKZJcRc+3M/gF/42dlKRd0BDxHzD2dIS7hbko8u/rYw3mu2/Iv7Z9weT5e9WIPVFNTFkFXknCMNOvsPooNKxAnfsVlytetx0Id4Po/JyW/qAqOHKM+YAfgcKc9eo3XxaQwODZai/PDHXafwCy//Yfs0Hp783aDZFH2W9m8RtTKP89T7EEvGsZ7EZBJW82IIs1/fw38Tvfj1zX5U+HqoaI53Qv8Ef78V5B7MC2OgnPRT5eERYclCYsM0s5FMuEDhPFWNaD3RuNO/q2V1xhejhNpLyGcB53NulKcppnTFpER2Pu13lw9CamKXkixQkc2Lg0tcF6heeY4x3OiGNLwGvlgo+AkOmyjbjCSNb2BNvUoXSnpyCkr2zve4lhdHQ7y2Q3jdD8RLTOHViIVOAeW7cTZ4A4czBy0hoQlgL1mY5WmgdZ/tGwVr7A9cHYYv3zd7CUgipLrVCxP/70wILn/qSXue1/1q4zH1qRpD5333mBKU43i4VKuH9t8SdImmm92QVYNT4dWJ07FhiVlSLZNr3J1SCNb57Hgq2W9hxNKKGEMW7xldYqDNe1EY/UFpidqw7m9L8UmRAA73t4PqVMb0v4oIcCp+iUbQxS5ZlFhHPbkYOpJkMJ2BzsrX/Fwm0IBLvxMeKoVpVRcmYiJbKXJd5btRBT3SIuF8cw03vAMPzusN0vdoJUwPaAVpXVm1oKuAhiarILH3R8OcgOt8zhU95QhUeMjqYT+VKwlwPtAHf2T3KbItMpkvOv4mZf3AIVk4Wc96RzfZzfMJTGnNspj4ib5wMBIVlR/0bLm9u66w45vIrR1kTIUua6LEt08AHuMRCSxOFBFqCfyqHNtUdCs/I6ORp8pFpDKrAA50CU+N2AY2egtgZv5UzggpOvxlojB5MZZX7+Du6vhR5GsqedYfYZW7/QFc4haURBY57tC4gekXHbEMnLdRmwrJVblCNhg+SfK3IE+U6yV45f5ueq9I6Ido0gz5hOoSpb7n9/bLGYZ+qGCc8v+5Rw/L+9SpyvMfChEb4nY9nZxqMGSz5HWRR6zXT4apZrfeDE+qwxo6NZA5PysD49Qboqj4BQm0UZqTusamtCRZuXdglEZWUdpyWFjPZbbMF+IzHuqDcmrfH9bPZ+4RyLEcARTib6J5aFWMHX/cOIScWWUIOilFH0zl0+YqMpIzw3zry1JGm5/QxTaVFFAaIaXMh2X/W3vukQmPJkKLzyIAzcnRNjD2zOmXRi4klCXjaasZgzLwQHkoSoaFD+SbBaRfpJuBdwUMDFE17V3XK6VdthZcSelkYl3WHqPud/tbum5HMS/H5amA9bUfij8F5j8OfeuPXltKYbaUhxQRhD762O6rVL7GzVA8GCGCluSERtnkc4RjnaO60KJYKUWTnkJ8s1VHqrHPcjwjH0tpsDgohc02ST7TPwBO31yZ7NPhkOkSTndTZy+WVEyAFEURlxNF+QeVtzjdm3f0qYo8ntlX6JctG1mAlN5+G0mHD50z4C5PVI38hs3lPhxnaJo0wRCz6JluIRNcr5TGNPX3iOM5kqv8Kcpr7yRQ2K1oM+A10UUFhH0Yiq96uxrWDWkfnteqiSzIPA34hFeC1o6xvXLvL9jhdoeAaJ24fQUl4ccoCt58nqpWCQPR71DrfjnW3RmLm5Ma2ydqUU+5DA0dD8gD/rl8UacS3CbYcbM/Mu1duSI0s6PIAEL8X566lVtRvsBQ6B0i57TGiTy4I9YSJfPBkay3TPDmSx/TdoEkWbraXRPoHs4Trt6b6ZGDVdcvvZ0kfpvIjN9kYTgrxFVRdyUss9FukPEErjHKk35aeaxTbPm3xEGajGK2/t2abSNGaF8VPHlx+mHNyX4un3lr/Eh/7p0QaUmOPB8P+IWan6/I3MHCspLQSa5tg+Dg18+afVpiJ09ktSux8I/DH5O8bhivpRaT1abDQENP+ujZ3A3AO1zZBoYNu/V2DA3iqtKsNISGJiJuj0OT4sGbXshZWXRUk0lmPzPHXuul7AunI/EtI9rFKwlP2VK+xEM0NOPBU9QJ7I0a3Ku28Hg1ybtBYhBN9OmKFgc3lkkAPRW0bGKs8sQPOXMlWOTwQlOV2RYXMMmptezq69JLsbGR86/BskZkBool18WKMz4r/QzYMGmr+QLdYY4HyG4t/FjfLFclj9GoG9NZ6BLSF0XQbVED2aXGPL35bTjxQyqFpQVIKh3LIvHsSUvOblb0gzlrSrtalBKd/xhsqRax+OyqkdYdmQUh2Y6faSlPSbg3J7PpulR13EXI79mOz+oGZ1l7mUXEdsno6jKjI9Mrj9RWUc6z2+yO1TQbrt5Psdy8z3DCxQB3fnOWNfDPdAzHw9vniyfOcAB/KPD2q/zfMStjtfRZyzds1Cr79TZpvzfOTfhTco3WE52/t7nCZJX8iDmGSTsq3un4ID52dxeNp27SBUFxaYCkvQNns1X+SrHAyN8fZ7/q9Rph3RX3ZVBoOpt/GZySjinn+mBJddqWYTw7sB1wMCNLpDfxpeHNwlRY7nRA38hxOvQ89ZYva1/vQORxscayGR0whFXVt04Ocn4kF1AIBf8KoD3j2ojAnDBdtkQz6eIa/ONd22zHRpUWQNiSuGBE8/GrIRTmg8qaPynYYYeZxmrhjW14YxiGfiUPScslnV+LFVTX78WXVYSyI63j1EOjoPwx/ZxfUAyCLIy1vSq67U2Kp1krWwlG/FM0FEG67o7/JXABXb8C0RH26597BzYzA+sPfp93ezZaYe5F6qpxGugdk8l+lPLDqffo32/+/0bMuELy0dBIzHKkPWmnJ2A4Ou521+bkTezTg3lYer4THQQiqXsRc1DYaNjr8Ufm93tD7FpNYk7+2ohwP6tjAHTf2VE3J60ubGz/KBYxvgbT0YId9DpY39wqceockg7qaMJyup2A136MnlgJzxnvy+iZSvJBj0IGNvGZBCbk4JQ1p99FLNqCw6W3MzyvoME76HX/pPAaTSb+njv1qsEf2eDCm2XXfDEz031h6Y6ZfTtqrqFlG6iMUaPT9G/ZEiLQx83t//x53/8dkf/+OOdbR8Tc06jtSf0n4uB9gPd8U/UbC8BNWEJWQEigW8AIy3Vb6pu5qFLOAm9qzN3msORh0wpFNd2ciYbe7jCdZ19UEiF6fdv2eyI11COj/eMWJaknG8LjYO5iBekDMGvcYsWY0+ufWqvttCyAtfXMj0pjR+Kto37YHfmt/uEIuQ7QAAAAAA==';
  const AVATAR_FEMALE_1 = 'data:image/webp;base64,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';
  const AVATAR_FEMALE_2 = 'data:image/webp;base64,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';
  const MALE_AVATARS = [AVATAR_MALE_1, AVATAR_MALE_2];
  const FEMALE_AVATARS = [AVATAR_FEMALE_1, AVATAR_FEMALE_2];
  const ALL_AVATARS = [AVATAR_MALE_1, AVATAR_MALE_2, AVATAR_FEMALE_1, AVATAR_FEMALE_2];

  function nameHash(str) {
    const s = String(str || 'Anonymous');
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }

  function avatarUrl(name, gender, idx) {
    const i = Number.isInteger(idx) ? idx : nameHash(name);
    if (gender === 'male') return MALE_AVATARS[i % MALE_AVATARS.length];
    if (gender === 'female') return FEMALE_AVATARS[i % FEMALE_AVATARS.length];
    return ALL_AVATARS[i % ALL_AVATARS.length];
  }

  // Assigns avatars round-robin within each gender (1st male -> avatar 1,
  // 2nd male -> avatar 2, 3rd male -> avatar 1, ...) so both illustrations
  // in each pair actually show up in rotation, rather than leaving it to
  // chance based on how each name happens to hash.
  function assignAvatars(reviews) {
    const counters = {};
    reviews.forEach((r) => {
      const key = r.gender === 'male' ? 'male' : r.gender === 'female' ? 'female' : 'other';
      const idx = counters[key] || 0;
      counters[key] = idx + 1;
      r.__avatar = avatarUrl(r.name, r.gender, idx);
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  const STAR_PATH_D = 'M19.7423 3.09115C18.9773 1.73386 17.0227 1.73386 16.2577 3.09115L12.7362 9.33894C12.4508 9.84529 11.9592 10.2024 11.3894 10.3174L4.35924 11.7359C2.83198 12.044 2.22799 13.9029 3.28244 15.0499L8.13623 20.3298C8.52961 20.7577 8.71737 21.3355 8.65064 21.913L7.82725 29.0374C7.64837 30.5852 9.22964 31.734 10.6463 31.0856L17.1677 28.1009C17.6962 27.859 18.3038 27.859 18.8323 28.1009L25.3537 31.0856C26.7704 31.734 28.3516 30.5852 28.1728 29.0374L27.3494 21.9129C27.2826 21.3355 27.4704 20.7577 27.8638 20.3298L32.7176 15.0499C33.772 13.9029 33.168 12.044 31.6408 11.7359L24.6105 10.3174C24.0408 10.2024 23.5492 9.84529 23.2638 9.33894L19.7423 3.09115Z';

  function starIconsHtml(rating) {
    const r = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    let out = '';
    for (let i = 1; i <= 5; i++) {
      out += `<svg class="review-star-icon${i <= r ? '' : ' is-empty'}" viewBox="0 0 36 36" aria-hidden="true" focusable="false"><path fill="currentColor" d="${STAR_PATH_D}"/></svg>`;
    }
    return out;
  }

  function reviewCardHtml(r) {
    return `
      <div class="review-card">
        <div class="review-bubble">
          <p>${escapeHtml(r.review_text)}</p>
        </div>
        <div class="review-bubble-meta">
          <img class="review-avatar" src="${r.__avatar || avatarUrl(r.name, r.gender)}" alt="" width="44" height="44" loading="lazy"/>
          <div class="review-head">
            <span class="review-name">${escapeHtml(r.name)}</span>
            <span class="review-stars" aria-label="${Math.round(r.rating)} out of 5 stars">${starIconsHtml(r.rating)}</span>
          </div>
        </div>
      </div>
    `;
  }

  let lastReviews = null;
  // Below 1024px the reviews-scroll column itself is already narrow (it's
  // sharing the row with the sticky form column), so splitting it into two
  // sub-columns of cards made them cramped enough to visually overlap on
  // tablets. Single true-chronological-order column all the way up through
  // tablet widths; the two-column stagger only kicks in once the section
  // has real room (1024px+ stacked full-width, or 2200px+ 4K).
  const reviewsMobileQuery = window.matchMedia('(max-width: 1023px)');

  function renderReviews(reviews) {
    lastReviews = reviews;
    if (!reviews || !reviews.length) {
      listEl.innerHTML = '<p class="reviews-empty">No reviews yet — be the first to share your experience.</p>';
      requestAnimationFrame(updateReviewsScrollbar);
      return;
    }

    assignAvatars(reviews);

    if (reviewsMobileQuery.matches) {
      // Single column, true chronological order — the two-column stagger
      // below doesn't make sense once columns stack on narrow screens.
      listEl.innerHTML = `<div class="reviews-col">${reviews.map(reviewCardHtml).join('')}</div>`;
      requestAnimationFrame(updateReviewsScrollbar);
      return;
    }

    // Split into two columns, alternating, so cards read in natural order
    // while the right-hand column sits offset lower (the staggered look).
    const colA = [];
    const colB = [];
    reviews.forEach((r, i) => (i % 2 === 0 ? colA : colB).push(r));

    listEl.innerHTML = `
      <div class="reviews-col">${colA.map(reviewCardHtml).join('')}</div>
      <div class="reviews-col is-offset">${colB.map(reviewCardHtml).join('')}</div>
    `;
    requestAnimationFrame(updateReviewsScrollbar);
  }

  // Re-render (not just restyle) when crossing the mobile breakpoint, since
  // the column split itself needs to change, not only the CSS layout.
  reviewsMobileQuery.addEventListener('change', () => {
    if (lastReviews) renderReviews(lastReviews);
  });

  async function loadReviews() {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/reviews?is_approved=eq.true&select=name,gender,rating,review_text,created_at&order=created_at.desc`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } }
      );
      if (!res.ok) throw new Error('load failed');
      renderReviews(await res.json());
    } catch (err) {
      listEl.innerHTML = '<p class="reviews-empty">Couldn’t load reviews right now — please refresh to try again.</p>';
    }
  }

  let selectedRating = 0;
  const starButtons = form.querySelectorAll('.review-star');
  starButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRating = parseInt(btn.getAttribute('data-value'), 10);
      starButtons.forEach((b) => {
        b.classList.toggle('is-selected', parseInt(b.getAttribute('data-value'), 10) <= selectedRating);
      });
    });
  });

  // Custom Gender dropdown — a native <select>'s open popup can't be
  // restyled consistently across browsers, so this is a real button +
  // listbox, kept in sync with a hidden input the submit handler reads.
  const genderDropdown = document.getElementById('reviewGenderDropdown');
  const genderTrigger = document.getElementById('reviewGenderTrigger');
  const genderValueEl = document.getElementById('reviewGenderValue');
  const genderList = document.getElementById('reviewGenderList');
  const genderHidden = document.getElementById('reviewGender');
  const genderOptions = genderDropdown ? Array.from(genderDropdown.querySelectorAll('.review-dropdown-option')) : [];
  const GENDER_PLACEHOLDER = 'Select';

  function closeGenderDropdown() {
    if (!genderDropdown) return;
    genderDropdown.classList.remove('is-open');
    genderTrigger.setAttribute('aria-expanded', 'false');
    genderList.hidden = true;
  }
  function openGenderDropdown() {
    if (!genderDropdown) return;
    genderDropdown.classList.add('is-open');
    genderTrigger.setAttribute('aria-expanded', 'true');
    genderList.hidden = false;
  }
  function selectGenderOption(option) {
    genderOptions.forEach((o) => o.setAttribute('aria-selected', String(o === option)));
    genderHidden.value = option.getAttribute('data-value') || '';
    genderValueEl.textContent = option.textContent;
    genderValueEl.classList.remove('is-placeholder');
  }
  function resetGenderDropdown() {
    genderOptions.forEach((o) => o.setAttribute('aria-selected', 'false'));
    genderHidden.value = '';
    genderValueEl.textContent = GENDER_PLACEHOLDER;
    genderValueEl.classList.add('is-placeholder');
    closeGenderDropdown();
  }

  if (genderDropdown && genderTrigger && genderList && genderHidden) {
    genderTrigger.addEventListener('click', () => {
      if (genderDropdown.classList.contains('is-open')) closeGenderDropdown();
      else openGenderDropdown();
    });
    genderOptions.forEach((opt) => {
      opt.addEventListener('click', () => {
        selectGenderOption(opt);
        closeGenderDropdown();
        genderTrigger.focus();
      });
    });
    document.addEventListener('click', (e) => {
      if (!genderDropdown.contains(e.target)) closeGenderDropdown();
    });
    genderTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeGenderDropdown(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        openGenderDropdown();
        const current = genderOptions.findIndex((o) => o.getAttribute('aria-selected') === 'true');
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        const next = genderOptions[(current + dir + genderOptions.length) % genderOptions.length];
        if (next) selectGenderOption(next);
      }
    });
  }

  const statusEl = document.getElementById('reviewFormStatus');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('.review-submit');
    const name = form.querySelector('#reviewName').value.trim();
    const gender = form.querySelector('#reviewGender').value;
    const text = form.querySelector('#reviewText').value.trim();

    if (!name || !text || !selectedRating) {
      statusEl.textContent = 'Please add your name, a star rating, and a review.';
      statusEl.className = 'review-form-status is-error';
      return;
    }

    submitBtn.disabled = true;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/reviews`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({ name, gender: gender || null, rating: selectedRating, review_text: text })
      });
      if (!res.ok) throw new Error('submit failed');
      form.reset();
      selectedRating = 0;
      starButtons.forEach((b) => b.classList.remove('is-selected'));
      resetGenderDropdown();
      statusEl.textContent = 'Thanks! Your review will appear once it’s been approved.';
      statusEl.className = 'review-form-status is-success';
    } catch (err) {
      statusEl.textContent = 'Something went wrong submitting your review. Please try again.';
      statusEl.className = 'review-form-status is-error';
    } finally {
      submitBtn.disabled = false;
    }
  });

  loadReviews();
})();
