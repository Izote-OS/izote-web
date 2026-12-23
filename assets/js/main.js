'use strict';

(() => {
  const THEME_STORAGE_KEY = 'izote-theme';
  const SHA256_PLACEHOLDER = 'SHA256-PENDIENTE-RELEASE-IZOTE-OS-26.04-ALPHA-V0.1';

  const PROFILES = {
    oficina: {
      title: 'Perfil Oficina y Estudio',
      desc: 'Ideal para trabajo remoto, universidad y migración sin estrés desde Windows o macOS.',
      apps: [
        'LibreOffice',
        'Firefox / Brave (Flatpak)',
        'Obsidian',
        'Thunderbird',
        'Zoom / Meet WebApps',
        'Visor PDF moderno'
      ]
    },
    dev: {
      title: 'Perfil Desarrollo y DevOps',
      desc: 'Entorno listo para programar, administrar contenedores e infraestructura en la nube desde el minuto uno.',
      apps: [
        'Git + GitHub CLI',
        'Docker / Podman',
        'VS Code',
        'Zsh + Starship',
        'Python / Node.js',
        'kubectl / OpenTofu'
      ]
    },
    diseno: {
      title: 'Perfil Diseño y Contenido',
      desc: 'Herramientas libres profesionales para gráficos vectoriales, edición de video y audio.',
      apps: [
        'Inkscape',
        'GIMP',
        'Kdenlive',
        'OBS Studio',
        'Audacity',
        'Blender'
      ]
    }
  };

  function getStoredTheme() {
    try {
      const value = window.localStorage.getItem(THEME_STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignorar si el almacenamiento local está deshabilitado por el navegador.
    }
  }

  function initTheme() {
    const html = document.documentElement;
    const toggleBtn = document.getElementById('themeToggle');
    const icon = document.getElementById('themeIcon');

    const applyTheme = (isDark) => {
      html.classList.toggle('dark', isDark);
      if (icon) {
        icon.textContent = isDark ? '☀️' : '🌙';
      }
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(!isDark));
        toggleBtn.setAttribute(
          'aria-label',
          isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
        );
      }
    };

    const stored = getStoredTheme();
    applyTheme(stored ? stored === 'dark' : true);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const nextIsDark = !html.classList.contains('dark');
        applyTheme(nextIsDark);
        saveTheme(nextIsDark ? 'dark' : 'light');
      });
    }
  }

  function initMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuToggle');
    const mobileNav = document.getElementById('mobileNav');
    if (!menuBtn || !mobileNav) return;

    const setOpen = (isOpen) => {
      mobileNav.classList.toggle('is-open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    };

    menuBtn.addEventListener('click', () => {
      setOpen(!mobileNav.classList.contains('is-open'));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  function initClock() {
    const clockEl = document.getElementById('liveClock');
    if (!clockEl) return;

    const updateClock = () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString('es-MX', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
      });
      const timeStr = now.toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      clockEl.textContent = `${dateStr} · ${timeStr}`;
    };

    updateClock();
    window.setInterval(updateClock, 15000);
  }

  function initDesktopMockup() {
    const welcome = document.getElementById('appWelcome');
    const terminal = document.getElementById('appTerminal');
    const tabWelcome = document.getElementById('tabWelcome');
    const tabTerminal = document.getElementById('tabTerminal');
    const topBarApp = document.getElementById('topBarApp');
    const triggers = document.querySelectorAll('[data-switch-app]');

    if (!welcome || !terminal || !tabWelcome || !tabTerminal || !topBarApp) return;

    const switchApp = (app) => {
      const isWelcome = app === 'welcome';
      welcome.classList.toggle('is-hidden', !isWelcome);
      terminal.classList.toggle('is-hidden', isWelcome);
      tabWelcome.classList.toggle('is-active', isWelcome);
      tabTerminal.classList.toggle('is-active', !isWelcome);
      tabWelcome.setAttribute('aria-selected', String(isWelcome));
      tabTerminal.setAttribute('aria-selected', String(!isWelcome));
      topBarApp.textContent = isWelcome ? 'Izote Welcome' : 'Terminal — usuario@izote';
    };

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetApp = btn.getAttribute('data-switch-app');
        if (targetApp === 'welcome' || targetApp === 'terminal') {
          switchApp(targetApp);
        }
      });
    });
  }

  function initProfiles() {
    const titleEl = document.getElementById('profileTitle');
    const descEl = document.getElementById('profileDesc');
    const appsEl = document.getElementById('profileApps');
    const buttons = document.querySelectorAll('[data-profile]');

    if (!titleEl || !descEl || !appsEl || buttons.length === 0) return;

    const selectProfile = (key) => {
      const profile = PROFILES[key];
      if (!profile) return;

      titleEl.textContent = profile.title;
      descEl.textContent = profile.desc;

      appsEl.replaceChildren();
      profile.apps.forEach((appName) => {
        const pill = document.createElement('span');
        pill.className = 'app-pill';
        pill.textContent = appName;
        appsEl.appendChild(pill);
      });

      buttons.forEach((btn) => {
        const isSelected = btn.getAttribute('data-profile') === key;
        btn.classList.toggle('is-active', isSelected);
        btn.setAttribute('aria-pressed', String(isSelected));
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-profile');
        if (key) selectProfile(key);
      });
    });

    selectProfile('oficina');
  }

  function initDownloadControls() {
    const modal = document.getElementById('usbModal');
    const openBtn = document.getElementById('openDownloadModal');
    const closeBtn = document.getElementById('closeDownloadModal');
    const shaBtn = document.getElementById('shaBtn');

    let lastFocused = null;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const openModal = () => {
      if (!modal) return;
      lastFocused = document.activeElement;
      modal.classList.remove('is-hidden');
      document.body.classList.add('modal-open');
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      if (!modal || modal.classList.contains('is-hidden')) return;
      modal.classList.add('is-hidden');
      document.body.classList.remove('modal-open');
      if (lastFocused instanceof HTMLElement) {
        lastFocused.focus();
      }
    };

    if (openBtn) {
      openBtn.addEventListener('click', openModal);
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    if (modal) {
      modal.addEventListener('click', (event) => {
        if (event.target === modal) {
          closeModal();
        }
      });

      document.addEventListener('keydown', (event) => {
        if (modal.classList.contains('is-hidden')) return;

        if (event.key === 'Escape') {
          closeModal();
          return;
        }

        if (event.key === 'Tab') {
          const focusable = Array.from(modal.querySelectorAll(focusableSelector));
          if (focusable.length === 0) {
            event.preventDefault();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];

          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      });
    }

    if (shaBtn) {
      shaBtn.addEventListener('click', async () => {
        const defaultLabel = 'Copiar SHA256 (Alpha)';
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(SHA256_PLACEHOLDER);
            shaBtn.textContent = '✓ Copiado al portapapeles';
          } else {
            shaBtn.textContent = SHA256_PLACEHOLDER;
          }
        } catch {
          shaBtn.textContent = 'No se pudo copiar';
        }
        window.setTimeout(() => {
          shaBtn.textContent = defaultLabel;
        }, 2400);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
    initClock();
    initDesktopMockup();
    initProfiles();
    initDownloadControls();
  });
})();
