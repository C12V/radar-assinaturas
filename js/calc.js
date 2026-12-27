(function () {
  "use strict";

  const CYCLE_DIVISOR = {
    mensal: 1,
    trimestral: 3,
    anual: 12
  };

  function monthlyCost(sub) {
    const div = CYCLE_DIVISOR[sub.cycle] || 1;
    return (Number(sub.price) || 0) / div;
  }

  function summarize(subs, cutIds) {
    let monthlyTotal = 0;
    let savingsMonthly = 0;
    const byCategory = {};

    subs.forEach(function (sub) {
      const m = monthlyCost(sub);
      monthlyTotal += m;
      byCategory[sub.category] = (byCategory[sub.category] || 0) + m;
      if (cutIds.has(sub.id)) {
        savingsMonthly += m;
      }
    });

    return {
      monthlyTotal: monthlyTotal,
      yearlyTotal: monthlyTotal * 12,
      savingsYearly: savingsMonthly * 12,
      byCategory: byCategory
    };
  }

  function isDueSoon(billingDay, withinDays) {
    const now = new Date();
    const today = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const target = Math.min(billingDay, daysInMonth);
    const diff = target >= today ? target - today : (daysInMonth - today) + target;
    return diff <= (withinDays || 5);
  }

  window.RadarCalc = {
    monthlyCost: monthlyCost,
    summarize: summarize,
    isDueSoon: isDueSoon
  };
})();
