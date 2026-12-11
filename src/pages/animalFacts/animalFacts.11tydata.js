const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("csv-parse/sync");
const { youtubeEmbedUrl } = require("../../../_config/videos");

module.exports = () => {
  const facts = parse(fs.readFileSync(path.join(__dirname, "facts.csv"), "utf8"), {
    columns: true,
    bom: true,
    skip_empty_lines: true,
    trim: true
  });

  if (!facts.length) throw new Error("Animal Facts: facts.csv needs at least one fact.");
  for (const [index, fact] of facts.entries()) {
    // media_url is a YouTube link, a video file (by extension) or, otherwise, an image.
    fact.youtube_embed_url = youtubeEmbedUrl(fact.media_url);
    if (fact.media_url) {
      fact.media_kind = fact.youtube_embed_url ? "youtube"
        : /\.(mp4|m4v|webm|ogv|mov)$/i.test(new URL(fact.media_url).pathname) ? "video" : "image";
    }
    for (const field of ["en", "de", "it", "source_name", "source_url"]) {
      if (!fact[field]) throw new Error(`Animal Facts: missing ${field} in CSV row ${index + 2}.`);
    }
    if (Boolean(fact.source_name_2) !== Boolean(fact.source_url_2)) {
      throw new Error(`Animal Facts: the second source needs both a name and a URL in CSV row ${index + 2}.`);
    }
    fact.sources = [{ name: fact.source_name, url: fact.source_url }];
    if (fact.source_url_2) {
      fact.sources.push({ name: fact.source_name_2, url: fact.source_url_2 });
    }
    for (const source of fact.sources) {
      let valid = false;
      try {
        valid = ["https:", "http:"].includes(new URL(source.url).protocol);
      } catch {}
      if (!valid) {
        throw new Error(`Animal Facts: use a plain HTTP or HTTPS source URL in CSV row ${index + 2}.`);
      }
    }
  }

  return {
    layout: "base.njk",
    title: "animalFacts",
    urlPath: "animal-facts",
    tags: "subMenuItem",
    menuOrder: 4,
    facts
  };
};
