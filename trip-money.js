/* Business trip advance and settlement math, same rules as the RYD Excel form.
   Developed by Khadijah Kinanah */
(function () {
  var USD = 3.75;            // SAR per USD
  var DOMESTIC = 160;        // SAR per day inside KSA
  var OVERSEAS_USD = 65;     // USD per day outside KSA
  function n(v) { var x = parseFloat(v); return isFinite(x) && x > 0 ? x : 0; }
  window.tripMoney = function (adv, set, scope, tripDays) {
    var a = adv || {};
    var advTotal = n(a.air) + n(a.otr) + n(a.hotel) + n(a.daily) + n(a.other);
    var s = set || {};
    var intl = scope === 'international';
    var rate = intl ? OVERSEAS_USD * USD : DOMESTIC;
    var days = s.days !== undefined && s.days !== '' && s.days !== null ? Math.max(0, Math.round(n(s.days))) : (tripDays || 0);
    var allow = set ? days * rate : 0;
    var e = { air: n(s.air), tb: n(s.tb), petrol: n(s.petrol), tel: n(s.tel), post: n(s.post), allow: allow, hotel: n(s.hotel), other: n(s.other) };
    var total = e.air + e.tb + e.petrol + e.tel + e.post + e.allow + e.hotel + e.other;
    var p1 = e.petrol + e.allow + e.hotel;          // (1) personal, paid by the applicant
    var p2 = e.air;                                 // (2) travel agent
    var p3 = e.tb + e.tel + e.post + e.other;       // (3) others
    return {
      usd: USD, intl: intl, rate: rate, rateUsd: intl ? OVERSEAS_USD : null, days: days,
      advTotal: advTotal, e: e, allow: allow, total: total,
      p1: p1, p2: p2, p3: p3, toPay: p1 - advTotal, settle: p1 + p2 + p3
    };
  };
})();
