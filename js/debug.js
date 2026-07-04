//=============================================
// DEBUG MODE TOOLS
//=============================================

window.addDay = function(id) {
  const index = decks.findIndex(d => d.id === id);
  if (index !== -1) {
    const d = new Date(decks[index].lastOperationAt);
    d.setDate(d.getDate() + 1);
    decks[index].lastOperationAt = d.toISOString();
    saveDecks();
    tick();
  }
};

window.subtractDay = function(id) {
  const index = decks.findIndex(d => d.id === id);
  if (index !== -1) {
    const d = new Date(decks[index].lastOperationAt);
    d.setDate(d.getDate() - 1);
    decks[index].lastOperationAt = d.toISOString();
    saveDecks();
    tick();
  }
};

window.addRandomDeck = function() {
  const randomId = Math.floor(Math.random() * 900000) + 100000;
  const platforms = ['cTrader', 'MetaTrader 5', 'MetaTrader 4', 'DXtrade', 'Match-Trader'];
  const platform = platforms[Math.floor(Math.random() * platforms.length)];
  const balances = ['10k', '25k', '50k', '100k'];
  const balance = balances[Math.floor(Math.random() * balances.length)];
  
  const daysAgo = Math.random() * 35;
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  
  decks.push({
    id: randomId.toString(),
    platform,
    balance,
    lastOperationAt: d.toISOString()
  });
  
  saveDecks();
  if (typeof sortDecks === 'function') sortDecks();
  renderDecksList();
  tick();
};

document.addEventListener('DOMContentLoaded', () => {
  const debugRandomBtn = document.getElementById('debug-random-btn');
  if (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.DEBUG_MODE && debugRandomBtn) {
    debugRandomBtn.classList.remove('hidden');
    debugRandomBtn.addEventListener('click', addRandomDeck);
  }
});
