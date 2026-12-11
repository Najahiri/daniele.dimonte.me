const fs = require("fs");
const i18n = require("../src/_data/i18n.json");
const markdownIt = require("markdown-it");
const markdownRenderers = Object.fromEntries(
  Object.entries({ en: "“”‘’", de: "„“‚‘", it: "«»‘’" }).map(([language, quotes]) =>
    [language, markdownIt({ html: false, typographer: true, quotes })])
);

// Render Markdown from data fields, including paragraphs and lists.
const markdown = (value, language = "en") =>
  (markdownRenderers[language] ?? markdownRenderers.en).render(String(value ?? ""));

// {{ "thesis" | t(pageLanguage) }} → the fixed word from src/_data/i18n.json
const t = (key, language) => i18n[key]?.[language] ?? "";

// A value written as {de, en, it} gives the given language; a plain value is returned as is
const localize = (value, language) =>
  value && typeof value === "object" ? value[language] : value;

// The same page in another language: /en/academia.html → /de/academia.html
const inLanguage = (url, language) => {
  const pagePath = url.split("/").slice(2).join("/") || "index.html";
  return `/${language}/${pagePath}`;
};

// The languages a page exists in, for the language switcher and the sitemap:
// {% for language in languages | availableFor(page.url, collections.all) %}.
// A page outside the collections (the 404 pages, built in every language) keeps all of them.
const availableFor = (languages, url, pages) => {
  const built = new Set(pages.filter((item) => item.data.pageLanguage)
    .map((item) => inLanguage(item.url, item.data.pageLanguage)));
  if (!built.has(inLanguage(url, url.split("/")[1]))) return languages;
  return languages.filter((language) => built.has(inLanguage(url, language.code)));
};

// Exercise sheets of a course, from the PDFs in src/documents/academia/teachings/<course>/:
// "Full list.pdf" first, then "Exercise Sheet NN.pdf" in order, each with its "(Solution)" file.
const exerciseSheets = (course) => {
  const folder = `/documents/academia/teachings/${course}`;
  const sheets = {};
  for (const file of fs.readdirSync(`src${folder}`)) {
    if (!file.endsWith(".pdf")) continue;
    const name = file.slice(0, -4);
    const number = name.startsWith("Exercise") ? parseInt(name.split(" ")[2], 10) : 0;
    sheets[number] ??= { number };
    sheets[number][name.includes("Solution") ? "solution" : "url"] = `${folder}/${file}`;
  }
  return Object.values(sheets).sort((a, b) => a.number - b.number);
};

// The sections of a rendered page, for the menu: every <h2 id="..."> in order, as {id, title}.
// The title is kept as HTML (it is already escaped).
const sections = (html) =>
  [...String(html ?? "").matchAll(/<h2\b[^>]*\bid="([^"]+)"[^>]*>(.*?)<\/h2>/gs)]
    .map(([, id, title]) => ({ id, title: title.trim() }));

module.exports = { t, localize, inLanguage, availableFor, exerciseSheets, sections, markdown };
