/* OxyGen — interaksi navigasi dan animasi; tanpa library eksternal. */
(() => {
  'use strict';

  const navbar = document.getElementById('navbar');
  const menuButton = document.getElementById('menuButton');
  const drawer = document.getElementById('drawer');
  const drawerOverlay = document.getElementById('drawerOverlay');
  const closeDrawerButton = document.getElementById('closeDrawer');
  const dropdowns = [...document.querySelectorAll('.dropdown-wrap')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const drawerLinks = [...document.querySelectorAll('.drawer-menu a')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopQuery = window.matchMedia('(min-width: 1101px)');

  let previousFocus = null;
  let scrollQueued = false;

  function setDropdownOpen(target, open) {
    dropdowns.forEach((dropdown) => {
      const shouldOpen = desktopQuery.matches && open && dropdown === target;
      dropdown.classList.toggle('is-open', shouldOpen);
      const button = dropdown.querySelector('.dropdown-button');
      if (button) button.setAttribute('aria-expanded', String(shouldOpen));
    });
  }

  dropdowns.forEach((dropdown) => {
    const button = dropdown.querySelector('.dropdown-button');
    if (!button) return;

    button.addEventListener('click', () => {
      setDropdownOpen(dropdown, !dropdown.classList.contains('is-open'));
    });
    dropdown.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') setDropdownOpen(dropdown, true);
    });
    dropdown.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') setDropdownOpen(dropdown, false);
    });
    button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setDropdownOpen(dropdown, true);
        dropdown.querySelector('.mega-item')?.focus();
      }
    });
    dropdown.addEventListener('focusout', (event) => {
      if (!dropdown.contains(event.relatedTarget)) setDropdownOpen(dropdown, false);
    });
    dropdown.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDropdownOpen(null, false));
    });
  });

  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('.dropdown-wrap')) setDropdownOpen(null, false);
  });

  function setDrawerOpen(open, restoreFocus = true) {
    if (!drawer || !drawerOverlay || !menuButton) return;
    const alreadyOpen = drawer.classList.contains('open');
    if (alreadyOpen === open) return;

    if (open) previousFocus = document.activeElement;
    drawer.classList.toggle('open', open);
    drawerOverlay.classList.toggle('open', open);
    document.body.classList.toggle('drawer-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    drawer.inert = !open;

    if (open) {
      closeDrawerButton?.focus();
      setDropdownOpen(null, false);
    } else if (restoreFocus) {
      const target = previousFocus?.isConnected ? previousFocus : menuButton;
      target.focus({preventScroll: true});
    }
  }

  menuButton?.addEventListener('click', () => setDrawerOpen(true));
  closeDrawerButton?.addEventListener('click', () => setDrawerOpen(false));
  drawerOverlay?.addEventListener('click', () => setDrawerOpen(false));
  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false, false));
  });
  drawer?.querySelector('.brand')?.addEventListener('click', () => setDrawerOpen(false, false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (drawer?.classList.contains('open')) {
        event.preventDefault();
        setDrawerOpen(false);
      }
      setDropdownOpen(null, false);
      return;
    }

    if (event.key !== 'Tab' || !drawer?.classList.contains('open')) return;
    const focusable = [...drawer.querySelectorAll('a[href], button:not([disabled])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  desktopQuery.addEventListener('change', () => {
    setDropdownOpen(null, false);
    if (desktopQuery.matches) setDrawerOpen(false, false);
  });

  // Gunakan navigasi hash asli browser agar Back/Forward dan deep-link bekerja.
  function updateNavigation() {
    navbar?.classList.toggle('scrolled', window.scrollY > 12);

    let active = 'home';
    const threshold = (navbar?.offsetHeight || 74) + 80;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= threshold) active = section.id;
    }
    // Posisi paling bawah biasanya berarti kontak walau section-nya pendek.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
      active = sections.at(-1)?.id || active;
    }
    navLinks.concat(drawerLinks).forEach((link) => {
      const isCurrent = link.getAttribute('href') === `#${active}`;
      if (navLinks.includes(link)) link.classList.toggle('active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function scheduleNavigationUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(() => {
      updateNavigation();
      scrollQueued = false;
    });
  }

  window.addEventListener('scroll', scheduleNavigationUpdate, {passive: true});
  window.addEventListener('resize', scheduleNavigationUpdate, {passive: true});
  window.addEventListener('hashchange', scheduleNavigationUpdate);
  updateNavigation();

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.08, rootMargin: '0px 0px 24px 0px'});

    reveals.forEach((element, index) => {
      element.style.setProperty('--delay', `${(index % 4) * 65}ms`);
      observer.observe(element);
    });
  } else {
    reveals.forEach((element) => element.classList.add('show'));
  }
})();
