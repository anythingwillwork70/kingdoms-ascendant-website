'use strict';
// Displays an explicitly verified, same-origin aggregate snapshot; never records visitor data.
function validTraffic(data) {
  if (!data || data.status !== 'verified' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(data.as_of || '')) return false;
  const day = new Date(data.as_of + 'T00:00:00Z');
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== data.as_of) return false;
  return Number.isSafeInteger(data.visits_today) && Number.isSafeInteger(data.visits_last_30_days) &&
    data.visits_today >= 0 && data.visits_last_30_days >= data.visits_today;
}
if (typeof module !== 'undefined' && module.exports) module.exports = {validTraffic};
if (typeof document !== 'undefined' && /^https?:$/.test(location.protocol)) {
  fetch('website-traffic.json', {cache: 'no-store', credentials: 'omit'})
    .then(r => r.ok ? r.json() : null)
    .then(data => {
      if (!validTraffic(data)) return;
      document.getElementById('ka-visits-today').textContent = data.visits_today.toLocaleString();
      document.getElementById('ka-visits-month').textContent = data.visits_last_30_days.toLocaleString();
      document.getElementById('ka-traffic-status').textContent = 'Verified aggregate website visits, snapshot as of ' + data.as_of + '.';
    }).catch(() => {});
}
