(() => {
  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollToTarget = target => target?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });

  const createQuickScrollControls = () => {
    if (document.querySelector('.ab-jump-next')) return;
    const main = document.querySelector('main');
    if (!main) return;
    const next = document.createElement('button');
    next.type = 'button'; next.className = 'ab-jump-next'; next.setAttribute('aria-label', 'Descendre vers le contenu suivant'); next.textContent = '↓';
    const top = document.createElement('button');
    top.type = 'button'; top.className = 'ab-jump-top'; top.setAttribute('aria-label', 'Retour en haut'); top.textContent = '↑';
    next.addEventListener('click', () => scrollToTarget([...main.querySelectorAll('section, article')].find(section => section.getBoundingClientRect().top > 96) || main));
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }));
    const update = () => {
      const nearTop = window.scrollY < 88;
      next.classList.toggle('is-visible', nearTop);
      top.classList.toggle('is-visible', !nearTop && window.scrollY > 360);
    };
    window.addEventListener('scroll', update, { passive: true }); update(); document.body.append(next, top);
  };

  const legalCopy = {
    legal: { title: 'Mentions légales', content: '<h3>Éditeur</h3><p>Le site est édité par A&amp;B Technologies. Pour toute demande, contactez-nous à <a href="mailto:aetbconseil@gmail.com">aetbconseil@gmail.com</a>.</p><h3>Informations à compléter</h3><p>Les informations légales d’identification qui ne figurent pas encore ici doivent être complétées par l’éditeur avant toute exigence réglementaire spécifique.</p>' },
    privacy: { title: 'Politique de confidentialité', content: '<h3>Données traitées</h3><p>Les données communiquées dans les formulaires sont utilisées pour répondre aux demandes et assurer le suivi du projet. Elles ne sont pas vendues.</p><h3>Vos droits</h3><p>Pour demander l’accès, la rectification ou la suppression de vos données, écrivez à <a href="mailto:aetbconseil@gmail.com">aetbconseil@gmail.com</a>.</p>' },
    terms: { title: 'Conditions d’utilisation', content: '<h3>Usage du site</h3><p>Le contenu du site est fourni à titre informatif. Il ne constitue pas une offre contractuelle ; chaque projet fait l’objet d’un échange et d’une proposition adaptée.</p><h3>Contact</h3><p>Pour toute question relative au site ou à son utilisation, contactez A&amp;B Technologies.</p>' }
  };

  const createLegalDialog = () => {
    let dialog = document.querySelector('#ab-legal-dialog');
    if (dialog) return dialog;
    dialog = document.createElement('dialog'); dialog.id = 'ab-legal-dialog'; dialog.className = 'ab-legal-dialog'; dialog.setAttribute('aria-labelledby', 'ab-legal-title');
    dialog.innerHTML = '<div class="ab-legal-dialog__header"><h2 id="ab-legal-title"></h2><button type="button" class="ab-legal-dialog__close" aria-label="Fermer">×</button></div><div class="ab-legal-dialog__body"></div>';
    dialog.querySelector('.ab-legal-dialog__close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }); document.body.append(dialog); return dialog;
  };

  const addLegalFooter = () => {
    const footer = document.querySelector('.ab-site-footer');
    if (!footer || footer.querySelector('.ab-legal-links')) return;
    const links = document.createElement('nav'); links.className = 'ab-legal-links'; links.setAttribute('aria-label', 'Informations légales');
    [['legal', 'Mentions légales'], ['privacy', 'Politique de confidentialité'], ['terms', 'Conditions d’utilisation']].forEach(([key, label]) => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.dataset.legal = key;
      button.addEventListener('click', () => {
        const dialog = createLegalDialog(), copy = legalCopy[key];
        dialog.querySelector('#ab-legal-title').textContent = copy.title; dialog.querySelector('.ab-legal-dialog__body').innerHTML = copy.content; dialog.showModal();
      }); links.append(button);
    }); footer.querySelector('.ab-footer-inner')?.append(links);
  };

  const enableReveals = () => {
    const reveal = document.querySelectorAll('main section, main article, .trust, .project-row, .audit-shell > *, .shell > *');
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) { reveal.forEach(element => element.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting)), { threshold: 0.12 });
    reveal.forEach((element, index) => { element.dataset.abReveal = ''; element.style.transitionDelay = `${Math.min(index % 5, 3) * 55}ms`; observer.observe(element); });
  };

  const rotateLogos = () => {
    if (prefersReducedMotion()) return;
    document.querySelectorAll('[data-logo-rotator]').forEach(track => {
      const logos = [...track.querySelectorAll('.trusted-client')]; if (logos.length < 2) return;
      let active = 0; const render = () => logos.forEach((logo, index) => logo.classList.toggle('is-active', index === active)); render();
      window.setInterval(() => { active = (active + 1) % logos.length; render(); }, 5000);
    });
  };

  const ready = () => {
    document.querySelectorAll('.ab-theme-switcher,[data-theme-choice]').forEach(element => element.closest('.ab-theme-switcher,.ab-menu-section')?.remove() || element.remove());
    const header = document.querySelector('.ab-site-header');
    if (header) {
      const toggle = header.querySelector('.ab-menu-toggle'), menu = header.querySelector('.ab-menu-panel');
      if (toggle && menu) {
        const backdrop = document.createElement('div'); backdrop.className = 'ab-menu-backdrop'; document.body.append(backdrop);
        const setMenu = open => { menu.classList.toggle('is-open', open); backdrop.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); };
        toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open'))); header.querySelector('.ab-menu-close')?.addEventListener('click', () => setMenu(false));
        backdrop.addEventListener('click', () => setMenu(false)); document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
      }
    }
    addLegalFooter(); createQuickScrollControls(); enableReveals(); rotateLogos();
    if (document.body.querySelector('.shell,.audit-shell')) document.body.classList.add('ab-form-page');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true }); else ready();
})();
