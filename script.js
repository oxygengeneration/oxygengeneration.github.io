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
    button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setDropdownOpen(dropdown, true);
        const items = [...dropdown.querySelectorAll('.mega-item')];
        items.at(event.key === 'ArrowDown' ? 0 : -1)?.focus();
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
      menuButton.focus({preventScroll: true});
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
        return;
      }
      const openDropdown = dropdowns.find(dropdown => dropdown.classList.contains('is-open'));
      if (openDropdown) {
        event.preventDefault();
        setDropdownOpen(null, false);
        openDropdown.querySelector('.dropdown-button')?.focus();
      }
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
  document.documentElement.classList.add('navigation-ready');

  // Gunakan navigasi hash asli browser agar Back/Forward dan deep-link bekerja.
  function updateNavigation() {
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

  const gallery = document.getElementById('activity-gallery');
  const galleryToggle = document.getElementById('gallery-toggle');
  if (gallery && galleryToggle) {
    const wideGallery = window.matchMedia('(min-width: 761px)');
    let paused = false;

    function updateGallery() {
      const canAnimate = wideGallery.matches && !reduceMotion.matches;
      gallery.classList.toggle('is-animated', canAnimate);
      gallery.classList.toggle('is-paused', paused);
      galleryToggle.hidden = !canAnimate;
      galleryToggle.textContent = paused ? 'Putar galeri' : 'Jeda galeri';
    }

    galleryToggle.addEventListener('click', () => {
      paused = !paused;
      updateGallery();
    });
    wideGallery.addEventListener('change', updateGallery);
    reduceMotion.addEventListener('change', updateGallery);
    updateGallery();

    const dialog = document.getElementById('gallery-dialog');
    if (typeof dialog?.showModal === 'function') {
      const figure = document.getElementById('gallery-figure');
      const caption = document.getElementById('gallery-caption');
      let galleryTrigger;
      gallery.addEventListener('click', event => {
        const trigger = event.target.closest('a.activity-card');
        if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        galleryTrigger = trigger;
        const image = new Image();
        image.alt = trigger.querySelector('img').alt;
        image.src = trigger.href;
        image.loading = 'eager';
        caption.textContent = trigger.dataset.title;
        figure.querySelector('img')?.remove();
        figure.insertBefore(image, caption);
        if (gallery.classList.contains('is-animated') && !paused) {
          paused = true;
          updateGallery();
        }
        dialog.showModal();
        document.dispatchEvent(new Event('oxygen:gallery_open'));
      });
      function restoreGallery() {
        if (dialog.open || !galleryTrigger) return;
        figure.querySelector('img')?.remove();
        galleryTrigger.focus({preventScroll: true});
        galleryTrigger = null;
      }
      dialog.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        dialog.close();
        restoreGallery();
      });
      dialog.addEventListener('close', restoreGallery);
    }
  }
})();
