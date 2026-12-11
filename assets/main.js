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

  // Contact form. Posts to FormSubmit's AJAX endpoint, which relays the message
  // to the address in ENDPOINT. Swap ENDPOINT for the random-string alias
  // FormSubmit sends once the address is confirmed, and the address leaves the page.
  var form = document.getElementById('contactForm');
  if (form) {
    var statusEl = document.getElementById('cf-status');
    var sendBtn = document.getElementById('cf-send');
    var nameInput = document.getElementById('cf-name');
    var emailInput = document.getElementById('cf-email');
    var messageInput = document.getElementById('cf-message');
    var honey = document.getElementById('cf-website');
    var fallback = document.getElementById('cfFallback');
    var ENDPOINT = 'https://formsubmit.co/ajax/' + 'mrw411389' + '@' + 'gmail.com';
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

    // FormSubmit's in-page endpoint sits behind a bot check that can refuse a
    // scripted request. The plain form post is what the service is built for,
    // so hand the same message to it when the in-page send is refused.
    function sendNative(data) {
      if (!fallback) return false;
      fallback.querySelector('[name="name"]').value = data.name;
      fallback.querySelector('[name="email"]').value = data.email;
      fallback.querySelector('[name="message"]').value = data.message;
      fallback.querySelector('[name="_subject"]').value = 'Portfolio message from ' + data.name;
      fallback.querySelector('[name="_next"]').value =
        location.origin + location.pathname.replace(/[^/]*$/, '') + 'sent.html';
      fallback.submit();
      return true;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sendBtn.disabled) return;

      // Honeypot: a real visitor never fills this. Pretend it worked.
      if (honey && honey.value) {
        form.reset();
        say(SENT, 'sent');
        return;
      }
      if (!validate()) return;

      var data = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim()
      };
      var label = sendBtn.textContent;
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending...';
      say('Sending...');

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          message: data.message,
          _replyto: data.email,
          _subject: 'Portfolio message from ' + data.name,
          _template: 'table'
        })
      }).then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok || String(body.success) === 'false') throw new Error('rejected');
          return body;
        });
      }).then(function () {
        form.reset();
        say(SENT, 'sent');
        sendBtn.disabled = false;
        sendBtn.textContent = label;
      }).catch(function () {
        // Blocked or offline: hand the same message to the plain form post.
        if (sendNative(data)) return;
        say('That did not go through. Email me directly at mrw411389@gmail.com.', 'error');
        sendBtn.disabled = false;
        sendBtn.textContent = label;
      });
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
