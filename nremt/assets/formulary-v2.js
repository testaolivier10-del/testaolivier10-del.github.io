/* Drug formulary, tools v2 Explore (docs/tools-v2-nremt-formulary-brief.md). One idea: one finding on the patient
   decides whether the drug goes in or is held. The patient lies on the stretcher (the course's drawn figure, from
   above), the monitor beside them, the drug in the EMT's gloved hand with its dose, route and authority, and a stamp
   that reads Give or Hold. The main control is the row of findings on the picture: tap one and it is drawn on the
   patient (a pressure on the monitor, a bottle on the tray, closed eyes, a wristband), the stamp turns over, and the
   cause line says why. "Give it" puts the drug in: the device goes to its site, the monitor and the patient change
   (what it does and its side effect). The jump kit at the foot of the picture swaps the drug (eight, EMT scope).
   Every fact is NremtFormularyGen.DRUG (formulary-gen.js), the same as "?" and Test yourself.

     NremtFormularyV2.build({ studio }) -> { stage, ref, shown(), hidden(), drug(id), setFinding(id) }
   window.__fx (sweeps): S(), G(), set({ drug, find, given }), busy()                                                    */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', PD = window.NremtPatientDraw, FG = window.NremtFigure, D = window.NremtFormularyGen;
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }

  /* ---- the scenes: one patient per drug, the findings that change the call ---------------------------------------- */
  var V = function(hr, sbp, dbp, spo2, rr, glu){ var v = { hr: hr, sbp: sbp, dbp: dbp, spo2: spo2, rr: rr }; if(glu != null) v.glu = glu; return v; };
  var SC = {
    oxygen: { fig: 'female-front', hair: ['#9A948E', true], top: '#7B9EC0', bot: '#C9D3DC', who: 'Woman, 70', what: 'pneumonia', vit: V(102, 132, 80, 89, 26), face: { eyes: 'open', sweat: 1 }, dev: 'o2',
      cause: ['SpO₂ 89%', 'hypoxia', 'Give, titrate to 94 to 98%'],
      give: { site: 'face', vit: V(96, 130, 78, 94, 22), act: 'Raises her oxygen', side: 'Dries the nose', cause: ['Cannula on', 'SpO₂ 89 → 94%', 'Side effect: dry nose'] },
      finds: [
        { id: 'calm', chip: 'SpO₂ 98%, calm', give: false, who: 'Woman, 70 · sore wrist', vit: V(84, 128, 78, 98, 16), face: { eyes: 'open' }, tag: 'No distress', cause: ['SpO₂ 98%, calm', 'no reason to give it', 'Hold'] },
        { id: 'co', chip: 'Furnace fumes', give: true, who: 'Woman, 70 · headache, nausea', vit: V(96, 130, 80, 99, 20), face: { eyes: 'open' }, prop: 'furnace', tag: 'CO: SpO₂ reads falsely high', dose: 'Non-rebreather, 15 L/min',
          cause: ['Carbon monoxide', 'SpO₂ reads falsely high', 'Give, high flow'], gv: { vit: V(92, 128, 78, 99, 18), cause: ['Non-rebreather on', 'high flow whatever SpO₂ reads', 'Transport'] } },
        { id: 'copd', chip: 'Known COPD', give: true, who: 'Woman, 70 · COPD', tag: 'COPD: lower target', dose: 'Titrate to 88 to 92%', vit: V(100, 134, 82, 86, 26),
          cause: ['Known COPD', 'lower target', 'Give, titrate to 88 to 92%'], gv: { vit: V(94, 132, 80, 90, 22), cause: ['Cannula on', 'SpO₂ 86 → 90%', 'Inside 88 to 92%'] } } ] },
    aspirin: { fig: 'adult-front', hair: ['#4A3A2E', false], top: '#5F7F6E', bot: '#3E4F66', who: 'Man, 58', what: 'chest pain', vit: V(96, 138, 88, 97, 18), face: { eyes: 'open', sweat: 1, pale: 1 }, dev: 'asa',
      cause: ['Cardiac chest pain', 'swallows, no allergy', 'Give 162 to 325 mg'],
      give: { site: 'mouth', act: 'Stops the clot growing', side: 'Upset stomach', cause: ['4 × 81 mg chewed', 'clot stops growing', 'Side effect: upset stomach'] },
      finds: [
        { id: 'allergy', chip: 'Aspirin allergy', give: false, prop: 'band', tag: 'Allergy band: aspirin', cause: ['Aspirin allergy', 'contraindicated', 'Hold'] },
        { id: 'gi', chip: 'Coffee ground vomit', give: false, prop: 'basin', tag: 'Coffee ground vomit', cause: ['Coffee ground vomit', 'bleeding in the gut', 'Hold'] },
        { id: 'young', chip: 'Age 15', give: false, who: 'Boy, 15', tag: 'Age 15', cause: ['Age 15', 'risk of Reye’s syndrome', 'Hold'] },
        { id: 'swallow', chip: 'Can’t swallow', give: false, face: { eyes: 'closed', sweat: 1, pale: 1 }, tag: 'Responds to pain only', cause: ['Can’t swallow safely', 'nothing by mouth', 'Hold'] },
        { id: 'daily', chip: 'Took 81 mg today', give: true, prop: 'bottle81', tag: 'Daily 81 mg taken', cause: ['81 mg this morning', 'not a treatment dose', 'Give, per protocol'] } ] },
    nitro: { fig: 'adult-front', hair: ['#6A6A6A', false], top: '#8C5A4A', bot: '#3E4F66', who: 'Man, 64', what: 'chest pain', vit: V(84, 148, 90, 97, 18), face: { eyes: 'open', sweat: 1 }, dev: 'ntg', devTag: 'His own',
      cause: ['His own nitro', 'BP 148, no ED drug', 'Assist 0.4 mg'],
      give: { site: 'mouth', vit: V(90, 134, 84, 97, 18), act: 'Widens the veins', side: 'Headache, lower BP', cause: ['0.4 mg under the tongue', 'BP 148 → 134', 'Side effect: headache'] },
      finds: [
        { id: 'bp', chip: 'BP 86/58', give: false, vit: V(92, 86, 58, 96, 20), face: { eyes: 'open', sweat: 1, pale: 1 }, tag: 'Systolic under 100', cause: ['BP 86/58', 'below the floor', 'Hold'] },
        { id: 'pde5', chip: 'Sildenafil last night', give: false, prop: 'sild', tag: 'Sildenafil 12 h ago', cause: ['Sildenafil 12 h ago', 'pressure can crash', 'Hold'] },
        { id: 'max', chip: '3 doses taken', give: false, devTag: '3 of 3 taken', tag: 'Three tablets taken', cause: ['3 doses taken', 'maximum reached', 'Hold'] },
        { id: 'notown', chip: 'Wife’s nitro', give: false, devTag: 'Rx: his wife', tag: 'Prescribed to his wife', cause: ['His wife’s nitro', 'assist only his own', 'Hold'] },
        { id: 'head', chip: 'Head injury', give: false, prop: 'bruise', tag: 'Head injury', cause: ['Head injury', 'contraindicated', 'Hold'] } ] },
    glucose: { fig: 'adult-front', hair: ['#2F2A26', false], top: '#C49A3A', bot: '#4A4A52', who: 'Man, 45', what: 'diabetic, confused', vit: V(104, 128, 80, 98, 18, 48), face: { eyes: 'open', sweat: 1, pale: 1 }, dev: 'glu',
      cause: ['Glucose 48, confused', 'swallows on command', 'Give one tube'],
      give: { site: 'cheek', vit: V(92, 126, 80, 98, 16, 96), face: { eyes: 'open' }, act: 'Sugar rises in minutes', side: 'Reassess often', cause: ['One tube, cheek and gum', 'minutes later 48 → 96', 'Reassess'] },
      finds: [
        { id: 'unresp', chip: 'Responds to pain', give: false, face: { eyes: 'closed', sweat: 1, pale: 1 }, tag: 'No swallow on command', cause: ['Responds only to pain', 'can’t swallow safely', 'Hold'] },
        { id: 'drowsy', chip: 'Drowsy mid dose', give: false, face: { eyes: 'half', sweat: 1, pale: 1 }, tag: 'Drifting off', cause: ['Drowsy while you give it', 'stop, protect the airway', 'Hold'] } ] },
    epi: { fig: 'female-front', hair: ['#3B2A20', true], top: '#B65A7A', bot: '#3E4F66', who: 'Woman, 34', what: 'ate peanuts', vit: V(118, 96, 60, 93, 26), face: { eyes: 'open', sweat: 1, hives: 1, swell: 1 }, dev: 'epi',
      cause: ['Hives and a tight throat', 'two body systems', 'Give 0.3 mg'],
      give: { site: 'thigh', vit: V(132, 118, 72, 96, 22), face: { eyes: 'open', hives: 1 }, act: 'Opens airway, raises BP', side: 'Fast heart, shaky', cause: ['0.3 mg, lateral thigh', 'BP 96 → 118', 'Side effect: HR 118 → 132'] },
      finds: [
        { id: 'skin', chip: 'Hives only', give: false, vit: V(96, 124, 78, 98, 16), face: { eyes: 'open', hives: 1 }, tag: 'Breathing easy, voice normal', cause: ['Hives only', 'allergic reaction, not anaphylaxis', 'Hold, reassess'] },
        { id: 'heart', chip: 'Age 72, heart disease', give: true, who: 'Woman, 72 · heart disease', hair: ['#B9B3AC', true], tag: 'A caution, not a reason', cause: ['Heart disease', 'a caution only', 'Give 0.3 mg'] },
        { id: 'child', chip: 'Child, 20 kg', give: true, fig: 'child-front', who: 'Girl, 6 · 20 kg', hair: ['#6B4A2E', true], top: '#E08A3C', vit: V(138, 86, 54, 93, 32), dose: '0.15 mg, lateral thigh', tag: 'Under 30 kg: 0.15 mg',
          cause: ['Child, 20 kg', 'under about 30 kg', 'Give 0.15 mg'], gv: { vit: V(150, 98, 60, 96, 26), cause: ['0.15 mg, lateral thigh', 'BP 86 → 98', 'Side effect: HR 138 → 150'] } } ] },
    naloxone: { fig: 'adult-front', hair: ['#2B2B2B', false], top: '#555A60', bot: '#2E3B52', who: 'Man, 30', what: 'needle nearby', vit: V(58, 108, 68, 82, 4), face: { eyes: 'closed', pin: 1, blue: 1 }, bvm: 1, dev: 'nal',
      cause: ['RR 4, pinpoint pupils', 'ventilate first', 'Give 4 mg in the nose'],
      give: { site: 'nose', vit: V(96, 128, 80, 95, 14), face: { eyes: 'open' }, act: 'Reverses the opioid', side: 'Withdrawal, agitated', cause: ['4 mg into one nostril', 'RR 4 → 14', 'Side effect: withdrawal'] },
      finds: [
        { id: 'breathing', chip: 'Breathing 16', give: false, vit: V(76, 122, 78, 97, 16), face: { eyes: 'half', pin: 1 }, bvm: 0, tag: 'Drowsy but talking', cause: ['Breathing 16, talking', 'the indication is breathing', 'Hold'] },
        { id: 'nose', chip: 'Bloody nose', give: true, prop: 'nosebleed', bvm: 0, dev: 'nalai', dose: 'IM auto-injector, if carried', tag: 'Nose lining damaged', cause: ['Bloody nose', 'spray may not absorb', 'Ventilate; IM if carried'],
          gv: { site: 'thigh', cause: ['Auto-injector, thigh', 'RR 4 → 14', 'Side effect: withdrawal'] } } ] },
    albuterol: { fig: 'female-front', hair: ['#5A3B2A', true], top: '#4F7FB5', bot: '#3E4F66', who: 'Woman, 24', what: 'asthma, wheezing', vit: V(108, 126, 78, 93, 26), face: { eyes: 'open', sweat: 1 }, dev: 'alb', devTag: 'Her own',
      cause: ['Wheezing, her own inhaler', 'follows instructions', 'Assist 2 puffs'],
      give: { site: 'mouth', vit: V(118, 126, 78, 96, 20), act: 'Opens the small airways', side: 'Fast heart, jittery', cause: ['2 puffs with a spacer', 'SpO₂ 93 → 96%', 'Side effect: HR 108 → 118'] },
      finds: [
        { id: 'notown', chip: 'Friend’s inhaler', give: false, devTag: 'Rx: a friend', tag: 'Not prescribed to her', cause: ['A friend’s inhaler', 'not prescribed to her', 'Hold'] },
        { id: 'tired', chip: 'Too tired', give: false, vit: V(124, 122, 76, 88, 30), face: { eyes: 'half', sweat: 1 }, tag: 'One word at a time', cause: ['Can’t follow the steps', 'can’t use an inhaler', 'Hold, support breathing'] },
        { id: 'maint', chip: 'Only Advair', give: false, dev: 'adv', dose: 'Advair, daily use', tag: 'Daily maintenance inhaler', cause: ['Only a daily inhaler', 'not for an attack', 'Hold'] } ] },
    charcoal: { fig: 'adult-front', hair: ['#7A5A3A', false], top: '#3E6E62', bot: '#3E4F66', who: 'Man, 40', what: 'swallowed pills', vit: V(92, 132, 84, 98, 16), face: { eyes: 'open' }, dev: 'char', prop0: 'radio', tag0: 'Order: give charcoal',
      cause: ['Pills 30 min ago', 'alert, ordered', 'Give as ordered'],
      give: { site: 'mouth', act: 'Binds pills in the gut', side: 'Black stools, vomiting', cause: ['Drinks it', 'binds the poison', 'Side effect: black stools'] },
      finds: [
        { id: 'ams', chip: 'Drowsy', give: false, face: { eyes: 'half' }, tag: 'Slurring, drifting off', cause: ['Drowsy', 'airway at risk', 'Hold'] },
        { id: 'caustic', chip: 'Drain cleaner', give: false, prop: 'drain', tag: 'Swallowed an alkali', cause: ['Drain cleaner', 'acid or alkali', 'Hold'] },
        { id: 'refuse', chip: 'Refuses', give: false, tag: 'Pushes the cup away', cause: ['Refuses', 'never force it', 'Hold'] },
        { id: 'noorder', chip: 'No order yet', give: false, tag0: 'No order yet', cause: ['No order', 'charcoal needs an order', 'Hold'] } ] }
  };
  var ORDER = D.ORDER;

  /* ---- the drawn things --------------------------------------------------------------------------------------------- */
  // devices, about 110 x 70 local px about (0, 0)
  var DEV = {
    asa: '<rect class="fx2-dv-w" x="-24" y="-34" width="48" height="62" rx="8"/><rect class="fx2-dv-cap" x="-27" y="-46" width="54" height="16" rx="4"/><rect class="fx2-dv-lab" x="-20" y="-16" width="40" height="28" rx="3"/><circle class="fx2-dv-tab" cx="40" cy="16" r="9"/><circle class="fx2-dv-tab" cx="52" cy="26" r="9"/>',
    ntg: '<rect class="fx2-dv-amb" x="-18" y="-30" width="36" height="56" rx="6"/><rect class="fx2-dv-w" x="-20" y="-42" width="40" height="14" rx="4"/><rect class="fx2-dv-lab" x="-14" y="-12" width="28" height="22" rx="3"/><circle class="fx2-dv-tab" cx="34" cy="18" r="6"/>',
    glu: '<path class="fx2-dv-or" d="M-46 -16L30 -20Q40 -20 40 -10L40 10Q40 20 30 20L-46 16Z"/><rect class="fx2-dv-w" x="40" y="-9" width="18" height="18" rx="3"/><path class="fx2-dv-ln" d="M-30 -8H20M-30 0H22M-30 8H18"/>',
    epi: '<rect class="fx2-dv-yl" x="-52" y="-11" width="92" height="22" rx="11"/><rect class="fx2-dv-bl" x="-60" y="-9" width="18" height="18" rx="5"/><rect class="fx2-dv-tip" x="38" y="-8" width="20" height="16" rx="5"/><rect class="fx2-dv-lab" x="-34" y="-6" width="44" height="12" rx="3"/>',
    nal: '<rect class="fx2-dv-w" x="-13" y="-8" width="26" height="40" rx="6"/><path class="fx2-dv-w" d="M-7 -8L-5 -40Q0 -46 5 -40L7 -8Z"/><rect class="fx2-dv-gr" x="-30" y="-12" width="60" height="9" rx="4"/>',
    nalai: '<rect class="fx2-dv-gy" x="-52" y="-11" width="92" height="22" rx="11"/><rect class="fx2-dv-bl" x="-60" y="-9" width="18" height="18" rx="5"/><rect class="fx2-dv-tip" x="38" y="-8" width="20" height="16" rx="5"/>',
    alb: '<rect class="fx2-dv-can" x="-30" y="-46" width="20" height="44" rx="5"/><path class="fx2-dv-boot" d="M-36 -14H-4V14H14V28H-36Z"/><rect class="fx2-dv-sp" x="14" y="4" width="48" height="34" rx="16"/>',
    adv: '<circle class="fx2-dv-pu" cx="0" cy="0" r="30"/><circle class="fx2-dv-pu2" cx="0" cy="0" r="18"/><rect class="fx2-dv-pu" x="24" y="-9" width="22" height="18" rx="5"/>',
    char: '<rect class="fx2-dv-bk" x="-40" y="-36" width="38" height="66" rx="8"/><rect class="fx2-dv-w" x="-36" y="-46" width="30" height="12" rx="3"/><path class="fx2-dv-cup" d="M8 -14H46L42 28H12Z"/><path class="fx2-dv-bk" d="M10 -6H44L41 24H13Z"/>',
    o2: '<rect class="fx2-dv-gn" x="-18" y="-46" width="36" height="92" rx="16"/><rect class="fx2-dv-reg" x="-12" y="-62" width="24" height="20" rx="4"/><circle class="fx2-dv-gauge" cx="0" cy="-54" r="7"/><path class="fx2-dv-tube" d="M12 -56C40 -60 60 -30 54 6"/>'
  };
  // props on the tray (about 70 x 60 local px)
  var PROP = {
    sild: '<rect class="fx2-pr-b" x="-16" y="-24" width="32" height="44" rx="6"/><rect class="fx2-pr-bc" x="-18" y="-34" width="36" height="12" rx="3"/><rect class="fx2-pr-bl" x="-11" y="-12" width="22" height="18" rx="2"/>',
    bottle81: '<rect class="fx2-dv-w" x="-16" y="-24" width="32" height="44" rx="6"/><rect class="fx2-pr-or" x="-18" y="-34" width="36" height="12" rx="3"/><rect class="fx2-pr-bl" x="-11" y="-12" width="22" height="18" rx="2"/>',
    furnace: '<rect class="fx2-pr-fu" x="-30" y="-30" width="60" height="58" rx="4"/><path class="fx2-pr-fl" d="M-12 18Q-16 4 -6 -4Q-4 6 2 2Q0 -10 8 -16Q16 0 12 18Z"/><path class="fx2-pr-fume" d="M-10 -34q-8 -10 0 -20t0 -20M10 -34q-8 -10 0 -20t0 -20"/>',
    drain: '<path class="fx2-pr-dr" d="M-18 -24H10L18 -12V26H-18Z"/><rect class="fx2-pr-drc" x="-12" y="-36" width="16" height="14" rx="3"/><path class="fx2-pr-wa" d="M-12 0H12M-12 8H12"/>',
    radio: '<rect class="fx2-pr-ra" x="-16" y="-30" width="32" height="58" rx="6"/><rect class="fx2-pr-ras" x="-10" y="-20" width="20" height="14" rx="2"/><path class="fx2-pr-ant" d="M8 -30V-46"/><circle class="fx2-pr-rk" cx="0" cy="10" r="6"/>'
  };

  function build(o){
    var K = window.LevlKit2, studio = o && o.studio;
    var St = { drug: 'nitro', find: null, given: false, tried: {}, cued: false, shown: null, took: {} };
    ORDER.forEach(function(d){ St.tried[d] = {}; });

    var stage = el('div', 'fx2');
    var head = K.head({ purpose: 'Add a finding. See if it stops the drug.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var box = el('div', 'fx2-scene'); box.id = 'fx2-scene';
    box.innerHTML = '<svg class="fx2-svg" role="img" aria-label="" xmlns="' + NS + '" data-ls-text="keep"><defs>' + FG.defs() + '</defs><g class="fx2-bg"></g><g class="fx2-fig"></g><g class="fx2-ov"></g></svg>' +
      '<div class="fx2-finds" role="group" aria-label="Findings: tap one to add it to the patient"></div>' +
      '<button type="button" class="fx2-give" hidden>Give it</button>' +
      '<div class="fx2-kit" role="radiogroup" aria-label="The drug in your hand"></div>';
    stage.appendChild(box);
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.fx2-bg'), gFig = svg.querySelector('.fx2-fig'), gOv = svg.querySelector('.fx2-ov');
    var finds = box.querySelector('.fx2-finds'), kit = box.querySelector('.fx2-kit'), giveB = box.querySelector('.fx2-give');
    var layer = K.layer(box);
    var cause = K.cause({ label: 'Why give or hold' });
    var lines = el('div', 'fx2-lines'); lines.appendChild(cause.el); stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    var G = null, timers = [], token = 0, tweenId = 0, busy = 0;
    function reduced(){ return K.reduced(); }
    function later(ms, fn){ var my = token; busy++; timers.push(setTimeout(function(){ busy--; if(my === token) fn(); }, reduced() ? Math.min(ms, 60) : ms)); }
    function stopAll(){ token++; timers.forEach(clearTimeout); timers = []; busy = 0; if(tweenId){ cancelAnimationFrame(tweenId); tweenId = 0; } }

    /* ---- the kit (drug picker) ---- */
    kit.innerHTML = ORDER.map(function(d){
      var icon = { oxygen: 'o2', aspirin: 'asa', nitro: 'ntg', glucose: 'glu', epi: 'epi', naloxone: 'nal', albuterol: 'alb', charcoal: 'char' }[d];
      return '<button type="button" class="fx2-drug" role="radio" data-d="' + d + '" aria-checked="false"><svg viewBox="-64 -64 128 128" aria-hidden="true"><g class="fx2-dev">' + DEV[icon] + '</g></svg><span>' + esc(D.DRUG[d].short) + '</span></button>';
    }).join('');
    kit.addEventListener('click', function(e){ var b = e.target.closest('.fx2-drug'); if(b) setDrug(b.dataset.d, true); });
    kit.addEventListener('keydown', function(e){
      var bs = [].slice.call(kit.querySelectorAll('.fx2-drug')), i = bs.indexOf(document.activeElement); if(i < 0) return;
      var j = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : null; if(j == null) return;
      e.preventDefault(); j = (j + bs.length) % bs.length; bs[j].focus(); setDrug(bs[j].dataset.d, true);
    });
    finds.addEventListener('click', function(e){ var b = e.target.closest('.fx2-find'); if(b) setFind(b.dataset.f === St.find ? null : b.dataset.f, true); });
    giveB.addEventListener('click', function(){ if(St.given) setFind(St.find, true, true); else giveIt(); });

    function S(){ return SC[St.drug]; }
    function F(){ var s = S(); return St.find ? s.finds.filter(function(x){ return x.id === St.find; })[0] : null; }
    /* what the patient is now: the scene with the finding laid over it, and the drug's effect when given */
    function now(given){
      var s = S(), f = F(), x = { fig: s.fig, hair: s.hair, top: s.top, bot: s.bot, who: s.who, vit: s.vit, face: s.face, dev: s.dev, devTag: s.devTag, dose: D.DRUG[St.drug].dose, give: true,
        cause: s.cause, bvm: !!s.bvm, prop: null, tag: null, prop0: s.prop0, tag0: s.tag0, site: s.give.site };
      if(f){ ['fig', 'hair', 'top', 'who', 'vit', 'face', 'dev', 'devTag', 'dose', 'cause', 'prop', 'tag', 'tag0'].forEach(function(k){ if(f[k] != null) x[k] = f[k]; }); x.give = f.give; if(f.bvm != null) x.bvm = !!f.bvm; }
      if(f && f.id === 'child'){ x.dose = D.DRUG.epi.doseChild; }
      if(given && x.give){
        var g = s.give, gv = f && f.gv || {};
        x.vit = gv.vit || g.vit || x.vit; x.face = g.face || x.face; x.cause = gv.cause || g.cause; x.site = gv.site || g.site; x.bvm = false; x.act = g.act; x.side = g.side;
        if(f && f.id === 'child'){ x.face = { eyes: 'open', hives: 1 }; }
      }
      return x;
    }

    /* ---- layout: stage px ---- */
    function layout(){
      var W = box.clientWidth, H = box.clientHeight;
      if(!W || !H) return null;
      var wide = W >= 700, fH = finds.offsetHeight + 16, kH = kit.offsetHeight + 14;
      var top = fH, bot = H - kH, colW = wide ? Math.min(W * 0.46, 540) : W * 0.52;
      // the patient, head to mid thigh (image y -30 to 860)
      var fw = 530, fh = 890, k = Math.min((bot - top - 8) / fh, (colW - 12) / fw);
      var cx = colW / 2 + (wide ? 8 : 2), cy = top + (bot - top) / 2;
      var rx = colW + (wide ? 24 : 8), rw = W - rx - (wide ? 20 : 8);
      return { W: W, H: H, wide: wide, top: top, bot: bot, colW: colW, k: k, cx: cx, cy: cy, rx: rx, rw: rw, fs: wide ? (W >= 1200 ? 16 : 15) : 12.5 };
    }
    function toStage(M, x, y){ return [G.cx + (x - M.w / 2) * G.k, G.cy + (y - 415) * G.k]; }

    /* ---- draw everything for this drug (findings drawn hidden, shown by state) ---- */
    var Fx = null; // { M, pts }
    function draw(){
      var g = layout(); if(!g) return; G = g;
      box.classList.toggle('is-wide', G.wide);
      svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
      var x = now(St.given);
      // the floor and the stretcher
      var colH = G.bot - G.top;
      gBg.innerHTML = '<rect class="fx2-floor" x="0" y="0" width="' + G.W + '" height="' + G.H + '"/>' +
        '<rect class="fx2-cot" x="' + f1(G.cx - 300 * G.k) + '" y="' + f1(G.top - 6) + '" width="' + f1(600 * G.k) + '" height="' + f1(colH + 12) + '" rx="' + f1(30 * G.k) + '"/>' +
        '<rect class="fx2-mat" x="' + f1(G.cx - 280 * G.k) + '" y="' + f1(G.top + 4) + '" width="' + f1(560 * G.k) + '" height="' + f1(colH - 8) + '" rx="' + f1(24 * G.k) + '"/>' +
        '<rect class="fx2-tray" x="' + f1(G.rx - 8) + '" y="' + f1(G.top - 6) + '" width="' + f1(G.rw + 16) + '" height="' + f1(colH + 12) + '" rx="14"/>';
      var fg = FG.fig(x.fig);
      if(!fg){ gFig.innerHTML = ''; gOv.innerHTML = ''; if(!St.loading){ St.loading = 1; FG.load(function(){ St.loading = 0; if(FG.fig(now(St.given).fig)) draw(); }); } return; }
      var r = FG.svg('fx2', x.fig, { top: x.top, bot: x.bot, hair: x.hair, over: overPatient(FG.measure(fg, /child/.test(x.fig))) });
      Fx = { M: r.M };
      // the patient stays on the stretcher: clipped to the mattress, and a sheet over the legs above the kit
      var mx = G.cx - 280 * G.k, mw2 = 560 * G.k, sheetY = G.cy + (560 - 415) * G.k;
      gFig.innerHTML = '<defs><clipPath id="fx2-cotclip"><rect x="' + f1(mx - 40 * G.k) + '" y="' + f1(G.top) + '" width="' + f1(mw2 + 80 * G.k) + '" height="' + f1(G.bot - G.top - 2) + '" rx="' + f1(24 * G.k) + '"/></clipPath></defs>' +
        '<g clip-path="url(#fx2-cotclip)"><g class="fx2-pt" transform="translate(' + f1(G.cx) + ' ' + f1(G.cy) + ') scale(' + G.k.toFixed(4) + ') translate(' + f1(-r.M.w / 2) + ' -415)">' + r.svg + '</g>' +
        '<path class="fx2-sheet" d="M' + f1(mx) + ' ' + f1(sheetY) + 'Q' + f1(mx + mw2 / 2) + ' ' + f1(sheetY - 14 * G.k) + ' ' + f1(mx + mw2) + ' ' + f1(sheetY) + 'L' + f1(mx + mw2) + ' ' + f1(G.bot) + 'L' + f1(mx) + ' ' + f1(G.bot) + 'Z"/>' +
        '<path class="fx2-fold" d="M' + f1(mx + mw2 * 0.3) + ' ' + f1(sheetY + 20 * G.k) + 'q' + f1(10 * G.k) + ' ' + f1(80 * G.k) + ' ' + f1(-6 * G.k) + ' ' + f1(200 * G.k) + 'M' + f1(mx + mw2 * 0.68) + ' ' + f1(sheetY + 30 * G.k) + 'q' + f1(-12 * G.k) + ' ' + f1(90 * G.k) + ' ' + f1(4 * G.k) + ' ' + f1(220 * G.k) + '"/></g>';
      drawOverlay(x);
      paint(x, false);
      if(cue) cue.place();
    }
    // what lies on the patient: the band, the bruise, the basin, blood at the nose, the BVM, the cannula, the mask
    function overPatient(M){
      var s = M.r / 44.3, h = [];
      h.push('<g class="fx2-on" data-on="band"><rect class="fx2-band" x="' + f1(M.armRx - 22) + '" y="' + f1(M.wrist - 18) + '" width="44" height="20" rx="6"/><rect class="fx2-band-t" x="' + f1(M.armRx - 12) + '" y="' + f1(M.wrist - 14) + '" width="24" height="12" rx="2"/></g>');
      h.push('<g class="fx2-on" data-on="bruise"><ellipse class="fx2-bruise" cx="' + f1(M.hx + M.r * 0.35) + '" cy="' + f1(M.eyeY - M.r * 0.62) + '" rx="' + f1(M.r * 0.34) + '" ry="' + f1(M.r * 0.2) + '"/><path class="fx2-cut" d="M' + f1(M.hx + M.r * 0.18) + ' ' + f1(M.eyeY - M.r * 0.64) + 'l' + f1(M.r * 0.34) + ' ' + f1(M.r * 0.06) + '"/></g>');
      h.push('<g class="fx2-on" data-on="basin"><path class="fx2-basin" d="M' + f1(M.hx + M.r * 1.5) + ' ' + f1(M.notch - M.r * 0.4) + 'q' + f1(M.r * 1.4) + ' ' + f1(-M.r * 1.0) + ' ' + f1(M.r * 2.6) + ' 0q' + f1(-M.r * 1.2) + ' ' + f1(M.r * 1.5) + ' ' + f1(-M.r * 2.6) + ' 0z"/><ellipse class="fx2-grounds" cx="' + f1(M.hx + M.r * 2.8) + '" cy="' + f1(M.notch - M.r * 0.35) + '" rx="' + f1(M.r * 0.8) + '" ry="' + f1(M.r * 0.35) + '"/></g>');
      h.push('<g class="fx2-on" data-on="nosebleed"><path class="fx2-blood" d="M' + f1(M.hx - 5 * s) + ' ' + f1(M.noseY + 5 * s) + 'C' + f1(M.hx - 9 * s) + ' ' + f1(M.noseY + 14 * s) + ' ' + f1(M.hx - 4 * s) + ' ' + f1(M.mouthY - 2 * s) + ' ' + f1(M.hx - 8 * s) + ' ' + f1(M.mouthY + 8 * s) + 'L' + f1(M.hx - 2 * s) + ' ' + f1(M.mouthY + 8 * s) + 'C' + f1(M.hx) + ' ' + f1(M.mouthY - 4 * s) + ' ' + f1(M.hx - 2 * s) + ' ' + f1(M.noseY + 12 * s) + ' ' + f1(M.hx - 1 * s) + ' ' + f1(M.noseY + 5 * s) + 'Z"/>' +
        '<path class="fx2-blood" d="M' + f1(M.hx + 4 * s) + ' ' + f1(M.noseY + 5 * s) + 'C' + f1(M.hx + 8 * s) + ' ' + f1(M.noseY + 12 * s) + ' ' + f1(M.hx + 5 * s) + ' ' + f1(M.noseY + 18 * s) + ' ' + f1(M.hx + 7 * s) + ' ' + f1(M.mouthY - 4 * s) + 'L' + f1(M.hx + 2 * s) + ' ' + f1(M.mouthY - 5 * s) + 'C' + f1(M.hx + 2 * s) + ' ' + f1(M.noseY + 14 * s) + ' ' + f1(M.hx + 1 * s) + ' ' + f1(M.noseY + 10 * s) + ' ' + f1(M.hx + 1 * s) + ' ' + f1(M.noseY + 5 * s) + 'Z"/>' +
        '<ellipse class="fx2-crust" cx="' + f1(M.hx - 4 * s) + '" cy="' + f1(M.noseY + 4 * s) + '" rx="' + f1(4 * s) + '" ry="' + f1(2.4 * s) + '"/><ellipse class="fx2-crust" cx="' + f1(M.hx + 4 * s) + '" cy="' + f1(M.noseY + 4 * s) + '" rx="' + f1(4 * s) + '" ry="' + f1(2.4 * s) + '"/></g>');
      h.push('<g class="fx2-on" data-on="bvm">' + PD.bvm('ef-', M.hx, M.mouthY + 2 * s, s) + '</g>');
      h.push('<g class="fx2-on" data-on="cannula"><path class="fx2-tubing" d="M' + f1(M.hx - M.r * 1.1) + ' ' + f1(M.chin + M.r * 0.6) + 'Q' + f1(M.hx - M.r * 0.9) + ' ' + f1(M.noseY + 8 * s) + ' ' + f1(M.hx - 5 * s) + ' ' + f1(M.noseY + 6 * s) + 'M' + f1(M.hx + M.r * 1.1) + ' ' + f1(M.chin + M.r * 0.6) + 'Q' + f1(M.hx + M.r * 0.9) + ' ' + f1(M.noseY + 8 * s) + ' ' + f1(M.hx + 5 * s) + ' ' + f1(M.noseY + 6 * s) + '"/><path class="fx2-prong" d="M' + f1(M.hx - 6 * s) + ' ' + f1(M.noseY + 7 * s) + 'h' + f1(12 * s) + '"/></g>');
      h.push('<g class="fx2-on" data-on="nrb"><ellipse class="fx2-nrb" cx="' + f1(M.hx) + '" cy="' + f1(M.mouthY - 4 * s) + '" rx="' + f1(30 * s) + '" ry="' + f1(36 * s) + '"/><ellipse class="fx2-nrb-bag" cx="' + f1(M.hx) + '" cy="' + f1(M.chin + M.r * 1.4) + '" rx="' + f1(M.r * 0.75) + '" ry="' + f1(M.r * 0.95) + '"/></g>');
      return h.join('');
    }
    // the overlay in stage px: monitor, tray (prop and tag), device with hand, caption and stamp, the who chip
    function drawOverlay(x){
      var h = [], fs = G.fs, rx = G.rx, rw = G.rw;
      // the monitor
      var mh = G.wide ? 150 : (x.vit.glu != null ? 140 : 118), my = G.top, mw = G.wide ? Math.min(rw, 420) : rw;
      St.mon = { x: rx, y: my, w: mw, h: mh };
      h.push('<g class="fx2-mon"><rect class="fx2-mon-b" x="' + f1(rx) + '" y="' + f1(my) + '" width="' + f1(mw) + '" height="' + mh + '" rx="12"/>');
      var cells = x.vit.glu != null ? ['hr', 'bp', 'spo2', 'rr', 'glu'] : ['hr', 'bp', 'spo2', 'rr'];
      var cols = cells.length > 4 && G.wide ? 3 : 2, cw = (mw - 16) / cols, rows = Math.ceil(cells.length / cols), rh = (mh - 12) / rows;
      var lfs = Math.max(11.5, fs * 0.8);
      cells.forEach(function(c, i){
        var cx0 = rx + 8 + (i % cols) * cw, cy0 = my + 6 + Math.floor(i / cols) * rh, vfs = Math.min((rh - lfs * 1.35 - 12) / 1.2, fs * (G.wide ? 1.7 : 1.45));
        h.push('<text class="fx2-mk fx2-c-' + c + '" x="' + f1(cx0 + 6) + '" y="' + f1(cy0 + lfs) + '" font-size="' + f1(lfs) + '">' + { hr: 'HR', bp: 'BP', spo2: 'SpO₂', rr: 'RR', glu: 'Glucose' }[c] + '</text>' +
          '<text class="fx2-mv fx2-c-' + c + '" data-v="' + c + '" x="' + f1(cx0 + 6) + '" y="' + f1(cy0 + lfs * 1.3 + 7 + vfs * 0.95) + '" font-size="' + f1(vfs) + '"></text>');
      });
      h.push('</g>');
      // the device, held: below the tray slot
      // where things go: wide, the tray slot beside the monitor and the device below with its caption to the right;
      // narrow, everything stacked in the right column, centred
      var L = {};
      if(G.wide){
        L.px = rx + 40; L.py = my + mh + 50; L.tag = [L.px + 40, L.py]; L.tagAnchor = 'start';
        L.sc = Math.min(1.9, (G.bot - G.top) / 300); L.devX = rx + 30 + 64 * L.sc; L.devY = G.top + (G.bot - G.top) * 0.64;
        L.capX = L.devX + 92 * L.sc; L.capY = L.devY - 36; L.capAnchor = 'start';
        L.stX = L.capX + 62; L.stY = L.capY + G.fs * 5.9;
        L.giveX = L.capX; L.giveY = Math.min(G.bot - 52, L.stY + 34);
      } else {
        // narrow: laid out from the foot up, so Give it, the caption and the device always fit the column
        var mid = rx + rw / 2;
        L.sc = Math.min(0.82, rw / 180); L.giveX = null; L.giveY = G.bot - 50;
        L.capY = L.giveY - 10 - fs * 3.5; L.capX = mid; L.capAnchor = 'middle';
        L.devX = mid - 8; L.devY = L.capY - fs - 78 * L.sc;
        L.stX = rx + rw * 0.8; L.stY = L.devY + 6;
        L.tag = [mid, (my + mh + L.devY - 48 * L.sc) / 2]; L.tagAnchor = 'middle';
        L.px = 30; L.py = G.bot - 64;
      }
      St.L = L; St.devAt = [L.devX, L.devY]; St.tagAt = L.tag;
      var sc = L.sc, devX = L.devX, devY = L.devY;
      Object.keys(PROP).forEach(function(p){ h.push('<g class="fx2-prop" data-p="' + p + '" transform="translate(' + f1(L.px) + ' ' + f1(L.py) + ') scale(' + (G.wide ? 0.9 : 0.62) + ')">' + PROP[p] + '</g>'); });
      h.push('<g class="fx2-tag"><path class="fx2-lead" d=""/><rect class="fx2-tag-b" rx="8"/><text class="fx2-tag-t" font-size="' + f1(fs) + '"></text></g>');
      h.push('<g class="fx2-tag0"><rect class="fx2-tag-b" rx="8"/><text class="fx2-tag-t" font-size="' + f1(fs * 0.92) + '"></text></g>');
      // the gloved hand and the device
      h.push('<g class="fx2-hold" transform="translate(' + f1(devX) + ' ' + f1(devY) + ')"><g class="fx2-mover"><g transform="scale(' + sc.toFixed(3) + ')">' + PD.glove('ef-', 0, 46, 0, 'fx2-glove', 1.5) +
        '<g class="fx2-dev">' + Object.keys(DEV).map(function(d){ return '<g class="fx2-dv" data-dv="' + d + '">' + DEV[d] + '</g>'; }).join('') + '</g></g></g></g>');
      // the caption: name, dose and route, authority; the device's own tag (whose prescription)
      var capX = L.capX, capY = L.capY, ta = ' text-anchor="' + L.capAnchor + '"';
      St.capAt = [capX, capY];
      h.push('<g class="fx2-cap"><text class="fx2-cap-n"' + ta + ' x="' + f1(capX) + '" y="' + f1(capY) + '" font-size="' + f1(fs * 1.08) + '"></text>' +
        '<text class="fx2-cap-d"' + ta + ' x="' + f1(capX) + '" y="' + f1(capY + fs * 1.75) + '" font-size="' + f1(fs * 0.92) + '"></text>' +
        '<text class="fx2-cap-a"' + ta + ' x="' + f1(capX) + '" y="' + f1(capY + fs * 3.5) + '" font-size="' + f1(Math.max(11.5, fs * 0.86)) + '"></text></g>');
      h.push('<g class="fx2-dtag"><rect class="fx2-dtag-b" rx="6"/><text class="fx2-dtag-t" font-size="' + f1(Math.max(11.5, fs * 0.86)) + '"></text></g>');
      h.push('<g class="fx2-stamp" transform="translate(' + f1(L.stX) + ' ' + f1(L.stY) + ') rotate(-8)"><g class="fx2-stamp-i"><rect class="fx2-stamp-b" x="' + f1(-(G.wide ? 52 : 38)) + '" y="' + (G.wide ? -18 : -15) + '" width="' + (G.wide ? 104 : 76) + '" height="' + (G.wide ? 36 : 30) + '" rx="8"/><text class="fx2-stamp-t" x="0" y="1" font-size="' + f1(G.wide ? 22 : 16) + '"></text></g></g>');
      // the who chip
      h.push('<g class="fx2-who"><rect class="fx2-who-b" rx="10"/><text class="fx2-who-t" x="0" y="0" font-size="' + f1(fs) + '"></text></g>');
      // after giving: what it does and its side effect, beside the patient
      h.push('<g class="fx2-eff"><path class="fx2-lead fx2-lead-e" d=""/><g class="fx2-eff-a"><rect class="fx2-eff-b" rx="8"/><text class="fx2-eff-t" font-size="' + f1(fs) + '"></text></g><g class="fx2-eff-s"><rect class="fx2-eff-b" rx="8"/><text class="fx2-eff-t" font-size="' + f1(fs) + '"></text></g></g>');
      gOv.innerHTML = h.join('');
      // the Give it button sits under the stamp
      giveB.style.top = f1(L.giveY) + 'px';
      if(L.giveX != null){ giveB.style.left = f1(L.giveX) + 'px'; giveB.style.transform = ''; } else { giveB.style.left = f1(rx + rw / 2) + 'px'; giveB.style.transform = 'translateX(-50%)'; }
    }
    function pill(g, x, y, text, anchor){
      var t = g.querySelector('text'), b = g.querySelector('rect');
      t.textContent = text; t.setAttribute('x', 0); t.setAttribute('y', 0);
      if(!text){ g.style.display = 'none'; return null; }
      g.style.display = '';
      var w = t.getComputedTextLength ? t.getComputedTextLength() : text.length * 7, fs = parseFloat(t.getAttribute('font-size')), pad = 8;
      var X = anchor === 'end' ? x - w - pad * 2 : anchor === 'middle' ? x - w / 2 - pad : x;
      X = Math.max(4, Math.min(G.W - w - pad * 2 - 4, X));
      t.setAttribute('x', f1(X + pad)); t.setAttribute('y', f1(y + fs * 0.35));
      b.setAttribute('x', f1(X)); b.setAttribute('y', f1(y - fs * 0.8)); b.setAttribute('width', f1(w + pad * 2)); b.setAttribute('height', f1(fs * 1.6));
      return { l: X, r: X + w + pad * 2, t: y - fs * 0.8, b: y + fs * 0.8 };
    }
    // fit a pill's text into a width (shorten nothing: shrink the font no lower than 12 px)
    function fitText(t, maxW){ var fs = parseFloat(t.getAttribute('font-size')); while(t.getComputedTextLength() > maxW && fs > 11.6){ fs -= 0.5; t.setAttribute('font-size', f1(fs)); } }

    /* ---- paint a state (no layout); anim: tween the numbers, flip the stamp after the picture shows it ---- */
    var shownVit = null;
    function paint(x, anim){
      var fig = gFig.querySelector('.fx2-pt'); if(!fig) return;
      var fc = x.face || {};
      fig.setAttribute('data-eyes', fc.eyes || 'open');
      [['sweat', 'is-sweat'], ['pale', 'is-pale'], ['blue', 'is-blue'], ['pin', 'is-pin'], ['swell', 'is-swell'], ['hives', 'is-hives']].forEach(function(p){ fig.classList.toggle(p[1], !!fc[p[0]]); });
      var on = {}; if(x.prop === 'band') on.band = 1; if(x.prop === 'bruise') on.bruise = 1; if(x.prop === 'basin') on.basin = 1; if(x.prop === 'nosebleed') on.nosebleed = 1; if(x.bvm) on.bvm = 1;
      if(St.given && x.give && St.drug === 'oxygen') on[St.find === 'co' ? 'nrb' : 'cannula'] = 1;
      fig.querySelectorAll('.fx2-on').forEach(function(g){ g.classList.toggle('is-on', !!on[g.dataset.on]); });
      gOv.querySelectorAll('.fx2-prop').forEach(function(g){ g.classList.toggle('is-on', g.dataset.p === x.prop || g.dataset.p === x.prop0); });
      gOv.querySelectorAll('.fx2-dv').forEach(function(g){ g.classList.toggle('is-on', g.dataset.dv === x.dev); });
      // the device's caption
      var cap = gOv.querySelector('.fx2-cap'), Dd = D.DRUG[St.drug];
      if(cap){
        var tn = cap.querySelector('.fx2-cap-n'), td = cap.querySelector('.fx2-cap-d'), ta = cap.querySelector('.fx2-cap-a');
        tn.textContent = (x.dev === 'adv' ? 'Advair' : x.dev === 'nalai' ? 'Naloxone' : Dd.name) + (!G.wide && x.devTag ? ' (' + x.devTag + ')' : ''); td.textContent = x.dose; ta.textContent = { 'By protocol': 'Standing order', 'Medical direction': 'Needs medical direction', 'Order only': 'Only on an order' }[Dd.auth];
        var maxW = St.L.capAnchor === 'middle' ? G.rw - 4 : G.W - St.capAt[0] - 8; [tn, td, ta].forEach(function(t){ t.setAttribute('font-size', t === tn ? f1(G.fs * 1.08) : f1(Math.max(11.5, G.fs * 0.9))); fitText(t, maxW); });
      }
      var dtag = gOv.querySelector('.fx2-dtag');
      if(dtag) pill(dtag, St.devAt[0], St.devAt[1] - 78, G.wide ? x.devTag || '' : '', 'middle');
      // the who chip, top left of the stretcher
      var who = gOv.querySelector('.fx2-who');
      if(who){ var wy = G.bot - 22; pill(who, G.colW - 4, wy, x.who + (x.who.indexOf('·') < 0 && S().what ? ' · ' + S().what : ''), 'start'); fitText(who.querySelector('text'), G.colW - 40); pill(who, G.colW - 4, wy, who.querySelector('text').textContent, 'end'); }
      // the tray's tag (leader to the patient for what is drawn on the patient)
      var tag = gOv.querySelector('.fx2-tag'), tagTxt = x.tag || '';
      var anc = St.L.tagAnchor, tb = tag ? pill(tag, St.tagAt[0], St.tagAt[1], tagTxt, anc) : null;
      if(tag){
        var t = tag.querySelector('text'), room = anc === 'middle' ? G.rw - 20 : G.W - St.tagAt[0] - 24; if(tb && tb.r - tb.l > room + 16){ fitText(t, room); tb = pill(tag, St.tagAt[0], St.tagAt[1], t.textContent, anc); }
        var lead = tag.querySelector('.fx2-lead'), at = leadTo(x);
        lead.setAttribute('d', tb && at ? 'M' + f1(tb.l) + ' ' + f1((tb.t + tb.b) / 2) + 'L' + f1(at[0]) + ' ' + f1(at[1]) : '');
      }
      var tag0 = gOv.querySelector('.fx2-tag0');
      if(tag0){ var y0 = St.tagAt[1] + (x.tag ? G.fs * 2.2 : 0), tb0 = pill(tag0, St.tagAt[0], y0, x.prop0 ? (x.tag0 || '') : '', anc); if(tb0 && tb0.r - tb0.l > (anc === 'middle' ? G.rw - 4 : G.W - St.tagAt[0] - 8)){ fitText(tag0.querySelector('text'), anc === 'middle' ? G.rw - 20 : G.W - St.tagAt[0] - 24); pill(tag0, St.tagAt[0], y0, tag0.querySelector('text').textContent, anc); } }
      // the effect pills (after giving), beside the patient's head on the stretcher's far side
      var eff = gOv.querySelector('.fx2-eff');
      if(eff){
        var show = St.given && x.give && !!x.act;
        eff.classList.toggle('is-on', show && !St.effHold);
        var ax = St.tagAt[0], ay = St.tagAt[1], room2 = anc === 'middle' ? G.rw - 20 : G.W - ax - 24, ea = null, es = null;
        [[eff.querySelector('.fx2-eff-a'), ay, show ? x.act : ''], [eff.querySelector('.fx2-eff-s'), ay + G.fs * 2.3, show ? x.side : '']].forEach(function(q, i){
          var tt = q[0].querySelector('text'); tt.setAttribute('font-size', f1(G.fs));
          var bx = pill(q[0], ax, q[1], q[2], anc);
          if(bx && bx.r - bx.l > room2 + 16){ fitText(tt, room2); bx = pill(q[0], ax, q[1], tt.textContent, anc); }
          if(i === 0) ea = bx; else es = bx;
        });
        var site = siteAt(x.site);
        eff.querySelector('.fx2-lead-e').setAttribute('d', show && ea && site ? 'M' + f1(ea.l) + ' ' + f1((ea.t + ea.b) / 2) + 'L' + f1(site[0]) + ' ' + f1(site[1]) : '');
        if(show){ tag.style.display = 'none'; if(tag0) tag0.style.display = 'none'; }
      }
      // the stamp and the numbers
      // the stamp turns once the picture shows the finding (the numbers' 0.9 s count)
      if(anim && !reduced() && shownVit && JSON.stringify(shownVit) !== JSON.stringify(x.vit)) later(900, function(){ stamp(x.give, true); });
      else if(anim && !reduced() && stampNow != null) later(420, function(){ stamp(x.give, true); });
      else stamp(x.give, anim);
      vitals(x.vit, anim);
      giveB.hidden = !x.give || !!St.effHold; giveB.textContent = St.given ? 'Take it back' : 'Give it';
      giveB.setAttribute('aria-label', St.given ? 'Take it back: show the patient before the drug' : 'Give it: put the drug in and watch the patient');
      svg.setAttribute('aria-label', x.who + ', lying on a stretcher, seen from above. ' + D.DRUG[St.drug].name + ' in your hand: ' + x.dose + '. ' + (x.give ? 'Give.' : 'Hold.'));
      kit.querySelectorAll('.fx2-drug').forEach(function(b){ b.setAttribute('aria-checked', String(b.dataset.d === St.drug)); });
    }
    function leadTo(x){
      if(!Fx) return null;
      var M = Fx.M;
      if(x.prop === 'band') return toStage(M, M.armRx, M.wrist - 8);
      if(x.prop === 'bruise') return toStage(M, M.hx + M.r * 0.6, M.eyeY - M.r * 0.6);
      if(x.prop === 'basin') return toStage(M, M.hx + M.r * 3.6, M.notch - M.r * 0.4);
      if(x.prop === 'nosebleed') return toStage(M, M.hx + 8, M.noseY + 6);
      var f = F();
      if(f && f.face && !f.prop) return toStage(M, M.hx + M.r * 1.05, M.eyeY);
      return null;
    }
    function siteAt(site){
      if(!Fx) return null;
      var M = Fx.M;
      if(site === 'thigh') return toStage(M, M.thigh[0], M.thigh[1] + M.r * 0.6);
      if(site === 'nose') return toStage(M, M.hx, M.noseY + 4);
      if(site === 'cheek') return toStage(M, M.hx + M.r * 0.55, M.mouthY);
      if(site === 'face') return toStage(M, M.hx + M.r * 0.9, M.noseY);
      return toStage(M, M.hx, M.mouthY);
    }
    var stampNow = null;
    function stamp(give, anim){
      var g = gOv.querySelector('.fx2-stamp'); if(!g) return;
      var word = give ? 'Give' : 'Hold';
      if(St.drug === 'nitro' || St.drug === 'albuterol') word = give ? 'Assist' : 'Hold';
      if(stampNow === word + St.drug + G.W && g.querySelector('text').textContent){ return; }
      var flip = anim && stampNow != null && !reduced();
      stampNow = word + St.drug + G.W;
      function set(){ g.querySelector('text').textContent = word; g.classList.toggle('is-give', give); g.classList.toggle('is-hold', !give); }
      if(flip){ g.classList.add('is-flip'); later(170, function(){ set(); g.classList.remove('is-flip'); }); }
      else set();
    }
    function vitals(v, anim){
      var from = shownVit || v, t0 = performance.now(), dur = anim && !reduced() ? 900 : 0;
      if(tweenId){ cancelAnimationFrame(tweenId); tweenId = 0; }
      function put(p){
        var cur = {}; Object.keys(v).forEach(function(k){ var a = from[k] == null ? v[k] : from[k]; cur[k] = Math.round(a + (v[k] - a) * p); });
        shownVit = cur;
        gOv.querySelectorAll('.fx2-mv').forEach(function(t){
          var k = t.dataset.v, val = k === 'bp' ? cur.sbp + '/' + cur.dbp : cur[k];
          t.textContent = val == null ? '' : String(val) + (k === 'spo2' ? '%' : '');
          var bad = k === 'hr' ? cur.hr < 60 || cur.hr > 100 : k === 'bp' ? cur.sbp < 100 : k === 'spo2' ? cur.spo2 < 94 : k === 'rr' ? cur.rr < 12 || cur.rr > 20 : k === 'glu' ? cur.glu < 70 : false;
          if(St.find === 'child' || x2child()){ if(k === 'hr') bad = cur.hr > 120; if(k === 'rr') bad = cur.rr > 30; if(k === 'bp') bad = cur.sbp < 82; }
          t.classList.toggle('is-bad', !!bad);
        });
      }
      if(!dur){ put(1); return; }
      busy++;
      function step(now2){ var p = Math.min(1, (now2 - t0) / dur); put(p < 1 ? 1 - Math.pow(1 - p, 3) : 1); if(p < 1) tweenId = requestAnimationFrame(step); else { tweenId = 0; busy--; } }
      tweenId = requestAnimationFrame(step);
    }
    function x2child(){ var f = F(); return f && f.fig === 'child-front'; }

    /* ---- the controls ---- */
    function setDrug(d, user){
      if(!SC[d]) return;
      stopAll();
      St.drug = d; St.find = null; St.given = false; shownVit = null; stampNow = null;
      renderFinds();
      if(cue && user) cue.hide(true);
      draw();
      setCause(false);
      if(user){ say(D.DRUG[d].name + '. ' + S().who + ', ' + S().what + '. ' + causeText(now(false))); if(tour) tour.did('drug'); }
      if(o.onDrug) o.onDrug(d, user);
    }
    function renderFinds(){
      finds.innerHTML = '<span class="fx2-finds-k" aria-hidden="true">Add a finding</span>' + S().finds.map(function(f){
        return '<button type="button" class="fx2-find" data-f="' + f.id + '" aria-pressed="' + (St.find === f.id) + '">' + esc(f.chip) + '</button>'; }).join('');
    }
    function setFind(id, user, back){
      var prevFig = now(St.given).fig;
      stopAll();
      St.find = id; St.given = false; St.effHold = false;
      if(id) St.tried[St.drug][id] = 1;
      finds.querySelectorAll('.fx2-find').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.f === id)); });
      var x = now(false);
      if(cue && user) cue.hide(true);
      if(tour && user && id) tour.did('find');
      // a different figure (the child) is a new picture: cross fade it in
      if(x.fig !== prevFig){ box.classList.add('is-swap'); draw(); later(320, function(){ box.classList.remove('is-swap'); }); }
      else paint(x, true);
      // the words wait for the picture: the numbers' tween and the stamp's turn (the old line stays until then)
      later(reduced() ? 0 : 1120, function(){ setCause(false); if(user) say(causeText(x)); });
    }
    function causeText(x){ return x.cause.join(', ') + '.'; }
    function setCause(given){
      var x = now(given), f = F(), last = x.cause[2];
      var parts = [{ t: x.cause[0], role: given ? 'act' : f ? 'find' : 'base' }, { t: x.cause[1], role: given ? 'act' : 'why' }, { t: last, role: given ? 'side' : x.give ? 'give' : 'hold' }];
      cause.set(parts, given ? 'Given:' : f ? '' : D.DRUG[St.drug].name + ':');
      var all = S().finds.every(function(z){ return St.tried[St.drug][z.id]; });
      if(all && !given && !St.took[St.drug]){ St.took[St.drug] = 1; later(1600, function(){ cause.take('What stops you matters more than what starts you.'); }); }
    }
    function giveIt(){
      var x0 = now(false); if(!x0.give || St.given) return;
      stopAll();
      stampNow = null; stamp(true, false);
      St.given = true;
      giveB.hidden = true;
      if(tour) tour.did('give');
      var site = siteAt(now(true).site), hold = gOv.querySelector('.fx2-hold'), mover = hold && hold.querySelector('.fx2-mover');
      var o2 = St.drug === 'oxygen';
      cause.set([{ t: 'Giving ' + D.DRUG[St.drug].name.toLowerCase(), role: 'act' }], '');
      if(mover && site && !o2){
        var dx = site[0] - St.devAt[0], dy = site[1] - St.devAt[1];
        mover.style.transition = reduced() ? 'opacity .15s' : 'transform .8s cubic-bezier(.3,.1,.3,1)';
        mover.style.transform = reduced() ? '' : 'translate(' + f1(dx) + 'px,' + f1(dy) + 'px) scale(.55)';
        if(reduced()) mover.style.opacity = '.35';
      }
      St.effHold = true;
      later(o2 ? 200 : 850, function(){
        var x = now(true);
        St.effHold = true;
        paint(x, true);
        later(950, function(){
          St.effHold = false; paint(x, false);
          if(mover){ mover.style.transition = reduced() ? 'opacity .15s' : 'transform .5s ease, opacity .5s ease'; mover.style.transform = ''; mover.style.opacity = ''; }
          setCause(true); say(causeText(x));
          giveB.hidden = false; giveB.textContent = 'Take it back';
        });
      });
    }

    /* ---- the one cue and "Show me how" ---- */
    var cue = K.cue(layer, { key: 'nremt-formulary', text: 'Tap a finding', side: 'below', at: function(){
      var b = finds.querySelector('.fx2-find'), k = layer.scale(); if(!b || !k) return [0, 0];
      var r = b.getBoundingClientRect(), hb = box.getBoundingClientRect(), fb = finds.getBoundingClientRect();
      return [(r.left - hb.left + r.width / 2) / k, (fb.bottom - hb.top + 8) / k];
    } });
    var tour = K.tour({ key: 'nremt-formulary', label: 'Show me how', steps: [
      { id: 'find', text: 'Tap a finding: it is drawn on the patient and the stamp turns to Give or Hold.', target: function(){ return finds; } },
      { id: 'give', text: 'When the stamp says Give, Give it shows what the drug does and its side effect.', target: function(){ return giveB.hidden ? gOv.querySelector('.fx2-stamp') : giveB; } },
      { id: 'drug', text: 'Swap the drug in your hand: eight, each with its own findings.', target: function(){ return kit; } }
    ] });
    function startTour(){ if(cue) cue.hide(true); tour.start(true); }
    box.addEventListener('pointerdown', function(){ if(cue && cue.active()) cue.hide(true); });

    /* ---- "?" ---- */
    var ref = el('div', 'fx2-ref');
    ref.innerHTML = '<h3>What you are looking at</h3>' +
      '<p>A patient on the stretcher, seen from above, the monitor beside them and the drug in your gloved hand. Under the drug: its dose and route, and who authorizes it (a standing order in your protocol, or medical direction). The stamp says Give (Assist for the patient’s own nitroglycerin or inhaler) or Hold.</p>' +
      '<ul><li><b>Add a finding</b> (the row at the top): it is drawn on the patient or the tray and the stamp turns over. One at a time; tap it again to take it away.</li>' +
      '<li><b>Give it</b> (when the stamp says Give): the drug goes to its site, then the monitor and the patient show what it does and its side effect. Explore shortens minutes to seconds.</li>' +
      '<li><b>The kit</b> (the foot of the picture): swap the drug. Eight: the seven the course lists and activated charcoal, which some systems carry.</li></ul>' +
      '<p><b>Scope and authority.</b> Which of these an EMT gives, assists with, or needs a live order for is set by the state and the medical director. The national scope model also allows oral over-the-counter pain and fever relievers in some protocols; they are not shown. Your protocol is the authority, not this page.</p>' +
      '<p class="fx2-ref-p"><button type="button" class="tk2-how fx2-ref-how">Show me how</button></p>' +
      '<p class="fx2-ref-s">The patients are made up for practice. ' + FG.CREDIT + ' For exam study only. Follow your local protocols and medical direction.</p>';
    ref.querySelector('.fx2-ref-how').addEventListener('click', function(){ if(studio){ if(studio.kit2 && studio.kit2.mode() !== 'explore') studio.kit2.go('explore'); if(studio.close) studio.close(); } setTimeout(startTour, 60); });

    var rt = null;
    if(window.ResizeObserver) new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(function(){ if(!G || Math.abs(box.clientWidth - G.W) > 1 || Math.abs(box.clientHeight - G.H) > 1){ stampNow = null; draw(); } }, 60); }).observe(box);
    renderFinds();

    var api = {
      stage: stage, ref: ref,
      drug: function(d){ if(d === undefined) return St.drug; setDrug(d, false); },
      hidden: function(){ stopAll(); var hold = gOv.querySelector('.fx2-mover'); if(hold){ hold.style.transition = 'none'; hold.style.transform = ''; hold.style.opacity = ''; } St.effHold = false; if(G) paint(now(St.given), false); if(St.given) setCause(true); else setCause(false); },
      shown: function(){
        FG.load(function(){ stampNow = null; draw(); if(!St.cued){ St.cued = true; setCause(false); setTimeout(function(){ if(cue.show()) cue.place(); }, 300); } });
      }
    };
    window.__fx = { S: function(){ return { drug: St.drug, find: St.find, given: St.given, x: now(St.given), shownVit: shownVit, stamp: (gOv.querySelector('.fx2-stamp text') || {}).textContent }; },
      G: function(){ return G && !!gFig.querySelector('.fx2-pt'); }, busy: function(){ return busy > 0 || !!tweenId; },
      set: function(s){ if(s.drug && s.drug !== St.drug) setDrug(s.drug, false); if('find' in s) setFind(s.find, false); if(s.given) giveIt(); },
      SC: SC };
    setCause(false);
    return api;
  }
  window.NremtFormularyV2 = { build: build, SC: SC };
})();
