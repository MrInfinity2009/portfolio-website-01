(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = document.querySelector('.progress');
  const cursorGlow = document.querySelector('.cursor-glow');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const siteHeader = document.querySelector('.header');

  if (menuButton && nav) {
    // Keep desktop navigation inside the header. Move it to body only on mobile,
    // where the fixed drawer must escape .site-shell overflow clipping.
    const originalParent = nav.parentNode;
    const originalNextSibling = nav.nextSibling;
    const mobileLayout = window.matchMedia('(max-width: 620px)');
    const placeNavigation = () => {
      if (mobileLayout.matches) {
        if (nav.parentNode !== document.body) document.body.appendChild(nav);
      } else {
        nav.classList.remove('open');
        backdrop.classList.remove('open');
        document.body.classList.remove('menu-open');
        if (nav.parentNode !== originalParent) {
          originalParent.insertBefore(nav, originalNextSibling);
        }
      }
    };
    const backdrop = document.createElement('button');
    backdrop.className = 'nav-backdrop';
    backdrop.type = 'button';
    backdrop.setAttribute('aria-label', 'Close navigation menu');
    document.body.appendChild(backdrop);

    const closeControl = document.createElement('button');
    closeControl.className = 'nav-close';
    closeControl.type = 'button';
    closeControl.textContent = 'Close ×';
    nav.insertBefore(closeControl, nav.firstChild);
    placeNavigation();
    mobileLayout.addEventListener('change', placeNavigation);

    const closeMenu = () => {
      nav.classList.remove('open');
      backdrop.classList.remove('open');
      document.body.classList.remove('menu-open');
      if (siteHeader) siteHeader.classList.remove('menu-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.textContent = 'Menu +';
    };
    const openMenu = () => {
      nav.classList.add('open');
      backdrop.classList.add('open');
      document.body.classList.add('menu-open');
      if (siteHeader) siteHeader.classList.add('menu-open');
      menuButton.setAttribute('aria-expanded', 'true');
      menuButton.textContent = 'Close ×';
    };
    menuButton.addEventListener('click', () => {
      nav.classList.contains('open') ? closeMenu() : openMenu();
    });
    closeControl.addEventListener('click', closeMenu);
    backdrop.addEventListener('click', closeMenu);
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('in-view'));
  }

  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  if (cursorGlow && window.matchMedia('(pointer:fine)').matches && !reduceMotion) {
    window.addEventListener('pointermove', event => {
      cursorGlow.style.opacity = '1';
      cursorGlow.style.left = event.clientX + 'px';
      cursorGlow.style.top = event.clientY + 'px';
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursorGlow.style.opacity = '0');
  }

  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  const transition = document.querySelector('.page-transition');
  document.querySelectorAll('a[data-transition]').forEach(link => {
    link.addEventListener('click', event => {
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (transition && !reduceMotion) {
        transition.classList.add('active');
        window.setTimeout(() => { window.location.href = link.href; }, 420);
      } else {
        window.location.href = link.href;
      }
    });
  });

  const filterButtons = document.querySelectorAll('[data-filter]');
  const projects = document.querySelectorAll('[data-category]');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    filterButtons.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    projects.forEach(project => {
      project.classList.toggle('is-hidden', filter !== 'all' && project.dataset.category !== filter);
    });
  }));

  const form = document.querySelector('[data-demo-form]');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const feedback = form.querySelector('.form-feedback');
      if (!form.reportValidity()) return;
      if (feedback) feedback.textContent = 'Thanks — this demo form is working locally. It does not send or store your message.';
      form.reset();
    });
  }

  const current = document.body.dataset.page;
  document.querySelectorAll('.nav a[data-page-link]').forEach(link => {
    if (link.dataset.pageLink === current) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();