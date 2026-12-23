/* The one list of tools.

   The hub page renders cards from it, every tool page renders its own switcher
   from it, and the "related tool" links at the bottom of a tool come out of the
   same place. One array, so adding a tool is one edit and nothing anywhere else
   goes stale — the failure mode this replaces is a hub that quietly stops
   listing a tool that exists.

   `topic` lists the curriculum topics a tool belongs to, in curriculum.js's
   vocabulary, so a tool can point back at the lessons that teach it rather
   than floating free of the course.

   Two of these used to be ids that do not exist — 'conformations' and
   'sn1-sn2' were never topics, they were what the topics felt like they ought
   to be called — which nothing noticed because nothing read the field. Checked
   against curriculum.js now, and an array, because a tool that covers SN1 and
   SN2 and E1 and E2 was never going to fit in one.

   `terms` lists glossary ids (ochem/assets/glossary.json) for the tool's
   Keep going strip. build-tool-pages.mjs writes the strip, with each term's
   name, into the page, and tool-quiz.js links the term a question is about
   from it; a question can only name a term from this list. */
(function(){

  /* Line marks rather than emoji: they inherit currentColor, so they work in
     both themes and at any size, and they don't render as a different picture
     on every platform. Each is drawn in a 24x24 box. */
  var ICONS = {
    arrow:
      '<path d="M4 17c0-6 4-10 10-10h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M15 3.5 20 7l-5 3.5z" fill="currentColor"/>' +
      '<circle cx="4" cy="17" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/>',
    resonance:
      '<circle cx="6" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<circle cx="18" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M10 10h4M10 14h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    cube:
      '<path d="M12 3 20 7.5v9L12 21 4 16.5v-9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    chair:
      '<path d="M3 14h5l3-5 3 5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M8 14v4M16 14v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    flask:
      '<path d="M9 3v6L4 19a1.6 1.6 0 0 0 1.4 2h13.2A1.6 1.6 0 0 0 20 19l-5-10V3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M7.5 3h9M6.7 14h10.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    scale:
      '<path d="M12 4v16M5 8h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M5 8 2.5 14h5zM19 8l-2.5 6h5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M8.5 20h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    wave:
      '<path d="M2 16c2 0 2-8 4-8s2 5 4 5 2-9 4-9 2 12 4 12 2-4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    route:
      '<circle cx="5" cy="19" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<circle cx="19" cy="5" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M7.5 19H14a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    // A start, a step and a target: a route built one step at a time.
    steps:
      '<rect x="2.5" y="9" width="5" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<rect x="16.5" y="9" width="5" height="6" rx="1.5" fill="currentColor"/>' +
      '<path d="M8 12h2.5M13.5 12H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="12" cy="12" r="1.6" fill="currentColor"/>' +
      '<path d="M5 9V6.5h14V9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 3"/>'
  };

  var TOOLS = [
    {
      slug: 'arrow-pusher',
      name: 'Arrow Pusher',
      icon: ICONS.arrow,
      tagline: 'Draw a mechanism and watch what it makes.',
      blurb: 'Draw curved arrows on a molecule and see the product they make.',
      teaches: 'Curved arrows, formal charge, octets',
      topic: ['curved-arrows', 'sn2', 'formal-charge'],
      terms: ['curved-arrow', 'formal-charge', 'octet-rule'],
      studio: true,
      kit2: true,    // tools v2 (docs/tools-v2-arrow-pusher-brief.md)
      css: ['push-board']   // the shared electron pushing board (ochem/assets/push-board.js)
    },
    {
      slug: 'resonance',
      name: 'Resonance Explorer',
      icon: ICONS.resonance,
      tagline: 'Push electrons. See the forms and the real molecule.',
      blurb: 'Move electrons to find every resonance form of a molecule.',
      teaches: 'Delocalization, contributor weighting',
      topic: ['resonance', 'conjugate'],
      terms: ['resonance-structures', 'major-contributor', 'resonance-hybrid'],
      studio: true,
      kit2: true,    // tools v2 (docs/tools-v2-resonance-brief.md)
      css: ['push-board']   // the shared electron pushing board (ochem/assets/push-board.js)
    },
    {
      slug: 'viewer-3d',
      name: '3D Molecule Viewer',
      icon: ICONS.cube,
      tagline: 'Rotate it until the shape stops being abstract.',
      blurb: 'Turn a molecule in 3D and see its real shape and bond angles.',
      teaches: 'VSEPR, hybridization, stereochemistry',
      topic: ['molecular-geometry', 'hybridization', 'bonding'],
      terms: ['vsepr-theory', 'hybridization', 'wedge-and-dash-notation'],
      studio: true,
      kit2: true     // tools v2 (docs/tools-v2-viewer-3d-brief.md)
    },
    {
      slug: 'conformations',
      name: 'Conformation Lab',
      icon: ICONS.chair,
      tagline: 'Turn the bond. Watch the energy.',
      blurb: 'Turn a bond and watch the energy change, or flip a cyclohexane chair.',
      teaches: 'Torsional strain, A-values, chair flips',
      topic: ['conformational-analysis', 'newman', 'ring-flips'],
      terms: ['newman-projection', 'torsional-strain', 'gauche', 'a-value'],
      studio: true,
      kit2: true     // tools v2 (docs/tools-v2-standard.md): the page also loads the shared kit and the tool's own CSS
    },
    {
      slug: 'reaction-predictor',
      name: 'Reaction Predictor',
      icon: ICONS.flask,
      tagline: 'SN1, SN2, E1 or E2, and why, factor by factor.',
      blurb: 'Pick a substrate and a reagent and see whether it goes SN1, SN2, E1 or E2.',
      teaches: 'Substitution vs. elimination',
      topic: ['sn1', 'sn2', 'e1', 'e2'],
      terms: ['sn1-reaction', 'sn2-reaction', 'e1-reaction', 'e2-reaction'],
      studio: true,
      kit2: true,    // tools v2 (docs/tools-v2-reaction-predictor-brief.md)
      css: ['push-board']   // the shared board's look: balls, electrons, arrows, names (ochem/assets/push-board.js)
    },
    {
      slug: 'acid-base',
      name: 'Acid/Base Comparator',
      icon: ICONS.scale,
      tagline: 'Two structures. Which proton comes off first?',
      blurb: 'Find which acid gives up its proton more easily, and why.',
      teaches: 'pKa, conjugate base stability',
      topic: ['acidity-factors', 'pka', 'conjugate'],
      terms: ['pka', 'ario', 'conjugate-acid-base-pair', 'inductive-effect'],
      studio: true,
      kit2: true,    // tools v2 (docs/tools-v2-acid-base-brief.md)
      css: ['push-board']   // the ochem board's look: the wall, shadows, the charge red, the cause line colours
    },
    {
      slug: 'spectroscopy',
      name: 'Spectroscopy Lab',
      icon: ICONS.wave,
      tagline: 'Read the peaks, name the compound.',
      blurb: 'Read IR and ¹H NMR spectra peak by peak, then name the compound.',
      teaches: 'IR, ¹H NMR, degrees of unsaturation',
      topic: ['ir', 'h-nmr', 'mass-spec', 'naming-rings-unsaturation'],
      terms: ['wavenumber', 'fingerprint-region', 'chemical-shift', 'degree-of-unsaturation'],
      studio: true,
      kit2: true,    // tools v2 (docs/tools-v2-spectroscopy-brief.md)
      css: ['push-board']   // the ochem board's look: the wall, shadows, the cause line colours
    },
    {
      slug: 'reagent-roadmap',
      name: 'Reagent Roadmap',
      icon: ICONS.route,
      tagline: 'From any functional group to any other, with the reagents.',
      blurb: 'Find the reagents that turn one functional group into another.',
      teaches: 'Functional group interconversion, reagents, synthesis',
      topic: ['functional-group-interconversion', 'multistep-synthesis', 'retrosynthesis'],
      terms: ['functional-group-interconversion', 'retrosynthesis', 'synthon'],
      studio: true,
      kit2: true,    // tools v2 (docs/tools-v2-ochem-reagent-roadmap-brief.md)
      css: ['push-board']   // the ochem board's look: the wall, the shadows, the cause line colours
    },
    {
      slug: 'synthesis',
      name: 'Synthesis Trainer',
      icon: ICONS.steps,
      tagline: 'Plan the route, one step at a time.',
      blurb: 'Build a multistep synthesis step by step, forward or backward, and see why a dead end is one.',
      teaches: 'Multistep synthesis, retrosynthesis',
      topic: ['multistep-synthesis', 'retrosynthesis', 'functional-group-interconversion'],
      terms: ['multistep-synthesis', 'retrosynthesis', 'disconnection', 'functional-group-interconversion'],
      studio: true,
      kit2: true,    // tools v2 (docs/tools-v2-ochem-synthesis-brief.md)
      css: ['push-board']   // the ochem board's look: the wall, the shadows, the cause line colours
    }
  ];

  function bySlug(slug){
    for(var i=0;i<TOOLS.length;i++) if(TOOLS[i].slug === slug) return TOOLS[i];
    return null;
  }

  window.OchemTools = { ALL: TOOLS, bySlug: bySlug, ICONS: ICONS };
})();
