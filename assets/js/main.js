/* KUMS ACCOUNTING LTD - site script: mobile menu, smooth scroll, legal modals */
(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* Current year in the footer */
  var yearEl = doc.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Mobile menu */
  var menuButton = doc.getElementById('menu-button');
  var mobileMenu = doc.getElementById('mobile-menu');

  function setMenu(open) {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.hidden = !open;
    var iconOpen = menuButton.querySelector('[data-icon="open"]');
    var iconClose = menuButton.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', function () {
      setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuButton.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) setMenu(false);
    });
  }

  /* Smooth scroll for in-page links */
  doc.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;

    var hash = link.getAttribute('href');
    if (!hash || hash === '#') return;

    var target = doc.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    setMenu(false);

    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });

    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });

    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', hash);
    }
  });

  /* Legal modals (<dialog>, Esc closes natively) */
  var lastTrigger = null;

  function openDialog(dialog) {
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    doc.body.classList.add('modal-open');
    var closeBtn = dialog.querySelector('[data-modal-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      onClosed();
    }
  }

  function onClosed() {
    doc.body.classList.remove('modal-open');
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-modal-open]'), function (trigger) {
    trigger.addEventListener('click', function () {
      var dialog = doc.getElementById(trigger.getAttribute('data-modal-open'));
      if (!dialog) return;
      lastTrigger = trigger;
      openDialog(dialog);
    });
  });

  Array.prototype.forEach.call(doc.querySelectorAll('dialog'), function (dialog) {
    dialog.addEventListener('close', onClosed);

    /* Click on the backdrop closes the dialog */
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog(dialog);
    });

    Array.prototype.forEach.call(dialog.querySelectorAll('[data-modal-close]'), function (btn) {
      btn.addEventListener('click', function () {
        closeDialog(dialog);
      });
    });

    /* Esc fallback for browsers without native dialog support */
    if (typeof dialog.showModal !== 'function') {
      doc.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && dialog.hasAttribute('open')) closeDialog(dialog);
      });
    }
  });
})();
