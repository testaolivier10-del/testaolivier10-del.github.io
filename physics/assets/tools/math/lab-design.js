/* Lab design model: ApPhysMath.labDesign (docs/apphys-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY. Pure functions, no DOM, SI units throughout, so the
   validator (scripts/lib/apphys-tool-checks/lab-design.mjs) and the test
   (scripts/test/apphys-tool-lab-design.test.mjs) run exactly this code.

   The Experimental Design and Analysis trainer. Six bench experiments (EXPS),
   each with what is varied and what is measured, the instruments, the
   seeded noise of each instrument, the graphs a student might make (PLOTS),
   which one is a straight line, what its slope means, the quantity derived
   from the slope, and error scenarios with their effect on that quantity.

     EXPS[id]                  the experiment (see the table below)
     INSTRUMENTS               names of the bench instruments
     params(r, exp)            the hidden true values for a run
     measure(exp, P, x, r, iv) one noisy reading at setting x (rounded to the
                               instrument's resolution); iv: an alternative
                               variable to vary (the pendulum's bob mass or
                               release angle), else the main one
     settings(exp, n)          n evenly spread settings of the main variable
     fit(points)               least squares { m, b, r2, n } for [[x, y]...]
     linearize(exp, plotId, rows)  [[X, Y]...] for that plot
     derive(exp, P, m, b)      the target quantity from the fit's slope
     generate(r, ctx)          a seeded "Test yourself" problem

   Noise (one standard deviation): meterstick 2 mm; stopwatch on 10 swings
   0.14 s (two reaction times); motion detector 2 mm in position and 1.5% +
   0.01 m/s² in acceleration; spring scale 0.02 N. g = 9.8 m/s². */
(function(){
  'use strict';
  var M = window.ApPhysMath;
  if(!M) return;
  var G = M.C.g, PI = Math.PI;

  /* Box-Muller on the seeded source: a normal deviate. */
  function gauss(r){ var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * v); }
  function q(x, res){ var d = Math.max(0, Math.round(-Math.log10(res))); return M.round(Math.round(x / res) * res, d); }
  function fit(pts){
    var n = pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    pts.forEach(function(p){ sx += p[0]; sy += p[1]; sxx += p[0] * p[0]; sxy += p[0] * p[1]; syy += p[1] * p[1]; });
    var d = n * sxx - sx * sx;
    if(n < 2 || Math.abs(d) < 1e-300) return { m: NaN, b: NaN, r2: NaN, n: n };
    var m = (n * sxy - sx * sy) / d, b = (sy - m * sx) / n;
    var mean = sy / n, ssT = 0, ssR = 0;
    pts.forEach(function(p){ ssT += (p[1] - mean) * (p[1] - mean); ssR += Math.pow(p[1] - (m * p[0] + b), 2); });
    return { m: m, b: b, r2: ssT > 0 ? 1 - ssR / ssT : 1, n: n };
  }

  var INSTRUMENTS = { meterstick: 'meterstick', stopwatch: 'stopwatch', detector: 'motion detector', scale: 'spring scale', balance: 'electronic balance', photogate: 'photogate', protractor: 'protractor' };

  /* Small-angle period with the next two terms of the series, so a large
     release angle makes the period measurably longer. */
  function pendT(L, th, g){ var t = th * PI / 180; return 2 * PI * Math.sqrt(L / (g || G)) * (1 + t * t / 16 + 11 * Math.pow(t, 4) / 3072); }

  var EXPS = {
    ramp: {
      id: 'ramp', name: 'Cart on a ramp', topic: 'motion-representations',
      wrongInst: [['scale','detector'],['balance','detector'],['meterstick','stopwatch']], control: 'angle of the ramp',
      setup: 'A cart is released from rest on a ramp. A motion detector at the top records its distance from the detector at each moment.',
      iv: { sym: 't', name: 'time since release', unit: 's', min: 0.2, max: 1.4, step: 0.1, inst: 'detector', d: 2 },
      dv: { sym: 'x', name: 'distance from the detector', unit: 'm', inst: 'detector', res: 0.001, d: 3 },
      params: function(r){ var th = r.pick([3, 4, 5, 6, 7, 8]); return { theta: th, a: G * Math.sin(th * PI / 180) * (0.96 + 0.03 * r()), x0: r.pick([0.15, 0.20, 0.25]) }; },
      truth: function(P, x){ return P.x0 + 0.5 * P.a * x * x; },
      noise: function(r){ return 0.002 * gauss(r); },
      plots: [
        { id: 'x-t', y: 'x', x: 't', X: function(x){ return x; }, Y: function(y){ return y; }, xl: 't', xu: 's', yl: 'x', yu: 'm', linear: false },
        { id: 'x-t2', y: 'x', x: 't²', X: function(x){ return x * x; }, Y: function(y){ return y; }, xl: 't²', xu: 's²', yl: 'x', yu: 'm', linear: true },
        { id: 'x-sqrt', y: 'x', x: '√t', X: function(x){ return Math.sqrt(x); }, Y: function(y){ return y; }, xl: '√t', xu: 's^½', yl: 'x', yu: 'm', linear: false },
        { id: 'x-inv', y: 'x', x: '1/t', X: function(x){ return 1 / x; }, Y: function(y){ return y; }, xl: '1/t', xu: '1/s', yl: 'x', yu: 'm', linear: false }
      ],
      slopeUnit: 'm/s²',
      best: 'x-t2',
      law: 'x = x₀ + ½at² (from rest, constant acceleration)',
      slopeMeans: 'The slope of x against t² is ½a, so a = 2 × slope. The intercept is x₀, where the cart started.',
      target: { sym: 'a', name: 'acceleration of the cart', unit: 'm/s²', from: function(m){ return 2 * m; }, true: function(P){ return P.a; },
        how: 'a = 2 × slope', mistakes: function(m){ return [{ value: m, why: 'The slope is ½a, not a: double it.' }, { value: m / 2, why: 'Divide? The slope is ½a, so a = 2 × slope.' }]; } },
      errors: [
        { id: 'zero', text: 'The motion detector\'s zero was set wrong, so every distance reads 5 cm too large.', effect: 2, why: 'Adding 5 cm to every x moves the whole line up: the intercept changes, the slope does not, so a is unchanged.' },
        { id: 'cal', text: 'The detector was calibrated wrong and reads every distance 3% too large.', effect: 0, why: 'Every x is 3% too large, so every Δx and the slope are 3% too large, and a = 2 × slope comes out too large.' },
        { id: 'angle', text: 'The ramp was steeper than the student wrote down.', effect: 2, why: 'The angle is not used to get a from the graph. The measured motion is the real one, so the a from the slope is still right.' },
        { id: 'clock', text: 'The detector\'s clock reads every time 2% too large.', effect: 1, why: 'Every t is 2% too large, so every t² is 4% too large: the slope of x against t² is smaller and a = 2 × slope comes out too small.' },
        { id: 'short', text: 'The detector reads every distance 4% too small.', effect: 1, why: 'Every x is 4% too small, so every Δx and the slope are 4% too small, and a = 2 × slope comes out too small.' },
        { id: 'heavy', text: 'A heavier cart was used on the same ramp.', effect: 2, why: 'Down a low friction ramp the acceleration does not depend on the mass, and the graph measures the real motion: a from the slope is the same.' }
      ]
    },
    pendulum: {
      id: 'pendulum', name: 'Pendulum', topic: 'shm-period', ivShort: 'length of the string',
      wrongInst: [['scale','stopwatch'],['meterstick','balance'],['stopwatch','meterstick']], control: 'mass of the bob',
      setup: 'A small bob hangs on a light string from a clamp. The student sets the length, releases the bob from 10° and times 10 full swings with a stopwatch.',
      iv: { sym: 'L', name: 'length of the string (to the bob\'s center)', unit: 'm', min: 0.20, max: 1.20, step: 0.05, inst: 'meterstick', d: 2 },
      dv: { sym: 'T', name: 'period (from 10 swings)', unit: 's', inst: 'stopwatch', res: 0.001, d: 3 },
      alt: [
        { id: 'mass', sym: 'm', name: 'mass of the bob', unit: 'kg', min: 0.05, max: 0.50, step: 0.05, inst: 'balance', d: 2 },
        { id: 'angle', sym: 'θ₀', name: 'release angle', unit: '°', min: 5, max: 60, step: 5, inst: 'protractor', d: 0 }
      ],
      // Where the lab is: g differs from problem to problem (Test yourself depth, review 2026-12-23), so the answer is
      // never simply 9.8. A probe on an unexplored world reads any g from 2.0 to 14.0 m/s².
      params: function(r){
        var w = r.pick(['earth', 'moon', 'mars', 'titan', 'probe', 'probe', 'probe', 'probe']), g, where;
        if(w === 'earth'){ g = G; where = 'The lab is on Earth.'; }
        else if(w === 'moon'){ g = 1.62; where = 'The lab is in a base on the Moon.'; }
        else if(w === 'mars'){ g = 3.71; where = 'The lab is in a research station on Mars.'; }
        else if(w === 'titan'){ g = 1.35; where = 'The lab is in a lander on Saturn\'s moon Titan.'; }
        else { g = M.round(2 + 0.1 * Math.floor(r() * 121), 1); where = 'The lab is in a probe that has landed on an unexplored planet.'; }
        return { g: g, theta: 10, Lfix: 0.60, where: where };
      },
      truth: function(P, x, iv){ if(iv === 'mass') return pendT(P.Lfix, P.theta, P.g); if(iv === 'angle') return pendT(P.Lfix, x, P.g); return pendT(x, P.theta, P.g); },
      // 10 swings timed: start and stop each off by a reaction time (σ 0.1 s), read to 0.01 s.
      noise: function(r){ return 0.1 * Math.SQRT2 * gauss(r) / 10; },
      read: function(y){ return Math.round(y * 10 * 100) / 100 / 10; },
      plots: [
        { id: 'T-L', y: 'T', x: 'L', X: function(x){ return x; }, Y: function(y){ return y; }, xl: 'L', xu: 'm', yl: 'T', yu: 's', linear: false },
        { id: 'T2-L', y: 'T²', x: 'L', X: function(x){ return x; }, Y: function(y){ return y * y; }, xl: 'L', xu: 'm', yl: 'T²', yu: 's²', linear: true },
        { id: 'T-L2', y: 'T', x: 'L²', X: function(x){ return x * x; }, Y: function(y){ return y; }, xl: 'L²', xu: 'm²', yl: 'T', yu: 's', linear: false },
        { id: 'T-inv', y: 'T', x: '1/L', X: function(x){ return 1 / x; }, Y: function(y){ return y; }, xl: '1/L', xu: '1/m', yl: 'T', yu: 's', linear: false }
      ],
      slopeUnit: 's²/m',
      best: 'T2-L',
      law: 'T = 2π√(L/g), so T² = (4π²/g)·L',
      slopeMeans: 'The slope of T² against L is 4π²/g, so g = 4π² / slope. The line should pass close to the origin.',
      target: { sym: 'g', name: 'acceleration due to gravity there', unit: 'm/s²', from: function(m){ return 4 * PI * PI / m; }, true: function(P){ return P.g; },
        how: 'g = 4π² / slope', mistakes: function(m){ return [{ value: 2 * PI / m, why: 'Squaring T squares the 2π too: T² = 4π²L/g, so g = 4π² / slope.' }, { value: m / (4 * PI * PI), why: 'Upside down: the slope is 4π²/g, so g = 4π² / slope.' }, { value: 4 * PI * PI * m, why: 'The slope is 4π²/g; solve for g: g = 4π² / slope.' }]; } },
      errors: [
        { id: 'top', text: 'Every length was measured to the top of the bob instead of its center, so each L is short by the bob\'s radius.', effect: 2, why: 'The same amount is missing from every L: the line shifts sideways, its slope does not change, so g is unchanged.' },
        { id: 'big', text: 'The bob was released from 45° instead of a small angle.', effect: 1, why: 'At a large angle each period is about 4% longer, so every T² is about 8% larger: the slope is larger and g = 4π²/slope comes out smaller.' },
        { id: 'nine', text: 'The student counted only 9 swings each time but still divided the time by 10.', effect: 0, why: 'Every T is 10% too small, so every T² is 19% too small: the slope is smaller and g = 4π²/slope comes out larger.' },
        { id: 'eleven', text: 'The student counted 11 swings each time but still divided the time by 10.', effect: 1, why: 'Every T is 10% too large, so every T² is 21% too large: the slope is larger and g = 4π²/slope comes out smaller.' },
        { id: 'mass', text: 'A heavier bob of the same size was used for every trial.', effect: 2, why: 'A pendulum\'s period does not depend on the bob\'s mass, so the data and the slope do not change: g is unchanged.' },
        { id: 'stretch', text: 'An old cloth tape that had stretched was used, so every length reads 3% too small.', effect: 1, why: 'Every L is 3% too small, so the slope T²/L is 3% too large and g = 4π²/slope comes out too small.' }
      ]
    },
    spring: {
      id: 'spring', name: 'Spring with masses', topic: 'spring-forces',
      wrongInst: [['meterstick','balance'],['balance','stopwatch'],['stopwatch','meterstick']], control: 'spring used (the same one throughout)',
      setup: 'A spring hangs from a clamp. The student hangs slotted masses on it and measures how far it stretches with a meterstick.',
      iv: { sym: 'm', name: 'hanging mass', unit: 'kg', min: 0.050, max: 0.300, step: 0.025, inst: 'balance', d: 3 },
      dv: { sym: 'x', name: 'stretch of the spring', unit: 'm', inst: 'meterstick', res: 0.001, d: 3 },
      params: function(r){ return { k: r.pick([10, 12, 15, 20, 25, 30, 40]) }; },
      truth: function(P, x){ return x * G / P.k; },
      noise: function(r){ return 0.002 * gauss(r); },
      plots: [
        { id: 'x-m', y: 'x', x: 'm', X: function(x){ return x; }, Y: function(y){ return y; }, xl: 'm', xu: 'kg', yl: 'x', yu: 'm', linear: true },
        { id: 'x-inv', y: 'x', x: '1/m', X: function(x){ return 1 / x; }, Y: function(y){ return y; }, xl: '1/m', xu: '1/kg', yl: 'x', yu: 'm', linear: false },
        { id: 'x2-m', y: 'x²', x: 'm', X: function(x){ return x; }, Y: function(y){ return y * y; }, xl: 'm', xu: 'kg', yl: 'x²', yu: 'm²', linear: false },
        { id: 'x-m2', y: 'x', x: 'm²', X: function(x){ return x * x; }, Y: function(y){ return y; }, xl: 'm²', xu: 'kg²', yl: 'x', yu: 'm', linear: false }
      ],
      slopeUnit: 'm/kg',
      best: 'x-m',
      law: 'At rest kx = mg, so x = (g/k)·m',
      slopeMeans: 'The slope of x against m is g/k, so k = g / slope.',
      target: { sym: 'k', name: 'spring constant', unit: 'N/m', from: function(m){ return G / m; }, true: function(P){ return P.k; },
        how: 'k = g / slope', mistakes: function(m){ return [{ value: 1 / m, why: 'The slope is g/k, not 1/k: k = g / slope.' }, { value: m * G, why: 'Upside down: k = g / slope.' }, { value: m, why: 'The slope is g/k, not k: k = g / slope.' }]; } },
      errors: [
        { id: 'mark', text: 'Each stretch was measured from a mark 2 cm below the spring\'s unstretched end, so every x is 2 cm too small.', effect: 2, why: 'Taking the same 2 cm off every x moves the line down: the slope is the same, so k is unchanged.' },
        { id: 'limit', text: 'The largest masses stretched the spring past its elastic limit, so it stretched more than it should have.', effect: 1, why: 'Those stretches are too large, which pulls the slope up: g/slope gives a smaller k.' },
        { id: 'read', text: 'The meterstick was read at an angle, and every stretch read 5% too large.', effect: 1, why: 'Every x is 5% too large, so the slope (g/k) is 5% too large and k = g/slope is too small.' },
        { id: 'hanger', text: 'The hanger\'s own 50 g was left out of every value of m.', effect: 2, why: 'The same 50 g is missing from every m: the line shifts sideways and its slope does not change, so k is unchanged.' },
        { id: 'bal', text: 'The balance reads every mass 2% too large.', effect: 0, why: 'Every m is 2% too large, so the slope x/m is 2% too small and k = g/slope comes out too large.' },
        { id: 'cheap', text: 'The meterstick\'s marks are printed 2% too close together, so every stretch reads 2% too large.', effect: 1, why: 'Every x is 2% too large, so the slope g/k is too large and k = g/slope comes out too small.' }
      ]
    },
    atwood: {
      id: 'atwood', name: 'Cart and hanging mass', topic: 'second-law',
      wrongInst: [['balance','scale'],['detector','balance'],['stopwatch','detector']], control: 'the track and the pulley',
      setup: 'A low-friction cart on a level track is pulled by a string over a pulley to a hanging mass. To keep the total mass of the system the same, the student moves slotted masses from the cart to the hanger, and reads the acceleration from a motion detector.',
      iv: { sym: 'm', name: 'hanging mass', unit: 'kg', min: 0.010, max: 0.080, step: 0.010, inst: 'balance', d: 3 },
      dv: { sym: 'a', name: 'acceleration of the cart', unit: 'm/s²', inst: 'detector', res: 0.001, d: 3 },
      params: function(r){ return { Mt: r.pick([0.50, 0.60, 0.75, 0.80, 1.0, 1.2]) }; },
      truth: function(P, x){ return x * G / P.Mt; },
      noise: function(r, y){ return (0.01 + 0.015 * y) * gauss(r); },
      plots: [
        { id: 'a-m', y: 'a', x: 'm', X: function(x){ return x; }, Y: function(y){ return y; }, xl: 'm', xu: 'kg', yl: 'a', yu: 'm/s²', linear: true },
        { id: 'a-inv', y: 'a', x: '1/m', X: function(x){ return 1 / x; }, Y: function(y){ return y; }, xl: '1/m', xu: '1/kg', yl: 'a', yu: 'm/s²', linear: false },
        { id: 'inva-m', y: '1/a', x: 'm', X: function(x){ return x; }, Y: function(y){ return 1 / y; }, xl: 'm', xu: 'kg', yl: '1/a', yu: 's²/m', linear: false },
        { id: 'a2-m', y: 'a²', x: 'm', X: function(x){ return x; }, Y: function(y){ return y * y; }, xl: 'm', xu: 'kg', yl: 'a²', yu: 'm²/s⁴', linear: false }
      ],
      slopeUnit: 'm/(s²·kg)',
      best: 'a-m',
      law: 'For the cart, string and hanging mass together: mg = M_total·a, so a = (g/M_total)·m',
      slopeMeans: 'The slope of a against m is g/M_total, so M_total = g / slope. Moving masses (not adding them) keeps M_total fixed, which is what makes the graph a line.',
      target: { sym: 'M_total', name: 'total mass of the system', unit: 'kg', from: function(m){ return G / m; }, true: function(P){ return P.Mt; },
        how: 'M_total = g / slope', mistakes: function(m){ return [{ value: 1 / m, why: 'The slope is g/M_total, not 1/M_total: M_total = g / slope.' }, { value: m / G, why: 'Upside down: M_total = g / slope.' }]; } },
      errors: [
        { id: 'fric', text: 'There was a small, constant friction force on the cart.', effect: 2, why: 'Friction subtracts the same force at every m: mg − f = M_total·a. The line moves down (a negative intercept), the slope g/M_total does not change, so M_total is unchanged.' },
        { id: 'det', text: 'The motion detector read every acceleration 3% too small.', effect: 0, why: 'Every a is 3% too small, so the slope g/M_total is too small and M_total = g/slope comes out too large.' },
        { id: 'hanger', text: 'The student forgot to include the hanger\'s own mass in each value of m.', effect: 2, why: 'The same hanger mass is missing from every m: the line shifts sideways and its slope is unchanged, so M_total is unchanged.' },
        { id: 'bal', text: 'The balance reads every hanging mass 2% too large.', effect: 0, why: 'Every m is 2% too large, so the slope a/m is 2% too small and M_total = g/slope comes out too large.' },
        { id: 'det2', text: 'The motion detector read every acceleration 4% too large.', effect: 1, why: 'Every a is 4% too large, so the slope g/M_total is too large and M_total = g/slope comes out too small.' },
        { id: 'tilt', text: 'The track was tilted 2° downhill toward the pulley.', effect: 0, why: 'The downhill pull is on the cart: (M_total − m)g sin 2°. It gets smaller as masses move from the cart to the hanger, so a = [mg(1 − sin 2°) + M_total·g sin 2°]/M_total. The slope g(1 − sin 2°)/M_total is smaller, so M_total = g/slope comes out too large (by about 4%).' }
      ]
    },
    pulley: {
      id: 'pulley', name: 'Falling mass and pulley', topic: 'rotational-second-law',
      wrongInst: [['balance','scale'],['detector','balance'],['stopwatch','detector']], control: 'radius of the spool',
      setup: 'A string is wound around a spool of radius r on a pulley wheel that turns on a low-friction axle. A hanging mass unwinds it as it falls; a motion detector below reads the mass\'s acceleration.',
      iv: { sym: 'm', name: 'hanging mass', unit: 'kg', min: 0.050, max: 0.300, step: 0.025, inst: 'balance', d: 3 },
      dv: { sym: 'a', name: 'acceleration of the falling mass', unit: 'm/s²', inst: 'detector', res: 0.001, d: 3 },
      params: function(r){ var R = r.pick([0.020, 0.025, 0.030, 0.040]); return { r: R, I: M.sig(R * R * r.pick([0.20, 0.30, 0.40, 0.50, 0.60]), 2) }; },
      truth: function(P, x){ return x * G / (x + P.I / (P.r * P.r)); },
      noise: function(r, y){ return 0.015 * y * gauss(r); },
      plots: [
        { id: 'a-m', y: 'a', x: 'm', X: function(x){ return x; }, Y: function(y){ return y; }, xl: 'm', xu: 'kg', yl: 'a', yu: 'm/s²', linear: false },
        { id: 'inva-invm', y: '1/a', x: '1/m', X: function(x){ return 1 / x; }, Y: function(y){ return 1 / y; }, xl: '1/m', xu: '1/kg', yl: '1/a', yu: 's²/m', linear: true },
        { id: 'a-invm', y: 'a', x: '1/m', X: function(x){ return 1 / x; }, Y: function(y){ return y; }, xl: '1/m', xu: '1/kg', yl: 'a', yu: 'm/s²', linear: false },
        { id: 'inva-m', y: '1/a', x: 'm', X: function(x){ return x; }, Y: function(y){ return 1 / y; }, xl: 'm', xu: 'kg', yl: '1/a', yu: 's²/m', linear: false },
        { id: 'inva2-invm', y: '1/a²', x: '1/m', X: function(x){ return 1 / x; }, Y: function(y){ return 1 / (y * y); }, xl: '1/m', xu: '1/kg', yl: '1/a²', yu: 's⁴/m²', linear: false }
      ],
      slopeUnit: 'kg·s²/m',
      best: 'inva-invm',
      law: 'mg − F_T = ma and F_T·r = Iα = I·a/r give a = mg/(m + I/r²), so 1/a = 1/g + (I/(gr²))·(1/m)',
      slopeMeans: 'The slope of 1/a against 1/m is I/(gr²), so I = slope × g × r². The intercept is 1/g.',
      target: { sym: 'I', name: 'rotational inertia of the pulley', unit: 'kg·m²', from: function(m, b, P){ return m * G * P.r * P.r; }, true: function(P){ return P.I; },
        how: 'I = slope × g × r²', mistakes: function(m, P){ return [{ value: m * G * P.r, why: 'The radius enters squared: I = slope × g × r².' }, { value: m * P.r * P.r, why: 'The slope is I/(gr²): multiply by g as well as r².' }, { value: m * P.r * P.r / G, why: 'The slope is I/(gr²): multiply by g, do not divide.' }]; } },
      errors: [
        { id: 'rim', text: 'The student used the radius of the wheel\'s rim instead of the smaller spool the string is wound on.', effect: 0, why: 'I = slope × g × r² uses r squared, so a radius that is too large makes I too large (the slope itself is fine).' },
        { id: 'det', text: 'The motion detector read every acceleration 2% too large.', effect: 1, why: 'Every 1/a is 2% too small, so the slope is too small and I = slope × g × r² comes out too small.' },
        { id: 'axle', text: 'The axle had a little friction, which the student ignored.', effect: 0, why: 'Friction makes every a smaller, and most so for the light masses (large 1/m), so 1/a climbs faster with 1/m: the slope is too large, and so is I.' },
        { id: 'small', text: 'The student used a spool radius 10% smaller than the real one.', effect: 1, why: 'I = slope × g × r² uses r squared, so a radius that is too small makes I too small.' },
        { id: 'bal', text: 'The balance reads every hanging mass 3% too large.', effect: 0, why: 'Every 1/m is 3% too small, so 1/a climbs faster per recorded 1/m: the slope is larger and I = slope × g × r² comes out too large.' },
        { id: 'higher', text: 'The whole apparatus was set up on a higher table.', effect: 2, why: 'The height of the table changes nothing about the motion or the readings, so I is unchanged.' }
      ]
    },
    buoyancy: {
      id: 'buoyancy', ivShort: 'depth in the liquid', name: 'Buoyancy with a spring scale', topic: 'buoyancy',
      wrongInst: [['meterstick','balance'],['scale','meterstick'],['stopwatch','scale']], control: 'mass of the cylinder',
      setup: 'A metal cylinder 10 cm tall hangs from a spring scale. The student lowers it into a wide container of liquid in steps, measuring with a meterstick how deep its bottom is below the liquid\'s surface, and reads the scale.',
      iv: { sym: 'd', name: 'depth of the cylinder\'s bottom', unit: 'm', min: 0.010, max: 0.090, step: 0.010, inst: 'meterstick', d: 3 },
      dv: { sym: 'F', name: 'spring scale reading', unit: 'N', inst: 'scale', res: 0.01, d: 2 },
      params: function(r){ var D = r.pick([4.0, 4.5, 5.0, 5.5, 6.0]); return { D: D, m: r.pick([0.60, 0.70, 0.80, 0.90]), rho: r.pick([800, 1000, 1025, 1200]) }; },
      truth: function(P, x){ var A = PI * Math.pow(P.D / 200, 2); return P.m * G - P.rho * G * A * x; },
      noise: function(r){ return 0.02 * gauss(r); },
      plots: [
        { id: 'F-d', y: 'F', x: 'd', X: function(x){ return x; }, Y: function(y){ return y; }, xl: 'd', xu: 'm', yl: 'F', yu: 'N', linear: true },
        { id: 'F-d2', y: 'F', x: 'd²', X: function(x){ return x * x; }, Y: function(y){ return y; }, xl: 'd²', xu: 'm²', yl: 'F', yu: 'N', linear: false },
        { id: 'F-sqrt', y: 'F', x: '√d', X: function(x){ return Math.sqrt(x); }, Y: function(y){ return y; }, xl: '√d', xu: '√m', yl: 'F', yu: 'N', linear: false },
        { id: 'F-inv', y: 'F', x: '1/d', X: function(x){ return 1 / x; }, Y: function(y){ return y; }, xl: '1/d', xu: '1/m', yl: 'F', yu: 'N', linear: false }
      ],
      slopeUnit: 'N/m',
      best: 'F-d',
      law: 'At rest F + F_b = mg with F_b = ρ_liquid·A·d·g, so F = mg − (ρ_liquid·g·A)·d',
      slopeMeans: 'The slope of F against d is −ρ_liquid·g·A, so ρ_liquid = −slope / (gA), with A = πD²/4. The intercept is the cylinder\'s weight.',
      target: { sym: 'ρ', name: 'density of the liquid', unit: 'kg/m³', from: function(m, b, P){ return -m / (G * PI * Math.pow(P.D / 200, 2)); }, true: function(P){ return P.rho; },
        how: 'ρ = −slope / (g·πD²/4)', mistakes: function(m, P){ var A = PI * Math.pow(P.D / 200, 2); return [{ value: -m / (G * PI * Math.pow(P.D / 100, 2)), why: 'You used the diameter as the radius. A = π(D/2)².' }, { value: -m / A, why: 'The slope is −ρgA: divide by g as well.' }, { value: -m / (G * PI * Math.pow(P.D, 2) / 4), why: 'The diameter is in cm: convert it to meters before finding A.' }]; } },
      errors: [
        { id: 'zero', text: 'The spring scale was not zeroed and reads every force 0.20 N too high.', effect: 2, why: 'Adding 0.20 N to every reading moves the line up; the slope does not change, so ρ is unchanged.' },
        { id: 'diam', text: 'The cylinder\'s diameter was measured too small.', effect: 0, why: 'ρ = −slope/(gA): an area that is too small makes ρ too large.' },
        { id: 'rise', text: 'The liquid level rose as the cylinder went in, but d was measured from where the surface was before.', effect: 0, why: 'The real depth under the surface is a little more than each recorded d, so F drops faster per recorded meter: the slope is steeper and ρ comes out too large.' },
        { id: 'diamL', text: 'The cylinder\'s diameter was measured too large.', effect: 1, why: 'ρ = −slope/(gA): an area that is too large makes ρ too small.' },
        { id: 'scale', text: 'The spring scale reads every force 3% too large.', effect: 0, why: 'Every F is 3% too large, so the slope is 3% steeper and ρ = −slope/(gA) comes out too large.' },
        { id: 'mark', text: 'Every depth was measured from a mark 1 cm above the cylinder\'s bottom.', effect: 2, why: 'The same 1 cm is missing from every d: the line shifts sideways and its slope does not change, so ρ is unchanged.' }
      ]
    }
  };
  function settings(exp, n, iv){
    var v = iv ? exp.alt.filter(function(a){ return a.id === iv; })[0] : exp.iv;
    var out = [], span = v.max - v.min;
    for(var i = 0; i < n; i++) out.push(M.round(v.min + span * (n === 1 ? 0.5 : i / (n - 1)), 6));
    return out.map(function(x){ return M.round(Math.round(x / v.step) * v.step, 6); });
  }
  function measure(exp, P, x, r, iv){
    var y = exp.truth(P, x, iv), noisy = y + exp.noise(r, y);
    return M.round(exp.read ? exp.read(noisy) : q(noisy, exp.dv.res), 4);
  }
  function plotOf(exp, id){ return exp.plots.filter(function(p){ return p.id === id; })[0]; }
  function linearize(exp, plotId, rows){ var p = plotOf(exp, plotId); return rows.map(function(rw){ return [p.X(rw[0]), p.Y(rw[1])]; }); }
  function derive(exp, P, m, b){ return exp.target.from(m, b, P); }
  function dataset(r, exp, n){
    var P = exp.params(r), xs = settings(exp, n);
    return { P: P, rows: xs.map(function(x){ return [x, measure(exp, P, x, r)]; }) };
  }

  /* ------------------------------------------------------- the drill */
  var LAB = {};
  function fmt(x, n){ return M.fmt(x, n || 3); }
  function sym(s){ return String(s).replace(/(<sub>[^<]*<\/sub>)|_([A-Za-z]+)/g, function(m, done, w){ return done || '<sub>' + w + '</sub>'; }); }
  var MEASURES = { meterstick: 'a length', stopwatch: 'a time interval', detector: 'the position of a moving object over time (and from it velocity and acceleration)', scale: 'a force', balance: 'a mass', photogate: 'when an object passes one point' };
  function an(i){ return (/^[aeiou]/.test(INSTRUMENTS[i]) ? 'an ' : 'a ') + INSTRUMENTS[i]; }
  function instPair(exp){
    var a = exp.iv.inst, b = exp.dv.inst, say = function(i, d){ return sym(exp.iv.sym) + ' with ' + an(i) + ', ' + sym(exp.dv.sym) + ' with ' + an(d); };
    var opts = [say(a, b)], why = ['Right: ' + an(a) + ' measures ' + MEASURES[a] + ', which gives the ' + exp.iv.name + '; ' + an(b) + ' measures ' + MEASURES[b] + ', which gives the ' + exp.dv.name + '.'];
    exp.wrongInst.forEach(function(w){
      opts.push(say(w[0], w[1]));
      var bad = w[0] !== a ? [w[0], exp.iv] : [w[1], exp.dv];
      why.push(an(bad[0]).replace(/^a/, 'A') + ' measures ' + MEASURES[bad[0]] + ', not the ' + bad[1].name + '.');
    });
    return { options: opts, why: why };
  }
  function plotLabel(p){ return sym(p.y) + ' against ' + sym(p.x); }

  function generate(r, ctx){
    var exp = EXPS[ctx.exp], n = r.pick([6, 7, 8]), ds = dataset(r, exp, n), P = ds.P, rows = ds.rows;
    var best = plotOf(exp, exp.best), lin = linearize(exp, exp.best, rows), F = fit(lin);
    var target = derive(exp, P, F.m, F.b);
    var others = exp.plots.filter(function(p){ return !p.linear; });
    while(others.length > 3) others.splice(Math.floor(r() * others.length), 1);
    var plotOpts = [best].concat(others).map(plotLabel);
    var law = sym(exp.law);
    var plotWhy = [best].concat(others).map(function(p, i){ return i === 0 ? 'Right. The model: ' + law + '. Plotted as ' + plotLabel(best) + ' it reads y = (slope)·x + (intercept), a straight line.' : 'The model is ' + law + '. Plotted as ' + plotLabel(p) + ' it is a curve, not a line, so its slope does not stand for one quantity.'; });
    var ivWrong = [exp.dv.name, exp.target.name, exp.control];
    var ivOpts = [exp.ivShort || exp.iv.name].concat(ivWrong);
    var ivWhy = ['Right: the student sets the ' + exp.iv.name + ' and then measures the ' + exp.dv.name + ', which responds.', 'The ' + exp.dv.name + ' is what responds: it is the dependent variable, measured after the setting is chosen.', 'The ' + exp.target.name + ' is not set or measured directly: it comes out of the slope.', 'That is held constant (a control), not changed from trial to trial.'];
    var ip = instPair(exp), err = r.pick(exp.errors);
    var slopeUnit = exp.slopeUnit;
    var tm = exp.target.mistakes(F.m, P);
    var head = '<p>' + exp.setup + '</p>' + (exp.id === 'pulley' ? '<p>The spool radius is r = ' + fmt(P.r * 100, 2) + ' cm.</p>' : exp.id === 'buoyancy' ? '<p>The cylinder\'s diameter is D = ' + fmt(P.D, 2) + ' cm.</p>' : '') +
      (exp.id === 'pendulum' ? '<p>' + P.where + '</p><p>The data are in the table. Plan the analysis: what is the ' + exp.target.name + '?</p>' : '<p>The data are in the table. Use g = 9.8 m/s². Plan the analysis: what is the ' + exp.target.name + '?</p>');
    var p = {
      ctx: ctx.id, topic: ctx.topic, type: exp.id, exp: exp.id, text: head,
      values: { P: P, rows: rows, lin: lin, fit: F, target: target, plot: exp.best, err: exp.errors.indexOf(err) },
      steps: [
        { key: 'iv', kind: 'choice', label: 'Which quantity is the independent variable (the one the student sets)?', options: ivOpts, correct: 0, why: ivWhy, practice: '3.A', fixed: false },
        { key: 'inst', kind: 'choice', label: 'Which instruments measure the two quantities?', options: ip.options, correct: 0, why: ip.why, practice: '3.A', fixed: false },
        { key: 'plot', kind: 'choice', label: 'What should be graphed to get a straight line?', options: plotOpts, correct: 0, why: plotWhy, practice: '3.A', fixed: false },
        { key: 'slope', kind: 'num', label: 'Slope of the best-fit line of ' + plotLabel(best), unit: slopeUnit, hint: 'Pick two points far apart ON the line (not data points), then slope = rise / run.', practice: '2.B', d: null,
          cell: M.cell(F.m, 0.06, [{ value: 1 / F.m, why: 'That is run / rise: the axes are swapped. Slope = Δ(vertical) / Δ(horizontal).' }]) },
        { key: 'target', kind: 'num', label: 'The ' + exp.target.name + ', ' + sym(exp.target.sym) + ', from the best-fit slope', unit: exp.target.unit, hint: sym(exp.slopeMeans), practice: '2.B',
          cell: M.cell(target, 0.06, tm) },
        { key: 'error', kind: 'choice', label: err.text + ' What does this do to the value of ' + sym(exp.target.sym) + ' found from the graph?', options: ['It comes out too large', 'It comes out too small', 'It is unchanged'], correct: err.effect, fixed: true, practice: '3.C',
          why: [0, 1, 2].map(function(k){ return (k === err.effect ? 'Right. ' : 'Not this one. ') + err.why; }) }
      ],
      solution: [
        'The student sets the ' + exp.iv.name + ' (independent) and measures the ' + exp.dv.name + ' (dependent): ' + sym(exp.iv.sym) + ' with ' + an(exp.iv.inst) + ', ' + sym(exp.dv.sym) + ' with ' + an(exp.dv.inst) + '.',
        'Model: ' + law + '. So graph ' + plotLabel(best) + ': it is a straight line.',
        'Best-fit (least squares) line: slope = ' + fmt(F.m) + ' ' + slopeUnit + ', intercept = ' + fmt(F.b) + ' ' + best.yu + '. A slope read from two points on a hand-drawn line within about 6% is fine.',
        sym(exp.slopeMeans) + ' ' + sym(exp.target.how) + ' = ' + fmt(target) + ' ' + exp.target.unit + '.',
        err.why
      ]
    };
    p.text = sym(p.text); p.solution = p.solution.map(sym);
    p.steps.forEach(function(s){ s.label = sym(s.label); if(s.hint) s.hint = sym(s.hint); if(s.options) s.options = s.options.map(sym); if(s.why) s.why = s.why.map(sym); if(s.cell) s.cell.mistakes.forEach(function(m){ m.why = sym(m.why); }); });
    return p;
  }


  /* ------------------------------------------------------- the Explore bench (tools v2)
     docs/tools-v2-phys-lab-design-brief.md. Three timed experiments a student runs on the drawn bench, each read by a
     photogate (1 ms), so every reading is a time the picture then plays back:
       pendulum  set the length L (meter stick), measure the period T; T = 2π√(L/g), released from 8°
       ramp      set the release distance d along a 5° track, measure the time t to the photogate at the bottom;
                 d = ½at² with a low friction cart, a = 0.97 g sin 5°
       spring    set the hanging mass m (50 g slots on a 50 g hanger), measure the period T; T = 2π√((m + m_s/3)/k),
                 so a real spring's own mass puts an intercept on T² against m without changing its slope
     A reading is real data: the setting is read off a scale (the true value scatters by the scale's error, 1.5 mm
     or 1 g), the time scatters by the release and the gate (2 ms), and it is rounded to the photogate's 1 ms.
     Axis choices per bench: xs (from the setting) and ys (from the time); a pair in lines is a straight line through
     the physics, with what its slope means and the quantity it gives. mistakes: what a slip does to the recorded
     numbers (rec(x, y) -> [x, y]) and, by the physics, to the quantity found from the slope (effect). */
  var BENCH = {
    pendulum: {
      id: 'pendulum', name: 'Pendulum', set: { sym: 'L', name: 'length', unit: 'm', min: 0.20, max: 1.20, step: 0.05, d: 2, inst: 'meter stick', sd: 0.0015 },
      meas: { sym: 'T', name: 'period', unit: 's', inst: 'photogate', d: 3 }, keep: 'the bob and the 8° release',
      P: { g: G, th: 8 },
      time: function(P, x){ return pendT(x, P.th); },
      xs: [{ id: 'L', l: 'L', u: 'm', f: function(x){ return x; } }, { id: 'sqrtL', l: '√L', u: '√m', f: Math.sqrt }, { id: 'L2', l: 'L²', u: 'm²', f: function(x){ return x * x; } }],
      ys: [{ id: 'T', l: 'T', u: 's', f: function(y){ return y; } }, { id: 'T2', l: 'T²', u: 's²', f: function(y){ return y * y; } }],
      lines: {
        'L|T2': { means: '4π²/g', su: 's²/m', q: 'g', qn: 'g', qu: 'm/s²', from: function(m){ return 4 * PI * PI / m; }, how: 'g = 4π²/slope' },
        'sqrtL|T': { means: '2π/√g', su: 's/√m', q: 'g', qn: 'g', qu: 'm/s²', from: function(m){ return 4 * PI * PI / (m * m); }, how: 'g = (2π/slope)²' }
      },
      truth: function(P){ return P.g; },
      mistakes: [
        { id: 'top', chip: 'To the top', say: 'Every length was measured to the top of the bob, 2 cm short of its center.', rec: function(x, y){ return [x - 0.02, y]; }, effect: 'same' },
        { id: 'swing', chip: 'Big swing', say: 'The bob was released from 45° instead of 8°: each swing takes longer.', rec: function(x, y, P){ return [x, y * pendT(x, 45) / pendT(x, P.th)]; }, effect: 'smaller' },
        { id: 'tape', chip: 'Tape 5% long', say: 'The tape measure reads every length 5% too long.', rec: function(x, y){ return [x * 1.05, y]; }, effect: 'larger' }
      ]
    },
    ramp: {
      id: 'ramp', name: 'Cart on a ramp', set: { sym: 'd', name: 'distance to the gate', unit: 'm', min: 0.20, max: 1.00, step: 0.05, d: 2, inst: 'meter stick', sd: 0.0015 },
      meas: { sym: 't', name: 'time to the gate', unit: 's', inst: 'photogate', d: 3 }, keep: 'the ramp’s tilt and the cart',
      P: { th: 5, a: 0.97 * G * Math.sin(5 * PI / 180) },
      time: function(P, x){ return Math.sqrt(2 * x / P.a); },
      xs: [{ id: 'd', l: 'd', u: 'm', f: function(x){ return x; } }, { id: 'sqrtd', l: '√d', u: '√m', f: Math.sqrt }, { id: 'd2', l: 'd²', u: 'm²', f: function(x){ return x * x; } }],
      ys: [{ id: 't', l: 't', u: 's', f: function(y){ return y; } }, { id: 't2', l: 't²', u: 's²', f: function(y){ return y * y; } }],
      lines: {
        'd|t2': { means: '2/a', su: 's²/m', q: 'a', qn: 'acceleration a', qu: 'm/s²', from: function(m){ return 2 / m; }, how: 'a = 2/slope' },
        'sqrtd|t': { means: '√(2/a)', su: 's/√m', q: 'a', qn: 'acceleration a', qu: 'm/s²', from: function(m){ return 2 / (m * m); }, how: 'a = 2/slope²' }
      },
      truth: function(P){ return P.a; },
      mistakes: [
        { id: 'front', chip: 'From the front', say: 'Every distance was measured from the cart’s front, 8 cm short of the flag the gate sees.', rec: function(x, y){ return [x - 0.08, y]; }, effect: 'same' },
        { id: 'clock', chip: 'Timer 3% slow', say: 'The timer runs 3% slow, so every time reads 3% too short.', rec: function(x, y){ return [x, y * 0.97]; }, effect: 'larger' },
        { id: 'tape', chip: 'Tape 5% short', say: 'The tape measure reads every distance 5% too short.', rec: function(x, y){ return [x * 0.95, y]; }, effect: 'smaller' }
      ]
    },
    spring: {
      id: 'spring', name: 'Mass on a spring', set: { sym: 'm', name: 'hanging mass', unit: 'kg', min: 0.10, max: 0.45, step: 0.05, d: 2, inst: 'balance', sd: 0.001 },
      meas: { sym: 'T', name: 'period', unit: 's', inst: 'photogate', d: 3 }, keep: 'the spring',
      P: { k: 20, ms: 0.030 },
      time: function(P, x){ return 2 * PI * Math.sqrt((x + P.ms / 3) / P.k); },
      xs: [{ id: 'm', l: 'm', u: 'kg', f: function(x){ return x; } }, { id: 'sqrtm', l: '√m', u: '√kg', f: Math.sqrt }, { id: 'm2', l: 'm²', u: 'kg²', f: function(x){ return x * x; } }],
      ys: [{ id: 'T', l: 'T', u: 's', f: function(y){ return y; } }, { id: 'T2', l: 'T²', u: 's²', f: function(y){ return y * y; } }],
      lines: {
        'm|T2': { means: '4π²/k', su: 's²/kg', q: 'k', qn: 'spring constant k', qu: 'N/m', from: function(m){ return 4 * PI * PI / m; }, how: 'k = 4π²/slope' },
        // T against √m is straight to within the scatter, but the spring's own mass (m_s/3 added to every m) bends it a
        // little, so k = (2π/slope)² comes out a few percent high. ref: the cleaner pair, fitted on the same readings.
        'sqrtm|T': { means: '2π/√k', su: 's/√kg', q: 'k', qn: 'spring constant k', qu: 'N/m', from: function(m){ return 4 * PI * PI / (m * m); }, how: 'k = (2π/slope)²', ref: 'm|T2' }
      },
      truth: function(P){ return P.k; },
      mistakes: [
        { id: 'hanger', chip: 'No hanger', say: 'The 50 g hanger was left out of every mass.', rec: function(x, y){ return [x - 0.05, y]; }, effect: 'same' },
        { id: 'scale', chip: 'Balance 10% high', say: 'The balance reads every mass 10% too high.', rec: function(x, y){ return [x * 1.1, y]; }, effect: 'larger' },
        { id: 'two', chip: 'Two bounces', say: 'The timer was set to time two full bounces, not one.', rec: function(x, y){ return [x, 2 * y]; }, effect: 'smaller' }
      ]
    }
  };
  /* One reading at the setting x (what the student set and recorded): the true setting scatters by the scale's
     error, the time by the release and the gate; rounded to the photogate's 1 ms. */
  function reading(b, x, r){ var xt = x + b.set.sd * gauss(r), t = b.time(b.P, xt) + 0.002 * gauss(r); return Math.round(t * 1000) / 1000; }
  function lineOf(b, xi, yi){ return b.lines[b.xs[xi].id + '|' + b.ys[yi].id] || null; }
  /* the plotted points for readings [[x, t], ...] on the axes chosen, and the fit when they make a straight line */
  function plotted(b, rows, xi, yi){ var X = b.xs[xi].f, Y = b.ys[yi].f; return rows.map(function(rw){ return [X(rw[0]), Y(rw[1])]; }); }
  function analyse(b, rows, xi, yi){
    var ln = lineOf(b, xi, yi), pts = plotted(b, rows, xi, yi);
    if(!ln || pts.length < 3) return { line: ln, pts: pts, fit: null };
    var f = fit(pts), A = { line: ln, pts: pts, fit: f, slope: f.m, q: ln.from(f.m) };
    if(ln.ref){
      // the cleaner pair on the same readings: its result is printed beside this one
      var k = ln.ref.split('|'), rx = b.xs.map(function(o){ return o.id; }).indexOf(k[0]), ry = b.ys.map(function(o){ return o.id; }).indexOf(k[1]);
      A.ref = analyse(b, rows, rx, ry); A.refLabel = b.ys[ry].l + ' against ' + b.xs[rx].l;
    }
    return A;
  }
  /* Spread settings for "Take 6" and the Mistakes data: n settings from min to max on the scale's steps. */
  function spread(b, n){ var s = b.set, out = []; for(var i = 0; i < n; i++){ var x = s.min + (s.max - s.min) * i / (n - 1); out.push(M.round(Math.round(x / s.step) * s.step, 6)); } return out; }
  /* The quantity from a slip's data: the same physical readings, recorded wrong, analysed on the straight line. */
  function withMistake(b, rows, mk, xi, yi){
    var rec = rows.map(function(rw){ return mk.rec(rw[0], rw[1], b.P); });
    return analyse(b, rec, xi, yi);
  }
  var bench = { BENCH: BENCH, reading: reading, lineOf: lineOf, plotted: plotted, analyse: analyse, spread: spread, withMistake: withMistake };

  M.register('labDesign', {
    EXPS: EXPS, INSTRUMENTS: INSTRUMENTS, gauss: gauss, fit: fit, settings: settings, measure: measure, plotOf: plotOf,
    linearize: linearize, derive: derive, dataset: dataset, pendT: pendT, plotLabel: plotLabel, sym: sym, generate: generate, an: an, MEASURES: MEASURES, bench: bench
  });
})();
