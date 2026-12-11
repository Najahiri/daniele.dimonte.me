// Every page here is a file named <language>_<name>.md, e.g. en_rpg.md.
// The language comes from the file name; the address is /<language>/<urlPath or title>.html.
const languageOf = (data) => data.page.fileSlug.split("_")[0];

module.exports = {
  eleventyComputed: {
    pageLanguage: languageOf,
    permalink: (data) => `/${languageOf(data)}/${data.urlPath || data.title}.html`,
  },
};
