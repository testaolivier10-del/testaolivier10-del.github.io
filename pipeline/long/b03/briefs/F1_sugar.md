# F1: sugar.py, the one sugar module (strongest model; chemistry must be exactly right)
Read briefs/COMMON.md, then PLAN.md section THE SUGAR and audit/claims.txt items 36 to 42.
Write /home/claude/lv_b03/sugar.py (and nothing else) for every board and story inset to import:
- ring(c, x, y, s, kind='alpha'|'beta'|'galactose'|'fructose'|'open', ...): the detailed Haworth ring in the house style
  (a shaded flat ring body with depth: the front edge thicker, as in a Haworth drawing; atoms as small backed letters
  only where asked). Options to show or hide each hydroxyl, to light one group (colour and glow), to show carbon
  numbers 1 to 6, to animate the carbon 1 hydroxyl swinging between down (alpha) and up (beta) with a parameter u,
  and to animate an open chain of six carbons closing into the ring (u from 0 to 1; the bond forms between carbon 1
  and the oxygen on carbon 5). anchor(kind, name) returns the screen point of any atom or group so boards can attach
  labels, arrows, water molecules and bonds exactly.
- token(c, x, y, s, kind, flip=False, ...): the small simple ring for chains (same silhouette, carbon 1 marked).
- chain_alpha(c, pts or params, n, u, ...): alpha 1,4 chain that can lie flat (2 to 8 rings with visible V bridges) or
  curl into a helix (about six rings per turn) with optional branches from carbon 6 (amylopectin: sparse; glycogen:
  dense bush); returns ring positions and the list of chain ENDS so boards can put enzymes there.
- chain_beta(c, ..., n, u): straight beta 1,4 chain, every second ring flipped; bundle(...) for parallel chains with
  dotted hydrogen bonds between hydroxyls of neighbours and a tightened cable (microfibril).
- water(c, x, y, s, ...): a small water molecule in the same style; enzyme(c, x, y, s, shape=..., open=u): the lilac
  enzyme body with a shaped notch (alpha notch fits the V bridge, does not fit the straight beta bridge).
- dehydration(c, x, y, s, u) and hydrolysis(c, x, y, s, u): two rings, the OH and H leaving as water and the coral
  bridging oxygen left behind (and the reverse), atoms conserved in every frame.
Colours are fixed in PLAN.md. Everything must read at phone size (a ring at s=1 about 260 px wide; tokens down to 60 px).
Check: `python3 sugar.py` writes a sheet of every function at several u values to /tmp/b03/sugar/; look at each at
full size. Count atoms in the drawings: glucose ring has 6 C, 5 OH groups plus the ring O (C6H12O6). Set READY = True at
the bottom when usable and put the API in the module docstring.
