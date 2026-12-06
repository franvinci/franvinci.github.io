# Francesco Vinci — Personal Website

Personal website of [Francesco Vinci](https://franvinci.github.io), Postdoctoral Researcher at the University of Padua.

Dual-mode layout (Researcher / Developer) showcasing academic work, publications, software, and professional experience.

Built with vanilla HTML, CSS, and JavaScript. No build step: open `index.html` through any static server (for example `python3 -m http.server`).

## Structure

```
index.html                 Main page
css/style.css              Styles
css/animations.css         Scroll & entrance animations
js/main.js                 Interactions & mode switching
js/publications-data.js    Publications, topics, links between papers and talks (the only place to edit them)
js/publications.js         Builds the publication list, filters, BibTeX, the research map and the talks on the world map
img/                       Photos (WebP, original PNGs kept), social preview image, favicon
files/                     CV and Ph.D. thesis
files/papers/              Open-access PDFs hosted on the site, named <bibkey>.pdf
```

## Adding a publication

Add one object to `papers` in `js/publications-data.js`, in the same order as the CV (newest first). The list, the filters, the BibTeX export, the research map and the structured data for search engines all update from it.

- `id` is the CV number (`C.10`, `J.3`, …); `type` is `conference` or `journal`.
- `topic` is the main cluster in the research map (one of the `topics` ids); `also` lists other topics the paper touches.
- `links` takes `pdf`, `code`, `data`, `archive`, `video` and `pypi` entries; the DOI button comes from `doi`.
- A PDF hosted on the site goes in `files/papers/`, named after the paper's BibTeX key (for example `files/papers/vinci2026improving.pdf`), and is linked with `{ kind: 'pdf', url: 'files/papers/<bibkey>.pdf' }`. Only host versions the license allows: open-access (CC BY) publisher PDFs or accepted manuscripts, never a publisher PDF under exclusive license.
- A paper that is accepted but not out yet gets `accepted: true` and no `doi`: the card shows an "Accepted" badge and the BibTeX a note. Once it is published, remove `accepted` and add the DOI, volume and pages (or article number).
- `talk` is the conference talk where the paper was presented: `{ event, session, place }`, plus optional `url` and `label` for slides or a recording. It shows in the research map's tooltip and detail panel, and on the world map (see below).
- `tags` feed the Keyword filter (a tag appears there once two papers share it).
- To connect two papers in the map, add an entry to `relations`.
- Each entry in `topics` has a `description`, shown in the map's panel when a topic is selected.

The research map loads `d3-force` from jsDelivr (pinned versions with integrity hashes). If it cannot load, the map keeps a fixed layout and everything else works.

## Talks on the world map

Each pin on the world map (a `.map-pin` in `index.html`) also lists the talks given there. Its `data-event` attribute names the events held at that place, several separated by `|` (for example `data-event="PODS4H 2024|ICPM 2024"`), and a talk shows on the pin whose `data-event` contains its `event`, spelled the same way.

- Talks about a paper come from that paper's `talk`.
- Other talks (posters, invited talks) go in `talks` in `js/publications-data.js`: `{ event, session, place, title, short }`.
- A talk whose event matches no pin is left out and reported in the browser console.
- A new city needs a new pin. Its position is a percentage of the map: `left` ≈ 41.19 + 0.3271 × longitude and `top` ≈ 105.35 − 1.3959 × latitude. Cards near the left and right edges lean inwards, and cards with talks open below the pin in the top half of the map.
