
/**
 * Validates a single deck object to ensure it has the correct structure and types.
 * @param {Object} deck - The raw deck object.
 * @returns {Object|null} The sanitized deck object, or null if invalid.
 */
function validateDeck(deck) {
  if (!deck || typeof deck !== 'object') return null;

  const MAX_ID = 100;
  const MAX_PLATFORM = 50;
  const MAX_BALANCE = 50;

  let id = deck.id;
  if (id === undefined || id === null || id === '') return null;
  id = String(id).trim().slice(0, MAX_ID);
  if (id.length === 0) return null;

  let platform = deck.platform;
  if (typeof platform !== 'string' || platform.trim() === '') return null;
  platform = platform.trim().slice(0, MAX_PLATFORM);

  let balance = deck.balance;
  if (balance === undefined || balance === null || balance === '') return null;
  balance = String(balance).trim().slice(0, MAX_BALANCE);
  if (balance.length === 0) return null;

  let lastOp = deck.lastOperationAt;
  if (!lastOp || typeof lastOp !== 'string') return null;
  
  const parsedDate = new Date(lastOp);
  if (isNaN(parsedDate.getTime())) return null;
  
  if (parsedDate.getTime() > Date.now()) return null;

  return {
    id: id,
    platform: platform,
    balance: balance,
    lastOperationAt: parsedDate.toISOString()
  };
}

/**
 * Validates an array of decks, returning only valid ones.
 * @param {Array} rawArray - The raw array of decks.
 * @returns {Array} Array of sanitized deck objects.
 */
function validateDecksArray(rawArray) {
  if (!Array.isArray(rawArray)) return [];
  
  const validDecks = [];
  const seenIds = new Set();
  
  for (const rawDeck of rawArray) {
    const valid = validateDeck(rawDeck);
    if (valid && !seenIds.has(valid.id.toLowerCase())) {
      validDecks.push(valid);
      seenIds.add(valid.id.toLowerCase());
    }
  }
  
  return validDecks;
}

/**
 * Validates settings to ensure thresholds are positive numbers and logically consistent.
 * @param {Object} rawSettings - The raw settings object.
 * @param {Object} defaultSettings - The default settings to fall back on for missing/invalid properties.
 * @returns {Object} A sanitized settings object.
 */
function validateSettings(rawSettings, defaultSettings) {
  if (!rawSettings || typeof rawSettings !== 'object') {
    return { ...defaultSettings };
  }

  const MAX_DAYS = 365;

  let limit = parseInt(rawSettings.inactivityLimitDays, 10);
  let warning = parseInt(rawSettings.warningThresholdDays, 10);
  let critical = parseInt(rawSettings.criticalThresholdDays, 10);

  if (isNaN(limit) || limit <= 0 || limit > MAX_DAYS) limit = defaultSettings.inactivityLimitDays;
  if (isNaN(warning) || warning <= 0 || warning > MAX_DAYS) warning = defaultSettings.warningThresholdDays;
  if (isNaN(critical) || critical <= 0 || critical > MAX_DAYS) critical = defaultSettings.criticalThresholdDays;

  if (warning >= limit || critical >= warning) {
    return { ...defaultSettings };
  }

  return {
    inactivityLimitDays: limit,
    warningThresholdDays: warning,
    criticalThresholdDays: critical
  };
}
