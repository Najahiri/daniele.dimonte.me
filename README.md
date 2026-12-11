# Personal website

The source for Daniele Dimonte's personal website, covering his career, academic work, interests and infrastructure. The site is available in English, Italian and German and is built with [Eleventy](https://www.11ty.dev/).

The pages bring together an introduction, career and academic work (including publications and teaching materials), mathematical outreach, and personal interests such as Lindy Hop and tabletop role-playing games. An infrastructure page describes the systems behind the site and other services.

Animal Facts shares random, sourced animal facts, sometimes with images or videos. It grew out of a habit of opening daily stand-ups with a fact to break the ice.

## Development

Install dependencies with `npm ci`, then run `npm start` for a local development server. Run `npm run build` to generate the static site in `_site/`.

Content and assets live in `src/`; Eleventy configuration and helpers live in `eleventy.config.js` and `_config/`.

## To do

- Move Skills out of the Career page into its own page, with its own entry in the menu, in all three languages. Today it is the last section of the Career page (`src/_includes/career.njk`, data in `src/_data/skills.yaml`).
