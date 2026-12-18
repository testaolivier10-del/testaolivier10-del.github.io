/* Spectroscopy Lab, read the peaks, name the compound.

   Spectroscopy is taught as two tables to memorize and then tested as a
   puzzle, and the gap between those is where students get stuck. What is
   missing in the middle is the experience of looking at a spectrum and having
   somewhere to put each feature.

   So there are three modes and they are the same material three ways. The
   reference charts let you interrogate a region rather than look it up. The
   predictor takes a known compound apart peak by peak, with every signal
   linked to the protons that make it, so the connection between structure and
   spectrum runs in the direction it is learned in. And the puzzle runs it the
   other way, formula, IR, NMR, four candidates, which is the direction it is
   examined in.

   The spectra are drawn, not photographed: each band is a Gaussian at its
   real wavenumber with a width and depth that match how it actually appears,
   and each NMR signal is split into its true n+1 lines at a realistic coupling
   constant. That means the picture and the peak table can never drift apart,
   and a multiplet looks like a multiplet rather than a labelled stick. */
(function(){
  var root = document.getElementById('spRoot');
  if(!root) return;

  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c];
    });
  }

  /* ---- Reference data --------------------------------------------------- */

  var IR_BANDS = [
    { lo:3200, hi:3600, label:'O–H',            shape:'broad',  note:'Alcohols and, much broader and lower, carboxylic acids. Hydrogen bonding is what smears it out, a dilute, non-hydrogen-bonded O–H is a sharp spike near 3600 instead.' },
    { lo:3300, hi:3500, label:'N–H',            shape:'medium', note:'A primary amine gives TWO bands here (symmetric and antisymmetric stretch); a secondary amine gives one. Counting them tells you how substituted the nitrogen is.' },
    { lo:3270, hi:3330, label:'≡C–H',           shape:'sharp',  note:'A terminal alkyne. Sharp and narrow, sitting right on top of the O–H region, the sharpness is how you tell them apart.' },
    { lo:3000, hi:3100, label:'sp² C–H',        shape:'medium', note:'Alkene and aromatic C–H. The line at 3000 is the one to watch: anything above it is sp², anything below is sp³.' },
    { lo:2850, hi:3000, label:'sp³ C–H',        shape:'medium', note:'Present in essentially every organic compound, which is why it tells you almost nothing on its own.' },
    { lo:2700, hi:2830, label:'aldehyde C–H',   shape:'medium', note:'Two weak bands, often described as a doublet around 2820 and 2720. Small, easy to miss, and the one thing that separates an aldehyde from a ketone in an IR.' },
    { lo:2220, hi:2260, label:'C≡N',            shape:'sharp',  note:'A nitrile. Sharp, medium, and in a region where almost nothing else absorbs, one of the most reliable peaks in the whole spectrum.' },
    { lo:2100, hi:2200, label:'C≡C',            shape:'sharp',  note:'An alkyne, and weak, a symmetrical internal alkyne can be invisible here because the stretch produces no change in dipole.' },
    { lo:1735, hi:1750, label:'ester C=O',      shape:'strong', note:'Esters sit higher than ketones. The single oxygen lone pair donating into the carbonyl is offset by its inductive pull, and the net effect stiffens the bond.' },
    { lo:1700, hi:1730, label:'ketone / aldehyde C=O', shape:'strong', note:'The reference point for every other carbonyl. Around 1715 for a simple ketone, a little higher for an aldehyde.' },
    { lo:1690, hi:1720, label:'carboxylic acid C=O', shape:'strong', note:'Near the ketone, but you will never mistake it, the enormous O–H trough from 2500 to 3300 gives it away first.' },
    { lo:1630, hi:1690, label:'amide C=O',      shape:'strong', note:'The LOWEST carbonyl there is. The nitrogen lone pair delocalizes into the C=O, giving the bond real single-bond character and softening it.' },
    { lo:1620, hi:1680, label:'C=C alkene',     shape:'weak',   note:'Weak, and weaker still the more symmetrical the alkene. Worth checking against the sp² C–H band above 3000 before believing it.' },
    { lo:1450, hi:1620, label:'aromatic C=C',   shape:'medium', note:'Usually a set of two to four bands. On its own it is suggestive; together with C–H above 3000 it is convincing.' },
    { lo:1000, hi:1300, label:'C–O',            shape:'strong', note:'Strong and hard to assign precisely, because so much lives here. Useful mainly to confirm an oxygen you already suspect.' },
    { lo:690,  hi:900,  label:'aromatic substitution', shape:'medium', note:'The out-of-plane bending pattern, which encodes how the ring is substituted: mono-substituted rings give two bands near 730 and 700, para-substituted give one near 820.' }
  ];

  var NMR_ZONES = [
    { lo:0.7, hi:1.7, label:'alkyl C–H',        note:'Ordinary CH₃, CH₂ and CH with nothing electronegative nearby. A methyl on a chain sits near 0.9.' },
    { lo:1.6, hi:2.6, label:'next to C=O or C=C', note:'Alpha to a carbonyl, or allylic. The pi system deshields moderately, enough to move a methyl from 0.9 to about 2.1.' },
    { lo:2.2, hi:2.9, label:'benzylic',         note:'Attached to an aromatic ring. Toluene’s methyl is the canonical 2.36.' },
    { lo:3.2, hi:4.2, label:'next to oxygen',   note:'C–H on a carbon bonded to O. Electronegativity pulls electron density off the hydrogen and leaves it exposed to the field.' },
    { lo:4.5, hi:6.5, label:'vinyl',            note:'Hydrogens on a C=C. The circulating pi electrons of the double bond deshield them strongly.' },
    { lo:6.5, hi:8.2, label:'aromatic',         note:'The aromatic ring current is much stronger than an alkene’s, which is itself evidence of aromaticity, not just a shift to memorize.' },
    { lo:9.4, hi:10.4,label:'aldehyde',         note:'Almost unmistakable. On a carbon that is both sp² and attached to oxygen, and nothing else lands here.' },
    { lo:10,  hi:13,  label:'carboxylic acid',  note:'The furthest downfield you will normally see, and usually broad. Exchangeable, so it disappears when the sample is shaken with D₂O.' },
    { lo:0.5, hi:5.5, label:'O–H / N–H',        note:'Anywhere in this range, depending on concentration and solvent, and usually broad with no coupling, because the proton exchanges faster than the coupling can register.', variable:true }
  ];

  /* ---- Compounds -------------------------------------------------------- */

  /* IR peaks carry a width and depth so the drawn spectrum matches the table.
     NMR signals carry integration and multiplicity, and the multiplicity is
     drawn as real lines rather than a label. */
  var COMPOUNDS = [
    {
      id:'ethanol', name:'Ethanol', formula:'C₂H₆O', structure:'CH₃CH₂OH', build:'CH3CH2OH',
      ir:[
        { cm:3350, w:180, d:55, label:'O–H stretch', note:'Broad and strong. The breadth is hydrogen bonding: every molecule is in a slightly different environment, so the band is a blur of slightly different frequencies.' },
        { cm:2970, w:40,  d:38, label:'sp³ C–H',     note:'Below 3000, so every carbon here is saturated.' },
        { cm:1050, w:40,  d:60, label:'C–O stretch', note:'Strong, and confirms the oxygen is in an alcohol or ether rather than a carbonyl.' }
      ],
      nmr:[
        { ppm:1.22, h:3, mult:'t', j:7, label:'CH₃', note:'Three hydrogens, split into a triplet by the two on the neighboring CH₂. Furthest upfield because it is furthest from the oxygen.' },
        { ppm:2.60, h:1, mult:'s', label:'OH',  note:'Broad singlet, and it does not couple to anything, the proton swaps between molecules faster than the coupling can be felt. Shake with D₂O and this peak vanishes.' },
        { ppm:3.69, h:2, mult:'q', j:7, label:'CH₂', note:'Quartet from the three hydrogens next door, and pushed downfield to 3.7 by the oxygen it is attached to.' }
      ],
      tell:'A broad O–H trough with no carbonyl anywhere. The 3.7 quartet fixes which carbon carries the oxygen.'
    },
    {
      id:'acetone', name:'Acetone', formula:'C₃H₆O', structure:'CH₃COCH₃', build:'CH3COCH3',
      ir:[
        { cm:2960, w:40, d:30, label:'sp³ C–H', note:'Saturated carbons only.' },
        { cm:1715, w:22, d:78, label:'C=O stretch', note:'Strong, sharp, and at the textbook position for a simple ketone. Nothing above 3000 and no O–H, so this is a ketone rather than an acid or an aldehyde.' }
      ],
      nmr:[
        { ppm:2.17, h:6, mult:'s', label:'2 × CH₃', note:'One signal for all six hydrogens. The molecule is symmetrical, so both methyls are in identical environments, and with no hydrogen on the neighboring carbon there is nothing to couple to.' }
      ],
      tell:'One NMR signal and a carbonyl at 1715. The symmetry is the whole clue.'
    },
    {
      id:'acetic', name:'Acetic acid', formula:'C₂H₄O₂', structure:'CH₃COOH', build:'CH3COOH',
      ir:[
        { cm:3000, w:420, d:48, label:'O–H (acid)', note:'The enormous trough from about 2500 to 3300, wider than anything else in spectroscopy. A carboxylic acid dimerizes through two hydrogen bonds at once, and this is what that looks like.' },
        { cm:1710, w:24, d:80, label:'C=O stretch', note:'Sitting inside the shoulder of the O–H trough, which is itself a recognizable signature.' }
      ],
      nmr:[
        { ppm:2.10, h:3, mult:'s', label:'CH₃', note:'A singlet, nothing on the adjacent carbon to couple with.' },
        { ppm:11.4, h:1, mult:'s', label:'COOH', note:'Further downfield than anything else you will meet in a first course. Broad, exchangeable, and diagnostic on its own.' }
      ],
      tell:'A proton past 11 ppm, and an O–H trough that swallows the C–H region.'
    },
    {
      id:'etac', name:'Ethyl acetate', formula:'C₄H₈O₂', structure:'CH₃COOCH₂CH₃', build:'CH3COOCH2CH3',
      ir:[
        { cm:2980, w:40, d:30, label:'sp³ C–H', note:'Saturated.' },
        { cm:1740, w:22, d:80, label:'ester C=O', note:'Notice it is higher than acetone’s 1715. That 25 cm⁻¹ is how you separate an ester from a ketone.' },
        { cm:1240, w:40, d:65, label:'C–O stretch', note:'Esters give two strong C–O bands; ketones give none.' }
      ],
      nmr:[
        { ppm:1.26, h:3, mult:'t', j:7, label:'OCH₂CH₃', note:'Triplet, coupled to the CH₂ next to it.' },
        { ppm:2.04, h:3, mult:'s', label:'CH₃C=O', note:'Singlet, alpha to the carbonyl. No neighboring hydrogens.' },
        { ppm:4.12, h:2, mult:'q', j:7, label:'OCH₂', note:'Quartet, and pushed all the way to 4.1, further than ethanol’s 3.7, because this oxygen is attached to a carbonyl as well.' }
      ],
      tell:'Carbonyl at 1740 rather than 1715, no O–H at all, and a 3:3:2 pattern with a quartet past 4 ppm.'
    },
    {
      id:'toluene', name:'Toluene', formula:'C₇H₈', structure:'C₆H₅CH₃', build:'toluene',
      ir:[
        { cm:3030, w:30, d:28, label:'sp² C–H', note:'Above 3000, there are unsaturated carbons here.' },
        { cm:2920, w:35, d:30, label:'sp³ C–H', note:'And below 3000 too, so there are saturated ones as well. Both sides of the 3000 line means both kinds of carbon.' },
        { cm:1500, w:28, d:45, label:'aromatic C=C', note:'Ring stretching. Usually a cluster of bands rather than one.' },
        { cm:730,  w:22, d:60, label:'mono-substituted ring', note:'Together with the band near 695, this pair is the fingerprint of a ring with exactly one substituent.' },
        { cm:695,  w:20, d:58, label:'mono-substituted ring', note:'The partner band. Two peaks here rather than one near 820 is what says mono- rather than para-.' }
      ],
      nmr:[
        { ppm:2.36, h:3, mult:'s', label:'CH₃', note:'Benzylic, so shifted from 0.9 up to 2.36 by the ring current. A singlet, because the ring carbon next to it has no hydrogen.' },
        { ppm:7.20, h:5, mult:'m', label:'5 × Ar–H', note:'Five aromatic hydrogens in a multiplet. The 5:3 integration ratio settles the structure almost by itself.' }
      ],
      tell:'C–H on both sides of 3000, a 5:3 integration, and the 730/695 pair.'
    },
    {
      id:'benzaldehyde', name:'Benzaldehyde', formula:'C₇H₆O', structure:'C₆H₅CHO', build:'benzaldehyde',
      ir:[
        { cm:3060, w:28, d:24, label:'sp² C–H', note:'Aromatic.' },
        { cm:2820, w:24, d:22, label:'aldehyde C–H', note:'Small and easy to miss, and the reason you can call this an aldehyde rather than a ketone from the IR alone.' },
        { cm:2720, w:22, d:20, label:'aldehyde C–H', note:'The second of the pair. Two weak bands here is the aldehyde signature.' },
        { cm:1700, w:24, d:76, label:'conjugated C=O', note:'Slightly lower than an unconjugated aldehyde would be, because the ring delocalizes into the carbonyl and weakens it.' }
      ],
      nmr:[
        { ppm:9.99, h:1, mult:'s', label:'CHO', note:'The aldehyde proton. Nothing else in a first-year spectrum appears near 10 ppm.' },
        { ppm:7.55, h:3, mult:'m', label:'meta + para Ar–H', note:'The three ring hydrogens furthest from the carbonyl.' },
        { ppm:7.87, h:2, mult:'m', label:'ortho Ar–H', note:'The two next to the carbonyl, pulled further downfield by it. Aromatic hydrogens are not all equivalent once the ring is substituted.' }
      ],
      tell:'A singlet at 10 ppm plus two weak IR bands near 2800. Either one alone would do it.'
    },
    {
      id:'ether', name:'Diethyl ether', formula:'C₄H₁₀O', structure:'CH₃CH₂OCH₂CH₃', build:'CH3CH2OCH2CH3',
      ir:[
        { cm:2970, w:42, d:36, label:'sp³ C–H', note:'Saturated.' },
        { cm:1120, w:40, d:62, label:'C–O stretch', note:'Strong. There is an oxygen in this molecule, and with no O–H and no C=O anywhere, an ether is what is left.' }
      ],
      nmr:[
        { ppm:1.20, h:6, mult:'t', j:7, label:'2 × CH₃', note:'Six hydrogens as one triplet. Both halves of the molecule are identical.' },
        { ppm:3.40, h:4, mult:'q', j:7, label:'2 × OCH₂', note:'Four hydrogens as one quartet, next to the oxygen.' }
      ],
      tell:'An oxygen with no O–H and no carbonyl, and a 6:4 two-signal spectrum. Symmetry again.'
    },
    {
      id:'ethylamine', name:'Ethylamine', formula:'C₂H₇N', structure:'CH₃CH₂NH₂', build:'CH3CH2NH2',
      ir:[
        { cm:3370, w:60, d:34, label:'N–H (antisym)', note:'The first of two. A primary amine gives a pair of bands here.' },
        { cm:3290, w:60, d:30, label:'N–H (sym)', note:'The second. Count them: two means primary, one means secondary, none means tertiary.' },
        { cm:2960, w:40, d:36, label:'sp³ C–H', note:'Saturated.' }
      ],
      nmr:[
        { ppm:1.10, h:3, mult:'t', j:7, label:'CH₃', note:'Triplet.' },
        { ppm:1.30, h:2, mult:'s', label:'NH₂', note:'Broad, exchangeable, and does not couple, the same behavior as an O–H.' },
        { ppm:2.72, h:2, mult:'q', j:7, label:'CH₂N', note:'Quartet at 2.7. Nitrogen shifts a neighboring C–H less than oxygen does, because it is less electronegative, compare ethanol’s 3.69.' }
      ],
      tell:'Two N–H bands rather than one broad O–H, and a CH₂ at 2.7 rather than 3.7.'
    },
    {
      id:'hexyne', name:'1-hexyne', formula:'C₆H₁₀', structure:'HC≡C(CH₂)₃CH₃', build:'HC#CCH2CH2CH2CH3',
      ir:[
        { cm:3300, w:18, d:48, label:'≡C–H stretch', note:'Sharp and narrow, right where a broad O–H would be. The shape is the difference, an alcohol here is a wide valley, this is a spike.' },
        { cm:2930, w:40, d:38, label:'sp³ C–H', note:'The chain.' },
        { cm:2120, w:16, d:22, label:'C≡C stretch', note:'Weak, but in a region where nothing else absorbs. A symmetrical internal alkyne would show nothing here at all.' }
      ],
      nmr:[
        { ppm:0.92, h:3, mult:'t', j:7, label:'CH₃', note:'The end of the chain.' },
        { ppm:1.45, h:4, mult:'m', label:'2 × CH₂', note:'The middle of the chain, overlapping into a multiplet.' },
        { ppm:1.93, h:1, mult:'t', j:2, label:'≡CH', note:'Only 1.9 ppm, far upfield for a hydrogen on an sp carbon. The anisotropy of the triple bond (its π electrons circulating around the bond axis) shields it, the opposite of what a C=C does.' },
        { ppm:2.18, h:2, mult:'m', label:'≡C–CH₂', note:'Propargylic, next to the triple bond.' }
      ],
      tell:'A sharp spike at 3300 with a weak partner at 2120. The sharpness is what rules out an alcohol.'
    },
    {
      id:'pxylene', name:'p-xylene', formula:'C₈H₁₀', structure:'CH₃–C₆H₄–CH₃', build:'p-xylene',
      ir:[
        { cm:3020, w:28, d:24, label:'sp² C–H', note:'Aromatic.' },
        { cm:2920, w:35, d:30, label:'sp³ C–H', note:'The two methyls.' },
        { cm:1515, w:26, d:46, label:'aromatic C=C', note:'Ring stretching.' },
        { cm:795,  w:24, d:62, label:'para-substituted ring', note:'ONE band near 800, not the two that toluene shows near 730 and 695. That single band is what says para.' }
      ],
      nmr:[
        { ppm:2.30, h:6, mult:'s', label:'2 × CH₃', note:'Both methyls equivalent by symmetry.' },
        { ppm:7.05, h:4, mult:'s', label:'4 × Ar–H', note:'All four aromatic hydrogens equivalent, so they appear as a singlet. A mono-substituted ring would integrate to five, and ortho or meta rings normally show a multiplet instead.' }
      ],
      tell:'Two singlets, 6:4, and a single out-of-plane band near 800. A 4H aromatic singlet is the classic para signature.'
    },
    {
      id:'benzoic', name:'Benzoic acid', formula:'C₇H₆O₂', structure:'C₆H₅COOH', build:'C6H5COOH',
      ir:[
        { cm:2900, w:420, d:52, label:'O–H (acid)', note:'The widest band in all of IR, a trough running from about 2500 to 3300 that swallows the C–H peaks sitting on top of it. Carboxylic acids dimerize through a pair of hydrogen bonds, and that is what smears it this far.' },
        { cm:1690, w:26, d:72, label:'C=O stretch', note:'Slightly below a ketone because it is conjugated to the ring, the ring feeds electron density into the carbonyl and softens the bond.' },
        { cm:1600, w:22, d:30, label:'aromatic C=C', note:'The ring.' }
      ],
      nmr:[
        { ppm:7.48, h:2, mult:'t', j:7, label:'meta H', note:'The two hydrogens furthest from the acid.' },
        { ppm:7.62, h:1, mult:'t', j:7, label:'para H', note:'One hydrogen, directly opposite the substituent.' },
        { ppm:8.13, h:2, mult:'d', j:7, label:'ortho H', note:'Pushed furthest downfield: closest to the electron-withdrawing carboxyl.' },
        { ppm:12.0, h:1, mult:'s', label:'COOH', note:'Around 12 ppm, further downfield than anything else you will meet in an Organic I spectrum. If you see a one-hydrogen singlet past 10, it is almost certainly this.' }
      ],
      tell:'An enormous O–H trough from 2500 to 3300 with a carbonyl underneath it, and a 1H singlet at 12 ppm. Nothing else looks like this.'
    },
    {
      id:'acetamide-sp', name:'Acetamide', formula:'C₂H₅NO', structure:'CH₃CONH₂', build:'CH3CONH2',
      ir:[
        { cm:3350, w:60, d:44, label:'N–H stretch', note:'TWO bands here, because a primary amide has a symmetric and an antisymmetric N–H stretch. Counting them tells you how substituted the nitrogen is.' },
        { cm:3180, w:60, d:38, label:'N–H stretch (2nd)', note:'The partner band. A secondary amide would show only one.' },
        { cm:1660, w:26, d:70, label:'C=O stretch', note:'The LOWEST carbonyl there is, about 55 wavenumbers below a ketone. The nitrogen lone pair delocalizes into the C=O, giving the bond genuine single-bond character.' }
      ],
      nmr:[
        { ppm:2.02, h:3, mult:'s', label:'CH₃', note:'A clean singlet, nothing adjacent to couple to.' },
        { ppm:6.10, h:2, mult:'s', label:'NH₂', note:'Broad, and it will not couple: the protons exchange. Shake with D₂O and this signal disappears, which is how you confirm it.' }
      ],
      tell:'Two N–H bands AND the lowest carbonyl you will see. Both point at the same thing: the nitrogen is donating into the C=O.'
    },
    {
      id:'acetonitrile-sp', name:'Acetonitrile', formula:'C₂H₃N', structure:'CH₃C≡N', build:'CH3CN',
      ir:[
        { cm:2950, w:38, d:30, label:'sp³ C–H', note:'The methyl.' },
        { cm:2250, w:14, d:44, label:'C≡N stretch', note:'Sharp, medium, and almost alone in its region, very little else absorbs between 2200 and 2300. One of the most reliable single peaks in IR.' }
      ],
      nmr:[
        { ppm:1.98, h:3, mult:'s', label:'CH₃', note:'One singlet, and that is the whole spectrum. A formula with a nitrogen, one NMR signal, and a sharp 2250 band leaves very few options.' }
      ],
      tell:'A sharp peak at 2250 in an otherwise empty region. Check the formula for nitrogen and you are done.'
    },
    {
      id:'cyclohexanone', name:'Cyclohexanone', formula:'C₆H₁₀O', structure:'(CH₂)₅C=O', build:'O=C1CCCCC1',
      ir:[
        { cm:2940, w:44, d:40, label:'sp³ C–H', note:'All below 3000, every carbon that carries a hydrogen is sp³, so there is no ring here in the aromatic sense.' },
        { cm:1715, w:24, d:74, label:'C=O stretch', note:'Textbook ketone position. Unconjugated and in a six-membered ring, which is the reference case every other carbonyl is compared against.' }
      ],
      nmr:[
        { ppm:1.72, h:2, mult:'m', label:'C4–H₂', note:'Furthest from the carbonyl.' },
        { ppm:1.86, h:4, mult:'m', label:'C3,C5–H₂', note:'One bond further out.' },
        { ppm:2.33, h:4, mult:'t', j:7, label:'C2,C6–H₂ (alpha)', note:'The alpha hydrogens, pulled downfield by the carbonyl next door. These are the ones a base removes.' }
      ],
      tell:'A clean 1715 carbonyl and nothing above 3000. Two degrees of unsaturation, and the spectrum spends them for you: one on the C=O, one on a ring that must therefore be saturated. No aromatic ring would fit in two.'
    },
    {
      id:'phenol-sp', name:'Phenol', formula:'C₆H₆O', structure:'C₆H₅OH', build:'C6H5OH',
      ir:[
        { cm:3350, w:150, d:52, label:'O–H stretch', note:'Broad, like any hydrogen-bonded alcohol, but nowhere near as wide as a carboxylic acid.' },
        { cm:3040, w:26, d:26, label:'sp² C–H', note:'Above 3000: there is a ring.' },
        { cm:1595, w:22, d:34, label:'aromatic C=C', note:'The ring skeleton.' },
        { cm:1230, w:30, d:48, label:'C–O stretch', note:'Higher than an alcohol’s 1050 because the oxygen is attached to an sp² carbon.' }
      ],
      nmr:[
        { ppm:5.30, h:1, mult:'s', label:'OH', note:'Broad, exchangeable, and its position wanders with concentration, an OH shift is never something to identify a compound by.' },
        { ppm:6.88, h:3, mult:'m', label:'ortho + para H', note:'Upfield of benzene’s 7.26, because the oxygen donates electron density into the ring and shields these positions. That is the same donation that makes phenol activate toward electrophiles.' },
        { ppm:7.24, h:2, mult:'t', j:8, label:'meta H', note:'Barely shifted, the donation does not reach the meta positions, which is exactly why substitution goes ortho and para.' }
      ],
      tell:'A broad O–H, C–H above 3000, and ring hydrogens that are UPfield of benzene. The upfield shift is the tell: an electron-donating group is on the ring.'
    },
    {
      id:'nitrobenzene-sp', name:'Nitrobenzene', formula:'C₆H₅NO₂', structure:'C₆H₅NO₂', build:'C6H5NO2',
      ir:[
        { cm:3080, w:26, d:26, label:'sp² C–H', note:'Above 3000, aromatic.' },
        { cm:1520, w:24, d:66, label:'N–O asymmetric', note:'A nitro group gives a strong PAIR of bands, and this is the higher one.' },
        { cm:1350, w:24, d:60, label:'N–O symmetric', note:'The partner. Two strong bands around 1520 and 1350 together are close to diagnostic for a nitro group.' }
      ],
      nmr:[
        { ppm:7.55, h:2, mult:'t', j:8, label:'meta H', note:'Least affected.' },
        { ppm:7.70, h:1, mult:'t', j:8, label:'para H', note:'Downfield of benzene.' },
        { ppm:8.22, h:2, mult:'d', j:8, label:'ortho H', note:'Far downfield at 8.2, the nitro group pulls hard. Put this next to phenol’s 6.88 and the two spectra show you the difference between a donor and a withdrawer on the same ring.' }
      ],
      tell:'Two strong bands near 1520 and 1350, and ring hydrogens pushed DOWNfield past 8. An electron-withdrawing group, and the band pair names it.'
    },
    {
      id:'styrene', name:'Styrene', formula:'C₈H₈', structure:'C₆H₅CH=CH₂', build:'C6H5CH=CH2',
      ir:[
        { cm:3060, w:30, d:28, label:'sp² C–H', note:'Both the ring and the vinyl group are above 3000, and there is nothing below it, every carbon in this molecule is sp².' },
        { cm:1630, w:18, d:24, label:'C=C (vinyl)', note:'The alkene. Weaker than you might expect, because the dipole change is small.' },
        { cm:1600, w:22, d:32, label:'aromatic C=C', note:'The ring, just below the vinyl band.' }
      ],
      nmr:[
        { ppm:5.25, h:1, mult:'d', j:11, label:'=CH₂, H cis to =CH–', note:'The two vinyl hydrogens are NOT equivalent: this one is cis to the =CH– hydrogen (trans to the ring), the other is trans to it, and they couple to the middle hydrogen with very different constants. (Each also shows a tiny, about 1 Hz, geminal splitting, ignored here.)' },
        { ppm:5.75, h:1, mult:'d', j:18, label:'=CH₂, H trans to =CH–', note:'An 18 Hz coupling to the =CH– hydrogen. Trans coupling across a double bond is always larger than cis, and that difference is how you assign them. (A tiny, about 1 Hz, geminal splitting is ignored here.)' },
        { ppm:6.72, h:1, mult:'dd', j:11, j2:18, label:'=CH–', note:'A doublet of doublets: it couples to both of the others, with two different constants.' },
        { ppm:7.30, h:5, mult:'m', label:'C₆H₅', note:'A monosubstituted ring, five hydrogens in a lump around 7.3.' }
      ],
      tell:'Five degrees of unsaturation, nothing below 3000 in the IR, and three one-hydrogen vinyl signals with a 11 Hz and an 18 Hz coupling. Those two numbers identify cis and trans.'
    },
    {
      id:'isopropanol-sp', name:'Isopropanol', formula:'C₃H₈O', structure:'(CH₃)₂CHOH', build:'CH3CH(OH)CH3',
      ir:[
        { cm:3330, w:170, d:54, label:'O–H stretch', note:'Broad and strong. Same band as ethanol, IR will tell you there is an alcohol and will not tell you which one.' },
        { cm:2970, w:40, d:40, label:'sp³ C–H', note:'Saturated throughout.' },
        { cm:1130, w:34, d:52, label:'C–O stretch', note:'A secondary alcohol sits a little higher than a primary one, though this is not a distinction to lean on.' }
      ],
      nmr:[
        { ppm:1.18, h:6, mult:'d', j:6, label:'2 × CH₃', note:'SIX hydrogens as one doublet, the two methyls are equivalent, and they are split by the single CH between them. The integral is the clue: 6H is two identical methyls, not one.' },
        { ppm:2.40, h:1, mult:'s', label:'OH', note:'Broad, exchangeable.' },
        { ppm:4.01, h:1, mult:'sept', j:6, label:'CH', note:'A septet, seven lines, from the six neighboring hydrogens. Meeting one is the clearest possible sign of an isopropyl group.' }
      ],
      tell:'A 6H doublet and a 1H septet. That pair is an isopropyl group and almost nothing else produces it.'
    }
  ];

  /* ---- Degrees of unsaturation ------------------------------------------ */

  /* DoU = (2C + 2 + N − H − X) / 2. Each unit is one ring or one pi bond, and
     knowing the number before you look at a spectrum tells you what to look
     for, four is nearly always a benzene ring. */
  function parseFormula(text){
    var counts = {};
    var normal = String(text || '').replace(/[₀₁₂₃₄₅₆₇₈₉]/g, function(c){
      return '₀₁₂₃₄₅₆₇₈₉'.indexOf(c);
    });
    var re = /([A-Z][a-z]?)(\d*)/g, m, seen = false;
    while((m = re.exec(normal))){
      if(!m[1]) continue;
      seen = true;
      counts[m[1]] = (counts[m[1]] || 0) + (m[2] ? parseInt(m[2], 10) : 1);
    }
    return seen ? counts : null;
  }

  function degreesOfUnsaturation(counts){
    var C = counts.C || 0;
    var H = (counts.H || 0) + (counts.D || 0);
    var N = counts.N || 0;
    var X = (counts.F || 0) + (counts.Cl || 0) + (counts.Br || 0) + (counts.I || 0);
    return (2 * C + 2 + N - H - X) / 2;
  }

  /* ---- Drawing an IR spectrum -------------------------------------------- */

  var IR_W = 640, IR_H = 220, IR_L = 42, IR_B = 30, IR_T = 12;
  var IR_MAX = 4000, IR_MIN = 500;

  // Wavenumber runs right to left, the way an IR is always printed.
  function irX(cm){
    return IR_L + (IR_MAX - cm) / (IR_MAX - IR_MIN) * (IR_W - IR_L - 22);   // room for the "500" label at the right edge
  }
  function irY(t){ return IR_T + (100 - t) / 100 * (IR_H - IR_T - IR_B); }

  /* On a phone a 640-wide spectrum shrinks to half size and the plot is a thin
     strip; the one-spectrum view (fit) draws it on a narrower, taller canvas
     there instead. An unknown's two stacked spectra keep the wide shape. */
  function narrowChart(){ return !!(window.matchMedia && window.matchMedia('(max-width: 599.98px)').matches); }

  /* ---- What a real IR trace looks like (audit 2026-10) --------------------

     The labelled bands are the ones the table explains, and they still set
     where each marker sits. Around them the trace now carries what a real
     spectrum shows and a student has to learn to look past:

       - bands add as ABSORBANCE, not transmittance, so overlapping bands
         deepen without ever going below zero;
       - a band's shape is a Gaussian/Lorentzian blend: sharp bands (C=O,
         C≡N) are narrow with soft tails, a hydrogen-bonded O–H is a broad,
         lopsided trough that tails toward low wavenumber;
       - "sp³ C–H" is drawn as the real cluster (about 2960, 2930, 2870) and
         sp² C–H as a pair, rather than one smooth hump;
       - every compound with sp³ C–H gets the CH₂ bend near 1465 and the
         CH₃ bend near 1375; an aromatic ring gets the weak overtone
         "fingers" between 2000 and 1650; a carboxylic acid gets the small
         dimer bands riding the O–H trough near 2650 and 2550;
       - below 1500 is the fingerprint region: a dense set of unassigned
         bands, different for every compound. They are drawn as a fixed
         pattern seeded by the compound (so the same compound always looks
         the same) and are labelled as a pattern, not as measured data.

     None of the added bands has a marker: the markers stay on the bands the
     course teaches, which is how a spectrum is read. */
  function seeded(str){
    var h = 2166136261;
    for(var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function(){ h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }
  function toA(d){ return -Math.log(Math.max(0.02, 1 - Math.min(97, d) / 100)) / Math.LN10; }
  function irBands(c){
    var out = [], has = function(re){ return c.ir.some(function(p){ return re.test(p.label); }); };
    c.ir.forEach(function(p, i){
      var A = toA(p.d);
      if(/sp³ C–H/.test(p.label)){
        // The C–H stretching cluster: antisymmetric CH₃, antisymmetric CH₂, symmetric CH₃.
        // At its real positions (about 2962, 2926, 2872), clear of the aldehyde C–H near 2820.
        out.push({ cm:p.cm, w:11, a:A, eta:0.4, src:i });
        [2962, 2926, 2872].forEach(function(cm, k){
          if(Math.abs(cm - p.cm) > 12) out.push({ cm:cm, w:11, a:A * [0.9, 0.8, 0.45][k], eta:0.4 });
        });
      } else if(/sp² C–H/.test(p.label)){
        out.push({ cm:p.cm, w:9, a:A, eta:0.4, src:i });
        out.push({ cm:p.cm + 30, w:9, a:A * 0.7, eta:0.4 });   // sp² C–H stays above 3000
      } else if(p.w >= 300){
        // A carboxylic acid O–H: the widest band there is, lopsided toward low wavenumber.
        out.push({ cm:p.cm, w:p.w * 0.85, a:A, eta:0, skew:0.35, src:i });
      } else if(p.w >= 120){
        /* A hydrogen-bonded alcohol O–H (accuracy check 2026-11, OpenStax 17.11:
           "hydrogen-bonded alcohols show a broader absorption in the 3300 to 3400
           cm–1 range", the band running from about 3200 to 3550). It is a crowd of
           O–H···O stretches at slightly different strengths, so it is drawn as
           that: overlapping bands, which give a broad, rounded trough with a flat
           floor and a longer tail to low wavenumber, not a V. Strong in a neat
           sample, so never shallower than 68%. */
        var parts = [[-115, 0.75], [-45, 1], [35, 0.95], [100, 0.6]], peak = 0;
        for(var z = -150; z <= 150; z += 5){
          var v = 0; parts.forEach(function(q){ var u = (z - q[0]) / 72; v += q[1] * Math.exp(-u * u * 0.6931); });
          peak = Math.max(peak, v);
        }
        var Aoh = toA(Math.max(p.d, 68));
        parts.forEach(function(q, k){ out.push({ cm:p.cm + q[0], w:72, a:Aoh * q[1] / peak, eta:0, src: k === 1 ? i : undefined }); });
      } else {
        out.push({ cm:p.cm, w:Math.max(6, p.w * 0.55), a:A, eta:0.45, src:i });
      }
    });
    var sp3 = has(/sp³ C–H|sp3/), arom = has(/aromatic|Ar|ring/) || has(/sp² C–H/) && /C₆|benz|phen|xyl|styr|tolu/i.test((c.name || '') + (c.formula || ''));
    if(sp3){
      out.push({ cm:1462, w:9, a:toA(32), eta:0.4 });
      if(/CH₃|CH3/.test((c.structure || '') + ' ' + (c.build || ''))) out.push({ cm:1376, w:7, a:toA(24), eta:0.4 });
    }
    if(arom){
      [1960, 1880, 1810, 1740].forEach(function(cm, k){ if(!has(/C=O/)) out.push({ cm:cm, w:10, a:toA(5 - k * 0.6), eta:0.3 }); });
      if(!c.ir.some(function(p){ return Math.abs(p.cm - 1495) < 25; })) out.push({ cm:1495, w:7, a:toA(30), eta:0.4 });
      if(!c.ir.some(function(p){ return Math.abs(p.cm - 1600) < 20; })) out.push({ cm:1600, w:7, a:toA(18), eta:0.4 });
    }
    if(has(/O–H \(acid\)/)){ out.push({ cm:2660, w:16, a:toA(9), eta:0.3 }); out.push({ cm:2560, w:18, a:toA(8), eta:0.3 }); out.push({ cm:1420, w:14, a:toA(30), eta:0.3 }); out.push({ cm:930, w:22, a:toA(28), eta:0.2 }); }
    // The fingerprint pattern, clear of every labelled band.
    var rnd = seeded(c.id || c.name || 'x'), n = 9 + Math.floor(rnd() * 5);
    for(var k = 0; k < n; k++){
      var cm = Math.round(1440 - rnd() * 860);
      if(c.ir.some(function(p){ return Math.abs(p.cm - cm) < 28; }) || Math.abs(cm - 1376) < 14) continue;
      // Never a strong band where a C–O stretch would be, unless the compound has one.
      if(!has(/C–O/) && cm > 1000 && cm < 1300) continue;
      out.push({ cm:cm, w:5 + rnd() * 8, a:toA(6 + rnd() * 14), eta:0.4, fp:true });
    }
    return out;
  }
  function irAbsAt(bands, cm){
    var A = 0;
    for(var i = 0; i < bands.length; i++){
      var b = bands[i], w = b.w;
      if(b.skew) w = cm < b.cm ? b.w * (1 + b.skew) : b.w * (1 - b.skew * 0.6);
      var z = (cm - b.cm) / w;
      if(Math.abs(z) > 40) continue;
      A += b.a * ((1 - b.eta) * Math.exp(-z * z * 0.6931) + b.eta / (1 + z * z));
    }
    return A;
  }
  function irTAt(bands, cm){
    // A real baseline sits a little under 100% and drifts slightly.
    var base = 96 - 2.2 * (cm - IR_MIN) / (IR_MAX - IR_MIN) + 0.8 * Math.sin(cm / 230);
    return base * Math.pow(10, -irAbsAt(bands, cm));
  }

  /* Read a spectrum draws each chart at the pixel size of its box (tool
     review 2026-11: the NMR filled a third of its panel with 5 px labels), so
     the studio sets this before it renders; null keeps the fixed shapes. */
  var chartPx = null;
  function irSpectrum(c, highlight, fit){
    var nw = !!fit && narrowChart(); IR_W = nw ? 440 : 640; IR_H = nw ? 250 : 220;
    var px = fit && chartPx ? chartPx : null;
    if(px){ IR_W = px.w; IR_H = px.h; IR_B = 40; } else IR_B = 30;
    var pts = [], bands = irBands(c);
    for(var cm = IR_MAX; cm >= IR_MIN; cm -= 2){
      pts.push(irX(cm).toFixed(1) + ' ' + irY(Math.max(1, irTAt(bands, cm))).toFixed(1));
    }
    // Where the fingerprint region starts, marked and named on the chart.
    var fpBand = '<rect x="' + irX(1500).toFixed(1) + '" y="' + IR_T + '" width="' + (irX(IR_MIN) - irX(1500)).toFixed(1) + '" height="' + (IR_H - IR_T - IR_B) + '" class="sp-fp"/>' +
      // Two short lines, right-aligned in the region, so the label fits a phone chart.
      // A fixed-size chart (Identify it, drills) keeps one line; Explanation says the pattern is illustrative.
      (!px ? '' :
      '<text class="sp-fp-t" x="' + (irX(IR_MIN) - 4).toFixed(1) + '" y="' + (IR_H - IR_B - 22) + '" text-anchor="end">fingerprint region</text>') +
      '<text class="sp-fp-t" x="' + (irX(IR_MIN) - 4).toFixed(1) + '" y="' + (IR_H - IR_B - 8) + '" text-anchor="end">' +
        (!px ? 'fingerprint region' : '(illustrative pattern)') + '</text>';

    var grid = [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500].map(function(cm){
      return '<line x1="' + irX(cm).toFixed(1) + '" y1="' + IR_T + '" x2="' + irX(cm).toFixed(1) + '" y2="' + (IR_H - IR_B) + '" stroke="var(--line-soft)" stroke-width="1"/>' +
        '<text class="sp-axis" x="' + irX(cm).toFixed(1) + '" y="' + (IR_H - IR_B + 15) + '" text-anchor="middle">' + cm + '</text>';
    }).join('');

    var markers = c.ir.map(function(p, i){
      var on = highlight === i;
      // The marker sits on the drawn curve, at the bottom of its band.
      var my = irY(Math.max(1, irTAt(bands, p.cm))).toFixed(1);
      return '<g class="sp-peak' + (on ? ' is-on' : '') + '" data-peak="' + i + '" tabindex="0" role="button" aria-pressed="' + (on ? 'true' : 'false') + '"' +
        ' aria-label="' + esc(p.cm + ' per centimetre, ' + p.label) + '">' +
        '<circle cx="' + irX(p.cm).toFixed(1) + '" cy="' + my + '" r="20" fill="transparent" stroke="none" pointer-events="all"/>' +
        '<circle cx="' + irX(p.cm).toFixed(1) + '" cy="' + my + '" r="' + (on ? 7 : 5) + '" ' +
          'fill="' + (on ? 'var(--accent)' : 'var(--white)') + '" stroke="var(--accent)" stroke-width="2"/>' +
        '<title>' + esc(p.label) + '</title>' +
      '</g>';
    }).join('');

    return '<svg viewBox="0 0 ' + IR_W + ' ' + IR_H + '"' + (px ? ' class="sp-px"' : '') + ' role="group" aria-label="Infrared spectrum of ' + esc(c.name) + '">' +
      fpBand + grid +
      '<line x1="' + IR_L + '" y1="' + (IR_H - IR_B) + '" x2="' + (IR_W - 10) + '" y2="' + (IR_H - IR_B) + '" stroke="var(--line)" stroke-width="1.5"/>' +
      '<line x1="' + IR_L + '" y1="' + IR_T + '" x2="' + IR_L + '" y2="' + (IR_H - IR_B) + '" stroke="var(--line)" stroke-width="1.5"/>' +
      '<text class="sp-axis" x="6" y="' + (IR_T + 9) + '">100</text>' +
      '<text class="sp-axis" x="6" y="' + (IR_H - IR_B) + '">0</text>' +
      '<text class="sp-axis" x="' + (IR_W / 2) + '" y="' + (IR_H - 4) + '" text-anchor="middle">wavenumber (cm⁻¹)</text>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"/>' +
      markers +
    '</svg>';
  }

  /* ---- Drawing a ¹H NMR spectrum ----------------------------------------- */

  var NM_W = 640, NM_H = 250, NM_L = 20, NM_B = 50, NM_T = 14;
  var NM_MAX = 12, NM_MIN = 0;

  function nmX(ppm){
    return NM_L + (NM_MAX - ppm) / (NM_MAX - NM_MIN) * (NM_W - NM_L - 14);
  }

  var MULT_LINES = { s:1, d:2, t:3, q:4, quint:5, sext:6, sept:7, oct:8, non:9, m:5 };
  // Multiplicity as it is written beside a peak (audit 2026-10: signals had no s, d, t, q labels).
  var MULT_ABBR = { s:'s', d:'d', t:'t', q:'q', quint:'quint', sext:'sext', sept:'sept', oct:'oct', non:'non', m:'m', dd:'dd' };

  function nmrSpectrum(c, highlight, fit){
    var nw = !!fit && narrowChart(); NM_W = nw ? 440 : 640; NM_H = nw ? 280 : 250;
    var px = fit && chartPx ? chartPx : null;
    if(px){ NM_W = px.w; NM_H = px.h; }
    var base = NM_H - NM_B;
    // Peak heights grow with a taller box; at the fixed shapes this is 1.
    var kH = Math.max(1, (base - NM_T - 64) / 150), kJ = Math.max(1, NM_W / 640);
    var maxH = Math.max.apply(null, c.nmr.map(function(s){ return s.h; }));

    /* Each label (integration over multiplicity) is lifted clear of a
       neighbor's when two signals sit close together. */
    var lab = {}, labX = {}, placed = [];
    c.nmr.map(function(s, i){ return i; }).sort(function(a, b){ return c.nmr[b].ppm - c.nmr[a].ppm; }).forEach(function(i){
      var s = c.nmr[i], x = nmX(s.ppm), y = base - (30 + (s.h / maxH) * 110) * kH - 14;
      for(var g = 0; g < 8; g++){
        var hit = placed.some(function(q){ return Math.abs(q.x - x) < 46 && Math.abs(q.y - y) < 36; });
        if(!hit) break;
        y -= 36;
      }
      y = Math.max(NM_T + 44, y);   // below the key row
      // Pinned under the key row and still on a neighbor's label: step sideways instead.
      for(var g2 = 0; g2 < 6 && placed.some(function(q){ return Math.abs(q.x - x) < 30 && Math.abs(q.y - y) < 30; }); g2++) x += 30;
      placed.push({ x:x, y:y }); lab[i] = y; labX[i] = x;
    });

    var sticks = c.nmr.map(function(s, i){
      var on = highlight === i;
      var n = MULT_LINES[s.mult] || 1;
      var dd = s.mult === 'dd';
      if(dd) n = 4;
      // Height is integration, so tall means "more hydrogens" the way it does
      // on a real spectrum, and the multiplet's lines share that total.
      var h = (30 + (s.h / maxH) * 110) * kH;
      var spacing = (s.mult === 'm' ? 3.4 : (s.j ? s.j * 0.55 : 3)) * kJ;
      var lines = '';
      for(var k = 0; k < n; k++){
        var off = (k - (n - 1) / 2) * spacing;
        // A doublet of doublets: two couplings, four equal lines.
        if(dd){ var J1 = (s.j2 || s.j || 7) * 0.55 * kJ, J2 = (s.j || 7) * 0.55 * kJ; off = ((k & 2) ? 0.5 : -0.5) * J1 + ((k & 1) ? 0.5 : -0.5) * J2; }
        /* Binomial intensities, and the AREA is what integration fixes, so a
           singlet of three hydrogens stands taller than a triplet of three,
           whose intensity is split 1:2:1 across its lines. Scaling height by
           the weight directly makes a quartet's tallest line almost invisible,
           so the contrast is softened with a fractional power while keeping
           the ordering right. */
        var weight = dd ? 0.25 : binomial(n - 1, k) / Math.pow(2, n - 1);
        var lh = h * 0.92 * Math.pow(weight, 0.6);
        lines += '<line x1="' + (nmX(s.ppm) + off).toFixed(1) + '" y1="' + base + '" ' +
                 'x2="' + (nmX(s.ppm) + off).toFixed(1) + '" y2="' + (base - lh).toFixed(1) + '" ' +
                 'stroke="' + (on ? 'var(--accent)' : 'var(--ink)') + '" stroke-width="2" stroke-linecap="round"/>';
      }
      return '<g class="sp-sig' + (on ? ' is-on' : '') + '" data-sig="' + i + '" tabindex="0" role="button" aria-pressed="' + (on ? 'true' : 'false') + '"' +
        ' aria-label="' + esc(s.ppm.toFixed(2) + ' ppm, ' + s.h + ' H, ' + (MULT_NAME[s.mult] || s.mult) + ', ' + s.label) + '">' +
        '<rect x="' + (nmX(s.ppm) - 26) + '" y="' + (lab[i] - 28).toFixed(1) + '" width="52" height="' + (base - lab[i] + 32).toFixed(1) + '" rx="6" fill="transparent"/>' +
        lines +
        '<text class="sp-int" x="' + labX[i].toFixed(1) + '" y="' + (lab[i] - 13).toFixed(1) + '" text-anchor="middle">' + s.h + 'H</text>' +
        '<text class="sp-mult" x="' + labX[i].toFixed(1) + '" y="' + (lab[i] + 2).toFixed(1) + '" text-anchor="middle">' + esc(MULT_ABBR[s.mult] || s.mult) + '</text>' +
        (lab[i] < base - h - 18 ? '<line class="sp-lead" x1="' + labX[i].toFixed(1) + '" y1="' + (lab[i] + 6).toFixed(1) + '" x2="' + nmX(s.ppm).toFixed(1) + '" y2="' + (base - h + 4).toFixed(1) + '"/>' : '') +
        '<title>' + esc(s.label) + '</title>' +
      '</g>';
    }).join('');

    var grid = [12,10,8,6,4,2,0].map(function(p){
      return '<line x1="' + nmX(p).toFixed(1) + '" y1="' + NM_T + '" x2="' + nmX(p).toFixed(1) + '" y2="' + base + '" stroke="var(--line-soft)" stroke-width="1"/>' +
        '<text class="sp-axis" x="' + nmX(p).toFixed(1) + '" y="' + (base + 18) + '" text-anchor="middle">' + p + '</text>';
    }).join('');

    return '<svg viewBox="0 0 ' + NM_W + ' ' + NM_H + '"' + (px ? ' class="sp-px"' : '') + ' role="group" aria-label="Proton NMR spectrum of ' + esc(c.name) + '">' +
      grid +
      '<line x1="' + NM_L + '" y1="' + base + '" x2="' + (NM_W - 14) + '" y2="' + base + '" stroke="var(--line)" stroke-width="1.5"/>' +
      '<text class="sp-axis sp-axis-t" x="' + (NM_W / 2) + '" y="' + (NM_H - 4) + '" text-anchor="middle">chemical shift (ppm)</text>' +
      '<text class="sp-key" x="' + (NM_W - 14) + '" y="' + (NM_T + 4) + '" text-anchor="end">' + (function(){
        var used = {}; c.nmr.forEach(function(s){ used[s.mult] = 1; });
        return Object.keys(used).map(function(m){ return esc((MULT_ABBR[m] || m) + ' ' + (MULT_NAME[m] || m)); }).join(' · ');
      })() + '</text>' +
      sticks +
    '</svg>';
  }

  function binomial(n, k){
    var r = 1;
    for(var i = 1; i <= k; i++) r = r * (n - i + 1) / i;
    return r;
  }

  var MULT_NAME = { s:'singlet', d:'doublet', t:'triplet', q:'quartet', quint:'quintet', sext:'sextet', sept:'septet', oct:'octet', non:'nonet', m:'multiplet', dd:'doublet of doublets' };

  /* ====================================================================== */
  /* Page                                                                    */
  /* ====================================================================== */

  var compound = COMPOUNDS[0];
  var hlIR = null, hlNMR = null;
  var puzzle = null, puzzleGuess = null;
  /* ---- Peaks and the hydrogens that make them ----------------------------

     The whole skill in ¹H NMR is the link between a signal and a set of
     hydrogens, so the predictor draws the molecule beside the spectrum and
     makes the link run both ways: tap a signal and its hydrogens light up,
     tap a carbon (or O, N) and its signal lights up. For the tabulated
     compounds the map below says which drawn atom carries each signal's
     hydrogens, signal by signal in the order the compound lists them; for a
     structure the student drew, spectra-predict.js reports the atoms itself.
     Styrene's two =CH₂ hydrogens are different signals on one drawn carbon,
     so tapping that carbon lights both. */
  var NMR_ATOMS = {
    ethanol:      { f:'CH3CH2OH',            sig:[['a1'],['a3'],['a2']] },
    acetone:      { f:'CH3COCH3',            sig:[['a1','a4']] },
    acetic:       { f:'CH3COOH',             sig:[['a1'],['a4']] },
    etac:         { f:'CH3COOCH2CH3',        sig:[['a6'],['a1'],['a5']] },
    toluene:      { f:'toluene',             sig:[['a7'],['r2','r3','r4','r5','r6']] },
    benzaldehyde: { f:'benzaldehyde',        sig:[['a7'],['r3','r4','r5'],['r2','r6']] },
    ether:        { f:'CH3CH2OCH2CH3',       sig:[['a1','a5'],['a2','a4']] },
    ethylamine:   { f:'CH3CH2NH2',           sig:[['a1'],['a3'],['a2']] },
    hexyne:       { f:'HC#CCH2CH2CH2CH3',    sig:[['a6'],['a4','a5'],['a1'],['a3']] },
    pxylene:      { f:'p-xylene',            sig:[['a7','a8'],['r2','r3','r5','r6']] },
    benzoic:      { f:'benzoic acid',        sig:[['r3','r5'],['r4'],['r2','r6'],['a9']] },
    'acetamide-sp':   { f:'CH3CONH2',        sig:[['a1'],['a4']] },
    'acetonitrile-sp':{ f:'CH3CN',           sig:[['a1']] },
    cyclohexanone:{ f:'cyclohexanone',       sig:[['r4'],['r3','r5'],['r2','r6']] },
    'phenol-sp':  { f:'phenol',              sig:[['a7'],['r2','r4','r6'],['r3','r5']] },
    'nitrobenzene-sp':{ f:'nitrobenzene',    sig:[['r3','r5'],['r4'],['r2','r6']] },
    styrene:      { f:'styrene',             sig:[['a8'],['a8'],['a7'],['r2','r3','r4','r5','r6']] },
    'isopropanol-sp': { f:'CH3CH(OH)CH3',    sig:[['a1','a4'],['a3'],['a2']] }
  };
  var SUBN = '₀₁₂₃₄₅₆₇₈₉';
  /* The structure and, per signal, the atom keys carrying its hydrogens. */
  function nmrMap(c){
    var B = window.OchemBuilder, Ch = window.OchemChem;
    if(!B || !Ch) return null;
    var st = null, sig = null;
    if(c.predicted && c._st){
      st = Ch.clone(c._st);
      sig = c.nmr.map(function(x){ return x.keys || []; });
    } else if(NMR_ATOMS[c.id]){
      var r = B.parse(NMR_ATOMS[c.id].f);
      if(!r || !r.st) return null;
      st = r.st; sig = NMR_ATOMS[c.id].sig;
    } else return null;
    B.centre(st);
    var mol = Ch.toMolecule(st);
    Object.keys(st.atoms).forEach(function(k){
      var a = st.atoms[k], m = mol.atoms[k];
      if(!a.el || a.group) return;
      var h = a.hFixed !== undefined ? a.hFixed : (a.hImplicit || 0);
      m.label = a.el + (h ? 'H' + (h > 1 ? SUBN[h] : '') : '');
      m.r = Math.max(m.r || 14, m.label.length > 2 ? 17 : 15);
      m.lp = 0;   // the lone pairs are not what this picture is about
    });
    /* The builder's layout puts 18-unit atoms 42 units apart, so the bonds
       between labelled atoms all but vanish; spread the skeleton half again
       (atoms keep their size) so every bond reads. */
    Object.keys(mol.atoms).forEach(function(k){ var t = mol.atoms[k]; t.x = 160 + (t.x - 160) * 1.5; t.y = 85 + (t.y - 85) * 1.5; });
    // Cropped to the molecule so a small one is drawn large enough to tap.
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    Object.keys(mol.atoms).forEach(function(k){ var t = mol.atoms[k];
      x0 = Math.min(x0, t.x - t.r - 6); x1 = Math.max(x1, t.x + t.r + 6); y0 = Math.min(y0, t.y - t.r - 6); y1 = Math.max(y1, t.y + t.r + 6); });
    var w = Math.max(200, x1 - x0), hh = Math.max(100, y1 - y0);
    mol.viewBox = Math.round((x0 + x1 - w) / 2) + ' ' + Math.round((y0 + y1 - hh) / 2) + ' ' + Math.round(w) + ' ' + Math.round(hh);
    var bySig = {};
    sig.forEach(function(keys, i){ keys.forEach(function(k){ (bySig[k] = bySig[k] || []).push(i); }); });
    return { mol: mol, sig: sig, bySig: bySig, st: st };
  }

  /* ---- Which bond an IR band is (tool review 2026-11) ---------------------

     NMR already lights the hydrogens of a tapped signal; IR now draws the
     molecule too and lights the bond a tapped band comes from. Read from the
     band's label and the structure itself, so it works for a molecule the
     student drew as well as for the listed ones:
       X–H stretches   the atom carrying that H (its label reads OH, NH₂, CH₃)
       C=O, C–O, C≡N, C≡C, C=C, N–O   those bonds
       ring bands      the ring
     Returns { atoms, bonds } (bond = [a, b]); empty when nothing fits. */
  function irLit(map, band){
    var out = { atoms: [], bonds: [] };
    if(!map || !map.st || !band) return out;
    var st = map.st, Ch = window.OchemChem, L = band.label;
    var keys = Object.keys(st.atoms).filter(function(k){ var a = st.atoms[k]; return a.el && !a.group; });
    function H(k){ var a = st.atoms[k]; return a.hFixed !== undefined ? a.hFixed : (a.hImplicit || 0); }
    function el(k){ return st.atoms[k].el; }
    function bonds(k){ return Ch.bondsAt(st, k); }
    function other(b, k){ return b.a === k ? b.b : b.a; }
    function ring(k){ return /^r\d/.test(k); }
    function bondsWhere(fn){ st.bonds.forEach(function(b){ if(b.order > 0 && fn(b)) out.bonds.push([b.a, b.b]); }); }
    function pair(b, x, y){ return (el(b.a) === x && el(b.b) === y) || (el(b.a) === y && el(b.b) === x); }
    if(/O–H/.test(L)) out.atoms = keys.filter(function(k){ return el(k) === 'O' && H(k) > 0; });
    else if(/N–H/.test(L)) out.atoms = keys.filter(function(k){ return el(k) === 'N' && H(k) > 0; });
    else if(/≡C–H/.test(L)) out.atoms = keys.filter(function(k){ return el(k) === 'C' && H(k) > 0 && bonds(k).some(function(b){ return b.order === 3; }); });
    else if(/aldehyde C–H/.test(L)) out.atoms = keys.filter(function(k){ return el(k) === 'C' && H(k) > 0 && bonds(k).some(function(b){ return b.order === 2 && el(other(b, k)) === 'O'; }); });
    else if(/sp² C–H|Ar–H/.test(L)) out.atoms = keys.filter(function(k){ return el(k) === 'C' && H(k) > 0 && bonds(k).some(function(b){ return b.order === 2 && el(other(b, k)) === 'C'; }); });
    else if(/sp³ C–H|alkyl C–H/.test(L)) out.atoms = keys.filter(function(k){ return el(k) === 'C' && H(k) > 0 && bonds(k).every(function(b){ return b.order === 1; }); });
    else if(/C=O/.test(L)) bondsWhere(function(b){ return b.order === 2 && pair(b, 'C', 'O'); });
    else if(/C–O/.test(L)) bondsWhere(function(b){ return b.order === 1 && pair(b, 'C', 'O'); });
    else if(/C≡N/.test(L)) bondsWhere(function(b){ return b.order === 3 && pair(b, 'C', 'N'); });
    else if(/C≡C/.test(L)) bondsWhere(function(b){ return b.order === 3 && pair(b, 'C', 'C'); });
    else if(/N–O/.test(L)) bondsWhere(function(b){ return pair(b, 'N', 'O'); });
    else if(/aromatic C=C/.test(L)) bondsWhere(function(b){ return ring(b.a) && ring(b.b); });
    else if(/C=C/.test(L)) bondsWhere(function(b){ return b.order === 2 && pair(b, 'C', 'C') && !(ring(b.a) && ring(b.b)); });
    else if(/ring|substitut/.test(L)) out.atoms = keys.filter(ring);
    return out;
  }
  /* The molecule beside the IR spectrum, the tapped band's bond lit: a wide
     soft line under each bond, the atom ringed for an X–H stretch. */
  function irMolSvg(map, lit, label){
    var mol = Object.assign({}, map.mol, { atoms: map.mol.atoms, bonds: map.mol.bonds });
    mol.decor = lit.bonds.map(function(b){
      var A = mol.atoms[b[0]], Z = mol.atoms[b[1]]; if(!A || !Z) return '';
      return '<line class="sp-bondlit" x1="' + A.x + '" y1="' + A.y + '" x2="' + Z.x + '" y2="' + Z.y + '"/>';
    }).join('');
    var tappable = Object.keys(map.irBy || {});
    return window.OchemMolecules.svg(mol, { clickable: tappable.length ? tappable : null, highlight: lit.atoms, caption: '', label: label });
  }

  var score = { right:0, total:0 };

  /* Landing (owner brief 2026-10-09): mode switch and a plain first step,
     six compounds with the rest and Predict your own behind one disclosure,
     the two spectra as the main event, and each band table, the
     degrees-of-unsaturation working and the caveats on demand. */
  root.innerHTML =
    '<div class="tool-modes">' +
      '<div class="tseg" id="spMode" role="group" aria-label="Mode">' +
        '<button type="button" data-mode="predict" class="on">Read a spectrum</button>' +
        '<button type="button" data-mode="puzzle">Identify it</button>' +
        '<button type="button" data-mode="ref">Reference</button>' +
      '</div>' +
      '<span class="tmuted tool-meta" id="spScore"></span>' +
    '</div>' +

    '<div id="spPredict">' +
      '<div class="tpanel">' +
        '<div class="tpanel__head"><span>Pick a compound</span></div>' +
        '<details class="tool-more" id="spMore"><summary>Other compounds, or draw your own</summary>' +
          '<div class="trow" style="margin-top:12px;">' +
            '<button type="button" class="tchip tchip--ghost" id="spBuildToggle">Predict your own &rarr;</button>' +
          '</div>' +
          '<div id="spBuilder" hidden></div>' +
          '<div id="spBuildMsg"></div>' +
          '<div id="spSend"></div>' +
        '</details>' +
      '</div>' +
      '<div id="spPredicted"></div>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head"><span>Infrared</span><span class="tmuted" id="spName"></span></div>' +
        '<div class="sp-link sp-irlink">' +
          '<div class="sp-link__mol" id="spIRMol"></div>' +
          '<div class="sp-chart" id="spIR"></div>' +
        '</div>' +
        '<div id="spIRNote"></div>' +
      '</div>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head"><span>¹H NMR</span><span class="tmuted">tap a signal or an atom</span></div>' +
        '<div class="sp-link sp-nmrlink">' +
          '<div class="sp-link__mol" id="spMol"></div>' +
          '<div class="sp-chart" id="spNMR"></div>' +
        '</div>' +
        '<div class="sp-linknote" id="spLinkNote" aria-live="polite"></div>' +
        '<div id="spNMRNote"></div>' +
      '</div>' +
      '<div class="tpanel">' +
        '<details class="tool-more tool-more--flush" id="spDouBox"><summary>Degrees of unsaturation</summary>' +
          '<div id="spDou"></div>' +
        '</details>' +
      '</div>' +
    '</div>' +

    '<div id="spPuzzle" hidden>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head"><span>The data</span>' +
          '<button type="button" class="tchip" id="spNew">New unknown</button></div>' +
        '<div id="spPuzzleData"></div>' +
      '</div>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head">' +
          '<span>What is it?</span>' +
          '<div class="tseg" id="spAnsMode">' +
            '<button type="button" data-ans="pick" class="on">Choose from four</button>' +
            '<button type="button" data-ans="draw">Draw it</button>' +
          '</div>' +
        '</div>' +
        '<div id="spPickWrap">' +
          '<div class="tchips" id="spOptions"></div>' +
        '</div>' +
        '<div id="spDrawWrap" hidden>' +
          '<p class="tmuted" style="margin-top:0;">Four candidates turn an interpretation into a process of elimination, ' +
          'you can get there by ruling out three structures without ever reading the spectrum forwards. Draw what you ' +
          'think it is instead, and the answer is checked as a structure rather than as a choice.</p>' +
          '<div id="spAnswerBuilder"></div>' +
          '<div class="trow" style="margin-top:12px;">' +
            '<button type="button" class="btn-press" id="spCheckDraw">Check my structure</button>' +
          '</div>' +
          '<div id="spDrawMsg" style="margin-top:12px;" aria-live="polite"></div>' +
        '</div>' +
        '<div aria-live="polite" id="spPuzzleVerdict" style="margin-top:14px;"></div>' +
      '</div>' +
    '</div>' +

    '<div id="spRef" hidden>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head">Where things absorb, infrared</div>' +
        '<div id="spRefIR"></div>' +
      '</div>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head">Where things appear, ¹H NMR</div>' +
        '<div id="spRefNMR"></div>' +
      '</div>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head">Degrees of unsaturation from a formula</div>' +
        '<div class="trow">' +
          '<input type="text" class="tselect" id="spFormula" value="C7H6O" style="max-width:220px;" aria-label="Molecular formula">' +
          '<span class="tmuted">try C₇H₆O, C₆H₆, C₄H₈O₂</span>' +
        '</div>' +
        '<div id="spDouCalc" style="margin-top:14px;"></div>' +
      '</div>' +
    '</div>';

  document.getElementById('spMode').querySelectorAll('button').forEach(function(b){
    b.addEventListener('click', function(){
      var m = b.getAttribute('data-mode');
      document.getElementById('spMode').querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x === b); });
      document.getElementById('spPredict').hidden = m !== 'predict';
      document.getElementById('spPuzzle').hidden = m !== 'puzzle';
      document.getElementById('spRef').hidden = m !== 'ref';
      // The packing depends on the chart's width, which is only known once the view is showing.
      if(m === 'ref') redrawRef();
      if(m === 'puzzle' && !puzzle) newPuzzle();
    });
  });

  /* ---- Predict mode ------------------------------------------------------ */

  // The compounds: the first six "Start here", the rest "More compounds" (one dropdown on the stage, set up with the studio).
  var cPick = null;
  function pickCompound(id){
    COMPOUNDS.forEach(function(c){ if(c.id === id) compound = c; });
    hlIR = null; hlNMR = null;
    renderPredict();
  }

  function syncState(){
    if(!window.OchemToolState) return;
    if(typeof X !== 'undefined' && X) return;
    var m = document.getElementById('spMode').querySelector('.on');
    var mode = m ? m.getAttribute('data-mode') : 'predict';
    window.OchemToolState.write({
      mode: mode === 'predict' ? null : mode,
      c: (mode === 'predict' && compound && !compound.predicted) ? compound.id : null
    });
  }

  var spIROpen = false, spNMROpen = false;
  function renderPredict(){
    syncState();
    var ci = COMPOUNDS.indexOf(compound);
    if(ci >= 0 && cPick) cPick.value(compound.id);
    if(ci >= 6) document.getElementById('spMore').open = true;
    document.getElementById('spName').textContent =
      (compound.structure ? compound.structure + ' · ' : '') + compound.formula;

    var warn = document.getElementById('spPredicted');
    if(warn){
      warn.innerHTML = compound.predicted
        ? '<div class="tnote tnote--warn"><span class="tnote__k">Predicted, not measured</span>' +
          'The NMR shifts are an estimate, usually within a few tenths of a ppm. ' +
          '<details class="tool-more tool-more--why tool-more--flush"><summary>Show the reasoning</summary><p>The IR bands are a lookup over the functional groups in what you drew, and at this level that is genuinely how an IR is read, ' +
          'those positions are as trustworthy as the tabulated ones. The NMR shifts are an additive estimate: a base value for each ' +
          'CH₃, CH₂ or CH plus a contribution for everything attached to it or next to it. That is the model the course teaches and it ' +
          'lands within a few tenths of a ppm for ordinary compounds, but it is not a calculation, and it will be wrong about anything ' +
          'unusual. Checked against the ten tabulated compounds here, it reproduces every one.</p></details></div>'
        : '';
    }

    document.getElementById('spIR').innerHTML = irSpectrum(compound, hlIR, true);
    document.getElementById('spIR').querySelectorAll('.sp-peak').forEach(function(g){
      var pick = function(){ hlIR = parseInt(g.getAttribute('data-peak'), 10); renderPredict(); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(); } });
    });

    var irMap = nmrMap(compound), elIRMol = document.getElementById('spIRMol');
    if(irMap && window.OchemMolecules){
      // Which band each atom answers to: the first band that lights it.
      irMap.irBy = {};
      compound.ir.forEach(function(p, i){
        var l = irLit(irMap, p);
        l.atoms.concat(l.bonds.reduce(function(a, b){ return a.concat(b); }, [])).forEach(function(k){ if(irMap.irBy[k] === undefined) irMap.irBy[k] = i; });
      });
      var litNow = hlIR !== null ? irLit(irMap, compound.ir[hlIR]) : { atoms: [], bonds: [] };
      elIRMol.innerHTML = irMolSvg(irMap, litNow, compound.name + ', structure' + (hlIR !== null ? ', ' + compound.ir[hlIR].label + ' lit' : ''));
      elIRMol.hidden = false;
      elIRMol.querySelectorAll('.atom[data-key]').forEach(function(g){
        var k = g.getAttribute('data-key'), bi = irMap.irBy[k];
        if(bi === undefined) return;
        g.setAttribute('aria-label', irMap.mol.atoms[k].label + ': band at ' + compound.ir[bi].cm + ' per centimetre, ' + compound.ir[bi].label);
        var pick = function(){
          // An atom in several bands (C–O and O–H) steps through them.
          var mine = compound.ir.map(function(p, i){ return i; }).filter(function(i){
            var l = irLit(irMap, compound.ir[i]);
            return l.atoms.indexOf(k) >= 0 || l.bonds.some(function(b){ return b.indexOf(k) >= 0; });
          });
          var at = mine.indexOf(hlIR);
          hlIR = mine[(at + 1) % mine.length];
          renderPredict();
          var again = document.querySelector('#spIRMol .atom[data-key="' + k + '"]'); if(again) again.focus();
        };
        g.addEventListener('click', pick);
        g.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(); } });
      });
    } else { elIRMol.innerHTML = ''; elIRMol.hidden = true; }

    var irPeak = hlIR !== null && compound.ir[hlIR];
    document.getElementById('spIRNote').innerHTML =
      (irPeak ? '<p class="sp-linknote"><b>' + irPeak.cm + ' cm⁻¹ · ' + esc(irPeak.label) + '</b><span class="sp-linknote__why">' + esc(irPeak.note) + '</span></p>'
              : '<p class="sp-linknote"><span class="tmuted">Tap a marker on the spectrum to see what that band means.</span></p>') +
      '<details class="tool-more tool-more--why"' + (spIROpen ? ' open' : '') + ' id="spIRBox"><summary>Every band, in a table</summary>' +
      '<div class="ttable-scroll" tabindex="0" role="region" aria-label="IR bands">' + '<table class="ttable"><thead><tr><th>cm⁻¹</th><th>Assignment</th><th>What it tells you</th></tr></thead><tbody>' +
      compound.ir.map(function(p, i){
        return '<tr class="' + (hlIR === i ? 'sp-row-on' : '') + '"><td class="num">' + p.cm + '</td>' +
          '<td style="white-space:nowrap;"><b>' + esc(p.label) + '</b></td><td>' + esc(p.note) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="tmuted" style="margin-top:10px;">Click a marker on the spectrum to highlight its row. The marked bands are drawn from these ' +
      'numbers. The unmarked ones are what every real spectrum also has: the C–H bends near 1460 and 1375, weak ring overtones between 2000 and 1650, ' +
      'and below 1500 the fingerprint region, drawn here as an illustrative pattern, not this compound’s measured one. On a real spectrum ' +
      'the fingerprint is used only to match against a known reference; here, read the marked bands.</p></details>';
    document.getElementById('spIRBox').addEventListener('toggle', function(e){ spIROpen = e.target.open; });

    document.getElementById('spNMR').innerHTML = nmrSpectrum(compound, hlNMR, true);
    document.getElementById('spNMR').querySelectorAll('.sp-sig').forEach(function(g){
      var pick = function(){
        var i = parseInt(g.getAttribute('data-sig'), 10);
        hlNMR = hlNMR === i ? null : i;
        renderPredict();
        var again = document.querySelector('#spNMR .sp-sig[data-sig="' + i + '"]'); if(again) again.focus();
      };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(); } });
    });

    var map = nmrMap(compound);
    var elMol = document.getElementById('spMol');
    var elLN = document.getElementById('spLinkNote');
    if(map && window.OchemMolecules){
      var lit = hlNMR !== null && map.sig[hlNMR] ? map.sig[hlNMR] : [];
      elMol.innerHTML = window.OchemMolecules.svg(map.mol, {
        clickable: Object.keys(map.bySig), highlight: lit, caption: '',
        label: compound.name + ', structure'
      });
      elMol.hidden = false;
      elMol.querySelectorAll('.atom[data-key]').forEach(function(g){
        var k = g.getAttribute('data-key'), sigs = map.bySig[k];
        if(!sigs) return;
        var s0 = compound.nmr[sigs[0]];
        g.setAttribute('aria-label', map.mol.atoms[k].label + ': signal at ' + s0.ppm.toFixed(2) + ' ppm' + (sigs.length > 1 ? ' and ' + (sigs.length - 1) + ' more' : ''));
        var pick = function(){
          // a carbon carrying two signals (styrene's =CH₂) steps through them
          var at = sigs.indexOf(hlNMR);
          hlNMR = sigs[(at + 1) % sigs.length];
          renderPredict();
          var again = document.querySelector('#spMol .atom[data-key="' + k + '"]'); if(again) again.focus();
        };
        g.addEventListener('click', pick);
        g.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(); } });
      });
    } else {
      elMol.innerHTML = ''; elMol.hidden = true;
    }
    if(hlNMR !== null && compound.nmr[hlNMR]){
      var hs = compound.nmr[hlNMR];
      var nAt = map && map.sig[hlNMR] ? map.sig[hlNMR].length : 0;
      elLN.innerHTML = '<b>' + hs.ppm.toFixed(2) + ' ppm, ' + hs.h + 'H, ' + esc(MULT_NAME[hs.mult] || hs.mult) + '</b> · ' + esc(hs.label) +
        (nAt > 1 ? ' <span class="tmuted">(' + nAt + ' equivalent positions, one signal)</span>' : '') +
        '<span class="sp-linknote__why">' + esc(hs.note) + '</span>';
    } else {
      elLN.innerHTML = '<span class="tmuted">Each signal is one set of equivalent hydrogens. Tap one to see which.</span>';
    }

    var totalH = compound.nmr.reduce(function(n, s){ return n + s.h; }, 0);
    document.getElementById('spNMRNote').innerHTML =
      '<details class="tool-more tool-more--why"' + (spNMROpen ? ' open' : '') + ' id="spNMRBox"><summary>Every signal, in a table</summary>' +
      '<div class="ttable-scroll" tabindex="0" role="region" aria-label="NMR signals">' + '<table class="ttable"><thead><tr><th>ppm</th><th>Integration</th><th>Shape</th><th>Assignment</th><th>Why</th></tr></thead><tbody>' +
      compound.nmr.slice().sort(function(a, b){ return a.ppm - b.ppm; }).map(function(s){
        var i = compound.nmr.indexOf(s);
        return '<tr class="' + (hlNMR === i ? 'sp-row-on' : '') + '"><td class="num">' + s.ppm.toFixed(2) + '</td>' +
          '<td class="num">' + s.h + 'H</td>' +
          '<td style="white-space:nowrap;">' + esc(MULT_NAME[s.mult] || s.mult) +
            (s.j ? ' <span class="tmuted">J ≈ ' + s.j + ' Hz</span>' : '') + '</td>' +
          '<td style="white-space:nowrap;"><b>' + esc(s.label) + '</b></td><td>' + esc(s.note) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="tmuted" style="margin-top:10px;">' + compound.nmr.length + ' signal' + (compound.nmr.length === 1 ? '' : 's') +
      ' for ' + totalH + ' hydrogens. The number of signals counts distinct environments, not hydrogens, ' +
      'symmetry is why those two numbers differ.</p></details>';
    document.getElementById('spNMRBox').addEventListener('toggle', function(e){ spNMROpen = e.target.open; });

    renderDou(document.getElementById('spDou'), compound.formula, compound);
  }

  function renderDou(el, formula, c){
    var counts = parseFormula(formula);
    if(!counts){ el.innerHTML = '<div class="tempty">Enter a molecular formula.</div>'; return; }
    var d = degreesOfUnsaturation(counts);

    if(d < 0 || d % 0.5 !== 0){
      el.innerHTML = '<div class="tnote tnote--bad"><span class="tnote__k">That formula does not work</span>' +
        'Degrees of unsaturation came out as ' + d + '. A real neutral molecule always gives a whole number ' +
        'that is zero or more, so there is a typo in the formula.</div>';
      return;
    }

    var reading = d === 0 ? 'No rings and no pi bonds, this is fully saturated.'
      : d === 1 ? 'One ring OR one double bond. Exactly one of the two, and the spectra have to tell you which.'
      : d === 4 ? 'Four is the number to recognize on sight: a benzene ring is three pi bonds plus one ring. If a formula gives four and the IR shows C–H above 3000, look for an aromatic ring before anything else.'
      : d === 5 ? 'Five. Most often a benzene ring (which accounts for four) plus one more pi bond, a carbonyl, usually. Check the carbonyl region next.'
      : d >= 6 ? d + ', likely a ring or two plus several pi bonds.'
      : d + ' rings and pi bonds between them, in some combination.';

    el.innerHTML =
      '<div class="tstat">' +
        '<div><div class="k">Formula</div><div class="v" style="font-size:16px;">' + esc(formula) + '</div></div>' +
        '<div><div class="k">Degrees of unsaturation</div><div class="v">' + d + '</div></div>' +
      '</div>' +
      '<div class="tnote tnote--info"><span class="tnote__k">What that means</span>' + esc(reading) + '</div>' +
      '<p class="tmuted" style="margin:0;">DoU = (2C + 2 + N − H − halogens) ÷ 2 = ' +
      '(2×' + (counts.C || 0) + ' + 2 + ' + (counts.N || 0) + ' − ' + (counts.H || 0) + ' − ' +
      ((counts.F||0)+(counts.Cl||0)+(counts.Br||0)+(counts.I||0)) + ') ÷ 2 = <b>' + d + '</b>. ' +
      'Oxygen is absent from the formula because adding an oxygen into a chain changes nothing about how ' +
      'saturated it is.' + (c ? ' ' + esc(c.tell) : '') + '</p>';
  }

  /* ---- Reference mode ---------------------------------------------------- */

  /* Regions overlap, that is the point of them, so they are packed onto as
     many rows as it takes for no two to collide. The collision test uses the
     LABEL's extent, not the band's: "≡C–H" occupies sixty wavenumbers and
     about forty pixels of text, and packing by the band alone produced a chart
     whose labels sat on top of each other and were then clipped to
     unreadable stubs ("p² C–", "atic substit"). */
  function packRows(items, spanOf){
    var rows = [];
    items.forEach(function(it){
      var span = spanOf(it);
      for(var r = 0; r < rows.length; r++){
        if(rows[r] <= span.left){ it.row = r; rows[r] = span.right; return; }
      }
      it.row = rows.length;
      rows.push(span.right);
    });
    return rows.length;
  }

  var ROW_H = 30;

  // Roughly how much horizontal room a label needs, as a percentage of the
  // chart width. Approximate on purpose: it only has to be close enough to
  // keep two labels from sharing a row.
  // The chart's real width in pixels, measured when the Reference view is drawn (phones are ~300px, not 900).
  var refW = 900;
  function labelSpan(leftPct, widthPct, label){
    // labels are 12 px on a phone stage (10 px elsewhere), so the width estimate scales with them
    var estPct = (label.length * 6.4 * (document.querySelector('.ls-root.ls-phone') ? 1.2 : 1) + 14) / refW * 100;
    // A label that would run past the right end of the axis hangs left from its bar's end instead.
    if(leftPct + Math.max(widthPct, estPct) > 100 && estPct > widthPct){
      return { left: Math.max(0, leftPct + widthPct - estPct), right: leftPct + widthPct + 1, flip: true };
    }
    return { left: leftPct, right: leftPct + Math.max(widthPct, estPct) + 1 };
  }

  /* Reference charts as a list with range bars (audit 2026-10: about 30
     packed labels overlapped at 11 to 12 px). One row per band, its name on
     the left at full size, a bar on a shared axis on the right; the axis is
     printed once at the top. Rows are the same buttons as before. */
  function bandList(items, ticks, pos){
    return '<div class="sp-rlist">' +
      '<div class="sp-rlist__axis" aria-hidden="true"><span></span><span class="sp-rlist__ticks">' +
        ticks.map(function(t){ return '<i style="left:' + pos(t).toFixed(2) + '%">' + t + '</i>'; }).join('') + '</span></div>' +
      items.map(function(it){
        return '<button type="button" class="sp-band sp-rrow' + (it.variable ? ' sp-band--variable' : '') + '" data-idx="' + it.idx + '">' +
          '<span class="sp-rrow__name">' + esc(it.label) + '</span>' +
          '<span class="sp-rrow__track"><span class="sp-rrow__bar" style="left:' + it.left.toFixed(2) + '%;width:' + it.width.toFixed(2) + '%"></span></span>' +
        '</button>';
      }).join('') + '</div>';
  }

  function bandMarkup(items, note){
    var count = packRows(items, function(it){ return it.span; });
    return '<div class="sp-bands" style="height:' + (count * ROW_H + 4) + 'px;">' +
      items.map(function(it){
        return '<button type="button" class="sp-band' + (it.variable ? ' sp-band--variable' : '') + (it.span.flip ? ' sp-band--flip' : '') + '" ' +
          'data-idx="' + it.idx + '" style="left:' + it.left.toFixed(2) + '%;width:' + it.width.toFixed(2) + '%;' +
          'top:' + (it.row * ROW_H) + 'px;">' +
          '<span class="sp-band__bar"></span>' +
          '<span class="sp-band__label">' + esc(it.label) + '</span>' +
        '</button>';
      }).join('') +
    '</div>';
  }

  function renderRef(){
    var host = document.getElementById('spRefIR');
    var w = host && host.getBoundingClientRect().width;
    if(w) refW = w;
    renderRef.drawnAt = w || 0;
    var irItems = IR_BANDS.map(function(b, i){
      var left = (IR_MAX - b.hi) / (IR_MAX - IR_MIN) * 100;
      var width = Math.max((b.hi - b.lo) / (IR_MAX - IR_MIN) * 100, 1);
      return { idx:i, label:b.label, left:left, width:width, span:labelSpan(left, width, b.label) };
    });

    document.getElementById('spRefIR').innerHTML =
      bandList(irItems.slice().sort(function(a, b){ return a.left - b.left; }), [4000, 3000, 2000, 1000, 500],
        function(cm){ return (IR_MAX - cm) / (IR_MAX - IR_MIN) * 100; }) +
      '<div id="spBandNote" class="tnote" style="margin-top:24px;"><span class="tnote__k">Pick a band</span>' +
        'Every region above is a place something absorbs, and they overlap because real spectra do. Click one to ' +
        'find out what it is and what its shape adds. The single most useful line on the whole axis is 3000: ' +
        'C–H above it is sp², C–H below it is sp³.</div>';

    document.getElementById('spRefIR').querySelectorAll('.sp-band').forEach(function(b){
      b.addEventListener('click', function(){
        var band = IR_BANDS[parseInt(b.getAttribute('data-idx'), 10)];
        document.getElementById('spRefIR').querySelectorAll('.sp-band').forEach(function(x){ x.classList.toggle('on', x === b); });
        document.getElementById('spBandNote').innerHTML =
          '<span class="tnote__k">' + esc(band.label) + ' · ' + band.lo + '–' + band.hi + ' cm⁻¹ · ' + esc(band.shape) + '</span>' + esc(band.note);
      });
    });

    var nmrItems = NMR_ZONES.map(function(z, i){
      // The carboxylic-acid region runs past the top of the axis; clamp it so
      // the band starts at the edge rather than off the left of the chart.
      var hi = Math.min(z.hi, NM_MAX);
      var left = (NM_MAX - hi) / NM_MAX * 100;
      var width = Math.max((hi - z.lo) / NM_MAX * 100, 1);
      return { idx:i, label:z.label, variable:z.variable, left:left, width:width,
               span:labelSpan(left, width, z.label) };
    });

    document.getElementById('spRefNMR').innerHTML =
      bandList(nmrItems.slice().sort(function(a, b){ return a.left - b.left; }), [12, 10, 8, 6, 4, 2, 0],
        function(p){ return (NM_MAX - p) / NM_MAX * 100; }) +
      '<div id="spZoneNote" class="tnote" style="margin-top:24px;"><span class="tnote__k">Pick a region</span>' +
        'Downfield is to the LEFT, which catches people out. Everything on this axis comes down to one idea: ' +
        'anything that pulls electron density away from a hydrogen leaves it exposed to the magnetic field, ' +
        'and exposed hydrogens appear further left.</div>';

    document.getElementById('spRefNMR').querySelectorAll('.sp-band').forEach(function(b){
      b.addEventListener('click', function(){
        var z = NMR_ZONES[parseInt(b.getAttribute('data-idx'), 10)];
        document.getElementById('spRefNMR').querySelectorAll('.sp-band').forEach(function(x){ x.classList.toggle('on', x === b); });
        document.getElementById('spZoneNote').innerHTML =
          '<span class="tnote__k">' + esc(z.label) + ' · ' + z.lo + '–' + z.hi + ' ppm</span>' + esc(z.note);
      });
    });

    var input = document.getElementById('spFormula');
    var update = function(){ renderDou(document.getElementById('spDouCalc'), input.value, null); };
    input.addEventListener('input', update);
    update();
  }

  function redrawRef(){
    var host = document.getElementById('spRefIR');
    var w = host && host.getBoundingClientRect().width;
    if(w && Math.abs(w - (renderRef.drawnAt || 0)) > 20) renderRef();
  }
  if(window.addEventListener) window.addEventListener('resize', function(){ if(!document.getElementById('spRef').hidden) redrawRef(); });

  /* ---- Puzzle mode ------------------------------------------------------- */

  function newPuzzle(){
    var pool = COMPOUNDS.slice();
    var answer = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    var options = [answer];
    while(options.length < 4 && pool.length){
      options.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    options.sort(function(){ return Math.random() - 0.5; });
    puzzle = { answer: answer, options: options };
    puzzleGuess = null;
    var dm = document.getElementById('spDrawMsg');
    if(dm) dm.innerHTML = '';
    if(ansBuilderApi) ansBuilderApi.clear();
    renderPuzzle();
  }

  function renderPuzzle(){
    if(!puzzle) return;
    var c = puzzle.answer;
    var counts = parseFormula(c.formula);
    var d = degreesOfUnsaturation(counts);

    /* The unknown is presented the way an exam presents one: formula, a peak
       list, a signal list, and no name anywhere. The drawn spectra are shown
       too, because reading the shape is half the skill and a table of numbers
       quietly removes that half. */
    document.getElementById('spPuzzleData').innerHTML =
      '<div class="tstat">' +
        '<div><div class="k">Molecular formula</div><div class="v" style="font-size:16px;">' + esc(c.formula) + '</div></div>' +
        '<div><div class="k">Degrees of unsaturation</div><div class="v">' + d + '</div></div>' +
        '<div><div class="k">NMR signals</div><div class="v">' + c.nmr.length + '</div></div>' +
      '</div>' +
      '<div class="sp-chart">' + irSpectrum(c, null) + '</div>' +
      '<div class="sp-chart" style="margin-top:12px;">' + nmrSpectrum(c, null) + '</div>' +
      '<div class="ttable-scroll" style="margin-top:12px;"><table class="ttable">' +
        '<thead><tr><th>IR (cm⁻¹)</th><th>¹H NMR</th></tr></thead><tbody><tr>' +
        '<td>' + c.ir.map(function(p){ return p.cm + (p.d > 60 ? ' (strong)' : p.d < 30 ? ' (weak)' : ''); }).join('<br>') + '</td>' +
        '<td>' + c.nmr.slice().sort(function(a, b){ return b.ppm - a.ppm; }).map(function(s){
          return s.ppm.toFixed(2) + ' ppm, ' + s.h + 'H, ' + (MULT_NAME[s.mult] || s.mult);
        }).join('<br>') + '</td>' +
        '</tr></tbody></table></div>';

    document.getElementById('spOptions').innerHTML = puzzle.options.map(function(o){
      var state = '';
      if(puzzleGuess){
        if(o.id === c.id) state = ' sp-opt--right';
        else if(o.id === puzzleGuess) state = ' sp-opt--wrong';
      }
      return '<button type="button" class="tchip' + state + (puzzleGuess ? ' ' : '') + '" data-id="' + esc(o.id) + '"' +
        (puzzleGuess ? ' disabled' : '') + '>' + esc(o.structure) + '</button>';
    }).join('');

    document.getElementById('spOptions').querySelectorAll('.tchip').forEach(function(b){
      b.addEventListener('click', function(){
        if(puzzleGuess) return;
        puzzleGuess = b.getAttribute('data-id');
        score.total++;
        if(puzzleGuess === c.id) score.right++;
        renderPuzzle();
      });
    });

    document.getElementById('spScore').textContent = score.total ? score.right + ' of ' + score.total + ' right' : '';

    var elV = document.getElementById('spPuzzleVerdict');
    if(!puzzleGuess){
      elV.innerHTML = '<p class="tmuted" style="margin:0;">Work from the largest clues down: the degrees of unsaturation, ' +
        'then the carbonyl region, then whether there is an O–H or N–H, then the integration ratio.</p>';
      return;
    }

    var right = puzzleGuess === c.id;
    elV.innerHTML =
      '<div class="tnote ' + (right ? 'tnote--good' : 'tnote--bad') + '">' +
        '<span class="tnote__k">' + (right ? 'Correct' : 'It was ' + esc(c.name)) + '</span>' +
        esc(c.name) + ', ' + esc(c.structure) + '. ' + esc(c.tell) +
      '</div>' +
      '<div class="ttable-scroll"><table class="ttable"><thead><tr><th>Peak</th><th>Why it is there</th></tr></thead><tbody>' +
      c.ir.map(function(p){
        return '<tr><td class="num" style="white-space:nowrap;">' + p.cm + ', ' + esc(p.label) + '</td><td>' + esc(p.note) + '</td></tr>';
      }).join('') +
      c.nmr.map(function(s){
        return '<tr><td class="num" style="white-space:nowrap;">' + s.ppm.toFixed(2) + ' ppm, ' + esc(s.label) + '</td><td>' + esc(s.note) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<button type="button" class="tchip" id="spNext" style="margin-top:12px;">Next unknown</button>';

    elV.querySelector('#spNext').addEventListener('click', newPuzzle);
  }

  document.getElementById('spNew').addEventListener('click', newPuzzle);


  /* ---- Tools v2 (docs/tools-v2-spectroscopy-brief.md) ----------------------
     Explore is the picture in spectroscopy-explore.js (IR: a scan knob, the absorbing bond stretches; ¹H NMR: tap a
     signal or an atom, its H and the neighbors that split it glow, a splitting tree grows). Test yourself: Identify
     it (the old unknown, unchanged), Name the band, Read the signal and Degrees of unsaturation (new drills drawn from
     generated pools), then the quiz. "?" holds the old Reference (band and zone charts), the formula calculator, Draw
     your own (the builder; a drawn structure becomes the Explore molecule) and the note on the band or signal last
     tapped. The old mode switch (#spMode) stays in the page, hidden; the dropdown drives it. */
  var studio = window.OchemStudio || null, ls = null, kitApi = null, X = null;
  var Kit = window.OchemStudioKit, K2 = window.LevlKit2;
  function cur(){ return kitApi && kitApi.mode() === 'quiz' ? kitApi.part() : null; }
  var drill = { band: null, sig: null, dou: null }, MolR = window.OchemMolecules, booted = false;
  if(studio && Kit && Kit.kit2 && K2 && window.OchemSpectroExplore){
    var $ = function(id){ return document.getElementById(id); };
    var mk = function(cls, html){ var d = document.createElement('div'); d.className = cls; if(html) d.innerHTML = html; return d; };
    studio.root.classList.add('sp-ls');
    X = window.OchemSpectroExplore(K2, { COMPOUNDS: COMPOUNDS, IR_BANDS: IR_BANDS, irBands: irBands, irTAt: irTAt, nmrMap: nmrMap, irLit: irLit,
      MULT_NAME: MULT_NAME, binomial: binomial,
      openBuilder: function(){ openBuilderSheet(); },
      onPick: function(tab, item, c){ notePick(tab, item, c); },
      onCompound: function(c){ if(booted && !c.predicted && window.OchemToolState) window.OchemToolState.write({ mode: null, c: c.id }); } });
    var puzStage = mk('sp2-q sp2-puz'), puzDet = mk('ls-sec sp-ls-puzdet');
    var ansBox = mk('sp-ls-ans sp2-dock'); ansBox.appendChild($('spAnsMode')); ansBox.appendChild($('spPickWrap')); ansBox.appendChild($('spDrawWrap'));
    ansBox.appendChild($('spNew'));
    var bandStage = mk('sp2-q'), bandDock = mk('sp2-dock', '<p class="ls-lbl">Which bond makes the marked band?</p><div class="tchips" id="spBandOpts"></div><button type="button" class="tchip" id="spBandNew">New spectrum</button>');
    var sigStage = mk('sp2-q'), sigDock = mk('sp2-dock', '<p class="ls-lbl" id="spSigAsk"></p><div class="tchips" id="spSigOpts"></div><button type="button" class="tchip" id="spSigNew">New molecule</button>');
    var douStage = mk('sp2-q'), douDock = mk('sp2-dock', '<p class="ls-lbl">How many degrees of unsaturation?</p><div class="tchips" id="spDouOpts"></div><button type="button" class="tchip" id="spDouNew">New formula</button>');
    var bandWhy = mk('sp2-why'), sigWhy = mk('sp2-why'), douWhy = mk('sp2-why');
    var STAGE = { puzzle: puzStage, band: bandStage, signal: sigStage, dou: douStage };
    var WHY = { puzzle: [$('spPuzzleVerdict'), $('spDrawMsg')], band: [bandWhy], signal: [sigWhy], dou: [douWhy] };
    Object.keys(STAGE).forEach(function(k){ X.test.appendChild(STAGE[k]); STAGE[k].hidden = true; });
    studio.add('why', [$('spPuzzleVerdict'), $('spDrawMsg'), bandWhy, sigWhy, douWhy], { mode: 'quiz' });
    // "?": what was last tapped, the reference charts, the formula calculator, Draw your own, how far to trust it
    var ref = mk('sp2-ref');
    ref.innerHTML = '<p><button type="button" class="tk2-how" id="spRefHow">Show me how</button></p><div id="spPickNote"></div>' +
      '<h3>Where things absorb: infrared</h3>';
    ref.appendChild($('spRefIR'));
    ref.appendChild(mk('', '<h3>Where things appear: ¹H NMR</h3>'));
    ref.appendChild($('spRefNMR'));
    var formula = mk('sp-ls-formula', '<h3>Degrees of unsaturation from a formula</h3><p class="ls-lbl"><label for="spFormula">Molecular formula</label></p>');
    var fIn = $('spFormula'), fTry = fIn.nextSibling;
    formula.appendChild(fIn); if(fTry) formula.appendChild(fTry); formula.appendChild($('spDouCalc'));
    ref.appendChild(formula);
    var more = $('spMore'); more.querySelector('summary').textContent = 'Draw your own: predict its spectra';
    ref.appendChild(more);
    ref.appendChild(mk('', '<h3>How far to trust the picture</h3><p>Band positions and shapes are the textbook ranges (OpenStax <i>Organic Chemistry</i> 12.8 and 13.4, LibreTexts IR and NMR tables). The fingerprint region below 1500 cm⁻¹ is an illustrative pattern, not measured data. The speed a bond stretches at on the picture is relative only: stronger bonds and lighter atoms vibrate faster (higher wavenumber). In ¹H NMR the n + 1 rule holds for equivalent neighbors with similar coupling constants (about 7 Hz in a chain); O–H and N–H usually appear as broad singlets because the proton exchanges faster than it can couple. A drawn structure’s spectra are predicted by rules (additive shift increments), good to a few tenths of a ppm for ordinary compounds.</p>'));
    root.hidden = true;
    more.querySelector('#spBuildToggle').addEventListener('click', function(){ Kit.builder(more.querySelector('#spBuilder')); });
    ansBox.querySelector('#spAnsMode').addEventListener('click', function(){ Kit.builder(ansBox.querySelector('#spAnswerBuilder')); });
    var helpBtn = studio.root.querySelector('.ls-help');
    if(helpBtn) helpBtn.addEventListener('click', function(){ setTimeout(redrawRef, 80); });
    ls = { mode: cur, puzStage: puzStage, puzDet: puzDet };
    var basePuzzle = renderPuzzle;
    renderPuzzle = function(){ basePuzzle(); studioPuzzle(); };
    var onShow = function(mode, part){
      X.show(mode);
      var q = mode === 'quiz';
      Object.keys(STAGE).forEach(function(k){ STAGE[k].hidden = !(q && part === k); });
      Object.keys(WHY).forEach(function(k){ WHY[k].forEach(function(e){ if(e) e.hidden = !(q && part === k); }); });
      if(q && part === 'puzzle'){ if(!puzzle) newPuzzle(); else studioPuzzle(); }
      if(q && part === 'band'){ if(!drill.band) newBand(); else renderBand(); }
      if(q && part === 'signal'){ if(!drill.sig) newSig(); else renderSig(); }
      if(q && part === 'dou'){ if(!drill.dou) newDou(); else renderDou2(); }
      // the address is read once, after the frame is up: nothing is written before (a link's ?mode= was lost)
      if(booted && window.OchemToolState) window.OchemToolState.write(q ? { mode: part === 'puzzle' ? 'puzzle' : part, c: null } : { mode: null, c: (X.compound() && !X.compound().predicted) ? X.compound().id : null });
    };
    kitApi = Kit.kit2({
      stage: X.stage, ref: ref, onShow: onShow,
      parts: [
        { value: 'puzzle', label: 'Identify it', dock: ansBox, task: function(){ return puzTask(); } },
        { value: 'band', label: 'Name the band', dock: bandDock, task: function(){ return bandTask(); } },
        { value: 'signal', label: 'Read the signal', dock: sigDock, task: function(){ return sigTask(); } },
        { value: 'dou', label: 'Degrees of unsaturation', dock: douDock, task: function(){ return douTask(); } }],
      check: { label: 'Quiz: 6 questions', task: { kicker: 'Test yourself', title: 'Quiz: 6 questions', todo: 'Peaks to structure, and structure to peaks.' } }
    });
    $('spBandNew').addEventListener('click', newBand);
    $('spSigNew').addEventListener('click', newSig);
    $('spDouNew').addEventListener('click', newDou);
    $('spRefHow').addEventListener('click', function(){ studio.close(); if(kitApi) kitApi.go('explore'); var h = X.stage.querySelector('.sp2-ex .tk2-how'); if(h) h.click(); });
  }
  function extras(topic){ return Kit && Kit.extras ? Kit.extras({ topic: topic || 'ir' }) : []; }
  // a chart drawn at the stage's width in pixels (the fixed 640 unit chart shrank its words under 11 px on a phone)
  function sized(fn, c, i){
    var w = X && X.stage.clientWidth ? X.stage.clientWidth - 48 : 600, old = chartPx;
    chartPx = { w: Math.max(280, Math.min(900, Math.round(w))), h: w < 500 ? 230 : 260 };
    var out = fn(c, i, true); chartPx = old; return out;
  }
  function openBuilderSheet(){
    if(!studio) return;
    var m = document.getElementById('spMore'); if(m) m.open = true;
    var t = document.getElementById('spBuildToggle'); if(t && document.getElementById('spBuilder').hidden) t.click();
    studio.open('details');
    setTimeout(function(){ if(m && m.scrollIntoView) m.scrollIntoView({ block: 'start' }); }, 120);
  }
  // "?" carries the full note for the band or signal last tapped in Explore (the old caption)
  function notePick(tab, item, c){
    var el = document.getElementById('spPickNote'); if(!el) return;
    if(!item){ el.innerHTML = ''; return; }
    el.innerHTML = '<h3>' + (tab === 'ir' ? 'The band you are on' : 'The signal you tapped') + '</h3><p><b>' + esc(c.name || 'Your molecule') + ', ' +
      (tab === 'ir' ? item.cm + ' cm⁻¹, ' + esc(item.label) : item.ppm.toFixed(2) + ' ppm, ' + item.h + ' H, ' + esc(MULT_NAME[item.mult] || item.mult) + ', ' + esc(item.label)) + '.</b> ' + esc(item.note || '') + '</p>';
  }

  /* Identify it (the old unknown). */
  function puzTask(){
    if(!puzzle) return { kicker: 'Test yourself', title: 'Identify the unknown', todo: 'Formula first, then the spectra.' };
    var n = 'Unknown ' + (score.total + (puzzleGuess ? 0 : 1));
    if(!puzzleGuess) return { kicker: 'Test yourself', count: n, title: 'What is it?', todo: 'Degrees of unsaturation first, then C=O and O–H or N–H, then the NMR. Pick an answer, or draw it.' };
    var ok = puzzleGuess === puzzle.answer.id;
    return { kicker: 'Test yourself', count: n, title: ok ? 'Correct.' : 'It was ' + esc(puzzle.answer.name) + '.', todo: esc(puzzle.answer.name) + ', ' + esc(puzzle.answer.structure) + '.', tone: ok ? 'good' : 'bad' };
  }
  function studioPuzzle(){
    if(!ls || !puzzle) return;
    var data = document.getElementById('spPuzzleData'), c = puzzle.answer;
    ls.puzStage.innerHTML = ''; ls.puzDet.innerHTML = '';
    var d = degreesOfUnsaturation(parseFormula(c.formula));
    ls.puzStage.appendChild(Object.assign(document.createElement('p'), { className: 'sp2-qhead', innerHTML: '<b>' + esc(c.formula) + '</b> · degrees of unsaturation ' + d + ' · ' + c.nmr.length + ' NMR signals' }));
    [irSpectrum, nmrSpectrum].forEach(function(fn){ var ch = document.createElement('div'); ch.className = 'sp-chart'; ch.innerHTML = sized(fn, c, null); ls.puzStage.appendChild(ch); });
    var tbl = data.querySelector('.ttable-scroll'); if(tbl) ls.puzStage.appendChild(tbl);
    if(cur() !== 'puzzle') return;
    studio.task(puzTask(), 'quiz');
    if(puzzleGuess){
      var ok = puzzleGuess === c.id;
      studio.done({ tone: ok ? null : 'bad', kicker: ok ? 'Correct' : 'Not this time', title: (ok ? 'Correct: ' : 'It was ') + esc(c.name) + '.', text: esc(c.tell || ''),
        next: { label: 'Next unknown', onClick: newPuzzle },
        links: [{ label: 'Try this one again', onClick: function(){ puzzleGuess = null; renderPuzzle(); } }].concat(extras('ir')) }, 'quiz');
    } else studio.done(false, 'quiz');
  }

  /* ---- The drills' pools --------------------------------------------------
     The 18 tabulated compounds plus chain molecules whose spectra spectra-predict.js works out from the structure.
     IR bands come from its functional group lookup (the textbook ranges), so every predicted molecule serves Name
     the band. Only those whose predicted ¹H splitting is the textbook one serve Read the signal (alkenes, terminal
     alkynes, formates and N-methyl amides are left out: their real patterns are not plain n + 1). Pool sizes are
     counted in scripts/test/ochem-spectroscopy-v2.test.mjs. */
  var EXTRA = [
    ['1-propanol', 'CH3CH2CH2OH', 1], ['1-butanol', 'CH3CH2CH2CH2OH', 1], ['2-butanol', 'CH3CH(OH)CH2CH3', 1], ['tert-butanol', '(CH3)3COH', 1],
    ['Propanal', 'CH3CH2CHO', 1], ['Butanal', 'CH3CH2CH2CHO', 1], ['2-butanone', 'CH3CH2COCH3', 1], ['2-pentanone', 'CH3COCH2CH2CH3', 1],
    ['Propanoic acid', 'CH3CH2COOH', 1], ['Butanoic acid', 'CH3CH2CH2COOH', 1], ['2-methylpropanoic acid', '(CH3)2CHCOOH', 1],
    ['Methyl acetate', 'CH3COOCH3', 1], ['Ethyl propanoate', 'CH3CH2COOCH2CH3', 1], ['Ethyl formate', 'HCOOCH2CH3', 0],
    ['Propylamine', 'CH3CH2CH2NH2', 1], ['Diethylamine', 'CH3CH2NHCH2CH3', 1], ['N-methylacetamide', 'CH3CONHCH3', 0],
    ['Propanenitrile', 'CH3CH2CN', 1], ['1-butyne', 'HC#CCH2CH3', 0], ['1-butene', 'CH2=CHCH2CH3', 0], ['Methyl acrylate', 'CH2=CHCOOCH3', 0],
    ['Ethyl methyl ether', 'CH3OCH2CH3', 1], ['Butane', 'CH3CH2CH2CH3', 1], ['Bromoethane', 'CH3CH2Br', 1], ['1-chloropropane', 'CH3CH2CH2Cl', 1],
    ['Nitromethane', 'CH3NO2', 0]
  ];
  var extraCache = null;
  function extras2(){
    if(extraCache) return extraCache;
    extraCache = [];
    if(!window.OchemBuilder || !window.OchemSpectra) return extraCache;
    EXTRA.forEach(function(e){
      try{ var r = window.OchemBuilder.parse(e[1]); if(!r || !r.st) return; var p = window.OchemSpectra.predict(r.st, e[0]); p.id = 'x-' + e[1]; p.name = e[0]; p._st = r.st; p.nmrOk = !!e[2]; extraCache.push(p); }catch(x){}
    });
    return extraCache;
  }
  // a band's kind: what a student should name it (one kind per bond, whatever the compound calls it)
  var KINDS = [
    { k: 'O–H (alcohol)', re: /^O–H(?! \(acid)/, lo: 3200, hi: 3600 }, { k: 'O–H (carboxylic acid)', re: /O–H \(acid/, lo: 2500, hi: 3300 },
    { k: 'N–H', re: /^N–H/, lo: 3150, hi: 3500 }, { k: '≡C–H', re: /≡C–H/, lo: 3270, hi: 3330 }, { k: 'sp² C–H', re: /sp² C–H/, lo: 3000, hi: 3100 },
    { k: 'sp³ C–H', re: /sp³ C–H/, lo: 2850, hi: 3000 }, { k: 'aldehyde C–H', re: /aldehyde C–H/, lo: 2700, hi: 2830 }, { k: 'C≡N', re: /C≡N/, lo: 2210, hi: 2260 },
    { k: 'C≡C', re: /C≡C/, lo: 2100, hi: 2260 }, { k: 'C=O', re: /C=O/, lo: 1630, hi: 1750 }, { k: 'C=C (alkene)', re: /^C=C(?! aromatic)| C=C \(vinyl|^C=C stretch|C=C \(vinyl\)/, lo: 1620, hi: 1680 },
    { k: 'aromatic C=C', re: /aromatic C=C/, lo: 1450, hi: 1620 }, { k: 'C–O', re: /C–O/, lo: 1000, hi: 1300 }, { k: 'N–O (nitro)', re: /N–O/, lo: 1340, hi: 1560 }
  ];
  function kindOf(label){ for(var i = 0; i < KINDS.length; i++) if(KINDS[i].re.test(label)) return KINDS[i]; return null; }
  function bandPool(){
    var out = [];
    COMPOUNDS.concat(extras2()).forEach(function(c){ (c.ir || []).forEach(function(b, i){ var k = kindOf(b.label); if(k) out.push({ c: c, i: i, kind: k }); }); });
    return out;
  }
  /* Compounds whose tabulated signals lump H that symmetry keeps apart (a ring's multiplet, hexyne's two CH₂ in one
     line): their count by symmetry is not their count of listed signals, so they are not asked "how many signals"
     (toluene has 4 sets, benzaldehyde 4, phenol 4, 1-hexyne 5, styrene 6). 1-hexyne's ≡C–H triplet comes from a 4 bond
     coupling across the triple bond, not from neighbors, so it is not asked as a split. */
  var LUMPED = { toluene: 1, benzaldehyde: 1, 'phenol-sp': 1, hexyne: 1, styrene: 1 };
  var NOSPLIT = { 'hexyne:≡CH': 1 };
  function sigPool(){
    var out = [];
    COMPOUNDS.concat(extras2().filter(function(c){ return c.nmrOk; })).forEach(function(c){
      if(!nmrMap(c)) return;
      (c.nmr || []).forEach(function(s, i){ if(/^(s|d|t|q|quint|sext|sept)$/.test(s.mult) && !NOSPLIT[c.id + ':' + s.label]) out.push({ c: c, i: i, kind: 'split' }); });
      if(!LUMPED[c.id]) out.push({ c: c, i: -1, kind: 'count' });
    });
    return out;
  }
  /* Degrees of unsaturation: every formula CcHhNnOoXx with 2 to 10 carbons, up to two N and two O, no halogen, one Cl
     or one Br, and 0 to 5 degrees, H from the formula; left out: formulas with fewer H than C − 2 or more degrees than
     about 0.7 per carbon (C₆H₃Br, five degrees on six carbons, is not a compound a course would ask about). */
  function douPool(){
    var out = [];
    for(var c = 2; c <= 10; c++) for(var n = 0; n <= 2; n++) for(var o = 0; o <= 2; o++) ['', 'Cl', 'Br'].forEach(function(x){
      for(var u = 0; u <= Math.min(5, Math.ceil(c * 0.7)); u++){ var h = 2 * c + 2 + n - (x ? 1 : 0) - 2 * u; if(h >= Math.max(2, c - 2)) out.push({ c: c, h: h, n: n, o: o, x: x, u: u }); }
    });
    return out;
  }
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  function sub(n){ return n === 1 ? '' : String(n).split('').map(function(d){ return SUB[+d]; }).join(''); }
  function fText(f){ return 'C' + sub(f.c) + 'H' + sub(f.h) + (f.n ? 'N' + sub(f.n) : '') + (f.o ? 'O' + sub(f.o) : '') + (f.x || ''); }
  function shuffle(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickFrom(pool, recent, key){ for(var t = 0; t < 60; t++){ var x = pool[Math.floor(Math.random() * pool.length)]; if(recent.indexOf(key(x)) < 0) return x; } return pool[0]; }

  /* Name the band: one band of a spectrum marked; which bond is it? The wrong choices are kinds that do not absorb
     anywhere near that wavenumber, so the question has one right answer. */
  var bandRecent = [], bandN = 0;
  function newBand(){
    var pool = bandPool(), item;
    // sp³ C–H is in nearly every spectrum: asked at most one time in five
    for(var t = 0; t < 30; t++){ item = pickFrom(pool, bandRecent, function(x){ return x.c.id + x.i; }); if(item.kind.k !== 'sp³ C–H' || Math.random() < 0.2) break; }
    bandRecent.push(item.c.id + item.i); if(bandRecent.length > 25) bandRecent.shift();
    var b = item.c.ir[item.i], wrong = KINDS.filter(function(k){ return k !== item.kind && (b.cm < k.lo - 60 || b.cm > k.hi + 60); });
    drill.band = { item: item, opts: shuffle([item.kind.k].concat(shuffle(wrong).slice(0, 3).map(function(k){ return k.k; }))), guess: null };
    bandN++;
    renderBand();
  }
  function oneMarker(svg, i){
    return svg.replace(/<g class="sp-peak[^"]*" data-peak="(\d+)"[\s\S]*?<\/g>/g, function(m, k){ return +k === i ? m.replace(/<title>[\s\S]*?<\/title>/, '').replace(/aria-label="[^"]*"/, 'aria-label="the marked band"') : ''; });
  }
  function renderBand(){
    var d = drill.band; if(!d) return;
    var c = d.item.c, b = c.ir[d.item.i], done = d.guess !== null;
    bandStage.innerHTML = '<p class="sp2-qhead">' + (done ? '<b>' + esc(c.name) + '</b> · ' : '') + 'The marked band: <b>' + b.cm + ' cm⁻¹</b></p><div class="sp-chart">' + oneMarker(sized(irSpectrum, c, d.item.i), d.item.i) + '</div>';
    var o = document.getElementById('spBandOpts');
    o.innerHTML = d.opts.map(function(k){ var cls = done ? (k === d.item.kind.k ? ' sp-opt--right' : (k === d.guess ? ' sp-opt--wrong' : '')) : ''; return '<button type="button" class="tchip' + cls + '" data-k="' + esc(k) + '"' + (done ? ' disabled' : '') + '>' + esc(k) + '</button>'; }).join('');
    o.querySelectorAll('.tchip').forEach(function(x){ x.addEventListener('click', function(){ if(d.guess !== null) return; d.guess = x.getAttribute('data-k'); renderBand(); }); });
    var ok = d.guess === d.item.kind.k;
    bandWhy.innerHTML = done ? '<div class="tnote ' + (ok ? 'tnote--good' : 'tnote--bad') + '"><span class="tnote__k">' + esc(d.item.kind.k) + '</span>' + b.cm + ' cm⁻¹ in ' + esc(c.name) + (c.predicted ? ' (predicted)' : '') + ': ' + esc(b.label) + '. ' +
      esc(b.note || ('This kind of bond absorbs from about ' + d.item.kind.lo + ' to ' + d.item.kind.hi + ' cm⁻¹.')) + '</div>' : '';
    studioBand();
  }
  function bandTask(){
    var d = drill.band; if(!d) return { kicker: 'Test yourself', title: 'Name the band', todo: 'Which bond absorbs there?' };
    var b = d.item.c.ir[d.item.i];
    if(d.guess === null) return { kicker: 'Test yourself', count: 'Spectrum ' + bandN, title: 'Which bond absorbs at ' + b.cm + ' cm⁻¹?', todo: 'Read where the band is and its shape: broad, sharp, strong or weak.' };
    var ok = d.guess === d.item.kind.k;
    return { kicker: 'Test yourself', count: 'Spectrum ' + bandN, title: ok ? 'Right.' : 'Not this time.', todo: 'It is ' + esc(d.item.kind.k) + ' (' + esc(d.item.c.name) + ').', tone: ok ? 'good' : 'bad' };
  }
  function studioBand(){
    if(cur() !== 'band') return;
    var d = drill.band; studio.task(bandTask(), 'quiz');
    if(d.guess !== null){ var ok = d.guess === d.item.kind.k, b = d.item.c.ir[d.item.i];
      studio.done({ tone: ok ? null : 'bad', kicker: ok ? 'Right' : 'Not this time', title: esc(d.item.kind.k) + ' at ' + b.cm + ' cm⁻¹.', text: esc(d.item.c.name) + ': ' + esc(b.label) + '. This kind absorbs from about ' + d.item.kind.lo + ' to ' + d.item.kind.hi + ' cm⁻¹.',
        next: { label: 'Next spectrum', onClick: newBand }, links: [{ label: 'Try this one again', onClick: function(){ d.guess = null; renderBand(); } }].concat(extras('ir')) }, 'quiz');
    } else studio.done(false, 'quiz');
  }

  /* Read the signal: the highlighted H's splitting (n neighbors give n + 1 lines), or how many signals in all. */
  var sigRecent = [], sigN = 0, SPLITS = ['s', 'd', 't', 'q', 'quint', 'sext', 'sept'];
  function newSig(){
    var item = pickFrom(sigPool(), sigRecent, function(x){ return x.c.id + ':' + x.i; });
    sigRecent.push(item.c.id + ':' + item.i); if(sigRecent.length > 30) sigRecent.shift();
    var opts;
    if(item.kind === 'split'){ var m = item.c.nmr[item.i].mult, at = SPLITS.indexOf(m), near = SPLITS.filter(function(x, j){ return x !== m && Math.abs(j - at) <= 3; });
      opts = shuffle([m].concat(shuffle(near).slice(0, 3))); }
    else { var n = item.c.nmr.length, set = [n]; [n + 1, n - 1, n + 2, n - 2].forEach(function(v){ if(v >= 1 && set.length < 4 && set.indexOf(v) < 0) set.push(v); }); opts = shuffle(set.map(String)); }
    drill.sig = { item: item, opts: opts, guess: null };
    sigN++;
    renderSig();
  }
  function sigAnswer(d){ return d.item.kind === 'split' ? d.item.c.nmr[d.item.i].mult : String(d.item.c.nmr.length); }
  function renderSig(){
    var d = drill.sig; if(!d) return;
    var c = d.item.c, map = nmrMap(c), done = d.guess !== null, keys = d.item.i >= 0 ? (map.sig[d.item.i] || []) : [];
    var molSvg = MolR && map ? MolR.svg(Object.assign({}, map.mol), { caption: '', label: c.name, correct: keys }) : '';
    sigStage.innerHTML = '<p class="sp2-qhead"><b>' + esc(c.name) + '</b>' + (c.predicted ? ' (predicted spectrum)' : '') + '</p><div class="sp2-qmol">' + molSvg + '</div>' +
      (done ? '<div class="sp-chart">' + sized(nmrSpectrum, c, d.item.i >= 0 ? d.item.i : null) + '</div>' : '');
    // the molecule at its own size or larger (a shrunk drawing put its charge signs under 11 px)
    var sv = sigStage.querySelector('.sp2-qmol svg'); if(sv && sv.viewBox && sv.viewBox.baseVal.width){ sv.style.width = Math.max(Math.min(sv.viewBox.baseVal.width * 1.2, 420), sv.viewBox.baseVal.width) + 'px'; sv.style.maxWidth = '100%'; }
    document.getElementById('spSigAsk').textContent = d.item.kind === 'split' ? 'How is the signal of the highlighted H split?' : 'How many ¹H NMR signals does it give?';
    var o = document.getElementById('spSigOpts');
    o.innerHTML = d.opts.map(function(k){ var cls = done ? (k === sigAnswer(d) ? ' sp-opt--right' : (k === d.guess ? ' sp-opt--wrong' : '')) : ''; return '<button type="button" class="tchip' + cls + '" data-k="' + esc(k) + '"' + (done ? ' disabled' : '') + '>' + esc(d.item.kind === 'split' ? (MULT_NAME[k] || k) : k) + '</button>'; }).join('');
    o.querySelectorAll('.tchip').forEach(function(x){ x.addEventListener('click', function(){ if(d.guess !== null) return; d.guess = x.getAttribute('data-k'); renderSig(); }); });
    var ok = d.guess === sigAnswer(d);
    if(!done) sigWhy.innerHTML = '';
    else if(d.item.kind === 'split'){ var s = c.nmr[d.item.i], n = SPLITS.indexOf(s.mult);
      sigWhy.innerHTML = '<div class="tnote ' + (ok ? 'tnote--good' : 'tnote--bad') + '"><span class="tnote__k">' + esc(MULT_NAME[s.mult]) + '</span>' + esc(s.label) + ' (' + s.h + ' H, ' + s.ppm.toFixed(2) + ' ppm): ' +
        (/OH|NH|COOH/.test(s.label) && s.mult === 's' ? 'an O–H or N–H proton exchanges between molecules faster than it can couple, so it shows as a singlet with no splitting. ' : n + ' neighboring H that are not equivalent to it, so ' + n + ' + 1 = ' + (n + 1) + ' line' + (n ? 's' : '') + '. ') + esc(s.note || '') + '</div>'; }
    else sigWhy.innerHTML = '<div class="tnote ' + (ok ? 'tnote--good' : 'tnote--bad') + '"><span class="tnote__k">' + c.nmr.length + ' signals</span>One signal for each set of equivalent H: ' + c.nmr.map(function(s){ return esc(s.label) + ' (' + s.h + ' H)'; }).join(', ') + '. H related by symmetry, or on a freely turning CH₃, are one set.</div>';
    studioSig();
  }
  function sigTask(){
    var d = drill.sig; if(!d) return { kicker: 'Test yourself', title: 'Read the signal', todo: '' };
    var q = d.item.kind === 'split' ? 'How is the highlighted H’s signal split?' : 'How many ¹H signals?';
    if(d.guess === null) return { kicker: 'Test yourself', count: 'Molecule ' + sigN, title: q, todo: d.item.kind === 'split' ? 'Count the H on the neighboring atoms that are not equivalent to it: n neighbors give n + 1 lines.' : 'Group the H into sets that are equivalent by symmetry.' };
    var ok = d.guess === sigAnswer(d);
    return { kicker: 'Test yourself', count: 'Molecule ' + sigN, title: ok ? 'Right.' : 'Not this time.', todo: d.item.kind === 'split' ? 'A ' + esc(MULT_NAME[sigAnswer(d)]) + '.' : sigAnswer(d) + ' signals.', tone: ok ? 'good' : 'bad' };
  }
  function studioSig(){
    if(cur() !== 'signal') return;
    var d = drill.sig; studio.task(sigTask(), 'quiz');
    if(d.guess !== null){ var ok = d.guess === sigAnswer(d);
      studio.done({ tone: ok ? null : 'bad', kicker: ok ? 'Right' : 'Not this time', title: d.item.kind === 'split' ? 'A ' + esc(MULT_NAME[sigAnswer(d)]) + '.' : sigAnswer(d) + ' signals.', text: 'The spectrum is drawn on the picture now. Full explanation says why.',
        next: { label: 'Next molecule', onClick: newSig }, links: [{ label: 'Try this one again', onClick: function(){ d.guess = null; renderSig(); } }].concat(extras('h-nmr')) }, 'quiz');
    } else studio.done(false, 'quiz');
  }

  /* Degrees of unsaturation from a formula. */
  var douRecent = [], douN = 0, DOU = null;
  function newDou(){
    DOU = DOU || douPool();
    var f = pickFrom(DOU, douRecent, fText); douRecent.push(fText(f)); if(douRecent.length > 40) douRecent.shift();
    var set = [f.u]; [f.u + 1, f.u - 1, f.u + 2, f.u + 3].forEach(function(v){ if(v >= 0 && set.length < 4 && set.indexOf(v) < 0) set.push(v); });
    drill.dou = { f: f, opts: shuffle(set), guess: null };
    douN++;
    renderDou2();
  }
  function douMeans(u){ return u === 0 ? 'no rings and no π bonds' : u === 1 ? 'one ring or one π bond (a C=O or a C=C)' : u === 2 ? 'two π bonds, two rings, a ring and a π bond, or one triple bond' : u === 3 ? 'three rings or π bonds' : 'often a benzene ring (one ring and three C=C) and ' + (u - 4 ? (u - 4) + ' more' : 'nothing more'); }
  function renderDou2(){
    var d = drill.dou; if(!d) return;
    var f = d.f, done = d.guess !== null;
    douStage.innerHTML = '<p class="sp2-qhead">Molecular formula</p><div class="sp2-formula">' + fText(f) + '</div>';
    var o = document.getElementById('spDouOpts');
    o.innerHTML = d.opts.map(function(v){ var cls = done ? (v === f.u ? ' sp-opt--right' : (v === d.guess ? ' sp-opt--wrong' : '')) : ''; return '<button type="button" class="tchip' + cls + '" data-v="' + v + '"' + (done ? ' disabled' : '') + '>' + v + '</button>'; }).join('');
    o.querySelectorAll('.tchip').forEach(function(x){ x.addEventListener('click', function(){ if(d.guess !== null) return; d.guess = +x.getAttribute('data-v'); renderDou2(); }); });
    var ok = d.guess === f.u, X0 = f.x ? 1 : 0;
    douWhy.innerHTML = done ? '<div class="tnote ' + (ok ? 'tnote--good' : 'tnote--bad') + '"><span class="tnote__k">' + f.u + '</span>(2C + 2 + N − H − X) / 2 = (2 × ' + f.c + ' + 2 + ' + f.n + ' − ' + f.h + ' − ' + X0 + ') / 2 = ' + f.u + '. Oxygen does not count. ' + f.u + ' means ' + douMeans(f.u) + '.</div>' : '';
    studioDou();
  }
  function douTask(){
    var d = drill.dou; if(!d) return { kicker: 'Test yourself', title: 'Degrees of unsaturation', todo: '' };
    if(d.guess === null) return { kicker: 'Test yourself', count: 'Formula ' + douN, title: 'How many degrees of unsaturation?', todo: '(2C + 2 + N − H − X) / 2. Halogens count like H; oxygen does not count.' };
    var ok = d.guess === d.f.u;
    return { kicker: 'Test yourself', count: 'Formula ' + douN, title: ok ? 'Right.' : 'Not this time.', todo: fText(d.f) + ' has ' + d.f.u + '.', tone: ok ? 'good' : 'bad' };
  }
  function studioDou(){
    if(cur() !== 'dou') return;
    var d = drill.dou; studio.task(douTask(), 'quiz');
    if(d.guess !== null){ var ok = d.guess === d.f.u;
      studio.done({ tone: ok ? null : 'bad', kicker: ok ? 'Right' : 'Not this time', title: fText(d.f) + ': ' + d.f.u + '.', text: d.f.u + ' means ' + douMeans(d.f.u) + '.',
        next: { label: 'Next formula', onClick: newDou }, links: [{ label: 'Try this one again', onClick: function(){ d.guess = null; renderDou2(); } }].concat(extras('naming-rings-unsaturation')) }, 'quiz');
    } else studio.done(false, 'quiz');
  }

  /* The compound in the address bar, read before the first render: that
     render writes the URL, and doing it first replaced ?c= with the default
     compound, so a shared link always opened on ethanol. */
  if(window.OchemToolState){
    var q0 = window.OchemToolState.read();
    COMPOUNDS.forEach(function(c){ if(c.id === q0.c) compound = c; });
  }
  renderPredict();
  renderRef();
  /* ---- Predict your own --------------------------------------------------

     Ten compounds is ten compounds. spectra-predict.js works the same two
     spectra out from connectivity, which turns this half of the tool from a
     gallery into something you can point at the compound in front of you.

     The drawn spectrum and the peak table come from the same numbers whether
     those numbers were typed by hand or predicted, so the picture and the
     assignments still cannot drift apart, the only thing that changes is how
     confident the numbers are, and the panel says so out loud. */
  var spBuilderApi = null;
  var spSendApi = null;
  var spLastBuilt = null;

  document.getElementById('spBuildToggle').addEventListener('click', function(){
    var box = document.getElementById('spBuilder');
    var msg = document.getElementById('spBuildMsg');
    var open = box.hidden;
    box.hidden = !open;
    this.classList.toggle('on', open);
    this.textContent = open ? 'Hide the builder' : 'Predict your own →';
    if(open && !spBuilderApi && window.OchemBuilderUI && window.OchemSpectra){
      if(window.OchemToolHandoff){
        spSendApi = window.OchemToolHandoff.mountSend(
          document.getElementById('spSend'), function(){ return spLastBuilt; });
      }
      spBuilderApi = window.OchemBuilderUI.mount(box, {
        onChange: function(st, rep){
          spLastBuilt = (rep.empty || !rep.ok) ? null : st;
          if(spSendApi) spSendApi.refresh();
          if(rep.empty){ msg.innerHTML = ''; return; }
          if(!rep.ok){
            msg.innerHTML = '<div class="tnote tnote--bad" style="margin-top:12px;">Fix what is flagged below first.</div>';
            return;
          }
          var p = window.OchemSpectra.predict(st, st.name || '');
          if(!p.nmr.length && !p.ir.length){
            msg.innerHTML = '<div class="tnote tnote--warn" style="margin-top:12px;">Nothing to predict from that yet.</div>';
            return;
          }
          msg.innerHTML = '<div class="tnote tnote--good" style="margin-top:12px;">' +
            '<span class="tnote__k">Predicted</span>' + p.ir.length + ' IR band' + (p.ir.length === 1 ? '' : 's') +
            ' and ' + p.nmr.length + ' NMR signal' + (p.nmr.length === 1 ? '' : 's') + '. Both spectra are below.</div>';
          p._st = st;
          compound = p;
          hlIR = null; hlNMR = null;
          renderPredict();
          if(X) X.setCompound(p);
        }
      });
    }
  });

  /* ---- Drawing the answer ------------------------------------------------

     Four candidates make interpretation optional. You can reach the right one
     by ruling out three structures, "this one has no oxygen, this one would
     have a singlet", without ever reading the spectrum forwards, which is the
     direction the exam asks for and the harder direction to learn.

     So the alternative is to draw it. Checking is a canonical-labelling
     comparison against the answer's own structure, which means a correct
     answer drawn a different way round, from a different atom, with the chain
     going the other direction, still counts. What it cannot do is give partial
     credit, so a near miss says what is wrong with it, right formula, wrong
     connectivity, rather than only "no". */
  var ansBuilderApi = null;

  function normalizeStructure(t){
    var SUBS = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
    return String(t).replace(/[₀-₉]/g, function(c){ return SUBS[c] || c; })
                    .replace(/[–—]/g, '').replace(/≡/g, '#');
  }

  function answerStructure(c){
    if(!window.OchemBuilder) return null;
    var r = window.OchemBuilder.parse(c.build || normalizeStructure(c.structure));
    return r.error ? null : r.st;
  }

  function checkDrawn(){
    var msg = document.getElementById('spDrawMsg');
    if(!ansBuilderApi || !puzzle || !window.OchemSpectra){ return; }

    var st = ansBuilderApi.structure();
    var rep = ansBuilderApi.report();
    if(!rep || rep.empty){
      msg.innerHTML = '<div class="tnote">Draw something first.</div>';
      return;
    }
    if(!rep.ok){
      msg.innerHTML = '<div class="tnote tnote--bad"><span class="tnote__k">Not a legal structure</span>' +
        'Whatever the spectrum says, this one cannot exist, fix what is flagged on the canvas first.</div>';
      return;
    }

    var want = answerStructure(puzzle.answer);
    if(!want){
      msg.innerHTML = '<div class="tnote tnote--warn">This unknown cannot be checked as a drawing. Use the four candidates.</div>';
      return;
    }

    var S = window.OchemSpectra;
    var right = S.canonical(st) === S.canonical(want);
    var sameFormula = rep.formula === puzzle.answer.formula;

    if(!puzzleGuess){
      puzzleGuess = right ? puzzle.answer.id : 'drawn';
      score.total++;
      if(right) score.right++;
    }

    msg.innerHTML = right
      ? '<div class="tnote tnote--good"><span class="tnote__k">That is it</span>' +
        esc(puzzle.answer.name) + '. Checked as a structure, not as a string, drawn from a different atom or with the chain ' +
        'the other way round, it still matches.</div>'
      : (sameFormula
        ? '<div class="tnote tnote--bad"><span class="tnote__k">Right formula, wrong molecule</span>' +
          'You have ' + esc(rep.formula) + ', which is the formula the data gives, so the degrees of unsaturation and the atom ' +
          'count are right and it is the connectivity that is off. That is what the NMR is for: go back to the integrations and ' +
          'the splitting and ask which carbon has to be next to which.</div>'
        : '<div class="tnote tnote--bad"><span class="tnote__k">Not that one</span>' +
          'You drew ' + esc(rep.formula) + '; the unknown is ' + esc(puzzle.answer.formula) + '. Start from the molecular formula ' +
          'and the degrees of unsaturation, those two fix what you are building before any peak is read.</div>');

    renderPuzzle();
  }

  document.getElementById('spAnsMode').querySelectorAll('button').forEach(function(b){
    b.addEventListener('click', function(){
      var m = b.getAttribute('data-ans');
      document.getElementById('spAnsMode').querySelectorAll('button').forEach(function(x){
        x.classList.toggle('on', x === b);
      });
      document.getElementById('spPickWrap').hidden = m !== 'pick';
      document.getElementById('spDrawWrap').hidden = m !== 'draw';
      if(m === 'draw' && !ansBuilderApi && window.OchemBuilderUI){
        ansBuilderApi = window.OchemBuilderUI.mount(document.getElementById('spAnswerBuilder'), {});
      }
    });
  });

  document.getElementById('spCheckDraw').addEventListener('click', checkDrawn);

  if(window.OchemToolState){
    // q0 was read before the first render, which rewrites the address bar
    // (it used to drop ?mode=puzzle and ?mode=ref before they were read).
    var q = q0 || window.OchemToolState.read();

    // A structure handed over from another tool: open the predictor on it.
    if(q.build && window.OchemToolHandoff){
      document.getElementById('spMore').open = true;
      var spToggle = document.getElementById('spBuildToggle');
      if(spToggle){
        spToggle.click();
        if(spBuilderApi) spBuilderApi.build(q.build);
      }
    }
    var hit = COMPOUNDS.filter(function(c){ return c.id === q.c; })[0];
    if(hit){ compound = hit; hlIR = null; hlNMR = null; renderPredict(); }
    if(kitApi){
      // tools v2: ?c= opens Explore on that compound, ?mode=puzzle (or band, signal, dou) a part, ?mode=ref the "?" sheet
      X.start({ c: hit ? hit.id : null });
      if(/^(puzzle|band|signal|dou)$/.test(q.mode || '')) kitApi.go('quiz', q.mode);
      else if(q.mode === 'ref'){ studio.open('details'); setTimeout(redrawRef, 80); }
      if(q.build) openBuilderSheet();
      booted = true;
    } else if(q.mode === 'puzzle' || q.mode === 'ref'){
      var mb = document.getElementById('spMode').querySelector('[data-mode="' + q.mode + '"]');
      if(mb) mb.click();
    }
  } else if(kitApi){ X.start({}); booted = true; }

  window.OchemSpectroscopy = { LUMPED: LUMPED, NOSPLIT: NOSPLIT, COMPOUNDS: COMPOUNDS, NMR_ATOMS: NMR_ATOMS, nmrMap: nmrMap, IR_BANDS: IR_BANDS, KINDS: KINDS, kindOf: kindOf, EXTRA: EXTRA, extras: extras2, bandPool: bandPool, sigPool: sigPool, douPool: douPool, degreesOfUnsaturation: degreesOfUnsaturation, parseFormula: parseFormula };

  /* ---- Check yourself ---------------------------------------------------
     Two directions, because spectroscopy is learned in one and examined in
     the other. "What absorbs at 1715?" is the reference chart asked backwards;
     "how many signals does this give?" is the predictor asked backwards. Both
     read the same tables the spectra are drawn from. */
  if(window.OchemToolQuiz){
    window.OchemToolQuiz.mount(document.getElementById('tool-quiz'), {
      slug: 'spectroscopy',
      rounds: 6,
      intro: 'Peaks to structure, and structure to peaks.',
      make: function(recent){
        /* IR: name the group from the wavenumber. The band picked is the one
           whose range contains it, and distractors are other real bands, a
           made-up wrong answer teaches nothing about where things actually
           absorb. */
        if(Math.random() < 0.55){
          var pool = IR_BANDS.filter(function(b){ return recent.indexOf('ir:' + b.label) < 0; });
          if(!pool.length) pool = IR_BANDS;
          var band = pool[Math.floor(Math.random() * pool.length)];

          /* Only ask about a band no other band overlaps at the chosen
             wavenumber, otherwise the question has two right answers, the
             carbonyl region is full of these. */
          var at = Math.round((band.lo + band.hi) / 2);
          var overlapping = IR_BANDS.filter(function(b){ return b !== band && at >= b.lo && at <= b.hi; });
          if(overlapping.length) return null;

          var others = IR_BANDS.filter(function(b){ return b !== band; });
          for(var i = others.length - 1; i > 0; i--){
            var j = Math.floor(Math.random() * (i + 1));
            var t = others[i]; others[i] = others[j]; others[j] = t;
          }
          var opts = [{ id:band.label, label:esc(band.label), correct:true }];
          others.slice(0, 3).forEach(function(b){
            opts.push({ id:b.label, label:esc(b.label), correct:false });
          });

          return {
            id: 'ir:' + band.label,
            term: 'wavenumber', topic: 'ir',
            prompt: 'An IR spectrum shows a <b>' + esc(band.shape) + '</b> absorption at about <b>' +
                    at + ' cm⁻¹</b>. What is it?',
            options: opts,
            explain: '<b>' + esc(band.label) + '</b>, ' + band.lo + '–' + band.hi + ' cm⁻¹. ' + esc(band.note)
          };
        }

        /* Degrees of unsaturation, computed from the formula rather than
           stored, so it is right for any compound in the list. */
        var cpool = COMPOUNDS.filter(function(c){ return recent.indexOf('du:' + c.name) < 0; });
        if(!cpool.length) cpool = COMPOUNDS;
        var cmp = cpool[Math.floor(Math.random() * cpool.length)];
        var counts = parseFormula(cmp.formula);
        if(!counts) return null;
        var du = degreesOfUnsaturation(counts);
        // Half-integers mean a radical or a typo; neither belongs in a question.
        if(du === null || du < 0 || du % 1 !== 0) return null;

        var duOpts = [du];
        [du + 1, du - 1, du + 2, du + 3].forEach(function(v){
          if(v >= 0 && duOpts.indexOf(v) < 0 && duOpts.length < 4) duOpts.push(v);
        });

        return {
          id: 'du:' + cmp.name,
          term: 'degree-of-unsaturation',
          prompt: 'How many <b>degrees of unsaturation</b> does <span class="tformula">' +
                  esc(cmp.formula) + '</span> have?',
          options: duOpts.map(function(v){
            return { id:String(v), label:String(v), correct: v === du };
          }),
          explain: '<b>' + du + '</b>. Each degree is one ring or one pi bond, count them from the ' +
                   'formula before you look at a single peak, because it tells you what to expect: ' +
                   'four of them almost always means a benzene ring (three C=C and the ring itself), ' +
                   'and zero means every carbon is saturated and the spectrum will be dull.'
        };
      }
    });
  }

})();
