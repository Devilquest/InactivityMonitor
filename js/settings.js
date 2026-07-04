//=============================================
// SETTINGS MANAGEMENT
//=============================================

const SETTINGS_STORAGE_KEY = 'app_settings';
const THEME_STORAGE_KEY = 'app_theme';

const ORIGINAL_DEFAULTS = Object.freeze({
  inactivityLimitDays: APP_CONFIG.INACTIVITY_LIMIT_DAYS,
  warningThresholdDays: APP_CONFIG.WARNING_THRESHOLD_DAYS,
  criticalThresholdDays: APP_CONFIG.CRITICAL_THRESHOLD_DAYS,
});

/**
 * Default settings from the original APP_CONFIG snapshot.
 * @returns {Object} A fresh copy of the default settings.
 */
function getDefaultSettings() {
  return { ...ORIGINAL_DEFAULTS };
}

/**
 * Loads user settings from localStorage, falling back to APP_CONFIG defaults.
 * Overrides APP_CONFIG in memory so app.js uses the user's values.
 * Theme is intentionally not part of this: it lives in its own storage key
 * (see loadTheme) so it survives a settings reset.
 * @returns {Object} The merged settings object.
 */
function loadSettings() {
  const defaults = getDefaultSettings();
  let settings = { ...defaults };

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      settings = validateSettings(parsed, defaults);
    }
  } catch (e) {
  }

  applySettingsToConfig(settings);
  return settings;
}

/**
 * Writes APP_CONFIG runtime properties from a settings object.
 * @param {Object} settings - The settings to apply.
 */
function applySettingsToConfig(settings) {
  APP_CONFIG.INACTIVITY_LIMIT_DAYS = settings.inactivityLimitDays;
  APP_CONFIG.WARNING_THRESHOLD_DAYS = settings.warningThresholdDays;
  APP_CONFIG.CRITICAL_THRESHOLD_DAYS = settings.criticalThresholdDays;
}

/**
 * Persists the inactivity threshold settings to localStorage and updates
 * APP_CONFIG in memory. Theme is handled separately by saveTheme.
 * @param {Object} settings - The settings to save.
 */
function saveThresholdSettings(settings) {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  applySettingsToConfig(settings);
}

/**
 * Removes user threshold overrides from localStorage, restoring APP_CONFIG
 * defaults. Does not touch the theme: RESET DEFAULTS only applies to the
 * settings inside the modal, not the theme switch that lives outside it.
 * @returns {Object} The default settings object.
 */
function resetSettingsToDefaults() {
  localStorage.removeItem(SETTINGS_STORAGE_KEY);
  const defaults = getDefaultSettings();
  applySettingsToConfig(defaults);
  return defaults;
}

/**
 * Reads the user's chosen theme from its own storage key. Falls back to
 * APP_CONFIG.DEFAULT_THEME only if the user has never picked a theme —
 * once they have, that choice is authoritative and the config default is
 * never consulted again.
 * @returns {'dark'|'light'} The theme to use.
 */
function loadTheme() {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'dark' || stored === 'light') return stored;

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const legacyTheme = JSON.parse(raw).theme;
      if (legacyTheme === 'dark' || legacyTheme === 'light') {
        saveTheme(legacyTheme);
        return legacyTheme;
      }
    }
  } catch (e) {
  }

  return APP_CONFIG.DEFAULT_THEME;
}

/**
 * Persists the user's theme choice so it survives settings resets and future visits.
 * @param {'dark'|'light'} theme - The theme to save.
 */
function saveTheme(theme) {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

/**
 * Syncs the footer theme switch's pressed state to the given theme.
 * The active icon is highlighted (color + sliding indicator via CSS); this only
 * updates aria-pressed so assistive tech reflects the current selection.
 * @param {'dark'|'light'} theme - The theme currently applied.
 */
function updateThemeSwitchUI(theme) {
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (!themeBtn) return;
  themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
}

/**
 * Applies the selected theme with an animated circular reveal.
 * Uses the View Transition API to expand the new theme from the footer theme switch.
 * Uses CSS variables to initialize the new theme with a 0px clip-path to prevent flashing.
 * @param {'dark'|'light'} theme - The theme to apply.
 * @param {boolean} [useTransition=false] - Whether to use the circular expansion transition.
 */
function applyTheme(theme, useTransition = false) {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  if (currentTheme === theme) return;

  if (!useTransition || !document.startViewTransition) {
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeSwitchUI(theme);
    return;
  }

  const themeBtn = document.getElementById('theme-toggle-btn');
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;

  if (themeBtn) {
    const rect = themeBtn.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  }

  document.documentElement.style.setProperty('--theme-toggle-x', `${x}px`);
  document.documentElement.style.setProperty('--theme-toggle-y', `${y}px`);

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(() => {
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeSwitchUI(theme);
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 450,
        easing: 'ease-in-out',
        pseudoElement: '::view-transition-new(root)',
        fill: 'forwards',
      }
    );
  });
}

//=============================================
// SETTINGS MODAL UI
//=============================================

/**
 * Validates that threshold values are logically consistent.
 * @param {number} limit - Inactivity limit in days.
 * @param {number} warning - Warning threshold in days.
 * @param {number} critical - Critical threshold in days.
 * @returns {string|null} Error message or null if valid.
 */
function validateThresholds(limit, warning, critical) {
  if (limit < 1 || warning < 1 || critical < 1) {
    return 'ALL VALUES MUST BE AT LEAST 1 DAY';
  }
  if (warning >= limit) {
    return 'WARNING THRESHOLD MUST BE LESS THAN INACTIVITY LIMIT';
  }
  if (critical >= warning) {
    return 'CRITICAL THRESHOLD MUST BE LESS THAN WARNING THRESHOLD';
  }
  return null;
}

/**
 * Initializes the settings modal: button, inputs, and event handlers.
 */
function initSettingsModal() {
  const settingsBtn = document.getElementById('settings-btn');
  const modal = document.getElementById('settings-modal');
  const closeBtn = document.getElementById('settings-close-btn');
  const resetBtn = document.getElementById('settings-reset-btn');
  const errorEl = document.getElementById('settings-error');
  const limitInput = document.getElementById('settings-limit');
  const warningInput = document.getElementById('settings-warning');
  const criticalInput = document.getElementById('settings-critical');

  function openModal() {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');

    limitInput.value = APP_CONFIG.INACTIVITY_LIMIT_DAYS;
    warningInput.value = APP_CONFIG.WARNING_THRESHOLD_DAYS;
    criticalInput.value = APP_CONFIG.CRITICAL_THRESHOLD_DAYS;

    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
  }

  function showSettingsError(msg) {
    errorEl.textContent = `ALERT: ${msg}`;
    errorEl.classList.remove('hidden');
  }

  settingsBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  function handleSettingChange() {
    const limit = parseInt(limitInput.value, 10);
    const warning = parseInt(warningInput.value, 10);
    const critical = parseInt(criticalInput.value, 10);

    if (isNaN(limit) || isNaN(warning) || isNaN(critical)) {
      showSettingsError('ALL FIELDS MUST BE VALID NUMBERS');
      return;
    }

    const validationError = validateThresholds(limit, warning, critical);
    if (validationError) {
      showSettingsError(validationError);
      return;
    }

    errorEl.textContent = '';
    errorEl.classList.add('hidden');

    const newSettings = {
      inactivityLimitDays: limit,
      warningThresholdDays: warning,
      criticalThresholdDays: critical,
    };

    saveThresholdSettings(newSettings);

    if (typeof recalculateThresholds === 'function') recalculateThresholds();
    if (typeof renderDecksList === 'function') renderDecksList();
    if (typeof tick === 'function') tick();
  }

  limitInput.addEventListener('change', handleSettingChange);
  warningInput.addEventListener('change', handleSettingChange);
  criticalInput.addEventListener('change', handleSettingChange);

  modal.querySelectorAll('.spin-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const wrapper = btn.closest('.settings-number-wrapper');
      const input = wrapper.querySelector('.settings-input');
      const min = parseInt(input.min, 10) || 1;
      const max = parseInt(input.max, 10) || 365;
      let val = parseInt(input.value, 10);
      if (isNaN(val)) val = min;

      if (btn.classList.contains('spin-up')) {
        if (val < max) input.value = val + 1;
      } else if (btn.classList.contains('spin-down')) {
        if (val > min) input.value = val - 1;
      }

      input.dispatchEvent(new Event('change'));
    });
  });

  const exportBtn = document.getElementById('settings-export-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const backup = {
        app_settings: loadSettings(),
        app_theme: loadTheme(),
        funding_decks: []
      };
      
      try {
        const rawDecks = localStorage.getItem('funding_decks');
        if (rawDecks) {
          backup.funding_decks = JSON.parse(rawDecks);
        }
      } catch (e) {
      }

      const dateStr = new Date().toISOString().split('T')[0];
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `inactivity_monitor_backup_${dateStr}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
    });
  }

  const importBtn = document.getElementById('settings-import-btn');
  const importFile = document.getElementById('settings-import-file');
  
  if (importBtn && importFile) {
    importBtn.addEventListener('click', () => {
      importFile.click();
    });

    importFile.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(event) {
        try {
          const imported = JSON.parse(event.target.result);
          
          if (typeof imported !== 'object' || imported === null) {
            showSettingsError('INVALID FILE FORMAT');
            return;
          }

          if (imported.app_settings) {
            const defaults = getDefaultSettings();
            const validSettings = validateSettings(imported.app_settings, defaults);
            saveThresholdSettings(validSettings);
            
            limitInput.value = validSettings.inactivityLimitDays;
            warningInput.value = validSettings.warningThresholdDays;
            criticalInput.value = validSettings.criticalThresholdDays;
          }

          if (imported.app_theme === 'dark' || imported.app_theme === 'light') {
            saveTheme(imported.app_theme);
            applyTheme(imported.app_theme, false);
          }

          if (imported.funding_decks) {
            const validDecks = validateDecksArray(imported.funding_decks);
            localStorage.setItem('funding_decks', JSON.stringify(validDecks));
            if (typeof loadDecks === 'function') loadDecks();
          }

          errorEl.textContent = '';
          errorEl.classList.add('hidden');
          
          if (typeof recalculateThresholds === 'function') recalculateThresholds();
          if (typeof renderDecksList === 'function') renderDecksList();
          if (typeof tick === 'function') tick();
          
          closeModal();
          
          importFile.value = '';
          
        } catch (err) {
          showSettingsError('FAILED TO PARSE FILE');
          importFile.value = '';
        }
      };
      reader.readAsText(file);
    });
  }

  resetBtn.addEventListener('click', () => {
    const defaults = resetSettingsToDefaults();

    limitInput.value = defaults.inactivityLimitDays;
    warningInput.value = defaults.warningThresholdDays;
    criticalInput.value = defaults.criticalThresholdDays;

    errorEl.textContent = '';
    errorEl.classList.add('hidden');

    if (typeof recalculateThresholds === 'function') recalculateThresholds();
    if (typeof renderDecksList === 'function') renderDecksList();
    if (typeof tick === 'function') tick();
  });
}

//=============================================
// THEME SWITCH (FOOTER)
//=============================================

/**
 * Initializes the footer sun/moon toggle button. The whole button is a single
 * click target that flips between themes, so there's no aiming at either icon.
 */
function initThemeSwitch() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (!themeBtn) return;

  themeBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    saveTheme(newTheme);
    applyTheme(newTheme, true);
  });
}

//=============================================
// INITIALIZATION
//=============================================

loadSettings();
applyTheme(loadTheme());
document.addEventListener('DOMContentLoaded', () => {
  initSettingsModal();
  initThemeSwitch();
  updateThemeSwitchUI(document.documentElement.getAttribute('data-theme') || 'dark');
});
