//=============================================
// STATE & CONFIGURATION
//=============================================

let INACTIVITY_LIMIT_MS = APP_CONFIG.INACTIVITY_LIMIT_DAYS * 24 * 60 * 60 * 1000;
let WARNING_THRESHOLD_MS = APP_CONFIG.WARNING_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;
let CRITICAL_THRESHOLD_MS = APP_CONFIG.CRITICAL_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'funding_decks';

/**
 * Recalculates threshold millisecond values from APP_CONFIG.
 * Called after settings are saved to apply new thresholds immediately.
 */
function recalculateThresholds() {
  INACTIVITY_LIMIT_MS = APP_CONFIG.INACTIVITY_LIMIT_DAYS * 24 * 60 * 60 * 1000;
  WARNING_THRESHOLD_MS = APP_CONFIG.WARNING_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;
  CRITICAL_THRESHOLD_MS = APP_CONFIG.CRITICAL_THRESHOLD_DAYS * 24 * 60 * 60 * 1000;

  const limitDisplay = document.getElementById('limit-display');
  if (limitDisplay) {
    limitDisplay.textContent = APP_CONFIG.INACTIVITY_LIMIT_DAYS;
  }
}

let decks = [];
let currentSortBy = 'expiration';
let currentSortOrder = 'asc';

//=============================================
// HELPERS & UTILITIES
//=============================================

/**
 * Escapes a string for safe interpolation into HTML. Prevents stored/imported
 * deck fields (id, platform, balance) from injecting markup or breaking out of
 * an attribute value when rendered via innerHTML.
 * @param {*} value - The value to escape.
 * @returns {string} HTML-safe string.
 */
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      default: return ch;
    }
  });
}

/**
 * Formats a date object or ISO string into a local terminal format.
 * @param {Date|string} dateInput - The date to format.
 * @returns {string} Formatted date (YYYY-MM-DD HH:MM:SS).
 */
function formatTerminalDate(dateInput) {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return 'N/A';
  
  const pad = (num) => String(num).padStart(2, '0');
  
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Formats a date object or ISO string into a short local terminal format without seconds.
 * @param {Date|string|number} dateInput - The date to format.
 * @returns {string} Formatted date (YYYY-MM-DD HH:MM).
 */
function formatShortTerminalDate(dateInput) {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return 'N/A';
  
  const pad = (num) => String(num).padStart(2, '0');
  
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * Calculates a relative time string from a date.
 * @param {string|Date} dateInput - The starting date.
 * @returns {string} Text representing elapsed time (e.g., "3m ago").
 */
function getRelativeTimeString(dateInput) {
  const past = new Date(dateInput);
  const diffMs = Date.now() - past.getTime();
  
  if (diffMs < 60000) return 'Just now';
  
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/**
 * Parses a string value containing numbers and 'k' suffixes into a raw number.
 */
function parseNumericValue(valStr) {
  let clean = valStr.toString().toLowerCase().replace(/[^0-9.k]/g, '');
  let multiplier = 1;
  if (clean.includes('k')) {
    multiplier = 1000;
    clean = clean.replace('k', '');
  }
  return (parseFloat(clean) || 0) * multiplier;
}

/**
 * Sorts the decks array based on currentSortBy and currentSortOrder.
 */
function sortDecks() {
  decks.sort((a, b) => {
    let valA, valB;
    
    if (currentSortBy === 'id') {
      valA = parseNumericValue(a.id);
      valB = parseNumericValue(b.id);
      if (valA === valB) {
        valA = a.id.toString().toLowerCase();
        valB = b.id.toString().toLowerCase();
        if (valA < valB) return currentSortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return currentSortOrder === 'asc' ? 1 : -1;
        return 0;
      }
    } else if (currentSortBy === 'balance') {
      valA = parseNumericValue(a.balance);
      valB = parseNumericValue(b.balance);
    } else {
      valA = new Date(a.lastOperationAt).getTime();
      valB = new Date(b.lastOperationAt).getTime();
    }
    
    if (valA < valB) return currentSortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return currentSortOrder === 'asc' ? 1 : -1;
    return 0;
  });
}

//=============================================
// CORE LOGIC & PERSISTENCE
//=============================================

/**
 * Loads the decks array from localStorage and validates it.
 */
function loadDecks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    decks = validateDecksArray(parsed);
  } catch (e) {
    decks = [];
  }
}

/**
 * Saves the decks array to localStorage.
 */
function saveDecks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
}

//=============================================
// DOM SELECTORS & EVENT HANDLERS
//=============================================

const addForm = document.getElementById('add-account-form');
const accountIdInput = document.getElementById('account-id');
const platformSelect = document.getElementById('account-platform');
const balanceInput = document.getElementById('account-balance');
const lastOpInput = document.getElementById('account-last-op');
const presetButtons = document.querySelectorAll('.preset-btn');
const formError = document.getElementById('form-error');
const accountsListContainer = document.getElementById('accounts-list');

const statTotal = document.getElementById('stat-total');
const statTotalBalance = document.getElementById('stat-total-balance');
const statActive = document.getElementById('stat-active');
const statWarning = document.getElementById('stat-warning');
const statCritical = document.getElementById('stat-critical');
const globalStatusText = document.getElementById('global-status-text');
const currentSystemTime = document.getElementById('current-system-time');

const sortBySelect = document.getElementById('sort-by-select');
const sortOrderBtn = document.getElementById('sort-order-btn');

if (sortBySelect) sortBySelect.value = currentSortBy;
if (sortOrderBtn) sortOrderBtn.textContent = currentSortOrder === 'asc' ? '▲ ASC' : '▼ DESC';

if (sortBySelect) {
  sortBySelect.addEventListener('change', (e) => {
    currentSortBy = e.target.value;
    renderDecksList();
  });
}

if (sortOrderBtn) {
  sortOrderBtn.addEventListener('click', () => {
    currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
    sortOrderBtn.textContent = currentSortOrder === 'asc' ? '▲ ASC' : '▼ DESC';
    renderDecksList();
  });
}

const nowStr = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
lastOpInput.max = nowStr;

presetButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    presetButtons.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    balanceInput.value = btn.getAttribute('data-preset');
  });
});

balanceInput.addEventListener('input', () => {
  presetButtons.forEach(p => p.classList.remove('active'));
});

addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  formError.classList.add('hidden');
  
  const id = accountIdInput.value.trim();
  const platform = platformSelect.value;
  const balance = balanceInput.value.trim();
  let lastOpValue = lastOpInput.value;
  
  if (!id) {
    showError('ACCOUNT ID IS REQUIRED');
    return;
  }
  
  if (decks.some(d => d.id.toLowerCase() === id.toLowerCase())) {
    showError(`ACCOUNT ID "${id}" ALREADY REGISTERED`);
    return;
  }
  
  if (!balance) {
    showError('INITIAL BALANCE IS REQUIRED');
    return;
  }
  
  let lastOperationAt;
  if (lastOpValue) {
    const parsedDate = new Date(lastOpValue);
    if (isNaN(parsedDate.getTime())) {
      showError('INVALID LAST OPERATION DATE');
      return;
    }
    if (parsedDate.getTime() > Date.now()) {
      showError('LAST OPERATION DATE CANNOT BE IN THE FUTURE');
      return;
    }
    lastOperationAt = parsedDate.toISOString();
  } else {
    lastOperationAt = new Date().toISOString();
  }
  
  decks.push({
    id,
    platform,
    balance,
    lastOperationAt
  });
  
  saveDecks();
  resetForm();
  renderDecksList();
  tick();
});

/**
 * Shows an error message in the form container.
 * @param {string} msg - The error message to display.
 */
function showError(msg) {
  formError.textContent = `ALERT: ${msg}`;
  formError.classList.remove('hidden');
}

/**
 * Resets the add account form inputs.
 */
function resetForm() {
  accountIdInput.value = '';
  balanceInput.value = '';
  lastOpInput.value = '';
  platformSelect.selectedIndex = 0;
  presetButtons.forEach(p => p.classList.remove('active'));
  formError.classList.add('hidden');
}

//=============================================
// RENDERING & INTERACTIVE ACTIONS
//=============================================

/**
 * Registers a manual operation for a given deck, resetting its inactivity timer.
 * @param {string} id - The ID of the deck to update.
 * @param {string} [customDate] - Optional ISO date string to use instead of current time.
 */
window.registerOperation = function(id, customDate) {
  const index = decks.findIndex(d => d.id === id);
  if (index !== -1) {
    if (customDate) {
      const parsed = new Date(customDate);
      if (isNaN(parsed.getTime()) || parsed.getTime() > Date.now()) return;
      decks[index].lastOperationAt = parsed.toISOString();
    } else {
      decks[index].lastOperationAt = new Date().toISOString();
    }
    saveDecks();
    
    const rowEl = document.querySelector(`.deck-row[data-id="${CSS.escape(id)}"]`);
    if (rowEl) {
      rowEl.classList.add('glow-operated-effect');
      setTimeout(() => {
        rowEl.classList.remove('glow-operated-effect');
      }, 800);
    }
    
    tick();
  }
};

/**
 * Closes all open operate dropdowns and date popovers.
 */
window.closeAllOperatePopovers = function() {
  document.querySelectorAll('.op-dropdown').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.op-date-popover').forEach(el => el.classList.add('hidden'));
};

/**
 * Toggles the operate dropdown menu for a given deck.
 * @param {Event} event - The click event from the chevron button.
 */
window.toggleOperateDropdown = function(event) {
  event.stopPropagation();
  const group = event.target.closest('.btn-op-group');
  if (!group) return;

  const dropdown = group.querySelector('.op-dropdown');
  const isOpen = !dropdown.classList.contains('hidden');
  
  closeAllOperatePopovers();
  
  if (!isOpen) {
    dropdown.classList.remove('hidden');
    dropdown.classList.remove('open-upwards');
    
    const rect = dropdown.getBoundingClientRect();
    if (rect.bottom > window.innerHeight - 150) {
      dropdown.classList.add('open-upwards');
    }
  }
};

/**
 * Opens the date picker popover for a given deck, pre-filled with current time.
 * @param {Event} event - The click event from the dropdown item.
 */
window.showDatePicker = function(event) {
  event.stopPropagation();
  const group = event.target.closest('.btn-op-group');
  if (!group) return;
  
  const dropdown = group.querySelector('.op-dropdown');
  const datePop = group.querySelector('.op-date-popover');
  const dateInput = datePop.querySelector('.op-date-input');
  const errorEl = datePop.querySelector('.op-date-popover-error');
  
  const wasUpwards = dropdown.classList.contains('open-upwards');
  dropdown.classList.add('hidden');
  
  const now = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  dateInput.value = now;
  dateInput.max = now;
  errorEl.textContent = '';
  datePop.classList.remove('hidden');
  datePop.classList.remove('open-upwards');
  
  if (wasUpwards) {
    datePop.classList.add('open-upwards');
  } else {
    datePop.classList.remove('open-upwards');
  }
};

/**
 * Confirms a custom date operation for a given deck.
 * @param {Event} event - The click event from the confirm button.
 * @param {string} id - The deck ID.
 */
window.confirmDateOperation = function(event, id) {
  event.stopPropagation();
  const group = event.target.closest('.btn-op-group');
  if (!group) return;
  
  const datePop = group.querySelector('.op-date-popover');
  const dateInput = datePop.querySelector('.op-date-input');
  const errorEl = datePop.querySelector('.op-date-popover-error');
  
  const value = dateInput.value;
  if (!value) {
    errorEl.textContent = 'SELECT A DATE';
    return;
  }
  
  const parsed = new Date(value);
  if (isNaN(parsed.getTime())) {
    errorEl.textContent = 'INVALID DATE';
    return;
  }
  
  if (parsed.getTime() > Date.now()) {
    errorEl.textContent = 'FUTURE DATES NOT ALLOWED';
    return;
  }
  
  closeAllOperatePopovers();
  registerOperation(id, parsed.toISOString());
};

/**
 * Cancels the date picker popover.
 * @param {Event} event - The click event from the cancel button.
 */
window.cancelDatePicker = function(event) {
  event.stopPropagation();
  closeAllOperatePopovers();
};

document.addEventListener('click', (e) => {
  if (!e.target.closest('.btn-op-group')) {
    closeAllOperatePopovers();
  }
});

accountsListContainer.addEventListener('click', (e) => {
  const actionEl = e.target.closest('[data-action]');
  if (!actionEl || !accountsListContainer.contains(actionEl)) return;

  const row = actionEl.closest('.deck-row');
  const id = row ? row.dataset.id : null;

  switch (actionEl.dataset.action) {
    case 'operate':
      closeAllOperatePopovers();
      if (id !== null) registerOperation(id);
      break;
    case 'toggle-dropdown':
      toggleOperateDropdown(e);
      break;
    case 'show-date-picker':
      showDatePicker(e);
      break;
    case 'cancel-date':
      cancelDatePicker(e);
      break;
    case 'confirm-date':
      confirmDateOperation(e, id);
      break;
    case 'delete':
      if (id !== null) deleteDeck(id);
      break;
    case 'add-day':
      if (id !== null) addDay(id);
      break;
    case 'subtract-day':
      if (id !== null) subtractDay(id);
      break;
  }
});

let deckToDelete = null;

window.deleteDeck = function(id) {
  deckToDelete = id;
  const modal = document.getElementById('custom-alert-modal');
  const text = document.getElementById('custom-alert-text');
  text.textContent = `ARE YOU SURE YOU WANT TO DECOMMISSION DECK ${id}?`;
  modal.classList.remove('hidden');
};

document.getElementById('custom-alert-cancel').addEventListener('click', () => {
  deckToDelete = null;
  document.getElementById('custom-alert-modal').classList.add('hidden');
});

document.getElementById('custom-alert-confirm').addEventListener('click', () => {
  if (deckToDelete) {
    decks = decks.filter(d => d.id !== deckToDelete);
    saveDecks();
    renderDecksList();
    tick();
    deckToDelete = null;
  }
  document.getElementById('custom-alert-modal').classList.add('hidden');
});

/**
 * Renders the structural rows of the decks list.
 */
function renderDecksList() {
  sortDecks();

  if (decks.length === 0) {
    accountsListContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-glow-icon">▲</div>
        <p class="empty-text">NO FUNDING DECKS CURRENTLY LINKED TO THE INTERFACE.</p>
        <p class="empty-subtext">USE THE INPUT PANELS ABOVE TO LOAD YOUR TRADING ACCOUNTS.</p>
      </div>
    `;
    return;
  }
  
  accountsListContainer.innerHTML = decks.map(deck => `
    <div class="deck-row" data-id="${escapeHtml(deck.id)}">
      <div class="deck-identity">
        <div class="status-light status-indicator" data-field="status"></div>
        <div class="deck-meta">
          <span class="deck-id">${escapeHtml(deck.id)}</span>
          <span class="deck-platform">${escapeHtml(deck.platform)}</span>
        </div>
      </div>
      <div class="deck-balance">${escapeHtml(deck.balance)}</div>
      <div class="deck-last-op">
        <span class="date-text" data-field="last-op-date">${formatTerminalDate(deck.lastOperationAt)}</span>
        <span class="relative-text" data-field="last-op-relative">${getRelativeTimeString(deck.lastOperationAt)}</span>
      </div>
      <div class="deck-progress-container">
        <div class="countdown-timer-bar">
          <div class="countdown-values">
            <span class="time-val" data-field="time-val">--d --h --m --s</span>
            <span class="expiration-date-val" data-field="expiration-date-val">(----.--.-- --:--)</span>
          </div>
          <span class="pct-val" data-field="pct-val">100%</span>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" data-field="progress-fill" style="width: 100%;"></div>
        </div>
      </div>
      <div class="deck-actions">
        ${APP_CONFIG.DEBUG_MODE ? `
          <button class="debug-small-btn" data-action="add-day">+</button>
          <button class="debug-small-btn" data-action="subtract-day">-</button>
        ` : ''}
        <div class="btn-op-group">
          <button class="btn-op" data-action="operate">OPERATE</button>
          <button class="btn-op-chevron" data-action="toggle-dropdown">▾</button>
          <div class="op-dropdown hidden">
            <button class="op-dropdown-item" data-action="operate">
              <span class="op-dropdown-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M338.8-9.9c11.9 8.6 16.3 24.2 10.9 37.8L271.3 224 416 224c13.5 0 25.5 8.4 30.1 21.1s.7 26.9-9.6 35.5l-288 240c-11.3 9.4-27.4 9.9-39.3 1.3s-16.3-24.2-10.9-37.8L176.7 288 32 288c-13.5 0-25.5-8.4-30.1-21.1s-.7-26.9 9.6-35.5l288-240c11.3-9.4 27.4-9.9 39.3-1.3z"/></svg></span> OPERATE NOW
            </button>
            <button class="op-dropdown-item" data-action="show-date-picker">
              <span class="op-dropdown-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M128 0c17.7 0 32 14.3 32 32l0 32 128 0 0-32c0-17.7 14.3-32 32-32s32 14.3 32 32l0 32 32 0c35.3 0 64 28.7 64 64l0 288c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 128C0 92.7 28.7 64 64 64l32 0 0-32c0-17.7 14.3-32 32-32zM64 240l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0c-8.8 0-16 7.2-16 16zm128 0l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0zM64 368l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0zm112 16l0 32c0 8.8 7.2 16 16 16l32 0c8.8 0 16-7.2 16-16l0-32c0-8.8-7.2-16-16-16l-32 0c-8.8 0-16 7.2-16 16z"/></svg></span> OPERATE AT DATE
            </button>
          </div>
          <div class="op-date-popover hidden">
            <div class="op-date-popover-title">// SET OPERATION DATE</div>
            <input type="datetime-local" class="op-date-input">
            <div class="op-date-popover-error"></div>
            <div class="op-date-popover-actions">
              <button class="op-date-btn-cancel" data-action="cancel-date">CANCEL</button>
              <button class="op-date-btn-confirm" data-action="confirm-date">CONFIRM</button>
            </div>
          </div>
        </div>
        <button class="btn-delete" data-action="delete">UNLINK</button>
      </div>
    </div>
  `).join('');
}

//=============================================
// REAL-TIME UPDATE TICKER
//=============================================

/**
 * Recalculates timers, updates progress elements, and runs global checks.
 */
function tick() {
  const now = Date.now();
  currentSystemTime.textContent = formatTerminalDate(now).split(' ')[1];
  
  let totalCount = decks.length;
  let activeCount = 0;
  let warningCount = 0;
  let criticalCount = 0;
  let totalBalanceValue = 0;
  
  decks.forEach(deck => {
    totalBalanceValue += parseNumericValue(deck.balance);

    const lastOpMs = new Date(deck.lastOperationAt).getTime();
    const elapsedMs = now - lastOpMs;
    const remainingMs = INACTIVITY_LIMIT_MS - elapsedMs;
    const expirationMs = lastOpMs + INACTIVITY_LIMIT_MS;
    const expirationDateStr = formatShortTerminalDate(expirationMs);
    
    let statusClass = 'safe';
    let countdownText = '';
    let pct = 0;
    
    if (remainingMs <= 0) {
      statusClass = 'expired';
      countdownText = 'EXPIRED';
      pct = 0;
    } else {
      pct = Math.max(0, Math.min(100, (remainingMs / INACTIVITY_LIMIT_MS) * 100));
      
      const pad = (num) => String(num).padStart(2, '0');
      const totalSeconds = Math.floor(remainingMs / 1000);
      const days = pad(Math.floor(totalSeconds / (24 * 3600)));
      const hours = pad(Math.floor((totalSeconds % (24 * 3600)) / 3600));
      const minutes = pad(Math.floor((totalSeconds % 3600) / 60));
      const seconds = pad(totalSeconds % 60);
      
      countdownText = `${days}d ${hours}h ${minutes}m ${seconds}s`;
      
      if (remainingMs <= CRITICAL_THRESHOLD_MS) {
        statusClass = 'critical';
        criticalCount++;
      } else if (remainingMs <= WARNING_THRESHOLD_MS) {
        statusClass = 'warning';
        warningCount++;
      } else {
        statusClass = 'safe';
        activeCount++;
      }
    }
    
    const rowEl = document.querySelector(`.deck-row[data-id="${CSS.escape(deck.id)}"]`);
    if (rowEl) {
      const statusLight = rowEl.querySelector('[data-field="status"]');
      const lastOpDate = rowEl.querySelector('[data-field="last-op-date"]');
      const lastOpRelative = rowEl.querySelector('[data-field="last-op-relative"]');
      const timeVal = rowEl.querySelector('[data-field="time-val"]');
      const expirationDateVal = rowEl.querySelector('[data-field="expiration-date-val"]');
      const pctVal = rowEl.querySelector('[data-field="pct-val"]');
      const progressFill = rowEl.querySelector('[data-field="progress-fill"]');
      
      statusLight.className = `status-light status-indicator ${statusClass}`;
      lastOpDate.textContent = formatTerminalDate(deck.lastOperationAt);
      lastOpRelative.textContent = getRelativeTimeString(deck.lastOperationAt);
      
      timeVal.textContent = countdownText;
      timeVal.className = `time-val ${statusClass}`;
      
      if (expirationDateVal) {
        expirationDateVal.textContent = `(${expirationDateStr})`;
      }
      
      pctVal.textContent = `${Math.round(pct)}%`;
      
      progressFill.style.width = `${pct}%`;
      progressFill.className = `progress-bar-fill ${statusClass}`;
    }
  });
  
  statTotal.textContent = totalCount;
  
  statTotalBalance.textContent = '$' + totalBalanceValue.toLocaleString('es-ES', { maximumFractionDigits: 2 });

  statActive.textContent = activeCount;
  statWarning.textContent = warningCount;
  statCritical.textContent = criticalCount;
  
  const isGlobalCritical = criticalCount > 0;
  const isGlobalWarning = warningCount > 0;
  document.body.classList.toggle('critical-alert-active', isGlobalCritical);
  
  if (isGlobalCritical) {
    globalStatusText.textContent = 'CRITICAL ALERT';
    globalStatusText.className = 'status-critical';
  } else if (isGlobalWarning) {
    globalStatusText.textContent = 'WARNING';
    globalStatusText.className = 'status-warning';
  } else {
    globalStatusText.textContent = 'OPERATIONAL';
    globalStatusText.className = 'status-safe';
  }
}

//=============================================
// DEPRECATION NOTICE MODAL
//=============================================

const DEPRECATION_ACK_KEY = 'inactivity_monitor_deprecation_ack';

/**
 * Displays the blocking deprecation notice modal on first visit until the user
 * explicitly clicks the acknowledgment button. Prevents dismissal via backdrop
 * clicks or the Escape key.
 */
function initDeprecationNotice() {
  const modal = document.getElementById('deprecation-modal');
  const ackBtn = document.getElementById('deprecation-ack-btn');
  if (!modal || !ackBtn) return;

  let isAcknowledged = false;
  try {
    isAcknowledged = localStorage.getItem(DEPRECATION_ACK_KEY) === 'true';
  } catch (e) {
    isAcknowledged = false;
  }

  if (isAcknowledged) return;

  modal.classList.remove('hidden');
  ackBtn.focus();

  const blockEscapeKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  document.addEventListener('keydown', blockEscapeKey, true);

  ackBtn.addEventListener('click', () => {
    try {
      localStorage.setItem(DEPRECATION_ACK_KEY, 'true');
    } catch (e) {
    }
    modal.classList.add('hidden');
    document.removeEventListener('keydown', blockEscapeKey, true);
  }, { once: true });
}

//=============================================
// INITIALIZATION
//=============================================

const limitDisplay = document.getElementById('limit-display');
if (limitDisplay) {
  limitDisplay.textContent = APP_CONFIG.INACTIVITY_LIMIT_DAYS;
}

loadDecks();
renderDecksList();
tick();
initDeprecationNotice();

setInterval(tick, 1000);
