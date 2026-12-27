(function () {
  "use strict";

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function formatIcsDate(date) {
    return (
      String(date.getFullYear()) +
      pad(date.getMonth() + 1) +
      pad(date.getDate())
    );
  }

  function nextBillingDate(billingDay) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const maxThis = new Date(year, month + 1, 0).getDate();
    let target = new Date(year, month, Math.min(billingDay, maxThis));
    if (target < new Date(year, month, now.getDate())) {
      const maxNext = new Date(year, month + 2, 0).getDate();
      target = new Date(year, month + 1, Math.min(billingDay, maxNext));
    }
    return target;
  }

  function buildIcs(subs) {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Radar Assinaturas//PT-BR",
      "CALSCALE:GREGORIAN"
    ];

    const stamp = formatIcsDate(new Date()) + "T090000Z";

    subs.forEach(function (sub) {
      const due = nextBillingDate(sub.billingDay);
      const reminder = new Date(due);
      reminder.setDate(due.getDate() - 3);
      const end = new Date(reminder);
      end.setDate(reminder.getDate() + 1);
      const safeName = String(sub.name).replace(/[\r\n;,]/g, " ");

      lines.push("BEGIN:VEVENT");
      lines.push("UID:" + sub.id + "@radar-assinaturas");
      lines.push("DTSTAMP:" + stamp);
      lines.push("DTSTART;VALUE=DATE:" + formatIcsDate(reminder));
      lines.push("DTEND;VALUE=DATE:" + formatIcsDate(end));
      lines.push("SUMMARY:Renovacao em 3 dias - " + safeName);
      lines.push("DESCRIPTION:Categoria: " + sub.category + " - Valor: R$ " + Number(sub.price).toFixed(2));
      lines.push("BEGIN:VALARM");
      lines.push("ACTION:DISPLAY");
      lines.push("DESCRIPTION:Lembrete de assinatura: " + safeName);
      lines.push("TRIGGER:-PT1H");
      lines.push("END:VALARM");
      lines.push("END:VEVENT");
    });

    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  window.IcsAlert = {
    buildIcs: buildIcs
  };
})();
