/*
 * Publications: the single source for the list, the filters, the research map
 * and the BibTeX entries. Order follows the CV (newest first).
 * To add a paper, add one object to `papers`; the page is generated from it.
 *
 * Paper fields
 *   id          CV number ("C.9", "J.2")
 *   year        year used to group the list (as in the CV)
 *   bibYear     year for BibTeX, when the publisher's year differs (optional)
 *   type        "conference" | "journal"
 *   title       as in the CV; bibTitle adds BibTeX braces where capitals must stay (optional)
 *   short       short title shown in the research map
 *   authors     full names, in order
 *   venue       proceedings or journal name; acronym e.g. "BPM 2025" (optional)
 *   series      "LNCS" | "LNBIP" | "CEUR-WS" (proceedings only)
 *   volume, issue, article, pages, note, publisher, dates, place   (each optional)
 *   doi         without the https://doi.org/ prefix (optional)
 *   rank        badges such as ["CORE A"] or ["JCR Q1", "IF 7.8"] (optional)
 *   openAccess  true when the publisher's version is free to read
 *   accepted    true while the paper is accepted but not out yet (no DOI): shown as a
 *               badge and noted in the BibTeX, left out of the search-engine data.
 *               Once it is published, remove it and add doi, volume and pages or article.
 *   links       kind: pdf | code | data | archive | video | pypi; label and title are optional
 *   keywords    author keywords, verbatim (searchable)
 *   tags        normalised keywords used by the Keyword filter
 *   topic       main topic id (see `topics`); also: other topics the paper touches
 *   venueShort  short venue name for the map, when the acronym is not enough (optional)
 *   talk        the conference talk where it was presented: event, session, place;
 *               url and label are optional (e.g. a link to the slides)
 *
 * Talks: `talks` lists talks that are not about a paper in the list (e.g. posters).
 * The world map in index.html shows, on each pin, the talks whose `event` is in the
 * pin's data-event attribute (several events separated by "|").
 *
 * Topics: colours were checked for colour-blind safety as a set. In the map the
 * topic with the most papers sits in the centre; the others take the corners in
 * this order (top left, top right, bottom left, bottom right). `lines` is the
 * label inside the topic circle; `description` is shown when the topic is selected.
 */
window.PUB_DATA = {
  me: 'Francesco Vinci',

  topics: [
    { id: 'simulation', label: 'Simulation model discovery', lines: ['Simulation', 'model', 'discovery'], color: '#9B111E',
      description: 'Discovering simulation models from event data that are both accurate and interpretable.' },
    { id: 'online', label: 'Online & evolving processes', lines: ['Online &', 'evolving', 'processes'], color: '#1657A1',
      description: 'Simulation models and benchmarks for processes that change over time.' },
    { id: 'tools', label: 'Tools & open resources', lines: ['Tools &', 'resources'], color: '#9C72DE',
      description: 'Software and data released for others to use, from the ProSiT simulator to benchmark event logs.' },
    { id: 'repair', label: 'Process model repair', lines: ['Process', 'model', 'repair'], color: '#08A28F',
      description: 'Repairing process models with simulation and explainable AI, balancing fitness and precision.' },
    { id: 'prescriptive', label: 'Prescriptive analytics & resource allocation', lines: ['Prescriptive', 'analytics'], color: '#BB7E00',
      description: 'Recommending actions and resource allocations that improve process outcomes, including in healthcare.' }
  ],

  // How papers build on each other. type: extends | implements | builds on | related
  relations: [
    { from: 'J.1', to: 'C.3', type: 'extends' },
    { from: 'C.7', to: 'C.6', type: 'implements' },
    { from: 'C.8', to: 'C.6', type: 'builds on' },
    { from: 'C.6', to: 'C.1', type: 'builds on' },
    { from: 'C.4', to: 'C.6', type: 'related' },
    { from: 'C.9', to: 'C.4', type: 'related' },
    { from: 'C.5', to: 'C.2', type: 'related' },
    { from: 'J.3', to: 'C.9', type: 'related' }
  ],

  // Talks not tied to a paper below (paper talks live in each paper's `talk`)
  talks: [
    { event: 'PODS4H 2024', session: 'poster session', place: 'Lyngby, Denmark',
      title: 'Healthcare Process Optimization via Simulations: An Emergency Department Case Study',
      short: 'Emergency department optimization via simulation' }
  ],

  papers: [
    {
      id: 'J.3', year: 2027, type: 'journal',
      title: 'A Multi-Perspective Evaluation of Event-log Generation Techniques for Process Mining',
      short: 'Evaluation of event-log generation',
      authors: ['Alessandro Padella', 'Francesco Vinci', 'Massimiliano de Leoni'],
      venue: 'Information Systems',
      volume: '145', article: '102844',
      publisher: 'Elsevier',
      doi: '10.1016/j.is.2026.102844',
      rank: ['JCR Q1', 'IF 4.0'],
      openAccess: true,
      links: [
        { kind: 'pdf', url: 'files/papers/padella2027multi.pdf', title: 'Open access PDF (CC BY)' },
        { kind: 'code', url: 'https://github.com/franvinci/ProbabilityBasedEventLogGenerator', title: 'Code and data of the paper, including the baseline generator' }
      ],
      keywords: ['Process Mining', 'Event log Generation', 'Predictive Process Monitoring', 'Stochastic Sampling', 'Generative Methods'],
      tags: ['Process mining', 'Process simulation', 'Machine learning', 'Event log generation'],
      topic: 'simulation', also: ['tools']
    },
    {
      id: 'C.9', year: 2026, type: 'conference',
      title: 'Everything Real but the Drift: A Concept-Drift Benchmark Event Logs for Process Mining',
      short: 'Concept-drift benchmark logs',
      authors: ['Alessandro Padella', 'Francesco Vinci'],
      venue: 'BPM 2026 Best Dissertation Award, Doctoral Consortium, and Demonstration & Resources Forum',
      venueShort: 'BPM 2026 Demos & Resources',
      series: 'CEUR-WS', volume: '4274', pages: '153–157',
      publisher: 'CEUR Workshop Proceedings', bibPublisher: 'CEUR-WS.org',
      dates: 'September 27 – October 2, 2026', place: 'Toronto, Canada',
      openAccess: true,
      links: [
        { kind: 'pdf', url: 'https://ceur-ws.org/Vol-4274/paper-26.pdf' },
        { kind: 'data', url: 'https://doi.org/10.5281/zenodo.21005862', title: 'Benchmark event logs on Zenodo' }
      ],
      keywords: ['Process Mining', 'Concept Drift', 'Event Log', 'Online Learning'],
      tags: ['Process mining', 'Online learning'],
      talk: { event: 'BPM 2026', session: 'Demos & Resources', place: 'Toronto, Canada' },
      topic: 'online', also: ['tools']
    },
    {
      id: 'C.8', year: 2026, type: 'conference',
      title: 'Bridging Accuracy and Interpretability in Business Process Simulation via Knowledge Distillation',
      short: 'Knowledge distillation for simulation',
      authors: ['Francesco Vinci', 'Massimiliano de Leoni'],
      venue: 'Business Process Management Forum', acronym: 'BPM 2026',
      series: 'LNBIP', volume: '599', pages: '290–306',
      publisher: 'Springer Nature Switzerland',
      dates: 'September 27 – October 2, 2026', place: 'Toronto, Canada',
      doi: '10.1007/978-3-032-37877-4_17',
      links: [
        { kind: 'pdf', url: 'files/papers/vinci2026bridging.pdf', title: 'Accepted manuscript (PDF)' },
        { kind: 'code', url: 'https://github.com/franvinci/distil-prosit' },
        { kind: 'archive', url: 'https://doi.org/10.5281/zenodo.20375680', title: 'Archived code release on Zenodo' }
      ],
      keywords: ['Business Process Simulation', 'Realism', 'Explainability', 'Machine and Deep Learning', 'Knowledge Distillation'],
      talk: { event: 'BPM 2026', session: 'BPM Forum', place: 'Toronto, Canada' },
      tags: ['Process simulation', 'Explainable AI', 'Machine learning'],
      topic: 'simulation'
    },
    {
      id: 'J.2', year: 2026, type: 'journal',
      title: 'Improving Organizational Processes in Healthcare through Simulation-Driven Resource Allocation: Methodology and Real-World Case Study',
      short: 'Resource allocation in healthcare',
      authors: ['Francesco Vinci', 'Davide Aloini', 'Elisabetta Benevento', 'Alessandro Stefanini', 'Francesca Zen', 'Massimiliano de Leoni'],
      venue: 'Artificial Intelligence in Medicine',
      volume: '176', article: '103391',
      publisher: 'Elsevier',
      doi: '10.1016/j.artmed.2026.103391',
      rank: ['JCR Q1', 'IF 7.8'],
      openAccess: true,
      links: [
        { kind: 'pdf', url: 'files/papers/vinci2026improving.pdf', title: 'Open access PDF (CC BY)' },
        { kind: 'data', url: 'https://doi.org/10.5281/zenodo.18785676', title: 'Synthetic event log and BPMN model on Zenodo' }
      ],
      keywords: ['Emergency Department', 'Process Improvement', 'Process Mining', 'Process Simulation'],
      tags: ['Process simulation', 'Process mining', 'Resource allocation', 'Process improvement'],
      talk: { event: 'BPM 2026', session: 'Journal First track', place: 'Toronto, Canada' },
      topic: 'prescriptive', also: ['simulation']
    },
    {
      id: 'C.7', year: 2025, bibYear: 2026, type: 'conference',
      title: 'ProSiT: A Tool for Interactive and Transparent Process Simulations',
      bibTitle: '{ProSiT}: A Tool for Interactive and Transparent Process Simulations',
      short: 'ProSiT, the simulation tool',
      authors: ['Francesco Vinci', 'Gyunam Park', 'Wil van der Aalst', 'Massimiliano de Leoni'],
      venue: 'Service-Oriented Computing – ICSOC 2025 Workshops',
      venueShort: 'ICSOC 2025 Workshops',
      series: 'LNCS', volume: '16442', pages: '91–96',
      publisher: 'Springer Nature Singapore',
      dates: 'December 1–4, 2025', place: 'Shenzhen, China',
      doi: '10.1007/978-981-92-1769-4_9',
      links: [
        { kind: 'pdf', url: 'files/papers/vinci2026prosit.pdf', title: 'Accepted manuscript (PDF)' },
        { kind: 'code', url: 'https://github.com/franvinci/prosit-tool' },
        { kind: 'video', url: 'https://www.youtube.com/watch?v=ZN7ajI9-2NI', title: 'Demo video on YouTube' }
      ],
      keywords: ['Business Process Simulation', 'Service Composition', 'Explainable Machine Learning', 'Graphical User Interface'],
      tags: ['Process simulation', 'Service composition', 'Explainable AI', 'Machine learning'],
      talk: { event: 'ICSOC 2025', session: 'Demos & Resources', place: 'Shenzhen, China' },
      topic: 'tools', also: ['simulation']
    },
    {
      id: 'C.6', year: 2025, bibYear: 2026, type: 'conference',
      title: 'Reliable and Configurable Process Simulations via Probabilistic White-Box Models',
      short: 'Probabilistic white-box models',
      authors: ['Francesco Vinci', 'Gyunam Park', 'Wil van der Aalst', 'Massimiliano de Leoni'],
      venue: 'Service-Oriented Computing', acronym: 'ICSOC 2025',
      series: 'LNCS', volume: '16321', pages: '337–352',
      publisher: 'Springer Nature Singapore',
      dates: 'December 1–4, 2025', place: 'Shenzhen, China',
      doi: '10.1007/978-981-95-5015-9_24',
      rank: ['CORE A'],
      links: [
        { kind: 'pdf', url: 'files/papers/vinci2026reliable.pdf', title: 'Accepted manuscript (PDF)' },
        { kind: 'code', url: 'https://github.com/franvinci/prosit' },
        { kind: 'pypi', url: 'https://pypi.org/project/prosit-pm/', title: 'pip install prosit-pm' }
      ],
      keywords: ['Business Process Simulation', 'Service Composition', 'Machine Learning', 'Explainable AI', 'Probabilistic Decision Trees'],
      talk: { event: 'ICSOC 2025', session: 'main conference', place: 'Shenzhen, China' },
      tags: ['Process simulation', 'Service composition', 'Machine learning', 'Explainable AI'],
      topic: 'simulation'
    },
    {
      id: 'C.5', year: 2025, type: 'conference',
      title: 'Leveraging Counterfactuals for Prescriptive Process Analytics',
      short: 'Counterfactuals for prescriptive analytics',
      authors: ['Ngoc-Diem Le', 'Alessandro Padella', 'Francesco Vinci', 'Massimiliano de Leoni'],
      venue: 'Business Process Management: Responsible BPM Forum, Process Technology Forum, Educators Forum', acronym: 'BPM 2025',
      series: 'LNBIP', volume: '565', pages: '200–215',
      publisher: 'Springer Nature Switzerland',
      dates: 'August 31 – September 5, 2025', place: 'Seville, Spain',
      doi: '10.1007/978-3-032-02936-2_15',
      links: [
        { kind: 'pdf', url: 'files/papers/le2025leveraging.pdf', title: 'Accepted manuscript (PDF)' }
      ],
      keywords: ['Process Mining', 'Resource Allocation', 'Process-aware Recommendation Systems', 'Counterfactual Generation', 'Process Improvement'],
      tags: ['Process mining', 'Resource allocation', 'Recommender systems', 'Process improvement'],
      topic: 'prescriptive'
    },
    {
      id: 'C.4', year: 2025, type: 'conference',
      title: 'Online Discovery of Simulation Models for Evolving Business Processes',
      short: 'Online discovery of simulation models',
      authors: ['Francesco Vinci', 'Gyunam Park', 'Wil van der Aalst', 'Massimiliano de Leoni'],
      venue: 'Business Process Management', acronym: 'BPM 2025',
      series: 'LNCS', volume: '16044', pages: '451–468',
      publisher: 'Springer Nature Switzerland',
      dates: 'August 31 – September 5, 2025', place: 'Seville, Spain',
      doi: '10.1007/978-3-032-02867-9_27',
      rank: ['CORE A'],
      links: [
        { kind: 'pdf', url: 'https://arxiv.org/pdf/2506.10049', title: 'Extended version on arXiv' },
        { kind: 'code', url: 'https://github.com/franvinci/ProcessSimulationTool' }
      ],
      keywords: ['Business Process Simulation', 'Streaming Process Mining', 'Incremental Process Discovery', 'Online Machine Learning'],
      tags: ['Process simulation', 'Process mining', 'Online learning', 'Machine learning'],
      talk: { event: 'BPM 2025', session: 'main conference', place: 'Seville, Spain' },
      topic: 'online', also: ['simulation']
    },
    {
      id: 'J.1', year: 2025, type: 'journal',
      title: 'Balancing Fitness and Precision in Process Model Repair: Framework Formalization, Assessment, and Benefits for Simulation',
      short: 'Fitness and precision in model repair',
      authors: ['Francesco Vinci', 'Massimiliano de Leoni'],
      venue: 'Process Science',
      volume: '2', issue: '1', article: '3', note: 'Best Process Science Conference Papers 2024 Collection',
      publisher: 'Springer Nature',
      doi: '10.1007/s44311-025-00007-7',
      openAccess: true,
      links: [
        { kind: 'pdf', url: 'https://link.springer.com/content/pdf/10.1007/s44311-025-00007-7.pdf' },
        { kind: 'code', url: 'https://github.com/franvinci/MLProcessModelRepair' }
      ],
      keywords: ['Process model repair', 'Business process simulation', 'Machine learning', 'Explainable AI'],
      tags: ['Process simulation', 'Process model repair', 'Machine learning', 'Explainable AI'],
      topic: 'repair', also: ['simulation']
    },
    {
      id: 'C.3', year: 2024, type: 'conference',
      title: 'Repairing Process Models Through Simulation and Explainable AI',
      bibTitle: 'Repairing Process Models Through Simulation and Explainable {AI}',
      short: 'Model repair via simulation and XAI',
      authors: ['Francesco Vinci', 'Massimiliano de Leoni'],
      venue: 'Business Process Management', acronym: 'BPM 2024',
      series: 'LNCS', volume: '14940', pages: '129–145',
      publisher: 'Springer Nature Switzerland',
      dates: 'September 1–6, 2024', place: 'Krakow, Poland',
      doi: '10.1007/978-3-031-70396-6_8',
      rank: ['CORE A'],
      links: [
        { kind: 'pdf', url: 'files/papers/vinci2024repairing.pdf', title: 'Accepted manuscript (PDF)' },
        { kind: 'pdf', url: 'https://zenodo.org/records/11521005/files/RepairProcessModelsSimulationsXAI_extended.pdf', label: 'Extended version', title: 'Extended version on Zenodo' },
        { kind: 'code', url: 'https://github.com/franvinci/MLProcessModelRepair' }
      ],
      keywords: ['Process-Model Repair', 'Business Process Simulation', 'Machine Learning', 'Explainable AI'],
      tags: ['Process simulation', 'Process model repair', 'Machine learning', 'Explainable AI'],
      talk: { event: 'BPM 2024', session: 'main conference', place: 'Krakow, Poland' },
      topic: 'repair', also: ['simulation']
    },
    {
      id: 'C.2', year: 2024, type: 'conference',
      title: 'Experience-Based Resource Allocation for Remaining Time Optimization',
      short: 'Experience-based resource allocation',
      authors: ['Alessandro Padella', 'Felix Mannhardt', 'Francesco Vinci', 'Massimiliano de Leoni', 'Irene Vanderfeesten'],
      venue: 'Business Process Management', acronym: 'BPM 2024',
      series: 'LNCS', volume: '14940', pages: '345–362',
      publisher: 'Springer Nature Switzerland',
      dates: 'September 1–6, 2024', place: 'Krakow, Poland',
      doi: '10.1007/978-3-031-70396-6_20',
      rank: ['CORE A'],
      links: [
        { kind: 'pdf', url: 'files/papers/padella2024experience.pdf', title: 'Accepted manuscript (PDF)' },
        { kind: 'code', url: 'https://github.com/Pado123/rbranch', title: 'Implementation of the method' },
        { kind: 'code', url: 'https://github.com/franvinci/RecsSysBPSEvaluator', label: 'Evaluation code', title: 'Simulation-based evaluation' }
      ],
      keywords: ['Process Prescriptive Analytics', 'Resource Allocation', 'Recommender Systems', 'Machine Learning', 'Workload Distribution'],
      tags: ['Resource allocation', 'Recommender systems', 'Machine learning'],
      topic: 'prescriptive'
    },
    {
      id: 'C.1', year: 2023, type: 'conference',
      title: 'Investigating the Influence of Data-Aware Process States on Activity Probabilities in Simulation Models: Does Accuracy Improve?',
      short: 'Data-aware states in simulation',
      authors: ['Massimiliano de Leoni', 'Francesco Vinci', 'Sander Leemans', 'Felix Mannhardt'],
      venue: 'Business Process Management', acronym: 'BPM 2023',
      series: 'LNCS', volume: '14159', pages: '129–145',
      publisher: 'Springer Nature Switzerland',
      dates: 'September 11–15, 2023', place: 'Utrecht, The Netherlands',
      doi: '10.1007/978-3-031-41620-0_8',
      rank: ['CORE A'],
      links: [
        { kind: 'pdf', url: 'files/papers/deleoni2023investigating.pdf', title: 'Accepted manuscript (PDF)' },
        { kind: 'code', url: 'https://github.com/franvinci/InfluenceofDataawareProcessStatesonActivityProbabilities' }
      ],
      keywords: ['Process Simulation', 'Stochastic Models', 'Branching Probabilities', 'Process Mining'],
      talk: { event: 'BPM 2023', session: 'main conference', place: 'Utrecht, The Netherlands' },
      tags: ['Process simulation', 'Process mining'],
      topic: 'simulation'
    }
  ]
};
