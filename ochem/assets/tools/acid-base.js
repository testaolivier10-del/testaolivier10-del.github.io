/* Acid/Base Comparator, two structures, and which proton comes off first.

   Students are handed two things that do not fit together: a mnemonic for
   ranking acidity by structure, and a table of measured pKa values. The
   mnemonic is the reasoning and the table is the truth, and nobody ever shows
   them disagreeing, so the mnemonic gets learned as an oracle rather than as
   an argument with an order of precedence.

   Here they are shown together on purpose. The ANSWER always comes from the
   measured pKa, because that is what is true. The EXPLANATION comes from
   walking atom, resonance, induction and orbital in order and finding the
   first factor that differs. When the two agree, which is nearly always, you
   see the reasoning confirmed. When they disagree, ethanol against water is
   the classic, the tool says so plainly and names what the structural rules
   left out, rather than quietly reporting whichever answer makes the rules
   look good. */
(function(){
  var root = document.getElementById('abRoot');
  if(!root) return;

  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c];
    });
  }

  /* `atom` is the element the negative charge lands on in the conjugate base.
     `res` counts how many atoms share that charge (1 means none). `ind` is a
     rough count of inductive electron withdrawal, weighted for distance.
     `hyb` is the hybridization of the charge-bearing atom. */
  var ACIDS = [
    { id:'ethane',    name:'Ethane',            formula:'CH₃CH₃',        site:'C–H', pKa:50,   atom:'C', res:1, resO:0, ind:0, hyb:'sp³', cbase:'CH₃CH₂⁻',
      why:'A carbanion on a plain sp³ carbon, with nothing to help it. About as bad as a conjugate base gets.' },
    { id:'ethene',    name:'Ethene',            formula:'CH₂=CH₂',       site:'C–H', pKa:44,   atom:'C', res:1, resO:0, ind:0, hyb:'sp²', cbase:'CH₂=CH⁻',
      why:'Still a carbanion, but in an sp² orbital, 33% s character holds the pair a little closer to the nucleus.' },
    { id:'ethyne',    name:'Ethyne',            formula:'HC≡CH',         site:'C–H', pKa:25,   atom:'C', res:1, resO:0, ind:0, hyb:'sp',  cbase:'HC≡C⁻',
      why:'An sp orbital is 50% s, so the lone pair sits closest of all to the nucleus. Nineteen pKa units below ethene on hybridization alone.' },
    { id:'ammonia',   name:'Ammonia',           formula:'NH₃',           site:'N–H', pKa:38,   atom:'N', res:1, resO:1, ind:0, hyb:'sp³', cbase:'NH₂⁻',
      why:'Nitrogen is more electronegative than carbon, and that difference alone is worth about twelve orders of magnitude.' },
    { id:'methylamine', name:'Methylamine',     formula:'CH₃NH₂',        site:'N–H', pKa:40,   atom:'N', res:1, resO:1, ind:0, hyb:'sp³', cbase:'CH₃NH⁻',
      why:'An alkyl group pushes electron density toward the nitrogen, which makes the amide anion slightly worse off than ammonia’s.' },
    { id:'water',     name:'Water',             formula:'H₂O',           site:'O–H', pKa:15.7, atom:'O', res:1, resO:1, ind:0, hyb:'sp³', cbase:'HO⁻',
      why:'Oxygen holds a negative charge comfortably, and hydroxide is small enough for water to solvate tightly.' },
    { id:'ethanol',   name:'Ethanol',           formula:'CH₃CH₂OH',      site:'O–H', pKa:16,   atom:'O', res:1, resO:1, ind:0, hyb:'sp³', cbase:'CH₃CH₂O⁻',
      why:'Essentially water with an ethyl group. The structural factors are identical; what separates them is how well the solvent can get at the anion.' },
    { id:'tbuoh',     name:'tert-Butanol',      formula:'(CH₃)₃COH',     site:'O–H', pKa:18,   atom:'O', res:1, resO:1, ind:0, hyb:'sp³', cbase:'(CH₃)₃CO⁻',
      why:'Three methyl groups wrapped around the oxygen. They donate a little electron density, and more importantly they keep solvent molecules away from the anion.' },
    { id:'phenol',    name:'Phenol',            formula:'C₆H₅OH',        site:'O–H', pKa:10,   atom:'O', res:4, resO:1, ind:0, hyb:'sp³', cbase:'C₆H₅O⁻',
      why:'The charge is delocalized from the oxygen onto three ring carbons. Six orders of magnitude more acidic than an ordinary alcohol, on resonance alone.' },
    { id:'pnitrophenol', name:'4-nitrophenol',  formula:'O₂N–C₆H₄–OH',   site:'O–H', pKa:7.15, atom:'O', res:5, resO:3, ind:2, hyb:'sp³', cbase:'O₂N–C₆H₄–O⁻',
      why:'Phenol plus a nitro group positioned so the charge can delocalize all the way onto its oxygens, resonance and induction pulling together.' },
    { id:'acetic',    name:'Acetic acid',       formula:'CH₃COOH',       site:'O–H', pKa:4.76, atom:'O', res:2, resO:2, ind:1, hyb:'sp³', cbase:'CH₃COO⁻',
      why:'The charge is split evenly between two oxygens, and the carbonyl carbon pulls inductively as well.' },
    { id:'formic',    name:'Formic acid',       formula:'HCOOH',         site:'O–H', pKa:3.77, atom:'O', res:2, resO:2, ind:1.2, hyb:'sp³', cbase:'HCOO⁻',
      why:'The same carboxylate as acetic acid without the electron-donating methyl group, so it is a full pKa unit stronger.' },
    { id:'benzoic',   name:'Benzoic acid',      formula:'C₆H₅COOH',      site:'O–H', pKa:4.20, atom:'O', res:2, resO:2, ind:1.15, hyb:'sp³', cbase:'C₆H₅COO⁻',
      why:'A carboxylic acid on an sp² ring carbon, which withdraws slightly more than an alkyl group would.' },
    { id:'chloroacetic', name:'Chloroacetic acid', formula:'ClCH₂COOH',  site:'O–H', pKa:2.86, atom:'O', res:2, resO:2, ind:2, hyb:'sp³', cbase:'ClCH₂COO⁻',
      why:'One chlorine, one carbon away, pulling electron density off the carboxylate through the sigma bonds. Worth nearly two pKa units.' },
    { id:'dichloroacetic', name:'Dichloroacetic acid', formula:'Cl₂CHCOOH', site:'O–H', pKa:1.29, atom:'O', res:2, resO:2, ind:3, hyb:'sp³', cbase:'Cl₂CHCOO⁻',
      why:'Two chlorines pulling instead of one. Induction is additive.' },
    { id:'trichloroacetic', name:'Trichloroacetic acid', formula:'Cl₃CCOOH', site:'O–H', pKa:0.65, atom:'O', res:2, resO:2, ind:4, hyb:'sp³', cbase:'Cl₃CCOO⁻',
      why:'Three chlorines. Stronger than phosphoric acid, from a structure that is otherwise just acetic acid.' },
    { id:'tfa',       name:'Trifluoroacetic acid', formula:'F₃CCOOH',    site:'O–H', pKa:0.23, atom:'O', res:2, resO:2, ind:5, hyb:'sp³', cbase:'F₃CCOO⁻',
      why:'Fluorine is the most electronegative element there is, and there are three of them one bond away.' },
    { id:'chloropropanoic', name:'3-chloropropanoic acid', formula:'ClCH₂CH₂COOH', site:'O–H', pKa:4.0, atom:'O', res:2, resO:2, ind:1.4, hyb:'sp³', cbase:'ClCH₂CH₂COO⁻',
      why:'The same chlorine as chloroacetic acid, one carbon further away, and most of the effect is already gone. Induction falls off fast with distance.' },
    { id:'hf',        name:'Hydrofluoric acid', formula:'HF',            site:'H–F', pKa:3.2,  atom:'F', res:1, resO:1, ind:0, hyb:'sp³', cbase:'F⁻',
      why:'The most electronegative atom in the table holding the charge, but a small, hard anion that grips its electrons tightly.' },
    { id:'hcl',       name:'Hydrochloric acid', formula:'HCl',           site:'H–Cl',pKa:-7,   atom:'Cl',res:1, resO:1, ind:0, hyb:'sp³', cbase:'Cl⁻',
      why:'Less electronegative than fluorine, and far more acidic. Size wins going down a column: the charge is spread over a much bigger ion.' },
    { id:'hbr',       name:'Hydrobromic acid',  formula:'HBr',           site:'H–Br',pKa:-9,   atom:'Br',res:1, resO:1, ind:0, hyb:'sp³', cbase:'Br⁻',
      why:'Bigger than chloride, and more acidic again.' },
    { id:'h2s',       name:'Hydrogen sulfide',  formula:'H₂S',           site:'S–H', pKa:7.0,  atom:'S', res:1, resO:1, ind:0, hyb:'sp³', cbase:'HS⁻',
      why:'Sulfur is LESS electronegative than oxygen and this is eight orders of magnitude more acidic than water. Size beats electronegativity down a column, every time.' },
    { id:'ethanethiol', name:'Ethanethiol',     formula:'CH₃CH₂SH',      site:'S–H', pKa:10.6, atom:'S', res:1, resO:1, ind:0, hyb:'sp³', cbase:'CH₃CH₂S⁻',
      why:'The sulfur version of ethanol, and five pKa units stronger for the same reason.' },
    { id:'hcn',       name:'Hydrogen cyanide',  formula:'HCN',           site:'C–H', pKa:9.2,  atom:'C', res:1, resO:0, carrier:'C', ind:2, hyb:'sp',  cbase:'⁻C≡N',
      why:'A carbon acid with a pKa of 9. sp hybridization plus a nitrogen pulling hard through the triple bond.' },
    { id:'acetone',   name:'Acetone',           formula:'CH₃COCH₃',      site:'α C–H', pKa:19.3, atom:'C', res:2, resO:1, carrier:'O', ind:1, hyb:'sp³', cbase:'CH₃COCH₂⁻',
      why:'An alpha C–H next to a carbonyl. The carbanion is delocalized onto the oxygen, which is the only reason this is thirty pKa units below ethane.' },
    { id:'malonate',  name:'Diethyl malonate',  formula:'CH₂(CO₂Et)₂',   site:'α C–H', pKa:13.3, atom:'C', res:3, resO:2, carrier:'O', ind:2, hyb:'sp³', cbase:'⁻CH(CO₂Et)₂',
      why:'One carbon between two esters, so the charge is delocalized onto two carbonyls at once.' },
    { id:'pentanedione', name:'2,4-pentanedione', formula:'CH₃COCH₂COCH₃', site:'α C–H', pKa:8.9, atom:'C', res:3, resO:2, carrier:'O', ind:2, hyb:'sp³', cbase:'CH₃COCHCOCH₃⁻',
      why:'The same trick with two ketones rather than two esters, and more acidic than phenol as a result. A carbon acid you can deprotonate with hydroxide.' },
    { id:'phenylacetic', name:'Phenylacetic acid', formula:'C₆H₅CH₂COOH', site:'O–H', pKa:4.31, atom:'O', res:2, resO:2, ind:1.1, hyb:'sp³', cbase:'C₆H₅CH₂COO⁻',
      why:'A carboxylic acid with a benzyl group. The ring is one carbon too far away to conjugate with the carboxylate, so it acts as a mild inductive withdrawer and very little else.' },
    { id:'cyanoacetic', name:'Cyanoacetic acid', formula:'N≡CCH₂COOH', site:'O–H', pKa:2.47, atom:'O', res:2, resO:2, ind:2.4, hyb:'sp³', cbase:'N≡CCH₂COO⁻',
      why:'A nitrile is one of the strongest inductive withdrawers there is, worth more than a chlorine at the same distance, without any lone pair being shared.' },
    { id:'fluoroacetic', name:'Fluoroacetic acid', formula:'FCH₂COOH', site:'O–H', pKa:2.59, atom:'O', res:2, resO:2, ind:2.3, hyb:'sp³', cbase:'FCH₂COO⁻',
      why:'One fluorine against chloroacetic acid’s one chlorine. Fluorine is more electronegative and pulls slightly harder, and the gap is small because induction is about the dipole rather than the atom’s name.' },
    { id:'oxalic', name:'Oxalic acid', formula:'HOOC–COOH', site:'O–H', pKa:1.25, atom:'O', res:2, resO:2, ind:3.2, hyb:'sp³', cbase:'HOOC–COO⁻',
      why:'Two carboxyls bonded directly to each other, so each withdraws from the other. Its first proton comes off harder than trichloroacetic acid’s.' },
    { id:'benzenesulfonic', name:'Benzenesulfonic acid', formula:'C₆H₅SO₃H', site:'O–H', pKa:-2.8, atom:'O', res:3, resO:3, ind:4, hyb:'sp³', cbase:'C₆H₅SO₃⁻',
      why:'Three oxygens sharing the charge instead of two, around a sulfur that is happy to be positive. Stronger than any carboxylic acid, and the reason sulfonates make such good leaving groups.' },
    { id:'phenylammonium', name:'Anilinium ion', formula:'C₆H₅NH₃⁺', site:'N–H', pKa:4.6, atom:'N', res:4, resO:1, ind:1.5, hyb:'sp³', cbase:'C₆H₅NH₂',
      why:'Its conjugate base is aniline, whose lone pair is delocalized into the ring, so aniline is a poor base, and its conjugate acid is correspondingly strong. Six orders of magnitude more acidic than an ordinary ammonium.' },
    { id:'ethylammonium', name:'Ethylammonium ion', formula:'CH₃CH₂NH₃⁺', site:'N–H', pKa:10.7, atom:'N', res:1, resO:1, ind:0, hyb:'sp³', cbase:'CH₃CH₂NH₂',
      why:'An ordinary protonated amine. Put it next to the anilinium ion: same atom, same charge, and six pKa units apart on delocalization alone.' },
    { id:'cyclopentadiene', name:'Cyclopentadiene', formula:'C₅H₆', site:'C–H', pKa:16, atom:'C', res:5, resO:0, ind:0, hyb:'sp³', cbase:'C₅H₅⁻',
      why:'A carbanion as acidic as an alcohol, which should look impossible. Losing this proton gives a ring with six pi electrons all the way round, the conjugate base is aromatic, and that is worth about thirty pKa units over an ordinary sp³ C–H.' },
    { id:'nitromethane-ab', name:'Nitromethane', formula:'CH₃NO₂', site:'α C–H', pKa:10.2, atom:'C', res:3, resO:2, carrier:'O', ind:2.5, hyb:'sp³', cbase:'⁻CH₂NO₂',
      why:'The charge moves off carbon and onto the nitro group’s two oxygens. A C–H as acidic as a thiol, from resonance alone.' },
    { id:'phenylacetylene', name:'Phenylacetylene', formula:'C₆H₅C≡CH', site:'≡C–H', pKa:23, atom:'C', res:1, resO:0, ind:0, hyb:'sp', cbase:'C₆H₅C≡C⁻',
      why:'Ethyne with a ring attached. The sp orbital does nearly all the work, and the ring is worth a couple of units on top.' },
    { id:'tfe', name:'Trifluoroethanol', formula:'CF₃CH₂OH', site:'O–H', pKa:12.4, atom:'O', res:1, resO:1, ind:3.5, hyb:'sp³', cbase:'CF₃CH₂O⁻',
      why:'Ethanol with three fluorines one carbon away. Nearly four pKa units of pure induction, with no resonance involved at all, the cleanest demonstration of the effect on the list.' },
    { id:'hydrogen-peroxide', name:'Hydrogen peroxide', formula:'H₂O₂', site:'O–H', pKa:11.6, atom:'O', res:1, resO:1, ind:1.8, hyb:'sp³', cbase:'HOO⁻',
      why:'Water with a second oxygen attached, and that oxygen pulls. Four orders of magnitude more acidic than water, which is why peroxide anion forms so readily.' }
  ];

  /* Atom ranking for the conjugate base's charge carrier. Across a row
     electronegativity decides; down a column size does, and size wins when
     the two conflict, which is why H₂S beats H₂O. The number is a rank, not
     a measurement: bigger means better at holding the charge. */
  /* ---- Molecules with more than one acidic hydrogen -----------------------

     Every comparison above is between two molecules. The question a problem
     set actually asks is about one: "circle the most acidic proton". That is a
     different skill, you are not ranking compounds, you are ranking sites
     inside a single structure, and the factors have to be applied to each site
     in turn rather than to the molecule as a whole.

     Values marked `approx` are the ones a table gives as a range rather than a
     number; they are shown with a tilde, because an alpha C–H quoted to two
     decimals would be a precision nobody has. */
  var MULTI = [
    {
      id:'glycine', name:'Glycine (protonated)', formula:'⁺H₃N–CH₂–COOH',
      note:'The classic amino acid question, and the one people get backwards by reasoning about the nitrogen first. Both sites are charged; the question is which one gives up a proton more readily.',
      sites:[
        { label:'COOH', pKa:2.35, why:'A carboxylic acid. Losing this proton gives a carboxylate with the charge split evenly over two oxygens, and leaves the neutral zwitterion ⁺H₃N–CH₂–COO⁻: the + and − cancel, so no net charge is created.' },
        { label:'⁺NH₃', pKa:9.78, why:'An ammonium. Losing this proton gives a neutral amine, with no resonance help at all, nitrogen simply holds the lone pair. Nearly eight pKa units harder than the acid group.' }
      ]
    },
    {
      id:'salicylic', name:'Salicylic acid', formula:'2-HO–C₆H₄–COOH',
      note:'Both an acid and a phenol on the same ring. One of them is ten orders of magnitude more acidic than the other, and it is not close.',
      sites:[
        { label:'COOH', pKa:2.97, why:'The carboxylic acid, made stronger than benzoic acid’s by the neighboring OH, which hydrogen-bonds to the carboxylate and holds the charge in place.' },
        { label:'phenol OH', pKa:13.6, why:'The phenol, made much WEAKER than ordinary phenol by the same hydrogen bond, that OH is busy donating to the carboxylate, and taking its proton means breaking that.' }
      ]
    },
    {
      id:'hydroxybenzoic', name:'4-hydroxybenzoic acid', formula:'HO–C₆H₄–COOH',
      note:'The same two groups as salicylic acid, moved to opposite ends of the ring so they cannot reach each other. Watch what happens to both numbers.',
      sites:[
        { label:'COOH', pKa:4.58, why:'An ordinary benzoic acid, very slightly weakened by the electron-donating OH across the ring.' },
        { label:'phenol OH', pKa:9.46, why:'An ordinary phenol, strengthened a little by the carboxylic acid pulling from the far side. With no hydrogen bond between them, both groups behave almost normally.' }
      ]
    },
    {
      id:'cysteine', name:'Cysteine (protonated)', formula:'⁺H₃N–CH(CH₂SH)–COOH',
      note:'Three sites, and the middle one is the interesting one, a thiol sitting between a carboxylic acid and an ammonium.',
      sites:[
        { label:'COOH', pKa:1.92, why:'The carboxylic acid, and the first to go as always.' },
        { label:'SH', pKa:8.37, why:'The thiol. Sulfur is less electronegative than oxygen and still far more acidic than any alcohol, because the anion is large and the charge is spread thinly over it.' },
        { label:'⁺NH₃', pKa:10.70, why:'The ammonium, last. Nothing stabilizes the neutral amine that results.' }
      ]
    },
    {
      id:'malonic', name:'Malonic acid', formula:'HOOC–CH₂–COOH',
      note:'Two identical carboxylic acids and the α C–H between them. Identical groups, very different numbers, because taking the first proton changes the molecule the second one has to leave.',
      sites:[
        { label:'first COOH', pKa:2.83, why:'Stronger than acetic acid: the second carboxyl group pulls inductively on the carboxylate being formed.' },
        { label:'second COOH', pKa:5.69, why:'Weaker than acetic acid. The molecule already carries a negative charge, and pulling a second proton off means putting two like charges close together.' },
        { label:'α C–H', pKa:13, approx:true, why:'The carbon between them. Delocalized onto two carbonyls at once, which is what makes a malonate carbon acid usable, but still ten orders of magnitude behind the acids themselves.' }
      ]
    },
    {
      id:'acetoacetate', name:'Ethyl acetoacetate', formula:'CH₃CO–CH₂–CO₂Et',
      note:'No O–H anywhere. Both candidates are carbon acids, which is the point: the question is not "which atom" but "which carbon".',
      sites:[
        { label:'central CH₂', pKa:10.7, why:'Between a ketone and an ester. The carbanion is delocalized onto two carbonyl oxygens, which is worth roughly ten pKa units over a simple ketone, and puts it in reach of ordinary bases.' },
        { label:'terminal CH₃', pKa:20, approx:true, why:'On the far side of the ketone. It has one carbonyl to delocalize onto instead of two, which is a simple ketone alpha proton and nothing more.' }
      ]
    },
    {
      id:'pentanedione2', name:'2,4-pentanedione', formula:'CH₃CO–CH₂–COCH₃',
      note:'Two ketones rather than a ketone and an ester, and it shows.',
      sites:[
        { label:'central CH₂', pKa:8.9, why:'Between two ketones. More acidic than phenol, a carbon acid you can deprotonate with hydroxide, which is a sentence most students do not believe the first time.' },
        { label:'terminal CH₃', pKa:20, approx:true, why:'An ordinary ketone alpha position with one carbonyl to work with.' }
      ]
    },
    {
      id:'aceticmulti', name:'Acetic acid', formula:'CH₃–COOH',
      note:'The one nobody thinks of as having two sites. It does, and the gap between them is about twenty orders of magnitude.',
      sites:[
        { label:'O–H', pKa:4.76, why:'The carboxylic acid proton. Charge split between two equivalent oxygens.' },
        { label:'α C–H', pKa:24, approx:true, why:'The methyl. It is next to a carbonyl, so it is not hopeless, but that carbonyl is already busy being half of a carboxylate, and a carbon acid next to an acid group is nothing like one next to a ketone.' }
      ]
    },
    {
      id:'lactic', name:'Lactic acid', formula:'CH₃–CH(OH)–COOH',
      note:'An acid and an alcohol on neighboring carbons. Both are O–H, so the atom is the same; what differs is what the oxygen can do with the charge.',
      sites:[
        { label:'COOH', pKa:3.86, why:'The carboxylic acid: its conjugate base shares the charge over two oxygens, and the OH next door pulls a little, so it is slightly stronger than acetic acid.' },
        { label:'alcohol OH', pKa:15, approx:true, why:'An alcohol: its conjugate base keeps the charge on one oxygen with no resonance. Close to an ordinary alcohol, helped only a little by the nearby carbonyl.' }
      ]
    },
    {
      id:'propargyl', name:'Propargyl alcohol', formula:'HC≡C–CH₂–OH',
      note:'An O–H and a terminal alkyne C–H. The alkyne C–H is the most acidic C–H most students know, and it still loses here.',
      sites:[
        { label:'O–H', pKa:13.6, why:'An alcohol made a little stronger than ethanol by the sp carbon pulling through the CH₂. The charge sits on oxygen, which holds it far better than carbon.' },
        { label:'≡C–H', pKa:25, approx:true, why:'The alkyne C–H: an sp orbital (50% s) holds the pair close, which makes it the strongest of the C–H acids here, but the charge is still on carbon.' }
      ]
    },
    {
      id:'ethanolamine', name:'Ethanolammonium ion', formula:'⁺H₃N–CH₂CH₂–OH',
      note:'A positive nitrogen and an alcohol. The question is which proton leaves more easily, and the charge already on the molecule matters.',
      sites:[
        { label:'⁺NH₃', pKa:9.50, why:'An ammonium. Losing this proton removes the positive charge and gives a neutral amine, so no new charge has to be held anywhere.' },
        { label:'alcohol OH', pKa:16, approx:true, why:'An ordinary alcohol: losing this proton would leave a negative oxygen in a molecule that is still positive elsewhere, an alkoxide with no help.' }
      ]
    },
    {
      id:'mercaptoethanol', name:'2-mercaptoethanol', formula:'HS–CH₂CH₂–OH',
      note:'A thiol and an alcohol, one on each end. Same group of the periodic table, very different numbers.',
      sites:[
        { label:'SH', pKa:9.6, why:'The thiol. Sulfur is below oxygen, so its anion is much bigger and the charge is spread over a larger volume: size beats electronegativity down a column.' },
        { label:'OH', pKa:16, approx:true, why:'The alcohol, an ordinary O–H. Oxygen is more electronegative, but its small anion holds the charge in a small space.' }
      ]
    },
    {
      id:'serine', name:'Serine (protonated)', formula:'⁺H₃N–CH(CH₂OH)–COOH',
      note:'Three sites: an acid, an ammonium and an alcohol on the side chain. The side chain looks like it should matter, and it hardly does.',
      sites:[
        { label:'COOH', pKa:2.21, why:'The carboxylic acid, first as in every amino acid, made stronger by the positive nitrogen next door.' },
        { label:'⁺NH₃', pKa:9.15, why:'The ammonium, giving a neutral amine.' },
        { label:'side chain OH', pKa:13, approx:true, why:'An alcohol on the side chain. Only a little stronger than ethanol; inside a protein it almost never loses its proton on its own.' }
      ]
    },
    {
      id:'aspartic', name:'Aspartic acid (protonated)', formula:'⁺H₃N–CH(CH₂COOH)–COOH',
      note:'Two carboxylic acids, one next to the positive nitrogen and one further away. Same group, different numbers, because of what is nearby.',
      sites:[
        { label:'α COOH', pKa:1.88, why:'The carboxylic acid on the carbon next to the ⁺NH₃: the positive charge close by pulls hard and makes the carboxylate easier to form.' },
        { label:'side chain COOH', pKa:3.65, why:'The side chain acid, one carbon further from the ⁺NH₃ (N–Cα–Cβ–COOH against N–Cα–COOH), so the pull is weaker (induction falls off with distance). Close to an ordinary carboxylic acid.' },
        { label:'⁺NH₃', pKa:9.60, why:'The ammonium, last.' }
      ]
    }
  ];

  /* Ordered by the acidity of the parent hydrides, CH₄ < NH₃ < H₂O < H₂S <
     HF < HCl < HBr < HI, so the rank is the measurement, and the text below
     only claims a rule where one applies: across a row, or down a column. */
  var ATOM_RANK = { C:0, N:1, O:2, S:3, F:4, Cl:5, Br:6, I:7 };
  var ATOM_WHY = {
    C:'carbon', N:'nitrogen', O:'oxygen', F:'fluorine', S:'sulfur', Cl:'chlorine', Br:'bromine', I:'iodine'
  };
  var SAME_ROW = { C:2, N:2, O:2, F:2, S:3, Cl:3, Br:4, I:5 };
  var GROUP = { C:14, N:15, O:16, F:17, S:16, Cl:17, Br:17, I:17 };
  var PAULING = { C:2.55, N:3.04, O:3.44, F:3.98, S:2.58, Cl:3.16, Br:2.96, I:2.66 };

  /* The atom that matters is the one the charge ENDS UP on, which is not
     always the one the proton left. Acetone's proton comes off a carbon and
     the resulting charge spends most of its time on the oxygen, and comparing
     the drawn site instead would rank 2,4-pentanedione below phenol, the
     wrong way round, and by exactly the reasoning students are told to use. */
  function carrierOf(a){ return a.carrier || a.atom; }

  function atomArgument(a, b){
    var ca = carrierOf(a), cb = carrierOf(b);
    if(ca === cb) return null;
    var ra = ATOM_RANK[ca], rb = ATOM_RANK[cb];
    var winner = ra > rb ? a : b;
    var sameRow = SAME_ROW[ca] === SAME_ROW[cb];
    var sameGroup = GROUP[ca] === GROUP[cb];
    var loserAtom = winner === a ? cb : ca, winAtom = winner === a ? ca : cb;
    var bigger = SAME_ROW[winAtom] > SAME_ROW[loserAtom];
    var moreEN = PAULING[winAtom] > PAULING[loserAtom];
    var Win = ATOM_WHY[winAtom].charAt(0).toUpperCase() + ATOM_WHY[winAtom].slice(1);
    var moved = (a.carrier && a.carrier !== a.atom) || (b.carrier && b.carrier !== b.atom);
    return {
      factor:'Atom',
      winner: winner,
      moved: moved,
      text: (moved ? 'Careful where you look: in one of these the proton comes off a carbon, but the charge does not stay there, resonance moves it onto oxygen, and it is the atom that ends up holding the charge that counts, not the one the hydrogen left. ' : '') +
        (sameRow
        ? 'The charge ends up on ' + ATOM_WHY[ca] + ' in one and ' + ATOM_WHY[cb] + ' in the other, and they are in the same row of the periodic table. ' +
          'Across a row, electronegativity decides: the more electronegative atom is happier holding the negative charge, so ' + winner.name + ' is the stronger acid.'
        : sameGroup
        ? 'The charge lands on ' + ATOM_WHY[ca] + ' in one and ' + ATOM_WHY[cb] + ' in the other, and these are in the same column. ' +
          'Going DOWN a column, size beats electronegativity, the bigger atom spreads the same charge over a much larger volume. ' +
          'That is why ' + winner.name + ' wins even though it is the less electronegative one.'
        : 'The charge lands on ' + ATOM_WHY[ca] + ' in one and ' + ATOM_WHY[cb] + ' in the other, and these are in different rows AND different columns, ' +
          'so neither the across-a-row rule nor the down-a-column rule settles it on its own. ' +
          (bigger && moreEN
            ? Win + ' is both the bigger atom and the more electronegative one, so the two effects point the same way. '
            : bigger
            ? Win + ' is the bigger atom but the less electronegative one, and here size wins. '
            : Win + ' is the smaller atom but far more electronegative, and here electronegativity wins. ') +
          'For diagonal pairs like this, the parent hydrides are the reliable guide: CH₄ < NH₃ < H₂O < H₂S < HF < HCl < HBr < HI, weakest acid to strongest, ' +
          'which puts ' + winner.name + ' ahead.')
    };
  }

  /* Delocalization is compared by quality before quantity: how many
     ELECTRONEGATIVE atoms share the charge, and only then how many atoms
     share it at all. Counting raw contributors ranks phenoxide above acetate
    , four atoms against two, when acetate is five orders of magnitude more
     acidic, because acetate's two are both oxygens and three of phenoxide's
     four are carbons that would rather not hold a negative charge. */
  function resonanceArgument(a, b){
    if(a.resO === b.resO && a.res === b.res) return null;
    var winner, loser, byQuality = a.resO !== b.resO;
    if(byQuality) winner = a.resO > b.resO ? a : b;
    else winner = a.res > b.res ? a : b;
    loser = winner === a ? b : a;
    return {
      factor:'Resonance',
      winner: winner,
      text: byQuality
        ? 'Both conjugate bases delocalize, so the question is not how far but onto what. ' + winner.name +
          ' spreads its charge onto ' + winner.resO + ' electronegative atom' + (winner.resO === 1 ? '' : 's') +
          ', against ' + loser.resO + ' for ' + loser.name + ', the rest of ' + loser.name + '’s delocalization ' +
          'is onto carbon, which would much rather not hold a negative charge. Counting contributors alone would ' +
          'get this backwards.'
        : 'Same atom holding the charge, so the next question is whether it holds it alone. ' +
          winner.name + '’s conjugate base spreads the charge over ' + winner.res + ' atom' + (winner.res === 1 ? '' : 's') +
          (loser.res === 1 ? ', while ' + loser.name + '’s keeps it on one.' : ', against ' + loser.res + ' for ' + loser.name + '.') +
          ' Delocalization is the single biggest structural lever there is, spreading a charge is always stabilizing.'
    };
  }

  function inductionArgument(a, b){
    if(Math.abs(a.ind - b.ind) < 0.05) return null;
    var winner = a.ind > b.ind ? a : b;
    return {
      factor:'Induction',
      winner: winner,
      text: 'Octets, atoms and delocalization all match, so what is left is the pull through the sigma bonds. ' +
        winner.name + ' has more electron-withdrawing power near the acidic site, which drains density away from the ' +
        'conjugate base and stabilizes it. Induction is additive and falls off sharply with every bond of distance, ' +
        'which is why moving one chlorine a single carbon further away gives back most of the effect.'
    };
  }

  var S_CHARACTER = { 'sp':50, 'sp²':33, 'sp³':25 };

  function orbitalArgument(a, b){
    if(a.hyb === b.hyb) return null;
    var winner = S_CHARACTER[a.hyb] > S_CHARACTER[b.hyb] ? a : b;
    var loser = winner === a ? b : a;
    return {
      factor:'Orbital',
      winner: winner,
      text: 'The charge sits in a ' + winner.hyb + ' orbital in ' + winner.name + ' and a ' + loser.hyb + ' one in ' + loser.name + '. ' +
        'An s orbital is spherical and centered on the nucleus, so the more s character a hybrid has, the closer it holds its ' +
        'electron pair and the more stable a lone pair in it is: ' + S_CHARACTER[winner.hyb] + '% against ' +
        S_CHARACTER[loser.hyb] + '%.'
    };
  }

  /* Walk the factors in the order they are meant to be applied, and return the
     first one that distinguishes the pair. */
  function analyse(a, b){
    var checks = [atomArgument, resonanceArgument, inductionArgument, orbitalArgument];
    var deciding = null, considered = [];
    checks.forEach(function(fn){
      var r = fn(a, b);
      if(r){ considered.push(r); if(!deciding) deciding = r; }
      else considered.push({ factor: fn === atomArgument ? 'Atom' :
                             fn === resonanceArgument ? 'Resonance' :
                             fn === inductionArgument ? 'Induction' : 'Orbital',
                             winner:null, text:'No difference, this factor does not separate them.' });
    });

    var truth = a.pKa < b.pKa ? a : b;
    return {
      truth: truth,
      deciding: deciding,
      considered: considered,
      agrees: deciding ? deciding.winner === truth : null
    };
  }

  /* A pair the four factors call correctly (review 2026-12-17): New pair and the quiz draw only these, so the
     reasoning they show is the reason. Pick your own pair can still choose any two, and a pair the factors get wrong
     says why (disagreeWhy). */
  function fairPair(a, b){ var r = analyse(a, b); return !!r.deciding && r.agrees; }
  function isCation(a){ return /⁺/.test(a.formula); }
  // why the first factor that differs points the wrong way, by its real cause
  function disagreeWhy(res, a, b){
    var t = res.truth, w = res.deciding.winner, gap = Math.abs(a.pKa - b.pKa), f = res.deciding.factor;
    if(isCation(a) !== isCation(b)){
      var c = isCation(a) ? a : b;
      return esc(c.name) + ' is a positive ion: losing H⁺ leaves a neutral base with no negative charge to hold at all. The four factors compare where a negative charge sits, so they do not settle a cation against a neutral acid; compare like with like.';
    }
    if(gap < 2) return 'These two are under 2 pK<sub>a</sub> units apart, and at a gap that small an effect the four factors leave out decides, usually solvation: how closely the solvent surrounds and stabilizes the anion.';
    if(t.id === 'cyclopentadiene') return 'Losing this proton makes the ring aromatic (six π electrons all the way round), and the charge is shared by all five carbons. That is worth far more than ' + (f === 'Atom' ? 'the change of atom' : 'what the first differing factor suggests') + '.';
    if(f === 'Atom'){
      if(t.resO > w.resO || t.res > w.res) return esc(t.name) + '’s conjugate base shares its charge by resonance over ' + t.res + ' atoms (' + t.resO + ' of them electronegative), and here that sharing is worth more than the change of atom. ARIO’s order is a guide for close cases, not a law: two oxygens sharing a charge can beat a single bigger or more electronegative atom.';
      if(t.hyb === 'sp' && w.hyb !== 'sp') return esc(t.name) + '’s charge sits in an sp orbital (50% s), held close to the nucleus' + (t.ind > w.ind ? ', with a nitrogen pulling through the triple bond' : '') + '. Together that outweighs the change of atom here.';
      if(t.ind > w.ind) return esc(t.name) + ' has strong electron withdrawing groups pulling on the charge, which outweighs the change of atom here.';
    }
    if(f === 'Resonance'){
      if(t.hyb === 'sp' && w.hyb !== 'sp') return 'Counting the atoms that share the charge favors ' + esc(w.name) + ', but ' + esc(t.name) + '’s charge sits in an sp orbital (50% s), held close to the nucleus' + (t.ind > w.ind ? ', with a nitrogen pulling through the triple bond' : '') + '. Here that outweighs sharing the charge over more atoms.';
      var tOn = carrierOf(t) === 'O' && t.res <= 1 ? 'keeps its charge on oxygen' : carrierOf(t) === 'O' || t.atom === 'O' ? 'puts most of its charge on oxygen' : 'holds its charge better';
      return 'Counting the atoms that share the charge favors ' + esc(w.name) + ', but part of its charge is spread onto carbon atoms (or, in an enolate or nitronate, kept on carbon in one form), which hold a negative charge poorly, while ' + esc(t.name) + ' ' + tOn + '. What the charge spreads onto matters more than how many atoms it reaches.';
    }
    return 'Here another factor outweighs the first one that differs; the measured values settle it.';
  }

  /* ---- Drawn structures ---------------------------------------------------

     Ranking acids is reading structures: which atom holds the charge, what
     it can spread onto, what pulls on it. So every acid is drawn, parsed
     from a condensed formula by mol-builder.js (a ring as a ring spec), and
     the proton in question sits on the atom shown in bold. A formula the
     reader cannot handle simply falls back to the text formula. */
  var DRAWN = {
    ethane:'CH3CH3', ethene:'CH2=CH2', ethyne:'HC#CH', ammonia:'NH3', methylamine:'CH3NH2', water:'H2O',
    ethanol:'CH3CH2OH', tbuoh:'(CH3)3COH', phenol:{ n:6, aromatic:true, subs:{ 0:'OH' } },
    pnitrophenol:{ n:6, aromatic:true, subs:{ 0:'OH', 3:'NO2' } }, acetic:'CH3C(=O)OH', formic:'HC(=O)OH',
    benzoic:{ n:6, aromatic:true, subs:{ 0:'COOH' } }, chloroacetic:'ClCH2COOH', dichloroacetic:'ClCH(Cl)COOH',
    trichloroacetic:'ClC(Cl)(Cl)COOH', tfa:'FC(F)(F)COOH', chloropropanoic:'ClCH2CH2COOH', hf:'HF', hcl:'HCl',
    hbr:'HBr', h2s:'H2S', ethanethiol:'CH3CH2SH', hcn:'HC#N', acetone:'CH3C(=O)CH3',
    malonate:'CH3CH2OC(=O)CH2C(=O)OCH2CH3', pentanedione:'CH3C(=O)CH2C(=O)CH3',
    phenylacetic:{ n:6, aromatic:true, subs:{ 0:'CH2COOH' } }, cyanoacetic:'N#CCH2COOH', fluoroacetic:'FCH2COOH',
    oxalic:'HOC(=O)C(=O)OH', benzenesulfonic:{ n:6, aromatic:true, subs:{ 0:'SO3H' } },
    phenylammonium:{ n:6, aromatic:true, subs:{ 0:'NH3+' } }, ethylammonium:'CH3CH2NH3+',
    cyclopentadiene:{ n:5, unsat:[[0,1],[2,3]] }, 'nitromethane-ab':'CH3NO2',
    phenylacetylene:{ n:6, aromatic:true, subs:{ 0:'C#CH' } }, tfe:'FC(F)(F)CH2OH', 'hydrogen-peroxide':'HOOH'
  };
  /* Which proton site in a multi-site molecule sits on which drawn atom (keys
     as the parser numbers them). A site with no atom is still in the ranking
     but is not a tap target, malonic acid's second COOH only exists after
     the first has gone. */
  var MULTI_DRAWN = {
    glycine:{ f:'NH3+CH2COOH', at:{ 'COOH':['a5'], '⁺NH₃':['a1'] } },
    salicylic:{ f:{ n:6, aromatic:true, subs:{ 0:'COOH', 1:'OH' } }, at:{ 'COOH':['a9'], 'phenol OH':['a10'] } },
    hydroxybenzoic:{ f:{ n:6, aromatic:true, subs:{ 0:'COOH', 3:'OH' } }, at:{ 'COOH':['a9'], 'phenol OH':['a10'] } },
    cysteine:{ f:'NH3+CH(CH2SH)COOH', at:{ 'COOH':['a7'], 'SH':['a4'], '⁺NH₃':['a1'] } },
    malonic:{ f:'HOC(=O)CH2C(=O)OH', at:{ 'first COOH':['a1','a7'], 'α C–H':['a4'] } },
    acetoacetate:{ f:'CH3C(=O)CH2C(=O)OCH2CH3', at:{ 'central CH₂':['a4'], 'terminal CH₃':['a1'] } },
    pentanedione2:{ f:'CH3C(=O)CH2C(=O)CH3', at:{ 'central CH₂':['a4'], 'terminal CH₃':['a1','a7'] } },
    aceticmulti:{ f:'CH3C(=O)OH', at:{ 'O–H':['a4'], 'α C–H':['a1'] } },
    lactic:{ f:'CH3CH(OH)COOH', at:{ 'COOH':['a6'], 'alcohol OH':['a3'] } },
    propargyl:{ f:'HC#CCH2OH', at:{ 'O–H':['a4'], '≡C–H':['a1'] } },
    ethanolamine:{ f:'NH3+CH2CH2OH', at:{ '⁺NH₃':['a1'], 'alcohol OH':['a4'] } },
    mercaptoethanol:{ f:'HSCH2CH2OH', at:{ 'SH':['a1'], 'OH':['a4'] } },
    serine:{ f:'NH3+CH(CH2OH)COOH', at:{ 'COOH':['a7'], '⁺NH₃':['a1'], 'side chain OH':['a4'] } },
    aspartic:{ f:'NH3+CH(CH2COOH)COOH', at:{ 'α COOH':['a9'], 'side chain COOH':['a6'], '⁺NH₃':['a1'] } }
  };

  var Bld = window.OchemBuilder, MolR = window.OchemMolecules, ChemC = window.OchemChem;
  var SUBD = '₀₁₂₃₄₅₆₇₈₉';
  function parseDrawn(f){
    if(!Bld || !ChemC || !f) return null;
    try{
      var r = typeof f === 'string' ? Bld.parse(f) : Bld.parseRing(f);
      if(!r || !r.st) return null;
      Bld.centre(r.st);
      return r.st;
    }catch(e){ return null; }
  }
  /* Labels carry their hydrogens (OH, CH₂, NH₃⁺): the hydrogen is the thing
     being asked about, and a skeletal C with no H on it hides it. */
  function drawing(st, minW){
    var mol = ChemC.toMolecule(st);
    Object.keys(st.atoms).forEach(function(k){
      var a = st.atoms[k], m = mol.atoms[k];
      if(!a.el || a.group) return;
      var h = a.hFixed !== undefined ? a.hFixed : (a.hImplicit || 0);
      var hs = h > 0 ? 'H' + (h > 1 ? SUBD[h] : '') : '';
      // HF, HCl, H₂S read hydrogen-first; everything else element-first (OH, CH₂).
      /* Hydrides read hydrogen-first (HF, H₂O, H₂S); in a bigger molecule
         an atom reads element-first (OH, CH₂, NH₃). */
      var heavy = Object.keys(st.atoms).filter(function(o){ return st.atoms[o].el !== 'H'; }).length;
      m.label = /^(F|Cl|Br|I)$/.test(a.el) || (heavy === 1 && a.el !== 'N') ? hs + a.el : a.el + hs;
      m.r = Math.max(m.r || 14, m.label.length > 2 ? 17 : 15);
    });
    /* Cropped to the atoms, so HCl and phenylacetic acid both fill their
       card instead of sitting at one scale in a 320 by 170 field; never
       narrower than 190 units, so a hydride is not blown up to a disc. */
    straightenTriples(mol);
    // Spread the skeleton (atoms keep their size) so bonds between labelled atoms show.
    Object.keys(mol.atoms).forEach(function(k){ var t = mol.atoms[k]; t.x = 160 + (t.x - 160) * 1.45; t.y = 85 + (t.y - 85) * 1.45; });
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    Object.keys(mol.atoms).forEach(function(k){ var t = mol.atoms[k], pd = t.r + (t.lp ? 11 : 4);
      x0 = Math.min(x0, t.x - pd); x1 = Math.max(x1, t.x + pd); y0 = Math.min(y0, t.y - pd); y1 = Math.max(y1, t.y + pd); });
    var w = Math.max(minW || 220, x1 - x0), hgt = Math.max(minW ? minW * 0.6 : 110, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    mol.viewBox = Math.round(cx - w / 2) + ' ' + Math.round(cy - hgt / 2) + ' ' + Math.round(w) + ' ' + Math.round(hgt);
    return mol;
  }
  /* An sp carbon is linear: the builder's zigzag bends propargyl alcohol's C≡C–C. Each atom bonded to a triple
     bond's end is moved onto the line of the triple bond (its own branch moving with it). */
  function straightenTriples(mol){
    var nb = {};
    (mol.bonds || []).forEach(function(b){ (nb[b.a] = nb[b.a] || []).push(b.b); (nb[b.b] = nb[b.b] || []).push(b.a); });
    (mol.bonds || []).filter(function(b){ return b.order === 3; }).forEach(function(t){
      [[t.a, t.b], [t.b, t.a]].forEach(function(e){
        var far = e[0], end = e[1], A = mol.atoms[far], E = mol.atoms[end];
        if(!A || !E) return;
        var dx = E.x - A.x, dy = E.y - A.y, L = Math.hypot(dx, dy) || 1;
        (nb[end] || []).forEach(function(n){
          if(n === far || !mol.atoms[n]) return;
          var N = mol.atoms[n], d = Math.hypot(N.x - E.x, N.y - E.y), tx = E.x + dx / L * d - N.x, ty = E.y + dy / L * d - N.y;
          var seen = {}; seen[end] = 1; var stack = [n];
          while(stack.length){ var k = stack.pop(); if(seen[k]) continue; seen[k] = 1; mol.atoms[k].x += tx; mol.atoms[k].y += ty; (nb[k] || []).forEach(function(j){ if(!seen[j] && mol.atoms[j]) stack.push(j); }); }
        });
      });
    });
  }
  function structSvg(f, label, opts){
    var st = parseDrawn(f);
    if(!st || !MolR) return '';
    opts = opts || {};
    opts.caption = '';
    opts.label = label;
    return MolR.svg(drawing(st, opts.minW), opts);
  }

  /* ---- The conjugate base, drawn (tool review 2026-11) -------------------

     The idea is that the stronger acid has the more stable conjugate base,
     so once the call is made each card loses its proton and shows the base:
       at     the atom the proton leaves (atom keys from the DRAWN formula)
       share  every atom that carries the charge in some resonance form; a
              red glow on each, fainter the thinner the charge is spread
       main   where most of it sits when the sharing is uneven (phenoxide's
              oxygen, an enolate's oxygen); absent means an even split
       pull   [from, to] bonds along which an electronegative group pulls
              density away (induction), drawn as a blue arrow beside the bond
       partial bonds drawn as the hybrid (a solid line and a dashed one), for
              the bases whose sharing is between equivalent oxygens or an enolate
       say    one short line under the picture
     When the charge is shared, the picture is the hybrid: δ− on each sharing
     atom and no single "−" badge or lone pairs pinning it to one of them.
     Amines from ammonium ions are neutral bases: the glow is the lone pair,
     not a charge. */
  var CB = {
    ethane:{ at:'a1', say:'The charge sits on one sp³ carbon, with nothing to help it.' },
    ethene:{ at:'a1', say:'Charge on one sp² carbon: a little more s character holds it closer.' },
    ethyne:{ at:'a1', say:'Charge in an sp orbital, 50% s: held close to the carbon nucleus.' },
    ammonia:{ at:'a1', say:'Charge on one nitrogen, held alone.' },
    methylamine:{ at:'a2', say:'Charge on one nitrogen, and the CH₃ pushes a little more density onto it.' },
    water:{ at:'a1', say:'Charge on one oxygen, small and well surrounded by water.' },
    ethanol:{ at:'a3', say:'Charge on one oxygen, held alone.' },
    tbuoh:{ at:'a5', say:'Charge on one oxygen, crowded by three methyls that keep solvent away.' },
    phenol:{ at:'a7', share:['a7','r2','r6','r4'], main:['a7'], say:'Charge spread from the O onto three ring carbons, mostly on the O.' },
    pnitrophenol:{ at:'a7', share:['a7','r2','r6','r4','a9','a10'], main:['a7','a9','a10'], pull:[['r4','a8']], say:'Charge spread through the ring onto the nitro oxygens, which also pull.' },
    acetic:{ at:'a4', share:['a3','a4'], partial:[['a2','a3'],['a2','a4']], say:'Charge split evenly over two oxygens.' },
    formic:{ at:'a3', share:['a2','a3'], partial:[['a1','a2'],['a1','a3']], say:'Charge split evenly over two oxygens, with no CH₃ pushing back.' },
    benzoic:{ at:'a9', share:['a8','a9'], partial:[['a7','a8'],['a7','a9']], say:'Charge split evenly over two oxygens.' },
    chloroacetic:{ at:'a5', share:['a4','a5'], partial:[['a3','a4'],['a3','a5']], pull:[['a2','a1']], say:'Two oxygens share the charge, and the Cl pulls density away.' },
    dichloroacetic:{ at:'a6', share:['a5','a6'], partial:[['a4','a5'],['a4','a6']], pull:[['a2','a1'],['a2','a3']], say:'Two oxygens share it, and two Cl atoms pull.' },
    trichloroacetic:{ at:'a7', share:['a6','a7'], partial:[['a5','a6'],['a5','a7']], pull:[['a2','a1'],['a2','a3'],['a2','a4']], say:'Two oxygens share it, and three Cl atoms pull.' },
    tfa:{ at:'a7', share:['a6','a7'], partial:[['a5','a6'],['a5','a7']], pull:[['a2','a1'],['a2','a3'],['a2','a4']], say:'Two oxygens share it, and three F atoms pull hard.' },
    chloropropanoic:{ at:'a6', share:['a5','a6'], partial:[['a4','a5'],['a4','a6']], pull:[['a2','a1']], say:'Two oxygens share it; the Cl is one carbon further away, so its pull is weak here.' },
    hf:{ at:'a1', say:'F⁻: a small ion holding the whole charge tightly.' },
    hcl:{ at:'a1', say:'Cl⁻: a big ion, so the charge is spread over a large volume.' },
    hbr:{ at:'a1', say:'Br⁻: bigger again, the charge spread thinner still.' },
    h2s:{ at:'a1', say:'Charge on one large sulfur atom, spread over a big volume.' },
    ethanethiol:{ at:'a3', say:'Charge on one large sulfur atom, spread over a big volume.' },
    hcn:{ at:'a1', pull:[['a1','a2']], say:'Charge in an sp orbital on carbon, with the nitrogen pulling.' },
    acetone:{ at:'a1', share:['a1','a3'], partial:[['a1','a2'],['a2','a3']], main:['a3'], say:'The charge moves from the carbon onto the oxygen (an enolate).' },
    malonate:{ at:'a6', share:['a6','a5','a8'], main:['a5','a8'], say:'Charge shared by the carbon and two carbonyl oxygens.' },
    pentanedione:{ at:'a4', share:['a4','a3','a6'], main:['a3','a6'], say:'Charge shared by the carbon and two carbonyl oxygens.' },
    phenylacetic:{ at:'a10', share:['a9','a10'], partial:[['a8','a9'],['a8','a10']], say:'Charge split evenly over two oxygens; the ring is too far away to share it.' },
    cyanoacetic:{ at:'a6', share:['a5','a6'], partial:[['a4','a5'],['a4','a6']], pull:[['a3','a2']], say:'Two oxygens share it, and the C≡N group pulls.' },
    fluoroacetic:{ at:'a5', share:['a4','a5'], partial:[['a3','a4'],['a3','a5']], pull:[['a2','a1']], say:'Two oxygens share it, and the F pulls.' },
    oxalic:{ at:'a1', share:['a1','a3'], partial:[['a2','a1'],['a2','a3']], pull:[['a2','a4']], say:'Two oxygens share it, and the second COOH pulls.' },
    benzenesulfonic:{ at:'a10', share:['a8','a9','a10'], partial:[['a7','a8'],['a7','a9'],['a7','a10']], say:'Charge split evenly over three oxygens.' },
    phenylammonium:{ at:'a7', share:['a7','r2','r6','r4'], main:['a7'], neutral:true, say:'Losing H⁺ gives aniline, whose lone pair spreads into the ring.' },
    ethylammonium:{ at:'a3', neutral:true, say:'Losing H⁺ gives a neutral amine; its lone pair stays on the N.' },
    cyclopentadiene:{ at:'r5', share:['r1','r2','r3','r4','r5'], say:'Charge shared equally by all five carbons: the ring becomes aromatic.' },
    'nitromethane-ab':{ at:'a1', share:['a1','a3','a4'], main:['a3','a4'], say:'Charge moves from the carbon onto the nitro oxygens.' },
    phenylacetylene:{ at:'a8', say:'Charge in an sp orbital on the end carbon.' },
    tfe:{ at:'a6', pull:[['a2','a1'],['a2','a3'],['a2','a4']], say:'Charge on one oxygen, but three F atoms pull density away.' },
    'hydrogen-peroxide':{ at:'a1', pull:[['a1','a2']], say:'Charge on one oxygen, with the second O pulling on it.' }
  };

  /* The drawn acid with its proton taken off: one H fewer on `at`, a lone
     pair more, and the charge one lower (an ammonium goes neutral). */
  function deprotonated(st, key){
    var a = st.atoms[key];
    if(!a) return false;
    if(a.hFixed !== undefined && a.hFixed > 0) a.hFixed--;
    else if(a.hImplicit > 0) a.hImplicit--;
    else return false;
    a.lp = (a.lp || 0) + 1;
    a.charge = (a.charge || 0) - 1;
    return true;
  }

  function cbSvg(acid, opts){
    var cb = CB[acid.id], st = parseDrawn(DRAWN[acid.id]);
    if(!cb || !st || !MolR || !deprotonated(st, cb.at)) return '';
    opts = opts || {};
    var mol = drawing(st, opts.minW);
    var share = cb.share || [cb.at], main = cb.main || share;
    var weight = {};
    share.forEach(function(k){
      weight[k] = share.length === 1 ? 1 : (main.length === share.length ? 1 / share.length :
        (main.indexOf(k) >= 0 ? 0.7 / main.length : 0.3 / (share.length - main.length)));
    });
    if(share.length > 1){
      share.forEach(function(k){ if(mol.atoms[k]){ mol.atoms[k].charge = ''; mol.atoms[k].lp = 0; } });
      if(cb.neutral && mol.atoms[cb.at]) mol.atoms[cb.at].lp = 1;
    }
    var cxm = 0, cym = 0, nat = 0;
    Object.keys(mol.atoms).forEach(function(k){ cxm += mol.atoms[k].x; cym += mol.atoms[k].y; nat++; });
    cxm /= nat || 1; cym /= nat || 1;
    var dashes = (cb.partial || []).map(function(p){
      var b = mol.bonds.filter(function(x){ return (x.a === p[0] && x.b === p[1]) || (x.a === p[1] && x.b === p[0]); })[0];
      var A = mol.atoms[p[0]], Z = mol.atoms[p[1]];
      if(!b || !A || !Z) return '';
      b.order = 1;
      var dx = Z.x - A.x, dy = Z.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1, ox = -dy / L * 6, oy = dx / L * 6;
      var mx = (A.x + Z.x) / 2, my = (A.y + Z.y) / 2;
      if((mx + ox - cxm) * ox + (my + oy - cym) * oy < 0){ ox = -ox; oy = -oy; }
      return '<line class="ab-partial" x1="' + (A.x + dx * 0.3 + ox).toFixed(1) + '" y1="' + (A.y + dy * 0.3 + oy).toFixed(1) +
        '" x2="' + (A.x + dx * 0.7 + ox).toFixed(1) + '" y2="' + (A.y + dy * 0.7 + oy).toFixed(1) + '"/>';
    }).join('');
    var top = Math.max.apply(null, share.map(function(k){ return weight[k]; }));
    var halos = '', marks = '';
    share.forEach(function(k){
      var t = mol.atoms[k]; if(!t) return;
      var w = weight[k] / top, r = 15 + 13 * Math.sqrt(weight[k]);
      halos += '<circle class="ab-q' + (cb.neutral ? ' ab-q--lp' : '') + '" cx="' + t.x.toFixed(1) + '" cy="' + t.y.toFixed(1) + '" r="' + r.toFixed(1) +
        '" style="opacity:' + (0.28 + 0.6 * w).toFixed(2) + '"/>';
      if(share.length > 1 && !cb.neutral) marks += '<text class="ab-q__t" x="' + (t.x + r * 0.72).toFixed(1) + '" y="' + (t.y - r * 0.72).toFixed(1) +
        '" text-anchor="middle"' + (w < 0.9 ? ' style="font-size:12px"' : '') + '>δ−</text>';
    });
    // Induction: a blue arrow beside each pulling bond, pointing at the atom that pulls.
    var pulls = (cb.pull || []).map(function(p){
      var A = mol.atoms[p[0]], Z = mol.atoms[p[1]]; if(!A || !Z) return '';
      var dx = Z.x - A.x, dy = Z.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
      var ox = -uy * 11, oy = ux * 11;
      // the side away from the molecule's center, so it never sits on another bond
      var mx = (A.x + Z.x) / 2, my = (A.y + Z.y) / 2;
      if(((mx + ox) - cxm) * ox + ((my + oy) - cym) * oy < 0){ ox = -ox; oy = -oy; }
      var x1 = A.x + dx * 0.3 + ox, y1 = A.y + dy * 0.3 + oy, x2 = A.x + dx * 0.72 + ox, y2 = A.y + dy * 0.72 + oy;
      return '<g class="ab-pull"><line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>' +
        '<path d="M ' + (x2 + ux * 5).toFixed(1) + ' ' + (y2 + uy * 5).toFixed(1) + ' L ' + (x2 - ux * 3 - uy * 5).toFixed(1) + ' ' + (y2 - uy * 3 + ux * 5).toFixed(1) +
        ' L ' + (x2 - ux * 3 + uy * 5).toFixed(1) + ' ' + (y2 - uy * 3 - ux * 5).toFixed(1) + ' Z"/></g>';
    }).join('');
    // The proton that left, drifting away from the atom it came off.
    var at = mol.atoms[cb.at], vx = 0, vy = 0;
    mol.bonds.forEach(function(b){
      var o = b.a === cb.at ? b.b : (b.b === cb.at ? b.a : null);
      if(o && mol.atoms[o]){ vx += mol.atoms[o].x - at.x; vy += mol.atoms[o].y - at.y; }
    });
    var vl = Math.sqrt(vx * vx + vy * vy);
    var ang = vl ? Math.atan2(-vy, -vx) : -Math.PI / 4;
    ang += 0.6;   // off the line of the lone pairs and the charge badge
    var hx = at.x + Math.cos(ang) * 52, hy = at.y + Math.sin(ang) * 52;
    var hplus = '<g class="ab-hplus" style="--hx:' + (at.x - hx).toFixed(1) + 'px;--hy:' + (at.y - hy).toFixed(1) + 'px">' +
      '<text x="' + hx.toFixed(1) + '" y="' + (hy + 5).toFixed(1) + '" text-anchor="middle">H⁺</text></g>';
    mol.decor = halos + dashes;
    // Room for the glow, the δ marks and the departing H⁺.
    var vb = mol.viewBox.split(' ').map(Number), x0 = Math.min(vb[0], hx - 20), y0 = Math.min(vb[1], hy - 20);
    var x1 = Math.max(vb[0] + vb[2], hx + 20), y1 = Math.max(vb[1] + vb[3], hy + 20);
    share.forEach(function(k){ var t = mol.atoms[k]; if(!t) return; x0 = Math.min(x0, t.x - 34); x1 = Math.max(x1, t.x + 40); y0 = Math.min(y0, t.y - 40); y1 = Math.max(y1, t.y + 34); });
    mol.viewBox = Math.round(x0) + ' ' + Math.round(y0) + ' ' + Math.round(x1 - x0) + ' ' + Math.round(y1 - y0);
    var label = 'Conjugate base of ' + acid.name + ': ' + acid.cbase + '. ' + cb.say;
    return MolR.svg(mol, { caption: '', label: label }).replace('</svg>', pulls + marks + hplus + '</svg>');
  }

  /* ---- State ------------------------------------------------------------ */

  var left = ACIDS[10];   // acetic acid
  var right = ACIDS[8];   // phenol
  var guess = null, revealed = false;
  var score = { right:0, total:0 };

  var rankPool = [], rankOrder = [], rankChecked = false;

  /* Landing (owner brief 2026-10-09): the mode switch and one plain first
     step above the tool, then two acids and one question. The verdict is a
     line; the reasoning, the factor table and the caveats open under Explanation. */
  root.innerHTML =
    '<div class="tool-modes">' +
      '<div class="tseg" id="abMode" role="group" aria-label="Mode">' +
        '<button type="button" data-mode="pair" class="on">Compare two</button>' +
        '<button type="button" data-mode="rank">Rank four</button>' +
        '<button type="button" data-mode="site">Which proton?</button>' +
      '</div>' +
      '<span class="tmuted tool-meta" id="abScore"></span>' +
    '</div>' +

    '<div id="abPair">' +
      '<div class="tpanel">' +
        /* Landing (audit 2026-10): one New pair button; the two 30-item lists
           wait behind Pick your own pair. */
        '<div class="ab-pairbar"><button type="button" class="tchip" id="abNewPair">New pair</button></div>' +
        '<details class="tool-more ab-own" id="abOwn"><summary>Pick your own pair</summary>' +
        '<div class="ab-vs">' +
          '<div class="tfield"><label for="abLeft">Acid A</label><select class="tselect" id="abLeft"></select></div>' +
          '<div class="ab-vs__mid">vs</div>' +
          '<div class="tfield"><label for="abRight">Acid B</label><select class="tselect" id="abRight"></select></div>' +
        '</div></details>' +
        '<div class="ab-cards" id="abCards"></div>' +
        '<div class="ab-ask">' +
          '<div class="tpanel__head">Which loses its proton more easily?</div>' +
          '<div class="tchips" id="abGuess"></div>' +
          '<div aria-live="polite" id="abVerdict" style="margin-top:14px;"></div>' +
          '<div id="abFactors"></div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div id="abRank" hidden>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head"><span>Line them up, most acidic first</span>' +
          '<button type="button" class="tchip" id="abNewRank">New set</button></div>' +
        '<div id="abRankPool"></div>' +
        '<div class="ab-rorder" id="abRankOrder"></div>' +
        '<div class="trow ab-ract" id="abRankAct"></div>' +
        '<div class="sr-only" aria-live="polite" id="abRankLive"></div>' +
        '<div aria-live="polite" id="abRankVerdict"></div>' +
      '</div>' +
    '</div>' +

    '<div id="abSite" hidden>' +
      '<div class="tpanel">' +
        '<div class="tpanel__head"><span>One molecule, several acidic hydrogens</span>' +
          '<select class="tselect" id="abSiteSel" aria-label="Molecule"></select></div>' +
        '<div class="ab-site__formula" id="abSiteFormula"></div>' +
        '<p class="tmuted" id="abSiteNote"></p>' +
        '<div class="tpanel__head" style="margin-top:8px;">Which one comes off first? Tap it on the structure, or pick below</div>' +
        '<div class="tchips" id="abSiteGuess"></div>' +
        '<div aria-live="polite" id="abSiteVerdict" style="margin-top:14px;"></div>' +
      '</div>' +
    '</div>';

  var elLeft = document.getElementById('abLeft');
  var elRight = document.getElementById('abRight');

  function options(sel){
    return ACIDS.map(function(a){
      return '<option value="' + a.id + '"' + (a.id === sel.id ? ' selected' : '') + '>' +
        esc(a.name) + ', ' + esc(a.formula) + '</option>';
    }).join('');
  }
  function byId(id){
    for(var i=0;i<ACIDS.length;i++) if(ACIDS[i].id === id) return ACIDS[i];
    return ACIDS[0];
  }

  elLeft.innerHTML = options(left);
  elRight.innerHTML = options(right);
  elLeft.addEventListener('change', function(){ left = byId(elLeft.value); resetPair(); });
  elRight.addEventListener('change', function(){ right = byId(elRight.value); resetPair(); });
  // F6: 39 acids each: the lists open with a search field (shared, tool-studio.js).
  if(window.LevlStudio && LevlStudio.searchSelect){ LevlStudio.searchSelect(elLeft, null, { label: 'Acid A' }); LevlStudio.searchSelect(elRight, null, { label: 'Acid B' }); }
  /* A fresh pair at random, close enough in pKa (within 8 units) that the
     call takes thought, never the same compound twice. */
  function newPair(){
    var tries = 0, a, b;
    do {
      a = ACIDS[Math.floor(Math.random() * ACIDS.length)];
      b = ACIDS[Math.floor(Math.random() * ACIDS.length)];
    } while(tries++ < 600 && (a === b || (a === left && b === right) || !fairPair(a, b) || Math.abs(a.pKa - b.pKa) > 8 || Math.abs(a.pKa - b.pKa) < 0.3));
    left = a; right = b;
    elLeft.value = left.id; elRight.value = right.id;
    resetPair();
  }
  document.getElementById('abNewPair').addEventListener('click', newPair);

  document.getElementById('abMode').querySelectorAll('button').forEach(function(b){
    b.addEventListener('click', function(){
      var m = b.getAttribute('data-mode');
      document.getElementById('abMode').querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x === b); });
      document.getElementById('abPair').hidden = m !== 'pair';
      document.getElementById('abRank').hidden = m !== 'rank';
      document.getElementById('abSite').hidden = m !== 'site';
      if(m === 'rank' && !rankPool.length) newRank();
      if(m === 'site') renderSite();
      if(m === 'pair') renderPair();
      sync();
    });
  });


  function resetPair(){
    guess = null; revealed = false;
    renderPair();
  }

  function sync(){
    if(!window.OchemToolState) return;
    // Explore keeps nothing in the address; a part does (tools v2: ?a=&b= opens Compare two on that pair)
    if(typeof X !== 'undefined' && X && !kitApi) return;
    if(typeof kitApi !== 'undefined' && kitApi && kitApi.mode() !== 'quiz'){ window.OchemToolState.write({ mode: null, a: null, b: null, m: null }); return; }
    if(typeof kitApi !== 'undefined' && kitApi && kitApi.part() === 'side'){ window.OchemToolState.write({ mode: 'side', a: null, b: null, m: null }); return; }
    var m = document.getElementById('abMode').querySelector('.on');
    var mode = m ? m.getAttribute('data-mode') : 'pair';
    window.OchemToolState.write({
      mode: mode === 'pair' ? null : mode,
      a: mode === 'pair' ? left.id : null,
      b: mode === 'pair' ? right.id : null,
      m: mode === 'site' ? siteMol.id : null
    });
  }

  function renderPair(){
    sync();
    document.getElementById('abScore').textContent = score.total ? score.right + ' of ' + score.total + ' right' : '';

    document.getElementById('abCards').innerHTML = [left, right].map(function(a){
      return '<div class="ab-card' + (revealed && a === analyse(left, right).truth ? ' ab-card--win' : '') + '">' +
        '<div class="ab-card__name">' + esc(a.name) + '</div>' +
        (revealed && CB[a.id]
          ? '<div class="ab-card__k">Conjugate base (H⁺ gone)</div>' + (cbSvg(a) || structSvg(DRAWN[a.id], a.name) || '') +
            '<div class="ab-card__say">' + esc(CB[a.id].say) + '</div>'
          : (structSvg(DRAWN[a.id], a.name) || '')) +
        /* Pass 2: the card is the picture. The pKa arrives with the answer;
           formula, acidic proton and conjugate base sit in the table under
           the hint and the reasoning (pairTable). */
        (revealed ? '<div class="ab-card__row"><span>pK<sub>a</sub></span><b>' + a.pKa + '</b></div>' : '') +
      '</div>';
    }).join('<div class="ab-cards__vs">vs</div>');

    document.getElementById('abGuess').innerHTML =
      [left, right].map(function(a){
        return '<button type="button" class="tchip' + (guess === a.id ? ' on' : '') + '" data-id="' + esc(a.id) + '">' +
          esc(a.name) + '</button>';
      }).join('');
    document.getElementById('abGuess').querySelectorAll('.tchip').forEach(function(b){
      b.addEventListener('click', function(){
        if(revealed) return;
        guess = b.getAttribute('data-id');
        revealed = true;
        score.total++;
        if(guess === analyse(left, right).truth.id) score.right++;
        renderPair();
      });
    });

    var elV = document.getElementById('abVerdict');
    var elF = document.getElementById('abFactors');

    if(left.id === right.id){
      elV.innerHTML = '<div class="tnote tnote--warn"><span class="tnote__k">Same compound</span>Pick two different acids.</div>';
      elF.innerHTML = '';
      return;
    }

    // tools v2: the hint sits in the side panel (#abHint) before the answer, so the Explanation sheet holds only the
    // explanation (review 2026-12-17)
    var hintEl = document.getElementById('abHint');
    if(!revealed){
      elV.innerHTML = '';
      var hint = '<details class="tool-more tool-more--why"><summary>Need a hint?</summary>' +
        '<p>Which atom carries the charge in each conjugate base? ' +
        'Can either one spread it? Is anything pulling on it through the bonds? What orbital is it sitting in?</p>' +
        pairTable(false) + '</details>';
      if(hintEl){ hintEl.innerHTML = hint; elF.innerHTML = ''; } else elF.innerHTML = hint;
      return;
    }
    if(hintEl) hintEl.innerHTML = '';

    var res = analyse(left, right);
    var other = res.truth === left ? right : left;
    var dpKa = Math.abs(left.pKa - right.pKa);
    var ratio = Math.pow(10, dpKa);

    var correct = guess === res.truth.id;
    var html = '<div class="tnote ' + (correct ? 'tnote--good' : 'tnote--bad') + '">' +
      '<span class="tnote__k">' + (correct ? 'Right' : 'Not this time') + '</span>' +
      esc(res.truth.name) + ' is the stronger acid: pK<sub>a</sub> ' + res.truth.pKa + ' against ' + other.pKa + '.</div>';

    var why = '<p>That gap of ' + dpKa.toFixed(2).replace(/\.?0+$/, '') + ' pK<sub>a</sub> units means it is about ' +
      formatRatio(ratio) + ' times more dissociated at equilibrium, pK<sub>a</sub> is a log scale, so small-looking ' +
      'differences are not small.</p>';

    if(res.deciding && res.agrees) why += '<p><b>Why its conjugate base is more stable.</b> ' + esc(res.deciding.factor) + ' decides it: ' + res.deciding.text + '</p>';

    if(!res.deciding){
      /* Nothing in the structural toolkit distinguishes them, which is the
         actual answer for ethanol against water, and worth saying rather than
         leaving the factor table silently blank. */
      why += '<div class="tnote tnote--warn"><span class="tnote__k">The structural rules cannot separate these</span>' +
        'Atom, resonance, induction and orbital all come out the same, so by every factor you are taught to apply ' +
        'these two should be about equally acidic; the measured pK<sub>a</sub> values are ' +
        dpKa.toFixed(2).replace(/\.?0+$/, '') + ' apart. ' + (dpKa < 2 ? 'At a gap this small, solvation decides: the smaller, less hindered ' +
        'anion is surrounded more closely by solvent molecules and stabilized more.' : 'The measured values settle it.') + '</div>';
    } else if(!res.agrees){
      /* The interesting case. Saying "the rules say X, the measurement says Y"
         is more useful than picking whichever one makes the lesson tidy. */
      if(!ls) html += '<p class="tmuted" style="margin:0 0 6px;">Careful: the usual rules point the other way here. Full explanation says what decides it.</p>';
      why += '<div class="tnote tnote--warn"><span class="tnote__k">The rules and the measurement disagree here</span>' +
        'Walking the factors in order, ' + esc(res.deciding.factor.toLowerCase()) + ' points at ' + esc(res.deciding.winner.name) +
        ', but the measured pK<sub>a</sub> says ' + esc(res.truth.name) + '. ' + disagreeWhy(res, left, right) + '</div>';
    }

    elV.innerHTML = html;

    elF.innerHTML = '<details class="tool-more tool-more--why"' + (correct ? '' : ' open') + '><summary>Show the reasoning</summary>' + why +
      '<div class="ttable-scroll"><table class="ttable">' +
      '<thead><tr><th>Factor</th><th>Points to</th><th>Reasoning</th></tr></thead><tbody>' +
      res.considered.map(function(c){
        var decided = res.deciding && c.factor === res.deciding.factor;
        return '<tr>' +
          '<td style="white-space:nowrap;"><b>' + esc(c.factor) + '</b>' +
            (decided ? '<br><span class="tmuted" style="font-size:11px;">decides it</span>' : '') + '</td>' +
          '<td class="' + (c.winner ? 'win' : 'lose') + '" style="white-space:nowrap;">' +
            (c.winner ? esc(c.winner.name) : '—') + '</td>' +
          '<td>' + esc(c.text) + '</td>' +
        '</tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="tmuted" style="margin-top:12px;">The order matters as much as the list. Atom first, because which element ' +
      'holds the charge outweighs everything else; then resonance; then induction; then hybridization. A factor only gets ' +
      'consulted when the ones above it tie.</p>' + pairTable(true) + '</details>';
  }

  // The two acids side by side: formula, the proton that leaves, what is left.
  function pairTable(withPka){
    return '<div class="ttable-scroll"><table class="ttable" style="margin-top:10px;"><thead><tr><th></th>' +
      [left, right].map(function(a){ return '<th>' + esc(a.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      [['Formula', 'formula'], ['Acidic proton', 'site'], ['Conjugate base', 'cbase']].concat(withPka ? [['pK<sub>a</sub>', 'pKa']] : [])
        .map(function(r){ return '<tr><td>' + r[0] + '</td>' + [left, right].map(function(a){
          return '<td style="font-family:var(--font-mono);">' + esc(String(a[r[1]])) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>';
  }

  function formatRatio(r){
    if(r >= 1e6) return r.toExponential(0).replace('e+', ' × 10^');
    if(r >= 1000) return Math.round(r / 1000) + ' thousand';
    return Math.round(r).toLocaleString();
  }

  /* ---- Ranking mode: the pKa line ----------------------------------------

     Four drawn acids in a row. Drag them (or tap one, then tap where it
     goes, or use its arrow buttons) into order from most to least acidic,
     then put them on the line: each card's marker slides to its measured pKa
     and the gap to its neighbor is explained by analyse(), the same
     atom-resonance-induction-orbital walk the Compare mode shows. */

  var rankPick = -1;

  function newRank(){
    var pool = ACIDS.slice();
    rankPool = [];
    /* Four acids at least a pKa unit apart, so the order is a fair thing to
       ask for rather than something inside the measurements' own scatter. */
    var tries = 0;
    while(rankPool.length < 4 && tries++ < 400){
      var c = pool[Math.floor(Math.random() * pool.length)];
      if(rankPool.indexOf(c) >= 0) continue;
      if(rankPool.some(function(x){ return Math.abs(x.pKa - c.pKa) < 1; })) continue;
      rankPool.push(c);
    }
    rankOrder = rankPool.slice();
    rankChecked = false;
    rankPick = -1;
    renderRank();
  }

  function moveRank(from, to){
    if(rankChecked || from === to || to < 0 || to > 3) return;
    var item = rankOrder.splice(from, 1)[0];
    rankOrder.splice(to, 0, item);
    rankPick = -1;
    renderRank();
    var live = document.getElementById('abRankLive');
    if(live) live.textContent = item.name + ' moved to position ' + (to + 1) + '. Order: ' +
      rankOrder.map(function(a){ return a.name; }).join(', ') + '.';
    var btn = document.querySelector('#abRankOrder [data-i="' + to + '"] .ab-rcard__body');
    if(btn) btn.focus();
  }

  /* Where on the line: linear over the four values with padding, because a
     fixed -10 to 50 axis would put three carboxylic acids on one pixel. */
  function lineX(v, lo, hi){ return 24 + (v - lo) / ((hi - lo) || 1) * 352; }

  function renderRank(){
    var truth = rankPool.slice().sort(function(x, y){ return x.pKa - y.pKa; });
    var lo = truth[0].pKa, hi = truth[3].pKa, pad = Math.max(1, (hi - lo) * 0.08);
    lo -= pad; hi += pad;

    var line = '<svg class="ab-line" viewBox="0 0 400 112" role="img" aria-label="' +
      (rankChecked ? 'pKa line: ' + truth.map(function(a){ return a.name + ' ' + a.pKa; }).join(', ') : 'pKa line, hidden until you place them') + '">' +
      '<line x1="14" y1="74" x2="386" y2="74" class="ab-line__axis"/>' +
      '<text x="14" y="108" class="ab-line__end">← more acidic</text>' +
      '<text x="386" y="108" text-anchor="end" class="ab-line__end">less acidic →</text>';
    var step = (hi - lo) > 30 ? 10 : (hi - lo) > 12 ? 5 : (hi - lo) > 5 ? 2 : 1;
    for(var t = Math.ceil(lo / step) * step; t <= hi; t += step){
      var x = lineX(t, lo, hi);
      line += '<line x1="' + x + '" y1="69" x2="' + x + '" y2="79" class="ab-line__tick"/>' +
        (rankChecked ? '<text x="' + x + '" y="93" text-anchor="middle" class="ab-line__num">' + t + '</text>' : '');
    }
    rankOrder.forEach(function(a, i){
      var ok = rankChecked && truth[i] === a;
      var x = rankChecked ? lineX(a.pKa, lo, hi) : 40 + i * 106;
      var anchor = x < 70 ? 'start' : x > 330 ? 'end' : 'middle';
      line += '<g class="ab-line__pin' + (rankChecked ? (ok ? ' is-ok' : ' is-no') : ' is-wait') + '" style="transform:translate(' + x.toFixed(1) + 'px,0)">' +
        '<line x1="0" y1="42" x2="0" y2="64" class="ab-line__stem"/>' +
        '<circle cx="0" cy="74" r="10"/>' +
        '<text x="' + (anchor === 'start' ? -8 : anchor === 'end' ? 8 : 0) + '" y="' + ((rankChecked ? truth.indexOf(a) : i) % 2 ? 36 : 14) + '" text-anchor="' + anchor + '" class="ab-line__lab">' +
          // Once placed, the cards carry the names: the line shows just the pKa, which never collides.
          // Before the check the numbers match the cards; names would only repeat them.
          (rankChecked ? 'pKa ' + a.pKa : '') + '</text>' +
        '<text x="0" y="78" text-anchor="middle" class="ab-line__n">' + (i + 1) + '</text></g>';
    });
    line += '</svg>';
    document.getElementById('abRankPool').innerHTML = line;

    // A phone stacks the four as rows, so earlier and later point up and down.
    var rows = !!document.querySelector('.ls-root.ls-phone'), up = rows ? '&uarr;' : '&larr;', down = rows ? '&darr;' : '&rarr;';
    document.getElementById('abRankOrder').innerHTML = rankOrder.map(function(a, i){
      var ok = rankChecked && truth[i] === a;
      return '<div class="ab-rcard' + (rankPick === i ? ' is-pick' : '') + (rankChecked ? (ok ? ' is-ok' : ' is-no') : '') + '" data-i="' + i + '">' +
        '<button type="button" class="ab-rcard__body" aria-label="' + esc((i + 1) + ': ' + a.name + (rankChecked ? ', pKa ' + a.pKa : '') +
          (rankChecked ? '' : '. Tap, then tap another card to swap; or use the arrow buttons')) + '"' + (rankChecked ? ' disabled' : '') + '>' +
          '<span class="ab-rcard__n">' + (i + 1) + '</span>' +
          (structSvg(DRAWN[a.id], a.name, { minW: 90 }) || '<span class="tformula">' + esc(a.formula) + '</span>') +
          '<span class="ab-rcard__name">' + esc(a.name) + '</span>' +
          (rankChecked ? '<span class="ab-rcard__pka">pK<sub>a</sub> ' + a.pKa + '</span>' : '') +
        '</button>' +
        (rankChecked ? '' :
          '<span class="ab-rcard__move">' +
            '<button type="button" class="tchip tchip--mini" data-mv="-1" aria-label="Move ' + esc(a.name) + ' earlier"' + (i === 0 ? ' disabled' : '') + '>' + up + '</button>' +
            '<button type="button" class="tchip tchip--mini" data-mv="1" aria-label="Move ' + esc(a.name) + ' later"' + (i === 3 ? ' disabled' : '') + '>' + down + '</button>' +
          '</span>') +
      '</div>';
    }).join('');

    var act = document.getElementById('abRankAct');
    act.innerHTML = rankChecked ? '' :
      '<button type="button" class="btn-press" id="abRankCheck">Put them on the pK<sub>a</sub> line</button>';
    var chk = document.getElementById('abRankCheck');
    if(chk) chk.addEventListener('click', function(){
      rankChecked = true;
      score.total++;
      if(rankOrder.every(function(a, i){ return truth[i] === a; })) score.right++;
      document.getElementById('abScore').textContent = score.right + ' of ' + score.total + ' right';
      renderRank();
    });

    if(!rankChecked){ document.getElementById('abRankVerdict').innerHTML = ''; return; }

    var got = rankOrder.every(function(a, i){ return truth[i] === a; });
    var placed = rankOrder.filter(function(a, i){ return truth[i] === a; }).length;
    document.getElementById('abRankVerdict').innerHTML =
      '<div class="tnote ' + (got ? 'tnote--good' : 'tnote--bad') + '" style="margin-top:14px;">' +
        '<span class="tnote__k">' + (got ? 'All four in order' : placed + ' of 4 in the right place') + '</span>' +
        'Most acidic to least: ' + truth.map(function(a){ return esc(a.name) + ' (' + a.pKa + ')'; }).join(' → ') + '.' +
      '</div>' +
      '<div class="ab-gaps">' +
      truth.slice(0, 3).map(function(a, i){
        var b = truth[i + 1], res = analyse(a, b), d = res.deciding;
        var swapped = rankOrder.indexOf(a) > rankOrder.indexOf(b);
        return '<div class="ab-gap' + (swapped ? ' is-no' : '') + '">' +
          '<div class="ab-gap__h"><b>' + esc(a.name) + '</b> beats <b>' + esc(b.name) + '</b>' +
          ' <span class="tmuted">by ' + (b.pKa - a.pKa).toFixed(1).replace(/\.0$/, '') + ' units, ' + factorWords(b.pKa - a.pKa) + '</span>' +
          (swapped ? ' <span class="ab-gap__x">you had these the other way</span>' : '') + '</div>' +
          (d && res.agrees ? '<span class="ab-ario">' + esc(d.factor) + '</span> ' + esc(d.text)
            : d ? '<span class="ab-ario ab-ario--warn">Rules disagree</span> ' + esc(d.factor) + ' points at ' + esc(d.winner.name) +
                  ', but the measurement says ' + esc(a.name) + '. ' + esc(a.why)
            : '<span class="ab-ario ab-ario--warn">Beyond ARIO</span> Atom, resonance, induction and orbital, as this tool scores them, all tie; ' + esc(a.why)) +
        '</div>';
      }).join('') + '</div>' +
      '<button type="button" class="tchip" id="abRankAgain" style="margin-top:12px;">New set of four</button>';
    document.getElementById('abRankAgain').addEventListener('click', newRank);
  }

  /* Drag, tap-to-swap and arrow buttons, all on the container so a re-render
     never leaves a card without its handlers. */
  (function(){
    var box = document.getElementById('abRankOrder');
    var drag = null;
    box.addEventListener('click', function(e){
      var mv = e.target.closest('[data-mv]');
      var card = e.target.closest('.ab-rcard');
      if(!card || rankChecked) return;
      var i = parseInt(card.getAttribute('data-i'), 10);
      if(mv){ moveRank(i, i + parseInt(mv.getAttribute('data-mv'), 10)); return; }
      if(drag && drag.moved) return;
      if(rankPick < 0){ rankPick = i; renderRank(); var b = box.querySelector('[data-i="' + i + '"] .ab-rcard__body'); if(b) b.focus(); return; }
      if(rankPick === i){ rankPick = -1; renderRank(); return; }
      var a = rankOrder[rankPick]; rankOrder[rankPick] = rankOrder[i]; rankOrder[i] = a;
      rankPick = -1; renderRank();
    });
    box.addEventListener('pointerdown', function(e){
      var card = e.target.closest('.ab-rcard');
      if(!card || rankChecked || e.target.closest('[data-mv]') || e.button > 0) return;
      drag = { el: card, i: parseInt(card.getAttribute('data-i'), 10), x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    });
    box.addEventListener('pointermove', function(e){
      if(!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if(!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
      if(!drag.moved){ drag.moved = true; drag.el.classList.add('is-drag'); try{ box.setPointerCapture(e.pointerId); }catch(err){} }
      e.preventDefault();
      drag.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      var best = drag.i, bestD = Infinity;
      box.querySelectorAll('.ab-rcard').forEach(function(c){
        var r = c.getBoundingClientRect();
        var d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        if(c !== drag.el && d < bestD){ bestD = d; best = parseInt(c.getAttribute('data-i'), 10); }
        c.classList.remove('is-target');
      });
      drag.to = bestD < 140 ? best : drag.i;
      var tgt = box.querySelector('[data-i="' + drag.to + '"]');
      if(tgt && drag.to !== drag.i) tgt.classList.add('is-target');
    });
    function end(){
      if(!drag) return;
      var d = drag;
      setTimeout(function(){ drag = null; }, 0);
      if(d.moved){ d.el.style.transform = ''; d.el.classList.remove('is-drag');
        if(d.to !== undefined && d.to !== d.i) moveRank(d.i, d.to); else renderRank(); }
    }
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
  })();

  document.getElementById('abNewRank').addEventListener('click', newRank);


  /* ---- Tools v2 (docs/tools-v2-acid-base-brief.md) --------------------------
     Explore is the picture in acid-base-explore.js (pull the H off, the factor's series on a knob, the pKa
     ruler). The old modes are Test yourself parts, unchanged in content: Compare two (both acids as cards on the
     stage, your call in the side panel, the verdict and the factor walk under Full explanation), Rank four (the
     pKa line over the four cards), Which proton? (the molecule on the stage, tap a hydrogen). Which side wins? is
     new: an acid base equilibrium drawn as structures, the favored side called from the two pKa. The old mode
     switch (#abMode) stays in the page, hidden, and the dropdown drives it, so its listeners and ids still work. */
  var studio = window.OchemStudio || null, ls = null, kitApi = null, X = null;
  var Kit = window.OchemStudioKit, K2 = window.LevlKit2;
  var side = { a: null, b: null, guess: null, n: 0, recent: [], right: 0 };
  var sideStage = null, sideDock = null, sideWhy = null;
  function cur(){ return kitApi && kitApi.mode() === 'quiz' ? kitApi.part() : null; }
  if(studio && Kit && Kit.kit2 && K2 && window.OchemAcidBaseExplore){
    var $ = function(id){ return document.getElementById(id); };
    var mk = function(cls, html){ var d = document.createElement('div'); d.className = cls; if(html) d.innerHTML = html; return d; };
    studio.root.classList.add('ab-ls');
    X = window.OchemAcidBaseExplore(K2, {});
    var vs = mk('ab-ls-pairpick'); vs.appendChild($('abOwn'));
    var guessBox = mk('ab-ls-guess', '<p class="ls-lbl">Which loses its proton more easily?</p>'); guessBox.appendChild($('abGuess')); guessBox.appendChild($('abNewPair'));
    var pairDock = mk('ab2-dock'); pairDock.appendChild(guessBox); pairDock.appendChild(mk('ab-hint')).id = 'abHint'; pairDock.appendChild(vs);
    var rankDock = mk('ab2-dock ab-ls-rankact'); rankDock.appendChild($('abRankAct')); rankDock.appendChild($('abNewRank'));
    var rankStage = mk('ab-ls-rank'); rankStage.appendChild($('abRankPool')); rankStage.appendChild($('abRankOrder')); rankStage.appendChild($('abRankLive'));
    var siteBox = mk('ab-ls-site', '<p class="ls-lbl"><label for="abSiteSel">Molecule</label></p>'); siteBox.appendChild($('abSiteSel'));
    var siteGuessBox = mk('ab-ls-guess', '<p class="ls-lbl">Which hydrogen comes off first?</p>'); siteGuessBox.appendChild($('abSiteGuess'));
    var siteDock = mk('ab2-dock'); siteDock.appendChild(siteBox); siteDock.appendChild(siteGuessBox);
    // the molecule's note is a hint before the answer: in the side panel, not under Explanation
    var siteHint = document.createElement('details'); siteHint.className = 'tool-more tool-more--why'; siteHint.innerHTML = '<summary>Need a hint?</summary>';
    siteHint.appendChild($('abSiteNote')); siteDock.appendChild(siteHint);
    sideStage = mk('ab2-eq'); sideStage.id = 'abSideEq';
    sideDock = mk('ab2-dock', '<p class="ls-lbl">Which side is favored at equilibrium?</p><div class="tchips" id="abSideGuess"></div><button type="button" class="tchip" id="abSideNew">New reaction</button>');
    sideWhy = mk('ab-side-why'); sideWhy.id = 'abSideWhy'; sideWhy.setAttribute('aria-live', 'polite');
    var STAGE = { pair: $('abCards'), rank: rankStage, site: $('abSiteFormula'), side: sideStage };
    var WHY = { pair: [$('abVerdict'), $('abFactors')], rank: [$('abRankVerdict')], site: [$('abSiteVerdict')], side: [sideWhy] };
    Object.keys(STAGE).forEach(function(k){ X.test.appendChild(STAGE[k]); STAGE[k].hidden = true; });
    studio.add('why', [$('abVerdict'), $('abFactors'), $('abRankVerdict'), $('abSiteVerdict'), sideWhy], { mode: 'quiz' });
    root.hidden = true;
    ls = { mode: cur };
    var basePair = renderPair, baseRank = renderRank, baseSite = renderSite;
    renderPair = function(){ basePair(); studioPair(); };
    renderRank = function(){ baseRank(); studioRank(); };
    renderSite = function(){ baseSite(); studioSite(); };
    var ref = mk('ab2-ref');
    ref.innerHTML = refHtml();
    var onShow = function(mode, part){
      X.show(mode);
      var q = mode === 'quiz';
      Object.keys(STAGE).forEach(function(k){ STAGE[k].hidden = !(q && part === k); });
      Object.keys(WHY).forEach(function(k){ WHY[k].forEach(function(e){ if(e) e.hidden = !(q && part === k); }); });
      if(q && part !== 'side' && part !== 'check'){
        var mb = $('abMode').querySelector('[data-mode="' + part + '"]');
        if(mb) mb.click();
      }
      if(q && part === 'side'){ if(!side.a) newSide(); else studioSide(); }
      sync();
    };
    kitApi = Kit.kit2({
      stage: X.stage, ref: ref, onShow: onShow,
      parts: [
        { value: 'pair', label: 'Compare two', dock: pairDock, task: function(){ return pairTask(); } },
        { value: 'rank', label: 'Rank four', dock: rankDock, task: function(){ return rankTask(); } },
        { value: 'site', label: 'Which proton?', dock: siteDock, task: function(){ return siteTask(); } },
        { value: 'side', label: 'Which side wins?', dock: sideDock, task: function(){ return sideTask(); } }],
      check: { label: 'Quiz: 6 questions', task: { kicker: 'Test yourself', title: 'Quiz: 6 questions', todo: 'Two acids at a time: which is stronger?' } }
    });
    $('abSideNew').addEventListener('click', newSide);
    var how = ref.querySelector('#abRefHow');
    if(how) how.addEventListener('click', function(){ studio.close(); if(kitApi) kitApi.go('explore'); var h = X.stage.querySelector('.ab2-ex .tk2-how'); if(h) h.click(); });
  }
  function scorePill(){ return score.total ? [{ html: score.right + ' of ' + score.total + ' right', tone: 'ghost' }] : []; }
  function openWhy(sel){ var d = document.querySelector(sel + ' details'); if(d){ d.open = true; d.classList.add('cf-ls-open'); } }
  function extras(){ return Kit && Kit.extras ? Kit.extras({ topic: 'acidity-factors' }) : []; }

  function pairTask(){
    var n = 'Pair ' + (score.total + (revealed ? 0 : 1));
    if(left.id === right.id) return { kicker: 'Test yourself', count: n, title: 'Same compound', todo: 'Pick two different acids under Pick your own pair, or press New pair.' };
    if(!revealed) return { kicker: 'Test yourself', count: n, title: 'Which is the stronger acid?', todo: 'Pick the one that loses its proton more easily.' };
    var res = analyse(left, right), ok = guess === res.truth.id;
    return { kicker: 'Test yourself', count: n, title: ok ? 'Right.' : 'Not this time.', todo: esc(res.truth.name) + ' is the stronger acid: its conjugate base holds the charge better.', tone: ok ? 'good' : 'bad' };
  }
  function studioPair(){
    if(!ls || cur() !== 'pair') return;
    openWhy('#abFactors');
    studio.task(pairTask(), 'quiz');
    if(revealed && left.id !== right.id){
      var res = analyse(left, right), other = res.truth === left ? right : left, ok = guess === res.truth.id;
      studio.done({ tone: ok ? null : 'bad', kicker: ok ? 'Right' : 'Not this time', title: esc(res.truth.name) + ' is the stronger acid.',
        text: 'pKa ' + esc(String(res.truth.pKa)) + ' against ' + esc(String(other.pKa)) + '. ' + (CB[res.truth.id] ? esc(CB[res.truth.id].say) : '') +
          (res.deciding && !res.agrees ? ' The usual rules point the other way here: Full explanation says why.' : ''),
        next: { label: 'Next pair', onClick: newPair },
        links: [{ label: 'Try this pair again', onClick: resetPair }].concat(extras()) }, 'quiz');
    } else studio.done(false, 'quiz');
  }

  function rankTask(){
    if(!rankPool.length) return { kicker: 'Test yourself', title: 'Rank four acids', todo: 'Most acidic first.' };
    if(!rankChecked) return { kicker: 'Test yourself', title: 'Most acidic first', todo: 'Drag the cards, or tap two to swap them. Then put them on the pK<sub>a</sub> line.' };
    var truth = rankPool.slice().sort(function(x, y){ return x.pKa - y.pKa; }), placed = rankOrder.filter(function(a, i){ return truth[i] === a; }).length;
    return { kicker: 'Test yourself', title: placed === 4 ? 'All four in order.' : placed + ' of 4 in the right place.', todo: 'Most acidic to least: ' + truth.map(function(a){ return esc(a.name); }).join(', ') + '.', tone: placed === 4 ? 'good' : 'bad' };
  }
  function studioRank(){
    if(!ls || cur() !== 'rank') return;
    studio.task(rankTask(), 'quiz');
    if(rankChecked){
      var truth = rankPool.slice().sort(function(x, y){ return x.pKa - y.pKa; }), placed = rankOrder.filter(function(a, i){ return truth[i] === a; }).length;
      studio.done({ tone: placed === 4 ? null : 'bad', kicker: placed === 4 ? 'All in order' : placed + ' of 4 placed', title: placed === 4 ? 'All four in order.' : placed + ' of 4 in the right place.',
        text: 'Most acidic to least: ' + truth.map(function(a){ return esc(a.name) + ' (' + a.pKa + ')'; }).join(', ') + '. Full explanation explains each gap.',
        next: { label: 'Next set', onClick: newRank },
        links: [{ label: 'Try this set again', onClick: function(){ rankOrder = rankPool.slice(); rankChecked = false; rankPick = -1; renderRank(); } }].concat(extras()) }, 'quiz');
    } else studio.done(false, 'quiz');
  }

  function siteTask(){
    var at = MULTI.indexOf(siteMol), n = 'Molecule ' + (at + 1) + ' of ' + MULTI.length;
    if(siteGuess === null) return { kicker: 'Test yourself', count: n, title: esc(siteMol.name), todo: 'Tap the hydrogen that comes off first, on the structure or in the list.' };
    var order = siteMol.sites.map(function(st, i){ return { st: st, i: i }; }).sort(function(a, b){ return a.st.pKa - b.st.pKa; }), ok = order[0].i === siteGuess;
    return { kicker: 'Test yourself', count: n, title: ok ? 'Right.' : 'Not that one.', todo: esc(order[0].st.label) + ' goes first, at pK<sub>a</sub> ' + esc(siteText(order[0].st)) + '.', tone: ok ? 'good' : 'bad' };
  }
  function studioSite(){
    if(!ls || cur() !== 'site') return;
    studio.task(siteTask(), 'quiz');
    if(siteGuess !== null){
      var order = siteMol.sites.map(function(st, i){ return { st: st, i: i }; }).sort(function(a, b){ return a.st.pKa - b.st.pKa; }), ok = order[0].i === siteGuess;
      var at = MULTI.indexOf(siteMol);
      studio.done({ tone: ok ? null : 'bad', kicker: ok ? 'Right' : 'Not that one', title: esc(order[0].st.label) + ' comes off first.',
        text: 'pKa ' + esc(siteText(order[0].st)) + ', then ' + order.slice(1).map(function(o){ return esc(o.st.label) + ' (' + esc(siteText(o.st)) + ')'; }).join(', ') + '. Full explanation gives the reasons.',
        next: { label: 'Next molecule', onClick: function(){ siteMol = MULTI[(at + 1) % MULTI.length]; siteGuess = null; renderSite(); } },
        links: [{ label: 'Try this molecule again', onClick: function(){ siteGuess = null; renderSite(); } }].concat(extras()) }, 'quiz');
    } else studio.done(false, 'quiz');
  }

  /* ---- Which side wins? ----------------------------------------------------
     An acid HA meets the conjugate base of another acid HB: HA + B⁻ ⇌ A⁻ + HB. The equilibrium lies on the side of
     the weaker acid (the higher pKa), and K = 10^(pKa of HB − pKa of HA). Pairs at least 2 pKa units apart only, so
     the answer is never inside the spread of quoted values. Pool: every ordered pair of the 39 acids that qualifies
     (sidePool(); counted in scripts/test/ochem-acid-base-v2.test.mjs). */
  function sidePool(){
    var out = [];
    ACIDS.forEach(function(a){ ACIDS.forEach(function(b){ if(a !== b && Math.abs(a.pKa - b.pKa) >= 2 && CB[a.id] && CB[b.id]) out.push([a, b]); }); });
    return out;
  }
  var SIDE = sidePool();
  function newSide(){
    var p = null;
    for(var t = 0; t < 80 && !p; t++){ var c = SIDE[Math.floor(Math.random() * SIDE.length)]; if(side.recent.indexOf(c[0].id + '/' + c[1].id) < 0) p = c; }
    p = p || SIDE[0];
    side.a = p[0]; side.b = p[1]; side.guess = null; side.n++;
    side.recent.push(p[0].id + '/' + p[1].id); if(side.recent.length > 30) side.recent.shift();
    renderSide();
  }
  function plainBase(acid){
    var cb = CB[acid.id], st = parseDrawn(DRAWN[acid.id]);
    if(!cb || !st || !MolR || !deprotonated(st, cb.at)) return '';
    return MolR.svg(drawing(st, 180), { caption: '', label: acid.cbase });
  }
  function sideTask(){
    if(!side.a) return { kicker: 'Test yourself', title: 'Which side wins?', todo: 'Compare the two acids.' };
    var n = 'Reaction ' + side.n;
    if(side.guess === null) return { kicker: 'Test yourself', count: n, title: 'Which side is favored?', todo: 'Find the stronger acid on each side. The equilibrium lies toward the weaker acid.' };
    var right = side.a.pKa < side.b.pKa, ok = (side.guess === 'right') === right;
    return { kicker: 'Test yourself', count: n, title: ok ? 'Right.' : 'Not this time.', todo: 'The ' + (right ? 'products' : 'reactants') + ' are favored: ' + esc(right ? side.b.name : side.a.name) + ' is the weaker acid.', tone: ok ? 'good' : 'bad' };
  }
  function renderSide(){
    if(!sideStage) return;
    var A = side.a, B = side.b, done = side.guess !== null, right = A.pKa < B.pKa;
    function card(svg, name, formula, pKa){
      return '<div class="ab2-eqc">' + (svg || '') + '<div class="ab2-eqn">' + esc(name) + '</div><div class="ab2-eqk' + (pKa == null ? ' is-hide' : (done ? '' : ' is-hide')) + '">' + (pKa == null ? '&nbsp;' : 'pK<sub>a</sub> ' + fmtK(pKa)) + '</div></div>';
    }
    sideStage.innerHTML =
      '<div class="ab2-eqside">' + card(structSvg(DRAWN[A.id], A.name, { minW: 180 }), A.name, A.formula, A.pKa) + '<span class="ab2-plus">+</span>' + card(plainBase(B), B.cbase, B.cbase, null) + '</div>' +
      '<div class="ab2-arr' + (done ? (right ? ' is-right' : ' is-left') : '') + '" role="img" aria-label="' + (done ? (right ? 'Equilibrium lies to the right' : 'Equilibrium lies to the left') : 'Equilibrium arrows') + '"><i class="f"></i><i class="b"></i></div>' +
      '<div class="ab2-eqside">' + card(plainBase(A), A.cbase, A.cbase, null) + '<span class="ab2-plus">+</span>' + card(structSvg(DRAWN[B.id], B.name, { minW: 180 }), B.name, B.formula, B.pKa) + '</div>';
    var g = document.getElementById('abSideGuess');
    g.innerHTML = [['left', 'Left side (reactants)'], ['right', 'Right side (products)']].map(function(c){
      return '<button type="button" class="tchip' + (side.guess === c[0] ? ' on' : '') + '" data-v="' + c[0] + '"' + (done ? ' disabled' : '') + '>' + c[1] + '</button>'; }).join('');
    g.querySelectorAll('.tchip').forEach(function(b){ b.addEventListener('click', function(){ if(side.guess !== null) return; side.guess = b.getAttribute('data-v'); if((side.guess === 'right') === right) side.right++; renderSide(); }); });
    if(!done){ sideWhy.innerHTML = ''; }
    else {
      var weak = right ? B : A, strong = right ? A : B, d = B.pKa - A.pKa, ad = Math.abs(d);
      sideWhy.innerHTML = '<div class="tnote ' + ((side.guess === 'right') === right ? 'tnote--good' : 'tnote--bad') + '"><span class="tnote__k">' + (right ? 'Products favored' : 'Reactants favored') + '</span>' +
        'The equilibrium lies on the side of the weaker acid. ' + esc(weak.name) + ' (pK<sub>a</sub> ' + fmtK(weak.pKa) + ') is weaker than ' + esc(strong.name) + ' (pK<sub>a</sub> ' + fmtK(strong.pKa) + ').</div>' +
        '<p><b>How far.</b> K = 10<sup>(pK<sub>a</sub> of the acid on the right − pK<sub>a</sub> of the acid on the left)</sup> = 10<sup>' + fmtK(+d.toFixed(2)) + '</sup>, so the ' + (right ? 'products' : 'reactants') +
        ' win by a factor of about ' + formatRatio(Math.pow(10, ad)) + '.</p>' +
        '<p><b>Why.</b> The stronger acid gives its proton to the stronger base. ' + esc(weak.name) + '’s conjugate base is the less stable, stronger base of the two, so it is the one that ends up protonated, as ' + esc(weak.name) + '. ' +
        (CB[weak.id] ? esc(weak.name) + ': ' + esc(CB[weak.id].say) : '') + '</p>';
    }
    studioSide();
  }
  function studioSide(){
    if(!ls || cur() !== 'side') return;
    studio.task(sideTask(), 'quiz');
    if(side.guess !== null){
      var right = side.a.pKa < side.b.pKa, ok = (side.guess === 'right') === right, d = Math.abs(side.b.pKa - side.a.pKa);
      studio.done({ tone: ok ? null : 'bad', kicker: ok ? 'Right' : 'Not this time', title: (right ? 'Products' : 'Reactants') + ' are favored.',
        text: esc((right ? side.b : side.a).name) + ' is the weaker acid (pKa ' + fmtK((right ? side.b : side.a).pKa) + ' against ' + fmtK((right ? side.a : side.b).pKa) + '), so K is about 10 to the ' + (right ? '' : 'minus ') + (+d.toFixed(2)) + '.',
        next: { label: 'Next reaction', onClick: newSide },
        links: [{ label: 'Try this one again', onClick: function(){ side.guess = null; renderSide(); } }].concat(extras()) }, 'quiz');
    } else studio.done(false, 'quiz');
  }
  function fmtK(v){ return v < 0 ? '−' + (-v) : String(v); }
  // 10 to a power, written with superscripts (one decimal at most): 10³¹·⁶ reads badly, so 10^31.6 rounds to 10³²
  function tenTo(e){ var n = Math.round(e), sup = '⁰¹²³⁴⁵⁶⁷⁸⁹'; return '10' + (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(function(c){ return sup[+c]; }).join(''); }

  /* "?": how to read the picture, the factors in order, where the rules stop, the numbers' sources. */
  function refHtml(){
    var rows = [['Atom', 'Which atom holds the charge. Across a row, the more electronegative atom (C < N < O < F). Down a column, the bigger atom (F < Cl < Br), even though it is less electronegative.', 'HF 3.2, HCl −7'],
      ['Resonance', 'Whether the charge can be shared over more atoms by resonance.', 'ethanol 16, phenol 10, acetic acid 4.76'],
      ['Induction', 'Whether nearby electronegative atoms pull electron density away through the σ bonds; weaker with distance.', 'acetic acid 4.76, chloroacetic acid 2.86, 3‑chloropropanoic acid 4.0'],
      ['Orbital', 'How much s character the orbital holding the pair has: sp³ 25%, sp² 33%, sp 50%. More s holds the pair closer to the nucleus.', 'ethane 50, ethene 44, ethyne 25']];
    return '<p><button type="button" class="tk2-how" id="abRefHow">Show me how</button></p>' +
      '<h3>Reading the picture</h3><p>Pull the H off the acid: the bond’s two electrons stay on the atom (two violet dots) and the conjugate base keeps a negative charge. The red glow shows where that charge sits: brighter and smaller where it is concentrated, dimmer where it is spread over more atoms or a bigger atom. The ruler on the right is the pK<sub>a</sub> scale: lower is a stronger acid. Water (15.7) is a fixed landmark. The knob steps through acids that differ in one factor.</p>' +
      '<h3>The factors, in order (ARIO)</h3><div class="ttable-scroll"><table class="ttable"><thead><tr><th>Factor</th><th>What to look at</th><th>Explore shows</th></tr></thead><tbody>' +
      rows.map(function(r){ return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p>A factor only decides when the ones above it tie: atom first, then resonance, then induction, then orbital.</p>' +
      '<h3>Where the rules stop</h3><p>The four factors describe the conjugate base alone. Solvation (how well the solvent surrounds the anion) is left out, and for close pairs it decides: water (15.7) and ethanol (16) have the same atom, no resonance, no induction and the same orbital, and differ by solvation. Compare two in Test yourself says so whenever the rules and the measured values disagree.</p>' +
      '<h3>The numbers</h3><p>pK<sub>a</sub> values are approximate and vary a little between sources; these are the course’s values (water as 15.7; some books use 14.0). Ethane is about 50 in Klein; OpenStax quotes methane as about 60. Very strong acids (HCl, HBr) and very weak ones (ethane) cannot be measured in water directly, so their values are estimates. Sources: OpenStax <i>Organic Chemistry</i> sections 2.8, 9.7 and 20.4; LibreTexts Organic Chemistry, acidity of organic compounds; Klein, <i>Organic Chemistry</i>, chapter 3.</p>' +
      '<h3>Which side wins?</h3><p>In HA + B⁻ ⇌ A⁻ + HB the equilibrium lies on the side of the weaker acid (the higher pK<sub>a</sub>). K = 10 to the power (pK<sub>a</sub> of HB − pK<sub>a</sub> of HA).</p>';
  }

  /* The address bar is read before the first render, which writes it: done
     the other way round, ?mode=rank and ?mode=site links opened on Compare. */
  var q0 = window.OchemToolState ? window.OchemToolState.read() : {};
  if(q0.a) left = byId(q0.a);
  if(q0.b) right = byId(q0.b);
  elLeft.value = left.id; elRight.value = right.id;
  if(q0.mode !== 'rank' && q0.mode !== 'site') renderPair();
  /* ---- Which proton comes off first --------------------------------------

     Not a comparison between molecules: a comparison between positions inside
     one. Everything above still applies, atom, resonance, induction, but it
     is applied to each site in turn, which is a harder thing to do and the
     thing the question on the page actually asks for.

     The gaps are the teaching. Glycine's two sites are seven pKa units apart
     and students routinely pick the nitrogen; salicylic acid's are ten apart
     and the reason is a hydrogen bond that makes one group stronger and the
     other much weaker at the same time. */
  var siteMol = MULTI[0], siteGuess = null;

  function siteText(st){
    return (st.approx ? '~' : '') + st.pKa;
  }

  /* A pKa gap is a power of ten, and "3 × 10^7" printed with a caret is the
     kind of typography that makes a number look like debug output. The rest of
     the site already uses real superscripts. */
  var SUP = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹' };
  function factorWords(d){
    var n = Math.round(d);
    if(n <= 3){ var f = Math.pow(10, d); return 'about ' + Number(f.toPrecision(f < 10 ? 2 : 1)).toLocaleString() + ' times'; }
    return 'about 10' + String(n).split('').map(function(c){ return SUP[c] || c; }).join('') + ' times';
  }

  function renderSite(){
    var sel = document.getElementById('abSiteSel');
    sel.innerHTML = MULTI.map(function(m){
      return '<option value="' + esc(m.id) + '"' + (m.id === siteMol.id ? ' selected' : '') + '>' + esc(m.name) + '</option>';
    }).join('');
    sel.onchange = function(){
      MULTI.forEach(function(m){ if(m.id === sel.value) siteMol = m; });
      siteGuess = null;
      renderSite();
    };

    sync();
    /* The molecule, drawn, with every candidate proton's atom tappable. The
       chips below stay as the list (and the keyboard path for sites that
       only exist on paper). */
    var md = MULTI_DRAWN[siteMol.id];
    var atomOf = {}, tap = [];
    if(md) Object.keys(md.at).forEach(function(lbl){ md.at[lbl].forEach(function(k){ atomOf[k] = lbl; tap.push(k); }); });
    var order0 = siteMol.sites.slice().sort(function(x, y){ return x.pKa - y.pKa; });
    var guessLbl = siteGuess === null ? null : siteMol.sites[siteGuess].label;
    var keysOf = function(lbl){ return md && md.at[lbl] ? md.at[lbl] : []; };
    var svg = md ? structSvg(md.f, siteMol.name + (siteGuess === null ? ', tap the hydrogen that comes off first' : ''), siteGuess === null
      ? { clickable: tap }
      : { correct: keysOf(order0[0].label), wrong: guessLbl !== order0[0].label ? keysOf(guessLbl) : [] }) : '';
    document.getElementById('abSiteFormula').innerHTML = svg
      ? '<div class="ab-site__mol">' + svg + '</div><div class="ab-site__f">' + esc(siteMol.formula) + '</div>'
      : esc(siteMol.formula);
    document.getElementById('abSiteFormula').querySelectorAll('.atom[data-key]').forEach(function(g){
      var k = g.getAttribute('data-key');
      if(!atomOf[k]) return;
      g.setAttribute('aria-label', atomOf[k] + ' proton');
      function pick(){
        if(siteGuess !== null) return;
        siteMol.sites.forEach(function(st, i){ if(st.label === atomOf[k]) siteGuess = i; });
        renderSite();
        var v = document.getElementById('abSiteVerdict'); if(v && window.LevlMotion) window.LevlMotion.scrollIntoView(v, { block:'nearest' });
      }
      g.addEventListener('click', pick);
      g.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(); } });
    });
    document.getElementById('abSiteNote').textContent = siteMol.note;

    document.getElementById('abSiteGuess').innerHTML = siteMol.sites.map(function(st, i){
      return '<button type="button" class="tchip' + (siteGuess === i ? ' on' : '') + '" data-i="' + i + '"' +
        (siteGuess !== null ? ' disabled' : '') + '>' + esc(st.label) + '</button>';
    }).join('');
    document.getElementById('abSiteGuess').querySelectorAll('.tchip').forEach(function(b){
      b.addEventListener('click', function(){
        if(siteGuess !== null) return;
        siteGuess = parseInt(b.getAttribute('data-i'), 10);
        renderSite();
      });
    });

    var v = document.getElementById('abSiteVerdict');
    if(siteGuess === null){
      v.innerHTML = ls ? '' : '<p class="tmuted" style="margin:0;">The measured numbers stay hidden until you have picked.</p>';
      return;
    }

    var order = siteMol.sites.map(function(st, i){ return { st:st, i:i }; })
      .sort(function(a, b){ return a.st.pKa - b.st.pKa; });
    var right = order[0].i === siteGuess;

    v.innerHTML =
      '<div class="tnote ' + (right ? 'tnote--good' : 'tnote--bad') + '">' +
        '<span class="tnote__k">' + (right ? 'Right' : 'Not that one') + '</span>' +
        esc(order[0].st.label) + ' goes first, at pK' + 'a ' + esc(siteText(order[0].st)) + '. ' +
        (right ? '' : 'You picked ' + esc(siteMol.sites[siteGuess].label) + ', which comes off at ' +
          esc(siteText(siteMol.sites[siteGuess])) + ', ' +
          Math.abs(siteMol.sites[siteGuess].pKa - order[0].st.pKa).toFixed(1) +
          ' pKa units later, ' +
          factorWords(Math.abs(siteMol.sites[siteGuess].pKa - order[0].st.pKa)) +
          ' harder to remove.') +
      '</div>' +
      '<div class="ab-order">' +
        order.map(function(o, rank){
          return '<div class="ab-slot' + (rank === 0 ? ' ab-slot--ok' : '') + '">' +
            '<span class="ab-slot__n">' + (rank + 1) + '</span>' +
            '<span>' + esc(o.st.label) + '</span>' +
            '<span class="ab-slot__pka">pKa ' + esc(siteText(o.st)) + '</span>' +
          '</div>' +
          '<p class="tmuted" style="margin:2px 0 8px 36px;font-size:12.5px;">' + esc(o.st.why) + '</p>';
        }).join('') +
      '</div>' +
      (siteMol.sites.some(function(st){ return st.approx; })
        ? '<p class="tmuted" style="margin-top:6px;font-size:11.5px;">A tilde means the table gives a range rather than a number, ' +
          'alpha C–H values in particular are quoted differently by different sources, and two decimal places there would be a precision nobody has.</p>'
        : '') +
      '<button type="button" class="tchip" id="abSiteAgain" style="margin-top:12px;">Try another</button>';

    var again = v.querySelector('#abSiteAgain');
    if(again) again.addEventListener('click', function(){
      siteMol = MULTI[Math.floor(Math.random() * MULTI.length)];
      siteGuess = null;
      renderSite();
    });
  }

  if(window.OchemToolState){
    var q = q0;
    if(q.a) left = byId(q.a);
    if(q.b) right = byId(q.b);
    if(q.m) MULTI.forEach(function(x){ if(x.id === q.m) siteMol = x; });
    if(q.a || q.b){ elLeft.value = left.id; elRight.value = right.id; }
  }
  if(kitApi){
    var q1 = q0 || {};
    if(q1.mode === 'rank' || q1.mode === 'site' || q1.mode === 'side') kitApi.go('quiz', q1.mode);
    else if(q1.a || q1.b) kitApi.go('quiz', 'pair');
    else sync();
    X.start();
  }

  window.OchemAcidBase = { fairPair: fairPair, disagreeWhy: disagreeWhy, sidePool: sidePool, CB: CB, ACIDS: ACIDS, MULTI: MULTI, DRAWN: DRAWN, MULTI_DRAWN: MULTI_DRAWN, parseDrawn: parseDrawn, analyse: analyse };

  /* ---- Check yourself ---------------------------------------------------
     The sandbox above hands you the answer the moment you pick two acids,
     which is right for exploring and useless for finding out whether you
     could have predicted it. So the quiz asks first.

     Pairs are drawn with a pKa gap of at least 1.5 units, because "which is
     more acidic" is only a fair question when the answer is not inside the
     measurement's own uncertainty, and the explanation is analyse()'s, the
     same reasoning the tool shows in its main panel, so the quiz can never
     teach a different chemistry from the tool it is attached to. */
  if(window.OchemToolQuiz){
    window.OchemToolQuiz.mount(document.getElementById('tool-quiz'), {
      slug: 'acid-base',
      rounds: 6,
      intro: 'Two structures at a time: which proton comes off first?',
      make: function(recent){
        var a, b, tries = 0;
        // only pairs the factor walk gets right (fairPair): the quiz grades the reasoning it then explains
        do {
          a = ACIDS[Math.floor(Math.random() * ACIDS.length)];
          b = ACIDS[Math.floor(Math.random() * ACIDS.length)];
          tries++;
        } while(tries < 400 && (a === b || !fairPair(a, b) ||
                Math.abs(a.pKa - b.pKa) < 1.5 ||
                recent.indexOf(a.id + '/' + b.id) >= 0));

        var res = analyse(a, b);
        var truth = res.truth;
        var other = truth === a ? b : a;

        /* When the structural rules and the measured pKa disagree the tool
           says so plainly rather than hiding it, and so does this, that
           disagreement is the most interesting thing either can show you. */
        var why = res.deciding
          ? (res.agrees
              ? '<b>' + esc(res.deciding.factor) + '</b> decides it. ' + res.deciding.text
              : 'The structural rules point the other way here: ' + disagreeWhy(res, a, b))
          : 'None of the four structural factors separates these two; the measured values settle it.';

        return {
          id: a.id + '/' + b.id,
          term: 'pka', topic: 'acidity-factors',
          prompt: 'Which is the <b>stronger acid</b>: <span class="tformula">' + esc(a.formula) +
                  '</span> or <span class="tformula">' + esc(b.formula) + '</span>?',
          options: [
            { id:a.id, label:esc(a.name) + ' <span class="tmuted">(' + esc(a.formula) + ')</span>', correct: truth === a },
            { id:b.id, label:esc(b.name) + ' <span class="tmuted">(' + esc(b.formula) + ')</span>', correct: truth === b }
          ],
          explain: '<b>' + esc(truth.name) + '</b>, pKa ' + truth.pKa + ' against ' + other.pKa +
                   '. ' + why
        };
      }
    });
  }

})();
