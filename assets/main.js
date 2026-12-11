// Small, dependency-free behaviour for the portfolio.

(function () {
  'use strict';

  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');
  var navLinks = document.getElementById('navLinks');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Border and blur on the header once the page scrolls.
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-stuck', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu.
  function closeMenu() {
    if (!navLinks || !menuBtn) return;
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  // Reveal on scroll.
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = Number(el.dataset.delay || 0);
        setTimeout(function () { el.classList.add('in'); }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el, i) {
      // Stagger cards that sit side by side.
      if (el.classList.contains('skill-card') || el.parentElement.classList.contains('project-grid')) {
        el.dataset.delay = String((i % 3) * 70);
      }
      io.observe(el);
    });

    // Safety net: never leave content hidden if the observer does not fire.
    setTimeout(function () {
      items.forEach(function (el) { el.classList.add('in'); });
    }, 1200);
  }

  // Contact form. The form itself posts to FormSubmit (a free relay, no account),
  // which forwards the message to mrw411389@gmail.com. Swap that address in the
  // form action for the random-string alias FormSubmit issues once the address is
  // confirmed, and the plain address leaves the page.
  var form = document.getElementById('contactForm');
  if (form) {
    var statusEl = document.getElementById('cf-status');
    var sendBtn = document.getElementById('cf-send');
    var nameInput = document.getElementById('cf-name');
    var emailInput = document.getElementById('cf-email');
    var messageInput = document.getElementById('cf-message');
    var honey = document.getElementById('cf-website');
    var nextInput = document.getElementById('cf-next');
    var watchdog = null;
    var SENT = 'Sent. It goes straight to my inbox and I will reply to the address you gave.';

    function say(text, kind) {
      statusEl.textContent = text;
      statusEl.className = 'form-status' + (kind ? ' is-' + kind : '');
    }

    function mark(el, bad) {
      if (bad) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    }

    function validate() {
      [nameInput, emailInput, messageInput].forEach(function (el) { mark(el, false); });
      if (nameInput.value.trim().length < 2) {
        mark(nameInput, true); nameInput.focus();
        say('Add your name so I know who I am replying to.', 'error');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim())) {
        mark(emailInput, true); emailInput.focus();
        say('That email address looks incomplete.', 'error');
        return false;
      }
      if (messageInput.value.trim().length < 10) {
        mark(messageInput, true); messageInput.focus();
        say('Write a line or two about the work.', 'error');
        return false;
      }
      return true;
    }

    // The form posts straight to FormSubmit, so the browser leaves for
    // sent.html. This only checks the fields first and points the return
    // trip at wherever the site is served from now.
    form.addEventListener('submit', function (e) {
      if (honey && honey.value) {
        e.preventDefault();
        form.reset();
        say(SENT, 'sent');
        return;
      }
      if (!validate() || sendBtn.disabled) {
        e.preventDefault();
        return;
      }
      if (nextInput) {
        nextInput.value = location.origin + location.pathname.replace(/[^/]*$/, '') + 'sent.html';
      }
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending...';
      say('Sending...');

      // The browser is now waiting on FormSubmit. If that takes too long the
      // page looks frozen, so hand the visitor the email address instead.
      clearTimeout(watchdog);
      watchdog = setTimeout(function () {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send message';
        say('This is taking longer than it should. Email me directly at mrw411389@gmail.com.', 'error');
      }, 12000);
    });

    // Coming back through the back button leaves the button disabled otherwise.
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      clearTimeout(watchdog);
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send message';
      say('');
    });
  }

  // Mark the section you are looking at in the nav.
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  if (sections.length && links.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        links.forEach(function (a) {
          var match = a.getAttribute('href') === '#' + id;
          a.style.color = match ? 'var(--text)' : '';
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }
})();
