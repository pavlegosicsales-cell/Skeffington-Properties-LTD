/* ==========================================================================
   Skeffington Properties Ltd
   Navigation, entrance animation, scroll effects and the enquiry wizard.
   ========================================================================== */

// Paste the Apps Script URL here after running Skill 03
const ENDPOINT = '';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   Mobile navigation
   -------------------------------------------------------------------------- */

(function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');
  const scrim = document.querySelector('.nav-scrim');
  const close = document.querySelector('.nav__close');
  if (!toggle || !nav) return;

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    if (scrim) scrim.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      const first = nav.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    }
  }

  toggle.addEventListener('click', function () {
    setOpen(!nav.classList.contains('is-open'));
  });

  if (close) close.addEventListener('click', function () { setOpen(false); toggle.focus(); });
  if (scrim) scrim.addEventListener('click', function () { setOpen(false); });

  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // keep focus inside the drawer while it is open
  nav.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab' || !nav.classList.contains('is-open')) return;
    const focusable = nav.querySelectorAll('a[href], button');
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
})();

/* --------------------------------------------------------------------------
   Sections that turn from white to charcoal while they are on screen
   -------------------------------------------------------------------------- */

(function initTurn() {
  const sections = document.querySelectorAll('.section--turn');
  if (!sections.length) return;

  if (!('IntersectionObserver' in window)) {
    sections.forEach(function (s) { s.classList.add('is-dark'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      // dark while the section occupies the middle of the viewport
      entry.target.classList.toggle('is-dark', entry.isIntersecting);
    });
  }, { rootMargin: '-30% 0px -30% 0px', threshold: 0 });

  sections.forEach(function (s) { observer.observe(s); });
})();

/* --------------------------------------------------------------------------
   Split headings into words so each can be revealed on its own.
   The wrapper keeps its original text as an aria-label so screen readers
   still read a sentence rather than a list of words.
   -------------------------------------------------------------------------- */

function splitWords(el) {
  const text = el.textContent.trim();
  if (!text) return;
  el.setAttribute('aria-label', text);
  el.textContent = '';

  text.split(/\s+/).forEach(function (word, index) {
    const span = document.createElement('span');
    span.className = 'word';
    span.textContent = word;
    span.setAttribute('aria-hidden', 'true');
    span.style.transitionDelay = (index * 0.05).toFixed(2) + 's';
    el.appendChild(span);
    el.appendChild(document.createTextNode(' '));
  });
}

(function initSplit() {
  if (reduceMotion) return;
  document.querySelectorAll('[data-split]').forEach(splitWords);
})();

/* --------------------------------------------------------------------------
   Reveal on scroll. Anything above the fold reveals immediately on load.
   -------------------------------------------------------------------------- */

(function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = parseFloat(el.dataset.revealDelay || 0);
      window.setTimeout(function () { el.classList.add('is-in'); }, delay * 1000);
      observer.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  items.forEach(function (el) {
    // Anything already on screen at load reveals straight away
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
      const delay = parseFloat(el.dataset.revealDelay || 0);
      window.setTimeout(function () { el.classList.add('is-in'); }, 100 + delay * 1000);
    } else {
      observer.observe(el);
    }
  });
})();

/* --------------------------------------------------------------------------
   Scroll-scrubbed paragraph. Each word sharpens as the block passes through
   the viewport, so the sentence resolves one word at a time.
   -------------------------------------------------------------------------- */

(function initScrub() {
  const block = document.querySelector('[data-scrub]');
  if (!block) return;

  const text = block.textContent.trim();
  block.setAttribute('aria-label', text);
  block.textContent = '';

  const words = text.split(/\s+/).map(function (word) {
    const span = document.createElement('span');
    span.textContent = word;
    span.setAttribute('aria-hidden', 'true');
    block.appendChild(span);
    return span;
  });

  if (reduceMotion) {
    words.forEach(function (w) { w.style.opacity = 1; w.style.filter = 'none'; });
    return;
  }

  let ticking = false;

  function paint() {
    ticking = false;
    const rect = block.getBoundingClientRect();
    const vh = window.innerHeight;

    // 0 when the block first enters the lower third, 1 once it clears the top third
    const raw = (vh * 0.8 - rect.top) / (rect.height + vh * 0.45);
    const progress = Math.min(1, Math.max(0, raw));
    const head = progress * (words.length + 6);

    words.forEach(function (word, index) {
      const local = Math.min(1, Math.max(0, head - index));
      word.style.opacity = (0.2 + local * 0.8).toFixed(3);
      word.style.filter = local >= 1 ? 'none' : 'blur(' + (12 * (1 - local)).toFixed(2) + 'px)';
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(paint);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  paint();
})();

/* --------------------------------------------------------------------------
   Stat counters
   -------------------------------------------------------------------------- */

(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  function run(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (!('IntersectionObserver' in window)) {
    counters.forEach(run);
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      run(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  counters.forEach(function (el) { observer.observe(el); });
})();

/* --------------------------------------------------------------------------
   Accordion
   -------------------------------------------------------------------------- */

(function initAccordion() {
  const items = document.querySelectorAll('.acc');
  if (!items.length) return;

  items.forEach(function (item) {
    const button = item.querySelector('.acc__q');
    if (!button) return;

    button.addEventListener('click', function () {
      const isOpen = item.classList.contains('is-open');

      items.forEach(function (other) {
        other.classList.remove('is-open');
        const q = other.querySelector('.acc__q');
        if (q) q.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();

/* --------------------------------------------------------------------------
   Enquiry wizard
   -------------------------------------------------------------------------- */

(function initWizard() {
  const form = document.getElementById('enquiry-form');
  if (!form) return;

  const steps = Array.from(form.querySelectorAll('.step'));
  const dots = Array.from(form.querySelectorAll('.wizard__dot'));
  const counter = document.getElementById('step-count');
  const backBtn = document.getElementById('back-btn');
  const nextBtn = document.getElementById('next-btn');
  const submitBtn = document.getElementById('submit-btn');
  const errorBox = document.getElementById('form-error');
  const doneBox = document.getElementById('form-done');

  const answers = {};
  let current = 0;

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = '';
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function render() {
    steps.forEach(function (step, index) {
      step.classList.toggle('is-active', index === current);
    });
    dots.forEach(function (dot, index) {
      dot.classList.toggle('is-done', index <= current);
    });
    counter.textContent = 'Step ' + (current + 1) + ' of ' + steps.length;

    const onLastStep = current === steps.length - 1;
    backBtn.hidden = current === 0;
    nextBtn.hidden = onLastStep;
    submitBtn.hidden = !onLastStep;

    clearError();

    const legend = steps[current].querySelector('legend');
    if (legend) {
      legend.setAttribute('tabindex', '-1');
      legend.focus({ preventScroll: true });
    }
    form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, steps.length - 1));
    render();
  }

  function validateStep() {
    const step = steps[current];

    const choiceGroup = step.querySelector('.choices');
    if (choiceGroup) {
      if (!answers[choiceGroup.dataset.name]) {
        showError('Please choose one of the options to carry on.');
        return false;
      }
      return true;
    }

    const required = Array.from(step.querySelectorAll('[required]'));
    for (const field of required) {
      if (!field.value.trim()) {
        const label = field.previousElementSibling.textContent.toLowerCase().replace(/^your\s+/, '');
        showError('Please fill in your ' + label + '.');
        field.focus();
        return false;
      }
      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
        showError('That email address does not look right. Please check it.');
        field.focus();
        return false;
      }
    }
    return true;
  }

  form.addEventListener('click', function (event) {
    const choice = event.target.closest('.choice');
    if (!choice) return;

    const group = choice.closest('.choices');
    group.querySelectorAll('.choice').forEach(function (button) {
      button.classList.remove('is-selected');
    });
    choice.classList.add('is-selected');
    answers[group.dataset.name] = choice.value;
    clearError();

    window.setTimeout(function () {
      if (current < steps.length - 1) goTo(current + 1);
    }, 200);
  });

  nextBtn.addEventListener('click', function () {
    if (validateStep()) goTo(current + 1);
  });

  backBtn.addEventListener('click', function () {
    goTo(current - 1);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!validateStep()) return;

    const payload = Object.assign({}, answers, {
      location: form.location.value.trim(),
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      message: form.message.value.trim(),
      page: window.location.href,
      submitted_at: new Date().toISOString()
    });

    if (!ENDPOINT) {
      showError('The form is not connected yet. Please call us on 01745 342 238 or email enquiries@skeffingtonproperties.co.uk.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending ...';
    clearError();

    fetch(ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    })
      .then(function () {
        form.hidden = true;
        doneBox.hidden = false;
        const heading = doneBox.querySelector('h2');
        heading.setAttribute('tabindex', '-1');
        heading.focus();
        doneBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      })
      .catch(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send enquiry';
        showError('We could not send that. Please try again, or call us on 01745 342 238.');
      });
  });

  render();
})();
