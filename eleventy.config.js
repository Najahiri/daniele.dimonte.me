const fs = require("fs");
const yaml = require("js-yaml");
const markdownIt = require("markdown-it");
const filters = require("./_config/filters");
const { period, yearsSince } = require("./_config/dates");
const { profilePage } = require("./_config/profile");

module.exports = function (eleventyConfig) {
  eleventyConfig.setLibrary("md", markdownIt({ html: true, typographer: true }));
  // The stylesheet is not copied: {% inlineCss "src/style.css" %} writes it into the <head> of every page,
  // so the browser can draw the page without waiting for a second file. Comments and indentation are left out.
  eleventyConfig.addWatchTarget("src/style.css");
  eleventyConfig.addShortcode("inlineCss", (file) =>
    fs.readFileSync(file, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{};,])\s*/g, "$1")
      .trim()
  );
  // A drawing written into a page: {% drawing %}{% include "infra-diagram-wide.svg" %}{% enddrawing %}.
  // The drawing is a Nunjucks template, so its labels can come from a data file in each language.
  // Comments and blank lines are left out: in a Markdown page a blank line ends the HTML block,
  // and the rest of the drawing would be printed as loose text.
  eleventyConfig.addWatchTarget("src/_includes/*.svg");
  eleventyConfig.addPairedShortcode("drawing", (content) =>
    content
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/^\s*\n/gm, "")
      .trim()
  );

  eleventyConfig.addPassthroughCopy("src/fonts");
  eleventyConfig.addPassthroughCopy("src/img");
  eleventyConfig.addPassthroughCopy("src/documents");
  eleventyConfig.addPassthroughCopy("src/scripts");
  eleventyConfig.addWatchTarget("src/pages/animalFacts/facts.csv");

  // Data files in src/_data/ can be YAML
  eleventyConfig.addDataExtension("yaml", (contents) => yaml.load(contents));

  for (const [name, filter] of Object.entries(filters)) {
    eleventyConfig.addFilter(name, filter);
  }
  eleventyConfig.addFilter("period", period);
  eleventyConfig.addFilter("yearsSince", yearsSince);
  eleventyConfig.addFilter("profilePage", profilePage);

  // Pages with `draft: true` are shown by `npm start` but left out of `npm run build`
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") {
      return false;
    }
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data"
    },
    templateFormats: ["md", "njk", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
};
