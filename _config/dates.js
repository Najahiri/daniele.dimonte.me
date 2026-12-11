const i18n = require("../src/_data/i18n.json");

// "2022-10" → "10.2022"; "2019" stays "2019"
const formatDate = (date) => {
  const [year, month] = String(date).split("-");
  return month ? `${month}.${year}` : year;
};

// {{ start | period(end, pageLanguage) }}, as in the CV:
// "10.2019 – 09.2021"; end "now" → "02.2026 – present"; no end → "05.2026"
const period = (start, end, language) => {
  if (!end) return formatDate(start);
  const to = end === "now" ? i18n.present[language] : formatDate(end);
  return `${formatDate(start)} – ${to}`;
};

// {{ "2022-10" | yearsSince(pageLanguage) }}: the full years from that month to the build date,
// in words up to twelve ("four", "quattro", "vier"), then in digits
const yearsSince = (start, language) => {
  const [year, month] = String(start).split("-").map(Number);
  const now = new Date();
  const months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  const years = Math.floor(months / 12);
  return i18n.numbers[language][years] ?? String(years);
};

module.exports = { period, yearsSince };
