/*
 * Publications: list, filters, BibTeX, the research map, and the talks on the world map.
 * Everything is generated from window.PUB_DATA (js/publications-data.js).
 * Load order in index.html: publications-data.js, publications.js, main.js.
 */
(() => {
  'use strict';

  const DATA = window.PUB_DATA;
  const section = document.getElementById('publications');
  if (!DATA || !section) return;

  const papers = DATA.papers;
  const topics = DATA.topics;
  const relations = DATA.relations || [];
  const topicById = new Map(topics.map(t => [t.id, t]));
  const paperById = new Map(papers.map(p => [p.id, p]));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const SERIES_FULL = {
    LNCS: 'Lecture Notes in Computer Science',
    LNBIP: 'Lecture Notes in Business Information Processing',
    'CEUR-WS': 'CEUR Workshop Proceedings'
  };
  const LINK_LABEL = { doi: 'DOI', pdf: 'PDF', code: 'Code', data: 'Dataset', archive: 'Zenodo', video: 'Video', pypi: 'PyPI' };
  const LINK_TITLE = { doi: 'Publisher version', pdf: 'Open version (PDF)', code: 'Source code', data: 'Dataset', archive: 'Archived release on Zenodo', video: 'Video', pypi: 'Python package on PyPI' };
  const RELATION_TEXT = {
    extends: ['Extends', 'Extended by'],
    implements: ['Implements', 'Implemented by'],
    'builds on': ['Builds on', 'Basis for'],
    related: ['Related to', 'Related to']
  };

  // Lucide-style icons (static markup, never data)
  const ICONS = {
    doi: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    pdf: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    data: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    video: '<polygon points="6 3 20 12 6 21 6 3"/>',
    pypi: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    cite: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    chevron: '<polyline points="6 9 12 15 18 9"/>',
    filters: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>'
  };

  // ---------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------
  function setAttrs(node, attrs) {
    if (!attrs) return;
    Object.keys(attrs).forEach(k => {
      const v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') node.textContent = String(v);
      else node.setAttribute(k, v === true ? '' : String(v));
    });
  }
  function addChildren(node, children) {
    if (children == null) return;
    [].concat(children).forEach(c => {
      if (c == null || c === false) return;
      node.append(c);
    });
  }
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    setAttrs(node, attrs);
    addChildren(node, children);
    return node;
  }
  function svgEl(tag, attrs, children) {
    const node = document.createElementNS(SVG_NS, tag);
    setAttrs(node, attrs);
    addChildren(node, children);
    return node;
  }
  function icon(name, size) {
    const s = svgEl('svg', {
      viewBox: '0 0 24 24', width: size || 14, height: size || 14, fill: 'none', stroke: 'currentColor',
      'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false'
    });
    s.innerHTML = ICONS[name] || '';
    return s;
  }

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const domId = id => 'pub-' + String(id).replace(/[^A-Za-z0-9]/g, '');
  const linksOf = p => p.links || [];
  const doiUrl = p => (p.doi ? 'https://doi.org/' + p.doi : null);
  const topicsOf = p => [p.topic].concat(p.also || []);
  const typeLabel = p => (p.type === 'journal' ? 'Journal article' : 'Conference paper');
  const venueShort = p => p.venueShort || p.acronym || p.venue;
  const hasYear = s => /\b(19|20)\d{2}\b/.test(s);

  const paperMeta = p => { const v = venueShort(p); return p.id + ', ' + v + (hasYear(v) ? '' : ', ' + p.year) + (p.accepted ? ' (accepted)' : ''); };

  // "Presented at BPM 2026 (BPM Forum), Toronto"; full = with the country
  function talkText(t, full) {
    const where = full ? t.place : String(t.place || '').split(',')[0];
    return 'Presented at ' + t.event + (t.session ? ' (' + t.session + ')' : '') + (where ? ', ' + where : '');
  }
  function talkLine(t) {
    const line = el('p', { class: 'pub-talk' }, [icon('mic', 14), el('span', { text: talkText(t, true) })]);
    if (t.url) line.append(el('a', { href: t.url, target: '_blank', rel: 'noopener', text: t.label || 'Slides' }));
    return line;
  }

  function primaryUrl(p) {
    if (p.doi) return doiUrl(p);
    const pdf = linksOf(p).find(l => l.kind === 'pdf');
    return pdf ? pdf.url : null;     // never the code or data link: the title would point there
  }

  // Citation line, CV style: *Venue (ACRONYM)*, LNCS Vol. N, pp. X–Y. Publisher. Dates, place.
  function venueName(p) {
    return p.acronym ? p.venue + ' (' + p.acronym + ')' : p.venue;
  }
  function venueRest(p) {
    const bits = [];
    if (p.series) bits.push(p.series + ' Vol. ' + p.volume);
    else if (p.volume) bits.push('Vol. ' + p.volume);
    if (p.issue) bits.push('Issue ' + p.issue);
    if (p.article) bits.push('Article ' + p.article);
    if (p.pages) bits.push('pp. ' + p.pages);
    let out = bits.length ? ', ' + bits.join(', ') : '';
    if (p.note) out += ' (' + p.note + ')';
    out += '.';
    if (p.publisher) out += ' ' + p.publisher + '.';
    const when = [p.dates, p.place].filter(Boolean).join(', ');
    if (when) out += ' ' + when + '.';
    return out;
  }

  // ---------------------------------------------------------------
  // Data checks (console only)
  // ---------------------------------------------------------------
  function validate() {
    const seen = new Set();
    papers.forEach(p => {
      if (seen.has(p.id)) console.warn('[publications] duplicate id', p.id);
      seen.add(p.id);
      ['id', 'year', 'type', 'title', 'authors', 'venue', 'topic'].forEach(k => {
        if (p[k] == null) console.warn('[publications] missing "' + k + '" in', p.id);
      });
      topicsOf(p).forEach(t => {
        if (!topicById.has(t)) console.warn('[publications] unknown topic "' + t + '" in', p.id);
      });
      if (p.talk && !p.talk.event) console.warn('[publications] talk without "event" in', p.id);
    });
    relations.forEach(r => {
      if (!paperById.has(r.from) || !paperById.has(r.to)) console.warn('[publications] relation with an unknown paper', r);
    });
  }

  // ---------------------------------------------------------------
  // BibTeX
  // ---------------------------------------------------------------
  function splitName(full) {
    const parts = full.trim().split(/\s+/);
    let i = parts.length - 1;
    while (i > 1 && /^[a-z]/.test(parts[i - 1])) i--;   // keep "de", "van der" with the family name
    return { given: parts.slice(0, i).join(' '), family: parts.slice(i).join(' ') };
  }
  const STOP_WORDS = new Set(['a', 'an', 'the', 'on', 'of', 'in', 'for', 'and', 'to', 'via', 'with', 'through']);
  function bibKey(p) {
    const family = norm(splitName(p.authors[0]).family).replace(/[^a-z]/g, '');
    let word = 'paper';
    p.title.split(/\s+/).some(w => {
      const m = norm(w).match(/^[a-z]+/);
      if (m && !STOP_WORDS.has(m[0])) { word = m[0]; return true; }
      return false;
    });
    return family + (p.bibYear || p.year) + word;
  }
  const bibEscape = s => String(s).replace(/&/g, '\\&').replace(/—/g, '---').replace(/–/g, '--');
  function bibtex(p) {
    const journal = p.type === 'journal';
    const f = [
      ['author', p.authors.map(a => { const n = splitName(a); return n.family + ', ' + n.given; }).join(' and ')],
      ['title', p.bibTitle || p.title],
      journal ? ['journal', p.venue] : ['booktitle', venueName(p)]
    ];
    if (!journal && p.series) f.push(['series', SERIES_FULL[p.series] || p.series]);
    if (p.volume) f.push(['volume', p.volume]);
    if (p.issue) f.push(['number', p.issue]);
    if (p.pages || p.article) f.push(['pages', p.pages || p.article]);
    f.push(['year', String(p.bibYear || p.year)]);
    if (p.bibPublisher || p.publisher) f.push(['publisher', p.bibPublisher || p.publisher]);
    if (p.doi) f.push(['doi', p.doi]);
    else if (primaryUrl(p)) f.push(['url', primaryUrl(p)]);
    if (p.accepted) f.push(['note', 'Accepted for publication']);
    const w = Math.max.apply(null, f.map(x => x[0].length));
    const body = f.map(x => '  ' + x[0].padEnd(w) + ' = {' + (x[0] === 'doi' || x[0] === 'url' ? x[1] : bibEscape(x[1])) + '}').join(',\n');
    return '@' + (journal ? 'article' : 'inproceedings') + '{' + bibKey(p) + ',\n' + body + '\n}';
  }

  // ---------------------------------------------------------------
  // Paper body (shared by the list cards and the map's detail panel)
  // ---------------------------------------------------------------
  function linkButton(kind, url, label, title) {
    const iconName = kind === 'code' && /github\.com/.test(url) ? 'github' : kind;
    return el('a', { class: 'pub-link', href: url, target: '_blank', rel: 'noopener', title: title || LINK_TITLE[kind] }, [icon(iconName, 13), label]);
  }

  function paperBody(p, where) {
    const body = el('div', { class: 'pub-body' });
    const url = primaryUrl(p);
    const title = el(where === 'list' ? 'h3' : 'h4', { class: 'pub-title' }, url
      ? el('a', { href: url, target: '_blank', rel: 'noopener', text: p.title })
      : p.title);

    const authors = el('p', { class: 'pub-authors' });
    p.authors.forEach((name, i) => {
      if (i) authors.append(', ');
      authors.append(name === DATA.me ? el('span', { class: 'me', text: name }) : name);
    });

    const venue = el('p', { class: 'pub-venue' }, [el('em', { text: venueName(p) }), venueRest(p)]);
    const talk = where === 'detail' && p.talk ? talkLine(p.talk) : null;

    const foot = el('div', { class: 'pub-foot' });
    const badges = (p.rank || []).map(r => el('span', { class: 'badge badge-carmine pub-badge', text: r }));
    if (p.accepted) badges.unshift(el('span', { class: 'badge pub-badge', text: 'Accepted' }));
    if (p.openAccess) badges.push(el('span', { class: 'badge pub-badge', text: 'Open access' }));
    if (badges.length) foot.append(el('div', { class: 'pub-badges' }, badges));

    const links = el('div', { class: 'pub-links' });
    if (p.doi) links.append(linkButton('doi', doiUrl(p), 'DOI', 'Publisher version: doi.org/' + p.doi));
    linksOf(p).forEach(l => links.append(linkButton(l.kind, l.url, l.label || LINK_LABEL[l.kind] || l.kind, l.title)));
    const bibId = domId(p.id) + '-bib-' + where;
    links.append(el('button', {
      type: 'button', class: 'pub-link pub-cite', 'aria-expanded': 'false', 'aria-controls': bibId, 'data-cite': bibId
    }, [icon('cite', 13), 'Cite']));
    foot.append(links);

    const bib = el('div', { class: 'pub-bib', id: bibId, hidden: true }, [
      el('div', { class: 'pub-bib-head' }, [
        el('span', { text: 'BibTeX' }),
        el('button', { type: 'button', class: 'pub-copy', 'data-copy': bibId }, [icon('copy', 13), el('span', { text: 'Copy BibTeX' })])
      ]),
      el('pre', {}, el('code', { text: bibtex(p) }))
    ]);

    addChildren(body, [title, authors, venue, talk, foot, bib]);
    return body;
  }

  // ---------------------------------------------------------------
  // List
  // ---------------------------------------------------------------
  const listRoot = document.getElementById('pubList');
  const toolbar = document.getElementById('pubToolbar');
  const emptyBox = document.getElementById('pubEmpty');
  const cards = new Map();     // id -> card element
  const groups = [];           // { year, el, button, cards: [] }

  function buildList() {
    const years = Array.from(new Set(papers.map(p => p.year))).sort((a, b) => b - a);
    years.forEach(year => {
      const listId = 'pub-list-' + year;
      const group = el('div', { class: 'pub-year-group reveal open', 'data-year': year });
      const button = el('button', { type: 'button', class: 'pub-year-label', 'aria-expanded': 'true', 'aria-controls': listId }, [
        el('span', { text: String(year) }),
        (() => { const c = icon('chevron', 14); c.setAttribute('class', 'pub-chevron'); c.setAttribute('stroke-width', '2.5'); return c; })()
      ]);
      const list = el('div', { class: 'pub-list' });
      const entry = { year, el: group, button, cards: [] };
      papers.filter(p => p.year === year).forEach(p => {
        const card = el('article', { class: 'pub-card', id: domId(p.id), 'data-id': p.id }, [
          el('div', { class: 'pub-number' }, [el('span', { class: 'sr-only', text: typeLabel(p) + ' ' }), p.id]),
          paperBody(p, 'list')
        ]);
        cards.set(p.id, card);
        entry.cards.push(card);
        list.append(card);
      });
      group.append(button, el('div', { class: 'pub-list-wrap', id: listId }, list));
      listRoot.append(group);
      groups.push(entry);
    });
  }

  function setGroupOpen(entry, open) {
    entry.el.classList.toggle('open', open);
    entry.button.setAttribute('aria-expanded', String(open));
  }

  // ---------------------------------------------------------------
  // Filters
  // ---------------------------------------------------------------
  const tagCounts = new Map();
  papers.forEach(p => (p.tags || []).forEach(t => tagCounts.set(t, (tagCounts.get(t) || 0) + 1)));
  const seriesCounts = new Map();
  papers.forEach(p => { if (p.series) seriesCounts.set(p.series, (seriesCounts.get(p.series) || 0) + 1); });
  const byCount = m => Array.from(m.keys()).sort((a, b) => m.get(b) - m.get(a) || a.localeCompare(b));

  const FILTERS = [
    { key: 'type', label: 'Type', values: p => [p.type], options: [['conference', 'Conference'], ['journal', 'Journal']] },
    { key: 'series', label: 'Series', values: p => (p.series ? [p.series] : []), options: byCount(seriesCounts).map(s => [s, s]) },
    { key: 'year', label: 'Year', range: true },   // a from–to window over a histogram, not chips
    { key: 'topic', label: 'Topic', wide: true, values: topicsOf, options: topics.map(t => [t.id, t.label, t.color]) },
    { key: 'tag', label: 'Keyword', wide: true, values: p => p.tags || [], options: byCount(tagCounts).filter(t => tagCounts.get(t) >= 2).map(t => [t, t]) }
  ];
  // every year from the first paper to the last, so a gap shows as an empty bar
  const YEARS = (() => {
    const ys = papers.map(p => p.year);
    const lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  })();
  const YEAR_MIN = YEARS[0], YEAR_MAX = YEARS[YEARS.length - 1];
  const YEAR_PEAK = Math.max.apply(null, YEARS.map(y => papers.filter(p => p.year === y).length));
  const BAR_MAX = 40;   // px, the tallest bar of the year histogram

  const state = { query: [], sel: {}, years: { from: YEAR_MIN, to: YEAR_MAX } };
  FILTERS.forEach(f => { if (!f.range) state.sel[f.key] = new Set(); });
  const chips = [];
  const yr = { bars: [] };   // the year window, filled by buildYearRange()
  let searchInput, countText, clearButton, filtersToggle, filtersCount;

  const searchText = new Map(papers.map(p => [p.id, norm([
    p.id, p.title, p.authors.join(' '), p.venue, p.acronym, p.venueShort, p.series, p.publisher, p.year,
    (p.keywords || []).join(' '), (p.tags || []).join(' '), topicsOf(p).map(t => (topicById.get(t) || {}).label).join(' '),
    p.place, p.talk && [p.talk.event, p.talk.session, p.talk.place].join(' ')
  ].filter(Boolean).join(' '))]));

  const yearsNarrowed = () => state.years.from > YEAR_MIN || state.years.to < YEAR_MAX;

  function isFiltering() {
    return state.query.length > 0 || yearsNarrowed() || FILTERS.some(f => !f.range && state.sel[f.key].size > 0);
  }

  function matches(p, exceptKey) {
    const text = searchText.get(p.id);
    if (state.query.some(word => text.indexOf(word) === -1)) return false;
    if (exceptKey !== 'year' && (p.year < state.years.from || p.year > state.years.to)) return false;
    return FILTERS.every(f => {
      if (f.range || f.key === exceptKey) return true;
      const sel = state.sel[f.key];
      return sel.size === 0 || f.values(p).some(v => sel.has(v));
    });
  }

  function buildToolbar() {
    searchInput = el('input', { id: 'pubSearch', type: 'search', autocomplete: 'off', spellcheck: 'false' });
    // the long hint does not fit next to the Filters button on phones
    const narrow = window.matchMedia('(max-width: 600px)');
    const setHint = () => { searchInput.placeholder = narrow.matches ? 'Search' : 'Search titles, authors, venues or keywords'; };
    setHint();
    if (narrow.addEventListener) narrow.addEventListener('change', setHint);
    const search = el('div', { class: 'pub-search' }, [
      icon('search', 16),
      el('label', { class: 'sr-only', for: 'pubSearch', text: 'Search publications' }),
      searchInput
    ]);

    const filters = el('div', { class: 'pub-filters', id: 'pubFilters' });
    FILTERS.forEach(f => {
      if (f.range) { filters.append(buildYearRange(f)); return; }
      const labelId = 'pubFilter-' + f.key;
      const row = el('div', { class: 'pub-filter-group' + (f.wide ? ' is-wide' : ''), role: 'group', 'aria-labelledby': labelId }, [
        el('span', { class: 'pub-filter-label', id: labelId, text: f.label })
      ]);
      const box = el('div', { class: 'pub-chips' });
      f.options.forEach(opt => {
        const count = el('span', { class: 'pub-chip-count' });
        const btn = el('button', {
          type: 'button', class: 'pub-chip', 'aria-pressed': 'false', 'data-filter': f.key, 'data-value': opt[0]
        }, [
          opt[2] ? el('span', { class: 'pub-dot', style: '--c:' + opt[2], 'aria-hidden': 'true' }) : null,
          el('span', { text: opt[1] }),
          count
        ]);
        chips.push({ filter: f, value: opt[0], btn, count });
        box.append(btn);
      });
      row.append(box);
      filters.append(row);
    });

    countText = el('p', { class: 'pub-count', 'aria-live': 'polite' });
    clearButton = el('button', { type: 'button', class: 'pub-clear', 'data-clear': '', hidden: true, text: 'Clear filters' });
    // On small screens the chips fold away behind this button (CSS shows it at <= 600px only)
    filtersCount = el('span', { class: 'pub-filters-count' });
    filtersToggle = el('button', {
      type: 'button', class: 'pub-filters-toggle', 'aria-expanded': 'false', 'aria-controls': 'pubFilters'
    }, [icon('filters', 15), el('span', { text: 'Filters' }), filtersCount]);
    filtersToggle.addEventListener('click', () => {
      const open = filtersToggle.getAttribute('aria-expanded') !== 'true';
      filtersToggle.setAttribute('aria-expanded', String(open));
      toolbar.classList.toggle('is-open', open);
    });
    toolbar.append(
      el('div', { class: 'pub-search-row' }, [search, filtersToggle]),
      filters,
      el('div', { class: 'pub-status' }, [countText, clearButton])
    );

    let timer = 0;
    searchInput.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.query = norm(searchInput.value).split(/\s+/).filter(Boolean);
        applyFilters();
      }, 120);
    });
  }

  // Year window: one bar per year (papers matching the other filters) over a
  // slider with two handles. Clicking a bar keeps only that year; again, all years.
  function buildYearRange(f) {
    const labelId = 'pubFilter-' + f.key;
    yr.value = el('span', { class: 'pub-yr-value' });
    yr.group = el('div', { class: 'pub-filter-group pub-filter-group--years is-wide', role: 'group', 'aria-labelledby': labelId }, [
      el('div', { class: 'pub-yr-head' }, [el('span', { class: 'pub-filter-label', id: labelId, text: f.label }), yr.value])
    ]);
    const box = el('div', { class: 'pub-yr', style: '--n:' + YEARS.length });
    const bars = el('div', { class: 'pub-yr-bars' });
    YEARS.forEach(y => {
      const count = el('span', { class: 'pub-yr-count' });
      const fill = el('span', { class: 'pub-yr-fill' });
      const btn = el('button', { type: 'button', class: 'pub-yr-bar', 'aria-pressed': 'false' }, [count, fill]);
      btn.addEventListener('click', () => {
        const only = state.years.from === y && state.years.to === y;
        setYears(only ? YEAR_MIN : y, only ? YEAR_MAX : y);
      });
      yr.bars.push({ year: y, btn, count, fill });
      bars.append(btn);
    });
    box.append(bars);
    if (YEARS.length > 1) {
      yr.window = el('span', { class: 'pub-yr-window' });
      const handle = (label, value) => el('input', {
        type: 'range', class: 'pub-yr-input', min: YEAR_MIN, max: YEAR_MAX, step: 1, value: value, 'aria-label': label
      });
      yr.from = handle('From year', YEAR_MIN);
      yr.to = handle('To year', YEAR_MAX);
      // dragging one handle past the other pushes it along
      yr.from.addEventListener('input', () => { const v = Number(yr.from.value); setYears(v, Math.max(v, state.years.to)); });
      yr.to.addEventListener('input', () => { const v = Number(yr.to.value); setYears(Math.min(v, state.years.from), v); });
      box.append(el('div', { class: 'pub-yr-range' }, [el('span', { class: 'pub-yr-track', 'aria-hidden': 'true' }, yr.window), yr.from, yr.to]));
    }
    box.append(el('div', { class: 'pub-yr-axis', 'aria-hidden': 'true' }, YEARS.map(y => el('span', { text: String(y) }))));
    yr.group.append(box);
    return yr.group;
  }

  function setYears(from, to) {
    state.years.from = clamp(Math.min(from, to), YEAR_MIN, YEAR_MAX);
    state.years.to = clamp(Math.max(from, to), YEAR_MIN, YEAR_MAX);
    applyFilters();
  }

  function updateYears() {
    if (!yr.group) return;
    const from = state.years.from, to = state.years.to;
    const counts = new Map(YEARS.map(y => [y, 0]));
    papers.forEach(p => { if (matches(p, 'year')) counts.set(p.year, counts.get(p.year) + 1); });
    yr.bars.forEach(b => {
      const n = counts.get(b.year);
      const only = from === b.year && to === b.year;
      const what = b.year + ': ' + n + (n === 1 ? ' paper' : ' papers');
      b.count.textContent = String(n);
      b.fill.style.height = (YEAR_PEAK ? Math.round((BAR_MAX * n) / YEAR_PEAK) : 0) + 'px';
      b.btn.classList.toggle('is-in', b.year >= from && b.year <= to);
      b.btn.setAttribute('aria-pressed', String(only));
      b.btn.setAttribute('aria-label', what + (only ? '. Show all years' : '. Show only ' + b.year));
      b.btn.title = what;
    });
    yr.value.textContent = from === to ? String(from) : from + '–' + to;
    yr.group.classList.toggle('is-active', yearsNarrowed());
    if (!yr.from) return;
    yr.from.value = String(from);
    yr.to.value = String(to);
    yr.from.setAttribute('aria-valuetext', 'From ' + from);
    yr.to.setAttribute('aria-valuetext', 'To ' + to);
    // both handles on one year: the one on top is the one with more room to move
    yr.from.classList.toggle('is-top', from === to && from - YEAR_MIN > (YEAR_MAX - YEAR_MIN) / 2);
    const span = YEAR_MAX - YEAR_MIN;
    yr.window.style.left = (100 * (from - YEAR_MIN)) / span + '%';
    yr.window.style.width = (100 * (to - from)) / span + '%';
  }

  function applyFilters() {
    const shown = new Set();
    papers.forEach(p => {
      const ok = matches(p);
      cards.get(p.id).hidden = !ok;
      if (ok) shown.add(p.id);
    });
    const filtering = isFiltering();
    groups.forEach(g => {
      const visible = g.cards.some(c => !c.hidden);
      g.el.hidden = !visible;
      if (visible && filtering && !g.el.classList.contains('open')) setGroupOpen(g, true);
    });
    chips.forEach(c => {
      const pressed = state.sel[c.filter.key].has(c.value);
      const n = papers.filter(p => matches(p, c.filter.key) && c.filter.values(p).indexOf(c.value) !== -1).length;
      c.count.textContent = String(n);
      c.btn.setAttribute('aria-pressed', String(pressed));
      c.btn.disabled = !pressed && n === 0;
    });
    updateYears();
    countText.textContent = filtering
      ? 'Showing ' + shown.size + ' of ' + papers.length + ' publications'
      : papers.length + ' publications';
    clearButton.hidden = !filtering;
    const active = FILTERS.reduce((n, f) => n + (f.range ? 0 : state.sel[f.key].size), 0) + (yearsNarrowed() ? 1 : 0);
    filtersCount.textContent = active ? '(' + active + ')' : '';
    emptyBox.hidden = shown.size > 0;
    if (graph) graph.setMatches(shown, state.sel.topic, state.years);
  }

  function toggleFilter(key, value) {
    const sel = state.sel[key];
    if (sel.has(value)) sel.delete(value); else sel.add(value);
    applyFilters();
  }

  function resetFilters() {
    FILTERS.forEach(f => { if (!f.range) state.sel[f.key].clear(); });
    state.years.from = YEAR_MIN;
    state.years.to = YEAR_MAX;
    state.query = [];
    if (searchInput) searchInput.value = '';
  }

  function clearFilters() {
    resetFilters();
    applyFilters();
  }

  // ---------------------------------------------------------------
  // Copy and scrolling
  // ---------------------------------------------------------------
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    const ta = el('textarea', { readonly: true, 'aria-hidden': 'true' });
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  function scrollToEl(target, offset) {
    const lenis = window.__lenis;
    if (lenis && typeof lenis.scrollTo === 'function') {
      if (typeof lenis.resize === 'function') lenis.resize();
      lenis.scrollTo(target, { offset: offset });
    } else {
      const top = target.getBoundingClientRect().top + window.pageYOffset + offset;
      window.scrollTo({ top: top, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  function showInList(id) {
    let card = cards.get(id);
    if (!card) return;
    if (card.hidden) clearFilters();
    const g = groups.find(x => x.cards.indexOf(card) !== -1);
    if (g && !g.el.classList.contains('open')) setGroupOpen(g, true);
    scrollToEl(card, -140);
    card.classList.remove('is-flash');
    void card.offsetWidth;   // restart the highlight animation
    card.classList.add('is-flash');
    const link = card.querySelector('.pub-title a');
    if (link) link.focus({ preventScroll: true });
  }

  // From the map's panel: the list shows exactly these papers (other filters reset), then comes into view
  function filterAndShow(key, value) {
    if (!state.sel[key]) return;
    resetFilters();
    state.sel[key].add(value);
    applyFilters();
    scrollToEl(toolbar, -100);
    const first = Array.from(cards.values()).find(c => !c.hidden);
    const link = first && first.querySelector('.pub-title a');
    if (link) link.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------
  // Research map
  // ---------------------------------------------------------------
  const D3_FILES = [
    ['https://cdn.jsdelivr.net/npm/d3-dispatch@3.0.2/dist/d3-dispatch.min.js', 'sha384-+MorLuT1o/oZQ3tSPDCvN/u+iP0YQtnzT5P6vPZ40Np+5gb4eGCyMYftOd6q66qZ'],
    ['https://cdn.jsdelivr.net/npm/d3-quadtree@3.0.2/dist/d3-quadtree.min.js', 'sha384-cQZj4clmH6KG5x9I1jwSqjzDF6+K2S9JXVboQUJBHUt5kg05kM+b9Rmunk9ibkZS'],
    ['https://cdn.jsdelivr.net/npm/d3-timer@3.0.2/dist/d3-timer.min.js', 'sha384-XXLVlDCF0/x+iSi9wY57jTGUwJs3d8XBQmOda57DtJ86qfuEgOWAeyIU2Q26XEQv'],
    ['https://cdn.jsdelivr.net/npm/d3-force@3.0.1/dist/d3-force.min.js', 'sha384-sIifzq8LrOwaD7Qs2sBtMnRGwkOmtaa0ML4UuRkt8uFdPBROACTdaV/a35PZfXeE']
  ];
  let d3Promise = null;
  function loadD3() {
    if (window.d3 && window.d3.forceSimulation) return Promise.resolve(window.d3);
    if (d3Promise) return d3Promise;
    d3Promise = new Promise((resolve, reject) => {
      let left = D3_FILES.length;
      const timer = setTimeout(() => reject(new Error('d3-force timed out')), 15000);
      D3_FILES.forEach(file => {
        const s = document.createElement('script');
        s.src = file[0];
        s.integrity = file[1];
        s.crossOrigin = 'anonymous';
        s.async = false;   // run in order: dispatch, quadtree, timer, force
        s.onload = () => {
          left -= 1;
          if (left === 0) {
            clearTimeout(timer);
            if (window.d3 && window.d3.forceSimulation) resolve(window.d3);
            else reject(new Error('d3-force missing'));
          }
        };
        s.onerror = () => { clearTimeout(timer); reject(new Error('Could not load ' + file[0])); };
        document.head.appendChild(s);
      });
    });
    return d3Promise;
  }

  const GEO = {
    wide: {
      paper: 18, hub: 34, label: 11, hubLabel: 10.5, hubLine: 12,
      link: { primary: 92, secondary: 170, relation: 84 }, distanceMax: 250,
      anchors: [[0.5, 0.5], [0.21, 0.27], [0.79, 0.27], [0.21, 0.75], [0.79, 0.75]]
    },
    narrow: {
      paper: 15, hub: 28, label: 10, hubLabel: 9.5, hubLine: 10.5,
      link: { primary: 66, secondary: 120, relation: 64 }, distanceMax: 180,
      anchors: [[0.5, 0.5], [0.28, 0.19], [0.72, 0.19], [0.28, 0.81], [0.72, 0.81]]
    }
  };
  const LINK_STRENGTH = { primary: 1, secondary: 0.07, relation: 0.05 };

  function tint(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const mix = c => Math.round(c * amount + 255 * (1 - amount));
    return 'rgb(' + mix(n >> 16) + ',' + mix((n >> 8) & 255) + ',' + mix(n & 255) + ')';
  }
  function wrapWords(text, max) {
    const lines = [];
    text.split(/\s+/).forEach(w => {
      const last = lines[lines.length - 1];
      if (last && (last + ' ' + w).length <= max) lines[lines.length - 1] = last + ' ' + w;
      else lines.push(w);
    });
    return lines;
  }

  function initGraph() {
    const box = document.getElementById('pubGraph');
    const canvas = document.getElementById('pubGraphCanvas');
    const detail = document.getElementById('pubDetail');
    const legend = document.getElementById('pubLegend');
    if (!box || !canvas || !detail || !legend) return null;
    const tooltip = canvas.querySelector('.pub-tooltip');
    const viewButtons = Array.from(box.querySelectorAll('[data-view]'));

    // Topic hub in the centre = the topic with the most papers; the rest take the corners in data order
    const topicCount = new Map(topics.map(t => [t.id, papers.filter(p => topicsOf(p).indexOf(t.id) !== -1).length]));
    const centreTopic = topics.slice().sort((a, b) => topicCount.get(b.id) - topicCount.get(a.id))[0];
    const hubOrder = [centreTopic].concat(topics.filter(t => t !== centreTopic));

    // ----- nodes and links
    const hubs = hubOrder.map((t, i) => ({ id: 'topic:' + t.id, kind: 'hub', topic: t, slot: i, x: 0, y: 0 }));
    const nodes = papers.map(p => ({ id: p.id, kind: 'paper', paper: p, topic: topicById.get(p.topic), x: 0, y: 0 }));
    const all = hubs.concat(nodes);
    const byId = new Map(all.map(n => [n.id, n]));
    const links = [];
    papers.forEach(p => {
      links.push({ source: byId.get(p.id), target: byId.get('topic:' + p.topic), kind: 'primary' });
      (p.also || []).forEach(t => {
        if (byId.has('topic:' + t)) links.push({ source: byId.get(p.id), target: byId.get('topic:' + t), kind: 'secondary' });
      });
    });
    relations.forEach(r => {
      if (!byId.has(r.from) || !byId.has(r.to)) return;
      // drawn from the earlier work to the follow-up, so arrows read forward in time
      links.push({ source: byId.get(r.to), target: byId.get(r.from), kind: 'relation', type: r.type, directed: r.type !== 'related' });
    });

    // ----- SVG scaffold
    const svg = svgEl('svg', { class: 'pub-map', role: 'group', 'aria-label': 'Research map: ' + papers.length + ' papers in ' + topics.length + ' topics. Use Tab to move between papers and topics.' });
    const defs = svgEl('defs', {}, svgEl('marker', {
      id: 'pubArrow', viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 9, markerHeight: 9,
      markerUnits: 'userSpaceOnUse', orient: 'auto'
    }, svgEl('path', { d: 'M0,1 L9,5 L0,9 Z', class: 'pub-arrow' })));
    const gTimeline = svgEl('g', { class: 'pub-timeline', 'aria-hidden': 'true' });
    const gEdges = svgEl('g', { class: 'pub-edges', 'aria-hidden': 'true' });
    const gHubs = svgEl('g', { class: 'pub-hubs' });
    const gNodes = svgEl('g', { class: 'pub-nodes' });
    svg.append(defs, gTimeline, gEdges, gHubs, gNodes);
    canvas.insertBefore(svg, tooltip);

    links.forEach(l => {
      l.el = svgEl('path', { class: 'pub-edge pub-edge--' + l.kind + (l.directed ? ' is-directed' : '') });
      if (l.kind === 'primary') l.el.style.stroke = l.target.topic.color;
      if (l.directed) l.el.setAttribute('marker-end', 'url(#pubArrow)');
      gEdges.append(l.el);
    });

    hubs.forEach(n => {
      const t = n.topic;
      n.el = svgEl('g', {
        class: 'pub-hub', tabindex: 0, role: 'button', 'data-topic': t.id,
        'aria-label': t.label + ', ' + topicCount.get(t.id) + ' papers. Show its papers'
      });
      n.el.style.setProperty('--c', t.color);
      n.halo = svgEl('circle', { class: 'pub-halo' });
      n.disc = svgEl('circle', { class: 'pub-hub-disc', fill: tint(t.color, 0.12) });
      n.label = svgEl('text', { class: 'pub-hub-label', 'text-anchor': 'middle' });
      (t.lines || [t.label]).forEach(line => n.label.append(svgEl('tspan', { x: 0, text: line })));
      n.el.append(n.halo, n.disc, n.label);
      gHubs.append(n.el);
    });

    nodes.forEach(n => {
      const p = n.paper;
      const journal = p.type === 'journal';
      n.el = svgEl('g', {
        class: 'pub-node' + (journal ? ' is-journal' : ''), tabindex: 0, role: 'button', 'data-id': p.id,
        'aria-label': p.id + ', ' + typeLabel(p).toLowerCase() + ', ' + p.year + ': ' + p.title + (/[.?!]$/.test(p.title) ? '' : '.') + ' Show details'
      });
      n.el.style.setProperty('--c', n.topic.color);
      n.halo = svgEl(journal ? 'rect' : 'circle', { class: 'pub-halo' });
      n.shape = svgEl(journal ? 'rect' : 'circle', { class: 'pub-node-shape' });
      n.text = svgEl('text', { class: 'pub-node-label', 'text-anchor': 'middle', dy: '0.35em', text: p.id });
      n.el.append(n.halo, n.shape, n.text);
      gNodes.append(n.el);
    });

    // ----- state
    let W = 0, H = 0, lastW = 0, lastH = 0, narrow = false, G = GEO.wide;
    let sim = null, d3ref = null, view = 'cluster', curve = 0;
    let positioned = false, selected = null, hovered = null;
    let lastL = null, yearWin = null, winKey = '';
    let clusterPos = null, tweenRaf = 0;
    let drag = null, suppressClick = false;

    function measure() {
      W = Math.round(canvas.clientWidth);
      narrow = W < 560;
      G = narrow ? GEO.narrow : GEO.wide;
      H = Math.round(narrow ? clamp(W * 1.45, 440, 520) : clamp(W * 0.6, 440, 520));
    }

    function sizeMarks() {
      const r = G.paper;
      svg.classList.toggle('is-narrow', narrow);
      hubs.forEach(n => {
        n.disc.setAttribute('r', G.hub);
        n.halo.setAttribute('r', G.hub + 5);
        const tsp = n.label.querySelectorAll('tspan');
        const first = -((tsp.length - 1) * G.hubLine) / 2 + G.hubLabel * 0.35;
        tsp.forEach((ts, i) => ts.setAttribute('y', (first + i * G.hubLine).toFixed(1)));
      });
      nodes.forEach(n => {
        if (n.paper.type === 'journal') {
          const s = r * 0.9;
          setAttrs(n.shape, { x: -s, y: -s, width: 2 * s, height: 2 * s, rx: r * 0.32 });
          setAttrs(n.halo, { x: -s - 5, y: -s - 5, width: 2 * s + 10, height: 2 * s + 10, rx: r * 0.32 + 4 });
        } else {
          n.shape.setAttribute('r', r);
          n.halo.setAttribute('r', r + 5);
        }
      });
    }

    function placeHubs() {
      hubs.forEach(n => {
        let ax, ay;
        if (hubs.length <= G.anchors.length) {
          ax = G.anchors[n.slot][0]; ay = G.anchors[n.slot][1];
        } else if (n.slot === 0) {
          ax = 0.5; ay = 0.5;
        } else {
          const a = -Math.PI / 2 + (2 * Math.PI * (n.slot - 1)) / (hubs.length - 1);
          ax = 0.5 + Math.cos(a) * 0.32; ay = 0.5 + Math.sin(a) * 0.32;
        }
        n.x = n.fx = ax * W;
        n.y = n.fy = ay * H;
      });
    }

    // Deterministic first layout: each paper fans out around its main topic.
    // It is what you see before d3-force arrives, and the fallback if it never does.
    function seed() {
      const cx = W / 2, cy = H / 2;
      hubs.forEach(h => {
        const list = nodes.filter(n => n.topic === h.topic);
        const k = list.length;
        if (!k) return;
        const centre = Math.hypot(h.x - cx, h.y - cy) < 1;
        const base = centre ? -Math.PI / 2 : Math.atan2(h.y - cy, h.x - cx);
        const step = centre ? (2 * Math.PI) / k : Math.min(Math.PI / 2.4, (Math.PI * 0.95) / Math.max(k - 1, 1));
        list.forEach((n, i) => {
          const a = centre ? base + i * step + Math.PI / k : base + (i - (k - 1) / 2) * step;
          n.x = h.x + Math.cos(a) * G.link.primary;
          n.y = h.y + Math.sin(a) * G.link.primary;
        });
      });
      keepInside();
    }

    function keepInside() {
      const pad = G.paper + 6;
      nodes.forEach(n => {
        n.x = clamp(n.x, pad, W - pad);
        n.y = clamp(n.y, pad, H - pad);
      });
    }

    function boundsForce() {
      const pad = G.paper + 6;
      nodes.forEach(n => {
        if (n.x < pad) { n.x = pad; n.vx = 0; } else if (n.x > W - pad) { n.x = W - pad; n.vx = 0; }
        if (n.y < pad) { n.y = pad; n.vy = 0; } else if (n.y > H - pad) { n.y = H - pad; n.vy = 0; }
      });
    }

    function configureSim() {
      if (!d3ref) return;
      const d3 = d3ref;
      if (!sim) {
        sim = d3.forceSimulation(all).stop()
          .force('link', d3.forceLink(links))
          .force('charge', d3.forceManyBody())
          .force('collide', d3.forceCollide())
          .force('bounds', boundsForce)
          .on('tick', render);
      }
      sim.force('link').distance(l => G.link[l.kind]).strength(l => LINK_STRENGTH[l.kind]);
      sim.force('charge').strength(n => (n.kind === 'hub' ? -150 : -110)).distanceMax(G.distanceMax);
      sim.force('collide').radius(n => (n.kind === 'hub' ? G.hub : G.paper) + 7).strength(0.9).iterations(2);
    }

    function runSim(alpha) {
      if (!sim || view !== 'cluster') { render(); return; }
      if (reducedMotion) {
        sim.alpha(1).stop();
        sim.tick(300);
        render();
      } else {
        sim.alpha(alpha).restart();
      }
    }

    // ----- timeline layout: years as columns, topics as rows
    function timeline() {
      const years = Array.from(new Set(papers.map(p => p.year))).sort((a, b) => a - b);
      const rows = topics.map(t => t.id);
      const L = { years, rows, yearX: [], rowY: [], rowTop: [], pos: new Map() };
      if (!narrow) {
        const left = 210, right = 28, top = 54, bottom = 18;
        const colW = (W - left - right) / years.length, rowH = (H - top - bottom) / rows.length;
        years.forEach((y, i) => L.yearX.push(left + colW * (i + 0.5)));
        rows.forEach((t, i) => { L.rowTop.push(top + rowH * i); L.rowY.push(top + rowH * (i + 0.5)); });
        L.top = top; L.rowH = rowH; L.colW = colW;
      } else {
        const left = 14, right = 14, top = 40, bottom = 6;
        const colW = (W - left - right) / years.length, rowH = (H - top - bottom) / rows.length;
        years.forEach((y, i) => L.yearX.push(left + colW * (i + 0.5)));
        rows.forEach((t, i) => { L.rowTop.push(top + rowH * i); L.rowY.push(top + rowH * i + rowH * 0.62); });
        L.top = top; L.rowH = rowH; L.colW = colW;
      }
      const cells = new Map();
      papers.forEach(p => {
        const key = p.year + '|' + p.topic;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).unshift(p.id);   // papers run newest first; within a cell, oldest on the left
      });
      cells.forEach((ids, key) => {
        const parts = key.split('|');
        const x = L.yearX[years.indexOf(Number(parts[0]))];
        const y = L.rowY[rows.indexOf(parts[1])];
        const want = G.paper * 2.4;
        const gap = Math.min(want, (L.colW - 8) / ids.length);
        // column too narrow to sit side by side: stagger up and down so the nodes keep their spacing
        const dy = ids.length > 1 && gap < want ? Math.sqrt(want * want - gap * gap) / 2 : 0;
        ids.forEach((id, i) => L.pos.set(id, { x: x + (i - (ids.length - 1) / 2) * gap, y: y + (i % 2 ? dy : -dy) }));
      });
      return L;
    }

    function drawTimeline(L) {
      lastL = L;
      gTimeline.replaceChildren();
      const x0 = 12, x1 = W - 12;
      const inWin = y => !yearWin || (y >= yearWin.from && y <= yearWin.to);
      // the year window set in the filters, as a band behind its columns
      const cols = L.years.map((y, i) => (inWin(y) ? i : -1)).filter(i => i !== -1);
      if (yearWin && cols.length) {
        const a = L.yearX[cols[0]] - L.colW / 2 + 4;
        const b = L.yearX[cols[cols.length - 1]] + L.colW / 2 - 4;
        gTimeline.append(svgEl('rect', { class: 'pub-tl-window', x: a.toFixed(1), y: 6, width: (b - a).toFixed(1), height: H - 12, rx: 10 }));
      }
      L.years.forEach((y, i) => gTimeline.append(svgEl('text', {
        class: 'pub-tl-year' + (inWin(y) ? '' : ' is-out'), x: L.yearX[i].toFixed(1), y: narrow ? 24 : 30, 'text-anchor': 'middle', text: String(y)
      })));
      gTimeline.append(svgEl('line', { class: 'pub-tl-rule is-strong', x1: x0, x2: x1, y1: L.top - 8, y2: L.top - 8 }));
      topics.forEach((t, i) => {
        if (i > 0) {
          const yy = (L.rowTop[i] - (narrow ? 0 : 0)).toFixed(1);
          gTimeline.append(svgEl('line', { class: 'pub-tl-rule', x1: x0, x2: x1, y1: yy, y2: yy }));
        }
        if (!narrow) {
          const lines = wrapWords(t.label, 24);
          const y = L.rowY[i];
          gTimeline.append(svgEl('circle', { class: 'pub-tl-dot', cx: 22, cy: (y - ((lines.length - 1) * 14) / 2 - 4).toFixed(1), r: 4.5, fill: t.color }));
          const text = svgEl('text', { class: 'pub-tl-topic', x: 34 });
          lines.forEach((line, j) => text.append(svgEl('tspan', { x: 34, y: (y - ((lines.length - 1) * 14) / 2 + j * 14).toFixed(1), text: line })));
          gTimeline.append(text);
        } else {
          const y = L.rowTop[i] + 16;
          gTimeline.append(svgEl('circle', { class: 'pub-tl-dot', cx: 19, cy: (y - 4).toFixed(1), r: 4, fill: t.color }));
          gTimeline.append(svgEl('text', { class: 'pub-tl-topic', x: 29, y: y.toFixed(1), text: t.label }));
        }
      });
    }

    function setInteractive(n, on) {
      if (on) { n.el.setAttribute('tabindex', '0'); n.el.removeAttribute('aria-hidden'); }
      else { n.el.setAttribute('tabindex', '-1'); n.el.setAttribute('aria-hidden', 'true'); }
    }

    function setView(next, instant) {
      if (next === view && !instant) return;
      const prev = view;
      view = next;
      box.classList.toggle('is-timeline', view === 'timeline');
      viewButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
      hubs.forEach(h => setInteractive(h, view === 'cluster'));
      hideTip();
      if (view === 'timeline') {
        if (sim) sim.stop();
        if (prev === 'cluster') clusterPos = new Map(nodes.map(n => [n.id, { x: n.x, y: n.y }]));
        const L = timeline();
        drawTimeline(L);
        tween(nodes.map(n => [n, L.pos.get(n.id)]), 1, instant);
      } else {
        const back = nodes.map(n => [n, (clusterPos && clusterPos.get(n.id)) || { x: n.x, y: n.y }]);
        tween(back, 0, instant, () => { if (sim && !reducedMotion) sim.alpha(0.05).restart(); });
      }
    }

    function tween(pairs, curveTo, instant, done) {
      cancelAnimationFrame(tweenRaf);
      if (instant || reducedMotion) {
        pairs.forEach(pr => { pr[0].x = pr[1].x; pr[0].y = pr[1].y; });
        curve = curveTo;
        render();
        if (done) done();
        return;
      }
      const from = pairs.map(pr => ({ x: pr[0].x, y: pr[0].y }));
      const c0 = curve, t0 = performance.now(), dur = 650;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        pairs.forEach((pr, i) => {
          pr[0].x = from[i].x + (pr[1].x - from[i].x) * e;
          pr[0].y = from[i].y + (pr[1].y - from[i].y) * e;
        });
        curve = c0 + (curveTo - c0) * e;
        render();
        if (k < 1) tweenRaf = requestAnimationFrame(step);
        else if (done) done();
      };
      tweenRaf = requestAnimationFrame(step);
    }

    // ----- drawing
    function edgePath(l) {
      const s = l.source, t = l.target;
      let x1 = s.x, y1 = s.y, x2 = t.x, y2 = t.y;
      if (l.kind !== 'relation') return 'M' + x1.toFixed(1) + ',' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ',' + y2.toFixed(1);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      // in the timeline, relation edges bow sideways so they never run through another paper
      const bow = curve * clamp(len * 0.35, 24, 70);
      const cxp = (x1 + x2) / 2 + (dy / len) * bow;
      const cyp = (y1 + y2) / 2 - (dx / len) * bow;
      const r1 = G.paper + 2, r2 = G.paper + (l.directed ? 3 : 2);
      const a1x = cxp - x1, a1y = cyp - y1, d1 = Math.hypot(a1x, a1y) || 1;
      const a2x = cxp - x2, a2y = cyp - y2, d2 = Math.hypot(a2x, a2y) || 1;
      x1 += (a1x / d1) * r1; y1 += (a1y / d1) * r1;
      x2 += (a2x / d2) * r2; y2 += (a2y / d2) * r2;
      return 'M' + x1.toFixed(1) + ',' + y1.toFixed(1) + 'Q' + cxp.toFixed(1) + ',' + cyp.toFixed(1) + ' ' + x2.toFixed(1) + ',' + y2.toFixed(1);
    }

    function render() {
      all.forEach(n => n.el.setAttribute('transform', 'translate(' + n.x.toFixed(1) + ',' + n.y.toFixed(1) + ')'));
      links.forEach(l => l.el.setAttribute('d', edgePath(l)));
      if (hovered && !tooltip.hidden) placeTip(hovered);
    }

    // ----- highlight, tooltip, selection
    function neighbours(n) {
      const set = new Set([n.id]);
      if (n.kind === 'hub') {
        // also in the timeline, where the topic links are hidden
        papers.forEach(p => { if (topicsOf(p).indexOf(n.topic.id) !== -1) set.add(p.id); });
        return set;
      }
      links.forEach(l => {
        if (view === 'timeline' && l.kind !== 'relation') return;
        if (l.source === n) set.add(l.target.id);
        if (l.target === n) set.add(l.source.id);
      });
      return set;
    }
    function highlight(n) {
      if (!n) {
        svg.classList.remove('has-focus');
        all.forEach(m => m.el.classList.remove('is-near'));
        links.forEach(l => l.el.classList.remove('is-near'));
        return;
      }
      const near = neighbours(n);
      svg.classList.add('has-focus');
      all.forEach(m => m.el.classList.toggle('is-near', near.has(m.id)));
      links.forEach(l => l.el.classList.toggle('is-near', l.source === n || l.target === n));
    }
    function restHighlight() {
      highlight(selected ? byId.get(selected) : null);
    }

    function showTip(n) {
      tooltip.replaceChildren();
      if (n.kind === 'paper') {
        const p = n.paper;
        tooltip.append(
          el('span', { class: 'pub-tip-meta', text: paperMeta(p) }),
          el('span', { class: 'pub-tip-title', text: p.title })
        );
        if (p.talk) tooltip.append(el('span', { class: 'pub-tip-talk' }, [icon('mic', 12), el('span', { text: talkText(p.talk, false) })]));
      } else {
        const c = topicCount.get(n.topic.id);
        tooltip.append(
          el('span', { class: 'pub-tip-title', text: n.topic.label }),
          el('span', { class: 'pub-tip-meta is-after', text: c + (c === 1 ? ' paper' : ' papers') + '. Select to see them.' })
        );
      }
      tooltip.hidden = false;
      placeTip(n);
    }
    function placeTip(n) {
      const r = n.kind === 'hub' ? G.hub : G.paper;
      const w = tooltip.offsetWidth;
      const left = clamp(n.x, w / 2 + 8, W - w / 2 - 8);
      const below = n.y - r - 14 - tooltip.offsetHeight < 4;
      tooltip.classList.toggle('is-below', below);
      tooltip.style.left = left.toFixed(1) + 'px';
      tooltip.style.top = (below ? n.y + r + 10 : n.y - r - 10).toFixed(1) + 'px';
    }
    function hideTip() {
      tooltip.hidden = true;
      hovered = null;
    }

    function enter(n) {
      hovered = n;
      highlight(n);
      showTip(n);
    }
    function leave() {
      hideTip();
      restHighlight();
    }

    // id: a paper id, 'topic:<id>' or null. opts.reveal scrolls to the panel when it is off-screen
    // (below the map on narrow layouts); opts.focus moves focus into it (after a click inside it).
    function select(id, opts) {
      opts = opts || {};
      selected = id;
      all.forEach(n => n.el.classList.toggle('is-selected', n.id === id));
      legend.querySelectorAll('[data-select-topic]').forEach(b => {
        b.setAttribute('aria-pressed', String(id === 'topic:' + b.getAttribute('data-select-topic')));
      });
      restHighlight();
      renderDetail(id);
      if (!id) return;
      if (opts.focus) {
        const target = detail.querySelector('.pub-topic-title') || detail.querySelector('.pub-title a');
        if (target) target.focus({ preventScroll: true });
      }
      if (opts.reveal) {
        const r = detail.getBoundingClientRect();
        if (r.top > window.innerHeight - 120 || r.bottom < 80) scrollToEl(detail, -120);
      }
    }

    function activate(n, fromKeyboard) {
      select(selected === n.id ? null : n.id, { reveal: !fromKeyboard });
    }

    // ----- detail panel
    const closeButton = () => el('button', { type: 'button', class: 'pub-detail-close', 'data-deselect': '', 'aria-label': 'Close details' }, icon('close', 16));
    const paperButton = p => el('button', { type: 'button', class: 'pub-rel', 'data-select': p.id }, [
      el('span', { class: 'pub-rel-kind', text: paperMeta(p) }),
      el('span', { class: 'pub-rel-title', text: p.short || p.title })
    ]);

    function renderDetail(id) {
      detail.replaceChildren();
      if (!id) {
        detail.append(el('p', { class: 'pub-detail-empty', text: 'Select a paper or a topic in the map to see its details and links.' }));
        return;
      }
      if (id.indexOf('topic:') === 0) {
        renderTopic(byId.get(id).topic);
        return;
      }
      const p = paperById.get(id);
      detail.append(el('div', { class: 'pub-detail-head' }, [
        el('span', { class: 'pub-number', text: p.id }),
        el('span', { class: 'pub-detail-type', text: typeLabel(p) + ', ' + p.year }),
        closeButton()
      ]));
      detail.append(paperBody(p, 'detail'));

      const topicBox = el('div', { class: 'pub-detail-tags' });
      topicsOf(p).forEach((tid, i) => {
        const t = topicById.get(tid);
        if (!t) return;
        topicBox.append(el('button', {
          type: 'button', class: 'pub-tag', 'data-select-topic': t.id, title: 'See all papers on this topic'
        }, [el('span', { class: 'pub-dot', style: '--c:' + t.color, 'aria-hidden': 'true' }), t.label + (i === 0 ? ' (main)' : '')]));
      });
      detail.append(el('div', { class: 'pub-detail-section' }, [el('p', { class: 'pub-detail-label', text: 'Topics' }), topicBox]));

      if ((p.tags || []).length) {
        const tagBox = el('div', { class: 'pub-detail-tags' });
        p.tags.forEach(t => tagBox.append(el('button', {
          type: 'button', class: 'pub-tag', 'data-filter-go': 'tag', 'data-value': t, title: 'Show the papers with this keyword in the list', text: t
        })));
        detail.append(el('div', { class: 'pub-detail-section' }, [el('p', { class: 'pub-detail-label', text: 'Keywords' }), tagBox]));
      }

      const rels = [];
      relations.forEach(r => {
        if (r.from === id && paperById.has(r.to)) rels.push([(RELATION_TEXT[r.type] || [r.type])[0], r.to]);
        else if (r.to === id && paperById.has(r.from)) rels.push([(RELATION_TEXT[r.type] || [r.type, r.type])[1], r.from]);
      });
      if (rels.length) {
        const list = el('ul', { class: 'pub-rel-list' });
        rels.forEach(rel => {
          const other = paperById.get(rel[1]);
          const btn = paperButton(other);
          btn.firstChild.textContent = rel[0] + ' ' + other.id;
          list.append(el('li', {}, btn));
        });
        detail.append(el('div', { class: 'pub-detail-section' }, [el('p', { class: 'pub-detail-label', text: 'Connected work' }), list]));
      }

      detail.append(el('button', { type: 'button', class: 'pub-show', 'data-show': id }, [icon('list', 14), 'Show in list']));
    }

    // A topic: what it is about, its papers, and a shortcut to them in the list
    function renderTopic(t) {
      const main = papers.filter(p => p.topic === t.id);
      const also = papers.filter(p => p.topic !== t.id && (p.also || []).indexOf(t.id) !== -1);
      const total = main.length + also.length;
      detail.append(el('div', { class: 'pub-detail-head' }, [
        el('span', { class: 'pub-dot pub-dot--lg', style: '--c:' + t.color, 'aria-hidden': 'true' }),
        el('span', { class: 'pub-detail-type', text: 'Research topic' }),
        closeButton()
      ]));
      detail.append(el('h4', { class: 'pub-topic-title', tabindex: '-1', text: t.label }));
      if (t.description) detail.append(el('p', { class: 'pub-topic-desc', text: t.description }));
      [[main, 'Papers with this main topic'], [also, 'Also about this topic']].forEach(group => {
        if (!group[0].length) return;
        const list = el('ul', { class: 'pub-rel-list' });
        group[0].forEach(p => list.append(el('li', {}, paperButton(p))));
        detail.append(el('div', { class: 'pub-detail-section' }, [el('p', { class: 'pub-detail-label', text: group[1] }), list]));
      });
      if (total) {
        detail.append(el('button', { type: 'button', class: 'pub-show', 'data-show-topic': t.id }, [
          icon('list', 14), total === 1 ? 'Show it in the list' : 'Show all ' + total + ' in the list'
        ]));
      }
    }

    // ----- legend
    function buildLegend() {
      topics.forEach(t => legend.append(el('li', {}, el('button', {
        type: 'button', class: 'pub-legend-topic', 'data-select-topic': t.id, 'aria-pressed': 'false',
        title: 'See all papers on this topic'
      }, [el('span', { class: 'pub-dot', style: '--c:' + t.color, 'aria-hidden': 'true' }), t.label]))));
      legend.append(el('li', { class: 'pub-legend-break', 'aria-hidden': 'true' }));
      const sample = (inner, label) => {
        const s = svgEl('svg', { width: 26, height: 14, viewBox: '0 0 26 14', 'aria-hidden': 'true', class: 'pub-legend-svg' });
        s.innerHTML = inner;
        return el('li', { class: 'pub-legend-mark' }, [s, label]);
      };
      legend.append(
        sample('<circle cx="13" cy="7" r="5.5" class="pub-legend-node"/>', 'Conference paper'),
        sample('<rect x="7.5" y="1.5" width="11" height="11" rx="3" class="pub-legend-node"/>', 'Journal article'),
        sample('<path d="M2 7H24" class="pub-legend-edge is-primary"/>', 'Main topic'),
        sample('<path d="M2 7H24" class="pub-legend-edge is-secondary"/>', 'Also about'),
        sample('<path d="M2 7H18" class="pub-legend-edge is-directed"/><path d="M17 3 L24 7 L17 11 Z" class="pub-legend-arrow"/>', 'Follow-up work'),
        sample('<path d="M2 7H24" class="pub-legend-edge is-related"/>', 'Related work')
      );
    }

    // ----- events
    const nodeOf = target => {
      const g = target && target.closest ? target.closest('.pub-node, .pub-hub') : null;
      if (!g) return null;
      return byId.get(g.classList.contains('pub-hub') ? 'topic:' + g.getAttribute('data-topic') : g.getAttribute('data-id'));
    };
    const localPoint = e => {
      const r = svg.getBoundingClientRect();
      return { x: ((e.clientX - r.left) * W) / (r.width || 1), y: ((e.clientY - r.top) * H) / (r.height || 1) };
    };

    svg.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse' || drag) return;
      const n = nodeOf(e.target);
      if (n && n !== hovered) enter(n);
    });
    svg.addEventListener('pointerout', e => {
      if (e.pointerType !== 'mouse' || drag) return;
      const n = nodeOf(e.target);
      if (n && nodeOf(e.relatedTarget) !== n) leave();
    });
    svg.addEventListener('pointerdown', e => {
      const n = nodeOf(e.target);
      if (!n || n.kind !== 'paper' || e.pointerType !== 'mouse' || e.button !== 0) return;
      if (!sim || view !== 'cluster' || reducedMotion) return;
      const pt = localPoint(e);
      drag = { node: n, x: pt.x, y: pt.y, moved: false, pointerId: e.pointerId };
    });
    svg.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const pt = localPoint(e);
      if (!drag.moved) {
        if (Math.hypot(pt.x - drag.x, pt.y - drag.y) < 4) return;
        drag.moved = true;
        try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        drag.node.el.classList.add('is-dragging');
        hideTip();
        sim.alphaTarget(0.3).restart();
      }
      const pad = G.paper + 6;
      drag.node.fx = clamp(pt.x, pad, W - pad);
      drag.node.fy = clamp(pt.y, pad, H - pad);
    });
    const endDrag = e => {
      if (!drag || (e && e.pointerId !== drag.pointerId)) return;
      if (drag.moved) {
        drag.node.fx = null;
        drag.node.fy = null;
        drag.node.el.classList.remove('is-dragging');
        sim.alphaTarget(0);
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 0);
      }
      drag = null;
    };
    svg.addEventListener('pointerup', endDrag);
    svg.addEventListener('pointercancel', endDrag);
    svg.addEventListener('click', e => {
      if (suppressClick) { suppressClick = false; return; }
      const n = nodeOf(e.target);
      if (n) activate(n, false);
      else if (selected) select(null);
    });
    svg.addEventListener('keydown', e => {
      const n = nodeOf(e.target);
      if (!n) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate(n, true);
      } else if (e.key === 'Escape' && selected) {
        select(null);
      }
    });
    svg.addEventListener('focusin', e => {
      const n = nodeOf(e.target);
      if (n) enter(n);
    });
    svg.addEventListener('focusout', () => leave());

    // ----- sizing (also handles the section being hidden in developer mode)
    function relayout() {
      measure();
      if (!W) {
        if (sim) sim.stop();
        return;
      }
      if (W === lastW && H === lastH && positioned) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      canvas.style.height = H + 'px';
      sizeMarks();
      placeHubs();
      if (!positioned) {
        seed();
        positioned = true;
      } else if (lastW && lastH) {
        const sx = W / lastW, sy = H / lastH;
        nodes.forEach(n => { n.x *= sx; n.y *= sy; });
        if (clusterPos) clusterPos.forEach(pt => { pt.x *= sx; pt.y *= sy; });
        keepInside();
      }
      lastW = W;
      lastH = H;
      configureSim();
      if (view === 'timeline') {
        const L = timeline();
        drawTimeline(L);
        nodes.forEach(n => { const pt = L.pos.get(n.id); n.x = pt.x; n.y = pt.y; });
        render();
      } else {
        runSim(0.6);
      }
    }

    let resizeTimer = 0;
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(relayout, positioned ? 120 : 0);
      }).observe(canvas);
    } else {
      window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(relayout, 150); });
    }

    // Load d3-force only when the map gets close to the screen
    function startPhysics() {
      loadD3().then(d3 => {
        d3ref = d3;
        box.classList.remove('is-static');
        configureSim();
        if (W && view === 'cluster') runSim(1);
      }).catch(err => {
        box.classList.add('is-static');   // keep the deterministic layout; everything else still works
        console.info('[publications] research map without physics:', err.message);
      });
    }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        if (entries.some(en => en.isIntersecting)) { io.disconnect(); startPhysics(); }
      }, { rootMargin: '400px 0px' });
      io.observe(box);
    } else {
      startPhysics();
    }

    buildLegend();
    renderDetail(null);
    relayout();

    return {
      setMatches(shownIds, activeTopics, years) {
        nodes.forEach(n => n.el.classList.toggle('is-out', !shownIds.has(n.id)));
        hubs.forEach(h => {
          h.el.classList.toggle('is-active', activeTopics.has(h.topic.id));   // topic chosen in the filters
          h.el.classList.toggle('is-out', !papers.some(p => shownIds.has(p.id) && topicsOf(p).indexOf(h.topic.id) !== -1));
        });
        links.forEach(l => {
          const out = (l.source.kind === 'paper' && !shownIds.has(l.source.id)) || (l.target.kind === 'paper' && !shownIds.has(l.target.id));
          l.el.classList.toggle('is-out', out);
        });
        const narrowed = years && (years.from > YEAR_MIN || years.to < YEAR_MAX);
        const key = narrowed ? years.from + '-' + years.to : '';
        if (key !== winKey) {
          winKey = key;
          yearWin = narrowed ? { from: years.from, to: years.to } : null;
          if (view === 'timeline' && lastL) drawTimeline(lastL);
        }
      },
      // inPanel: the click came from inside the panel, so focus follows the new content
      select(id, inPanel) {
        if (paperById.has(id)) select(id, { focus: inPanel });
      },
      selectTopic(tid, inPanel) {
        if (!topicById.has(tid)) return;
        const key = 'topic:' + tid;
        if (inPanel) select(key, { focus: true });
        else select(selected === key ? null : key, { reveal: true });   // the legend toggles
      },
      deselect() { select(null); },
      setView(v) { setView(v); }
    };
  }

  // ---------------------------------------------------------------
  // World map (index.html): each pin lists the talks given at its events
  // ---------------------------------------------------------------
  function addTalksToWorldMap() {
    const pins = Array.from(document.querySelectorAll('.map-pin'));
    if (!pins.length) return;
    const talks = papers.filter(p => p.talk)
      .map(p => ({ event: p.talk.event, session: p.talk.session, title: p.short || p.title, id: p.id }))
      .concat((DATA.talks || []).map(t => ({ event: t.event, session: t.session, title: t.short || t.title })));
    const placed = new Set();
    pins.forEach(pin => {
      const left = parseFloat(pin.style.left), top = parseFloat(pin.style.top);
      if (left < 25) pin.classList.add('lean-right');   // keep the card on screen near the edges
      else if (left > 75) pin.classList.add('lean-left');
      const events = (pin.getAttribute('data-event') || '').split('|').map(e => e.trim()).filter(Boolean);
      const here = talks.filter(t => events.indexOf(t.event) !== -1);
      const card = pin.querySelector('.map-pin-card');
      if (!here.length || !card) return;
      const list = el('ul', { class: 'map-talks' });
      here.forEach(t => {
        placed.add(t);
        // a pin with several events (Lyngby) says which one each talk was at
        const where = [events.length > 1 ? t.event.replace(/\s+\d{4}$/, '') : '', t.session].filter(Boolean).join(', ');
        const meta = where.charAt(0).toUpperCase() + where.slice(1) + (t.id ? (where ? ' ' : '') + '(' + t.id + ')' : '');
        list.append(el('li', { class: 'map-talk' }, [
          icon('mic', 12),
          el('span', { class: 'map-talk-text' }, [
            el('span', { class: 'map-talk-title', text: t.title }),
            el('span', { class: 'map-talk-meta', text: meta })
          ])
        ]));
      });
      card.classList.add('has-talks');
      card.append(list);
      if (top < 50) pin.classList.add('is-below');   // the taller card opens downwards from the upper half
    });
    talks.forEach(t => { if (!placed.has(t)) console.info('[publications] talk with no pin on the world map:', t.event); });
  }

  // ---------------------------------------------------------------
  // Structured data for search engines (one ScholarlyArticle per paper)
  // ---------------------------------------------------------------
  function addStructuredData() {
    // accepted papers join once they are published and have a DOI
    const items = papers.filter(p => !p.accepted).map(p => {
      const item = {
        '@type': 'ScholarlyArticle',
        headline: p.title,
        name: p.title,
        // the site owner points to the Person described in index.html
        author: p.authors.map(name => name === DATA.me
          ? { '@type': 'Person', '@id': 'https://franvinci.github.io/#person', name: name }
          : { '@type': 'Person', name: name }),
        datePublished: String(p.bibYear || p.year),
        isPartOf: { '@type': p.type === 'journal' ? 'Periodical' : 'Book', name: venueName(p) },
        keywords: (p.keywords || []).join(', ')
      };
      if (p.publisher) item.publisher = { '@type': 'Organization', name: p.publisher };
      if (p.doi) {
        item.sameAs = doiUrl(p);
        item.identifier = { '@type': 'PropertyValue', propertyID: 'DOI', value: p.doi };
      }
      const url = primaryUrl(p);
      if (url) item.url = url;
      return item;
    });
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': items });
    document.head.appendChild(s);
  }

  // ---------------------------------------------------------------
  // One click handler for the whole section
  // ---------------------------------------------------------------
  function onClick(e) {
    const t = e.target.closest('button');
    if (!t || !section.contains(t)) return;

    if (t.classList.contains('pub-year-label')) {
      const g = groups.find(x => x.button === t);
      if (g) setGroupOpen(g, !g.el.classList.contains('open'));
    } else if (t.hasAttribute('data-filter')) {
      toggleFilter(t.getAttribute('data-filter'), t.getAttribute('data-value'));
    } else if (t.hasAttribute('data-clear')) {
      clearFilters();
      if (searchInput) searchInput.focus({ preventScroll: true });
    } else if (t.hasAttribute('data-cite')) {
      const bib = document.getElementById(t.getAttribute('data-cite'));
      if (!bib) return;
      const open = bib.hidden;
      bib.hidden = !open;
      t.setAttribute('aria-expanded', String(open));
    } else if (t.hasAttribute('data-copy')) {
      const bib = document.getElementById(t.getAttribute('data-copy'));
      const code = bib && bib.querySelector('code');
      if (!code) return;
      const label = t.querySelector('span');
      copyText(code.textContent).then(ok => {
        if (ok) {
          t.classList.add('is-done');
          t.replaceChild(icon('check', 13), t.querySelector('svg'));
          label.textContent = 'Copied';
          setTimeout(() => {
            t.classList.remove('is-done');
            t.replaceChild(icon('copy', 13), t.querySelector('svg'));
            label.textContent = 'Copy BibTeX';
          }, 2000);
        } else {
          const range = document.createRange();
          range.selectNodeContents(code);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          label.textContent = 'Press Ctrl+C to copy';
        }
      });
    } else if (t.hasAttribute('data-view') && graph) {
      graph.setView(t.getAttribute('data-view'));
    } else if (t.hasAttribute('data-show')) {
      showInList(t.getAttribute('data-show'));
    } else if (t.hasAttribute('data-select') && graph) {
      graph.select(t.getAttribute('data-select'), !!t.closest('.pub-detail'));
    } else if (t.hasAttribute('data-select-topic') && graph) {
      graph.selectTopic(t.getAttribute('data-select-topic'), !!t.closest('.pub-detail'));
    } else if (t.hasAttribute('data-show-topic')) {
      filterAndShow('topic', t.getAttribute('data-show-topic'));
    } else if (t.hasAttribute('data-filter-go')) {
      filterAndShow(t.getAttribute('data-filter-go'), t.getAttribute('data-value'));
    } else if (t.hasAttribute('data-deselect') && graph) {
      graph.deselect();
    }
  }

  // ---------------------------------------------------------------
  // Start
  // ---------------------------------------------------------------
  let graph = null;
  validate();
  buildToolbar();
  buildList();
  try {
    graph = initGraph();
  } catch (err) {
    console.error('[publications] research map failed', err);
    const box = document.getElementById('pubGraph');
    if (box) box.hidden = true;
  }
  applyFilters();
  addStructuredData();
  addTalksToWorldMap();
  section.addEventListener('click', onClick);
})();
