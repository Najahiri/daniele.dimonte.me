const { localize } = require("./filters");

// One value as itself, several as a list, none left out
const oneOrMore = (list) => (list.length > 1 ? list : list[0]);

// The main page of a language, described for search engines as a profile page (https://schema.org/ProfilePage):
// <script type="application/ld+json">{{ pageLanguage | profilePage(pageDescription, site, career, skills) | safe }}</script>.
// The current job comes from src/_data/career.yaml (the entries with end: now), the languages from
// src/_data/skills.yaml, and the rest (location, schools, profiles) from site.person in src/_data/site.json.
const profilePage = (language, description, site, career, skills) => {
  const current = career.flatMap((section) => section.entries).filter((entry) => entry.end === "now");
  const { name, email, image, address, alumniOf, sameAs } = site.person;
  const person = {
    "@type": "Person",
    "@id": `${site.url}/#person`,
    name,
    url: `${site.url}/`,
    image: `${site.url}${image}`,
    email: `mailto:${email}`,
    description,
    jobTitle: oneOrMore(current.map((entry) => localize(entry.title, language))),
    // the employer is the place up to the town: "mylife Diabetescare, Burgdorf" → "mylife Diabetescare"
    worksFor: oneOrMore(current.map((entry) => ({
      "@type": "Organization",
      name: localize(entry.place, language).split(",")[0].trim(),
      url: entry.link
    }))),
    address: { "@type": "PostalAddress", ...address },
    alumniOf: alumniOf.map((school) => ({ "@type": "CollegeOrUniversity", ...school })),
    knowsLanguage: skills.languages.map((item) => localize(item.name, language)),
    sameAs
  };
  const page = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${site.url}/${language}/index.html`,
    inLanguage: language,
    mainEntity: person
  };
  // "<" is written as <, so nothing in the data can close the <script> element
  return JSON.stringify(page).replace(/</g, "\\u003c");
};

module.exports = { profilePage };
