import { T, exactQ, rubricQ, crit, ri, pick, step, sf, dp, ansSF, ansInt, sup, sub, em, M } from './core.js';

const g = 9.81, h = 6.63e-34, c = 3.00e8, e = 1.60e-19, me = 9.11e-31, mp = 1.67e-27, k = 8.99e9, kB = 1.38e-23, R = 8.31, NA = 6.02e23;
const DEG = Math.PI / 180;

function contextRubric(subject, unit, key, marks, contexts, build) {
  return T(subject, unit, key, (r, i) => {
    const ctx = contexts[i % contexts.length];
    return rubricQ({ marks, ...build(ctx, r) });
  }, { variants: contexts.length });
}

const PHYSICS = [
  // ---------- WPH11 ----------
  T('PHYSICS', 'U1', 'proj', (r) => {
    const u = step(r, 2, 25, 0.5), hgt = step(r, 1, 40, 0.5), range = u * Math.sqrt(2 * hgt / g);
    return exactQ({ marks: 4, stem: `A ball is projected horizontally at ${u} m s⁻¹ from the edge of a cliff ${hgt} m high. Neglecting air resistance, calculate the horizontal distance travelled before it hits the ground below. (g = 9.81 m s⁻²)`,
      answers: ansSF(range), scheme: M([['M1', `Vertical: ${hgt} = ½(9.81)t${sup(2)}`], ['A1', `t = ${sf(Math.sqrt(2 * hgt / g))} s`], ['M1', `x = ${u} × t`], ['A1', `<strong>${sf(range)}</strong> m`]]) });
  }),
  T('PHYSICS', 'U1', 'power', (r) => {
    const m = ri(r, 20, 900), hh = step(r, 2, 40, 0.5), t = ri(r, 4, 60), P = m * g * hh / t;
    return exactQ({ marks: 3, stem: `A motor lifts a load of mass ${m} kg vertically through ${hh} m at constant speed in ${t} s. Calculate the useful power output of the motor in W.`,
      answers: ansSF(P), scheme: M([['M1', `ΔE${sub('grav')} = mgΔh = ${m} × 9.81 × ${hh}`], ['M1', 'P = ΔE / t'], ['A1', `<strong>${sf(P)}</strong> W`]]) });
  }),
  T('PHYSICS', 'U1', 'young', (r) => {
    const L = step(r, 0.8, 3, 0.1), d = step(r, 0.2, 1.2, 0.05), F = ri(r, 20, 200), ext = step(r, 0.3, 4, 0.1);
    const A = Math.PI * (d * 1e-3) ** 2 / 4, E = F * L / (A * ext * 1e-3) / 1e9;
    return exactQ({ marks: 4, stem: `A wire of length ${L} m and diameter ${d} mm extends by ${ext} mm when a tensile force of ${F} N is applied. Calculate the Young modulus of the material, giving your answer in GPa.`,
      answers: ansSF(E), scheme: M([['M1', `A = π(${d} × 10⁻³)${sup(2)}/4 = ${sf(A)} m²`], ['M1', 'E = FL / (AΔx)'], ['A1', `<strong>${sf(E)}</strong> GPa`]]) });
  }),
  T('PHYSICS', 'U1', 'elastic', (r) => {
    const F = ri(r, 2, 80), x = ri(r, 2, 25), W = 0.5 * F * x / 100;
    return exactQ({ marks: 2, stem: `A spring obeys Hooke's law. A force of ${F} N produces an extension of ${x} cm. Calculate the elastic strain energy stored in the spring in J.`,
      answers: ansSF(W), scheme: M([['M1', `ΔE${sub('el')} = ½FΔx = ½ × ${F} × ${x / 100}`], ['A1', `<strong>${sf(W)}</strong> J`]]) });
  }),
  T('PHYSICS', 'U1', 'eff', (r) => {
    const m = ri(r, 1, 50), hh = ri(r, 1, 20), Ein = Math.ceil(m * g * hh * (1 + r() * 2)), eff = m * g * hh / Ein * 100;
    return exactQ({ marks: 3, stem: `An electric winch uses ${Ein} J of electrical energy to raise a ${m} kg mass through a height of ${hh} m. Calculate the efficiency of the winch as a percentage.`,
      answers: ansSF(eff), scheme: M([['M1', `Useful energy = ${m} × 9.81 × ${hh} = ${sf(m * g * hh)} J`], ['A1', `Efficiency = <strong>${sf(eff)}</strong>%`]]) });
  }),
  T('PHYSICS', 'U1', 'resolve', (r) => {
    const F = ri(r, 10, 400), th = ri(r, 10, 70), d = ri(r, 2, 60), W = F * Math.cos(th * DEG) * d;
    return exactQ({ marks: 3, stem: `A sledge is pulled ${d} m along horizontal ground by a rope that makes an angle of ${th}° to the horizontal. The tension in the rope is ${F} N. Calculate the work done by the tension in J.`,
      answers: ansSF(W), scheme: M([['M1', `Horizontal component = ${F} cos ${th}°`], ['M1', 'W = F cos θ × Δs'], ['A1', `<strong>${sf(W)}</strong> J`]]) });
  }),
  contextRubric('PHYSICS', 'U1', 'terminal', 4, ['a skydiver falling before opening the parachute', 'a steel ball-bearing dropped into a tall tube of glycerol', 'a raindrop falling through still air', 'a small sphere falling through motor oil', 'a sycamore seed released from a tree'], (ctx) => ({
    stem: `Explain why ${ctx} reaches a terminal velocity.`,
    criteria: [crit('B1', 'Weight acts downwards and stays constant.', ['weight', 'gravity', 'mg']), crit('B1', 'Drag / viscous force increases with speed.', ['drag', 'viscous', 'resistance', 'increases with speed']), crit('B1', 'Resultant force decreases so acceleration decreases.', ['resultant', 'acceleration decreases', 'net force']), crit('B1', 'When forces balance resultant force is zero and velocity is constant.', ['balance', 'equal', 'zero', 'constant velocity'])],
    scheme: 'Weight constant; drag (and upthrust) increase with speed; resultant force and acceleration fall; at terminal velocity weight = drag + upthrust so velocity is constant.'
  })),

  // ---------- WPH12 ----------
  T('PHYSICS', 'U2', 'parallel', (r) => {
    const R1 = ri(r, 1, 60), R2 = ri(r, 2, 120), R3 = ri(r, 2, 120), Rt = R1 + 1 / (1 / R2 + 1 / R3);
    return exactQ({ marks: 3, stem: `A ${R1} Ω resistor is connected in series with a parallel combination of a ${R2} Ω resistor and a ${R3} Ω resistor. Calculate the total resistance of the combination in Ω.`,
      answers: ansSF(Rt), scheme: M([['M1', `1/R${sub('p')} = 1/${R2} + 1/${R3}`], ['M1', `R = ${R1} + ${sf(1 / (1 / R2 + 1 / R3))}`], ['A1', `<strong>${sf(Rt)}</strong> Ω`]]) });
  }),
  T('PHYSICS', 'U2', 'resistivity', (r) => {
    const rho = step(r, 1.5, 110, 0.5), L = step(r, 0.5, 5, 0.1), d = step(r, 0.2, 1.0, 0.02), A = Math.PI * (d * 1e-3) ** 2 / 4, Rr = rho * 1e-8 * L / A;
    return exactQ({ marks: 4, stem: `A wire of length ${L} m and diameter ${d} mm is made of a metal of resistivity ${rho} × 10⁻⁸ Ω m. Calculate the resistance of the wire in Ω.`,
      answers: ansSF(Rr), scheme: M([['M1', `A = πd${sup(2)}/4 = ${sf(A)} m²`], ['M1', 'R = ρL / A'], ['A1', `<strong>${sf(Rr)}</strong> Ω`]]) });
  }),
  T('PHYSICS', 'U2', 'emf', (r) => {
    const E = step(r, 1.5, 12, 0.5), rr = step(r, 0.2, 4, 0.1), Rl = ri(r, 2, 40), I = E / (Rl + rr), V = I * Rl;
    return exactQ({ marks: 3, stem: `A cell of e.m.f. ${E} V and internal resistance ${rr} Ω is connected to a ${Rl} Ω resistor. Calculate the terminal potential difference across the cell in V.`,
      answers: ansSF(V), scheme: M([['M1', `I = ε / (R + r) = ${E} / ${Rl + rr}`], ['M1', 'V = IR'], ['A1', `<strong>${sf(V)}</strong> V`]]) });
  }),
  T('PHYSICS', 'U2', 'photon', (r) => {
    const lam = ri(r, 120, 700), E = h * c / (lam * 1e-9) / e;
    return exactQ({ marks: 3, stem: `Calculate the energy, in eV, of a photon of wavelength ${lam} nm.`,
      answers: ansSF(E), scheme: M([['M1', `E = hc / λ = (6.63 × 10⁻³⁴ × 3.00 × 10⁸) / (${lam} × 10⁻⁹)`], ['M1', 'Divide by 1.60 × 10⁻¹⁹'], ['A1', `<strong>${sf(E)}</strong> eV`]]) });
  }),
  T('PHYSICS', 'U2', 'photoelectric', (r) => {
    const phi = step(r, 1.8, 5.0, 0.1), lam = ri(r, 120, 280), KE = h * c / (lam * 1e-9) / e - phi; if (KE <= 0.1) return null;
    return exactQ({ marks: 4, stem: `Ultraviolet radiation of wavelength ${lam} nm is incident on a metal surface with work function ${phi} eV. Calculate the maximum kinetic energy of the emitted photoelectrons in eV.`,
      answers: ansSF(KE), scheme: M([['M1', `E${sub('photon')} = hc/λ = ${sf(h * c / (lam * 1e-9) / e)} eV`], ['M1', 'hf = φ + ½mv²'], ['A1', `<strong>${sf(KE)}</strong> eV`]]) });
  }),
  T('PHYSICS', 'U2', 'snell', (r) => {
    const n = step(r, 1.31, 1.75, 0.01), i = ri(r, 15, 75), ref = Math.asin(Math.sin(i * DEG) / n) / DEG;
    return exactQ({ marks: 3, stem: `Light travelling in air is incident on a glass block of refractive index ${n} at an angle of incidence of ${i}°. Calculate the angle of refraction in degrees.`,
      answers: ansSF(ref), scheme: M([['M1', `sin ${i}° = ${n} sin r`], ['A1', `r = <strong>${sf(ref)}°</strong>`]]) });
  }),
  T('PHYSICS', 'U2', 'critical', (r) => {
    const n = step(r, 1.31, 2.42, 0.01), C = Math.asin(1 / n) / DEG;
    return exactQ({ marks: 2, stem: `Calculate the critical angle, in degrees, for light travelling from a material of refractive index ${n} into air.`,
      answers: ansSF(C), scheme: M([['M1', `sin C = 1 / ${n}`], ['A1', `C = <strong>${sf(C)}°</strong>`]]) });
  }),
  T('PHYSICS', 'U2', 'debroglie', (r) => {
    const v = step(r, 0.5, 9, 0.1), lam = h / (me * v * 1e6) / 1e-9;
    return exactQ({ marks: 3, stem: `Calculate the de Broglie wavelength, in nm, of an electron travelling at ${v} × 10⁶ m s⁻¹. (mass of electron = 9.11 × 10⁻³¹ kg)`,
      answers: ansSF(lam), scheme: M([['M1', 'λ = h / (mv)'], ['M1', `λ = 6.63 × 10⁻³⁴ / (9.11 × 10⁻³¹ × ${v} × 10⁶)`], ['A1', `<strong>${sf(lam)}</strong> nm`]]) });
  }),
  T('PHYSICS', 'U2', 'wave', (r) => {
    const f = ri(r, 50, 2000), lam = step(r, 0.1, 6, 0.05), v = f * lam;
    return exactQ({ marks: 2, stem: `A sound wave has frequency ${f} Hz and wavelength ${lam} m. Calculate the speed of the wave in m s⁻¹.`,
      answers: ansSF(v), scheme: M([['M1', `v = fλ = ${f} × ${lam}`], ['A1', `<strong>${sf(v)}</strong> m s⁻¹`]]) });
  }),
  contextRubric('PHYSICS', 'U2', 'stationary', 4, ['a stretched string vibrating between two fixed points', 'a microwave transmitter facing a metal reflecting plate', 'sound in a closed pipe', 'a vibrating guitar string', 'two loudspeakers facing each other connected to the same signal generator'], (ctx) => ({
    stem: `Explain how a stationary wave is formed in ${ctx}.`,
    criteria: [crit('B1', 'Wave reflected (or two waves travelling in opposite directions).', ['reflect', 'opposite direction']), crit('B1', 'Waves have the same frequency / wavelength.', ['same frequency', 'same wavelength', 'coherent']), crit('B1', 'Superposition / interference occurs.', ['superpos', 'interfere']), crit('B1', 'Nodes where destructive and antinodes where constructive interference.', ['node', 'antinode'])],
    scheme: 'Waves travelling in opposite directions (by reflection) with same frequency and amplitude superpose; nodes form where they are always in antiphase, antinodes where in phase.'
  })),

  // ---------- WPH13 (Practical I) ----------
  T('PHYSICS', 'U3', 'pcunc', (r) => {
    const d = step(r, 0.2, 2.5, 0.01), u = pick(r, [0.01, 0.02]), pow = pick(r, [2, 3]), v = pow * u / d * 100;
    return exactQ({ marks: 3, stem: `The diameter of a ${pow === 2 ? 'wire' : 'sphere'} is measured as (${d} ± ${u}) mm. Calculate the percentage uncertainty in the ${pow === 2 ? 'cross-sectional area of the wire' : 'volume of the sphere'}.`,
      answers: ansSF(v), scheme: M([['M1', `% uncertainty in d = ${u}/${d} × 100 = ${sf(u / d * 100)}%`], ['M1', `${pow === 2 ? 'A ∝ d²' : 'V ∝ d³'} so multiply by ${pow}`], ['A1', `<strong>${sf(v)}</strong>%`]]) });
  }),
  T('PHYSICS', 'U3', 'halfrange', (r) => {
    const base = step(r, 1, 9, 0.01), vals = [0, 0, 0].map(() => dp(base + step(r, -0.08, 0.08, 0.01), 2)), mean = vals.reduce((s, v) => s + v, 0) / 3, half = (Math.max(...vals) - Math.min(...vals)) / 2;
    if (half === 0) return null;
    const pc = half / mean * 100;
    return exactQ({ marks: 3, stem: `Three repeat readings of a length are ${vals.join(' m, ')} m. Using half the range as the uncertainty, calculate the percentage uncertainty in the mean.`,
      answers: ansSF(pc), scheme: M([['M1', `Mean = ${sf(mean, 4)} m`], ['M1', `Uncertainty = ½ range = ${sf(half)} m`], ['A1', `<strong>${sf(pc)}</strong>%`]]) });
  }),
  T('PHYSICS', 'U3', 'gradient', (r) => {
    const x1 = step(r, 0.1, 1, 0.05), x2 = x1 + step(r, 0.5, 2, 0.05), m = step(r, 1.5, 15, 0.5), cc = step(r, 0, 2, 0.1), y1 = dp(m * x1 + cc, 2), y2 = dp(m * x2 + cc, 2), grad = (y2 - y1) / (x2 - x1);
    return exactQ({ marks: 2, stem: `A student plots a graph of potential difference V (in V) against current I (in A) for a resistor. The best-fit line passes through (${x1} A, ${y1} V) and (${dp(x2, 2)} A, ${y2} V). Calculate the resistance from the gradient in Ω.`,
      answers: ansSF(grad), scheme: M([['M1', `Gradient = (${y2} − ${y1}) / (${dp(x2, 2)} − ${x1})`], ['A1', `R = <strong>${sf(grad)}</strong> Ω`]]) });
  }),
  contextRubric('PHYSICS', 'U3', 'method', 6, ['the acceleration of free fall using a falling object and light gates', 'the Young modulus of a copper wire', 'the resistivity of a metal wire', 'the speed of sound in air using a resonance tube', 'the internal resistance of a cell', 'the refractive index of a glass block', 'the wavelength of laser light using a diffraction grating', 'the specific heat capacity of an aluminium block'], (ctx) => ({
    stem: `Describe how a student could determine ${ctx} in a school laboratory. Include how the student would reduce uncertainties.`,
    criteria: [crit('B1', 'Identifies the measurements and instruments with suitable resolution.', ['micrometer', 'ruler', 'metre rule', 'light gate', 'voltmeter', 'ammeter', 'protractor', 'thermometer', 'measure']), crit('B1', 'Describes varying the independent variable over a range.', ['vary', 'range', 'change', 'different values']), crit('B1', 'Repeats readings and calculates a mean.', ['repeat', 'mean', 'average']), crit('B1', 'Plots a suitable graph and uses the gradient/intercept.', ['graph', 'gradient', 'plot', 'intercept']), crit('B1', 'States a technique to reduce uncertainty.', ['parallax', 'zero error', 'eye level', 'fiducial', 'large', 'several places']), crit('B1', 'Identifies a safety precaution or control variable.', ['safety', 'goggles', 'control', 'constant'])],
    scheme: 'Credit: named instruments; systematic variation of the independent variable; repeats and means; graph with gradient linked to the required quantity; specific technique to reduce uncertainty; control variables and safety.'
  })),

  // ---------- WPH14 ----------
  T('PHYSICS', 'U4', 'recoil', (r) => {
    const m1 = step(r, 0.005, 0.05, 0.005), v1 = ri(r, 150, 900), m2 = step(r, 2, 8, 0.5), v2 = m1 * v1 / m2;
    return exactQ({ marks: 3, stem: `A rifle of mass ${m2} kg fires a bullet of mass ${m1 * 1000} g with a speed of ${v1} m s⁻¹. Calculate the recoil speed of the rifle in m s⁻¹.`,
      answers: ansSF(v2), scheme: M([['M1', 'Total momentum before = 0'], ['M1', `${m1} × ${v1} = ${m2} × v`], ['A1', `<strong>${sf(v2)}</strong> m s⁻¹`]]) });
  }),
  T('PHYSICS', 'U4', 'circular', (r) => {
    const m = step(r, 0.1, 1500, 0.1), v = ri(r, 2, 40), rr = ri(r, 1, 120), F = m * v * v / rr;
    return exactQ({ marks: 2, stem: `An object of mass ${m} kg moves in a horizontal circle of radius ${rr} m at a constant speed of ${v} m s⁻¹. Calculate the centripetal force acting on it in N.`,
      answers: ansSF(F), scheme: M([['M1', `F = mv${sup(2)}/r = ${m} × ${v}${sup(2)} / ${rr}`], ['A1', `<strong>${sf(F)}</strong> N`]]) });
  }),
  T('PHYSICS', 'U4', 'coulomb', (r) => {
    const q1 = step(r, 0.5, 9, 0.5), q2 = step(r, 0.5, 9, 0.5), d = ri(r, 2, 50), F = k * q1 * 1e-6 * q2 * 1e-6 / (d / 100) ** 2;
    return exactQ({ marks: 3, stem: `Two point charges of +${q1} μC and +${q2} μC are ${d} cm apart in air. Calculate the electrostatic force between them in N. (k = 8.99 × 10⁹ N m² C⁻²)`,
      answers: ansSF(F), scheme: M([['M1', 'F = kQ₁Q₂ / r²'], ['M1', 'Convert μC and cm to SI'], ['A1', `<strong>${sf(F)}</strong> N`]]) });
  }),
  T('PHYSICS', 'U4', 'capenergy', (r) => {
    const C = pick(r, [10, 22, 47, 100, 220, 470, 1000, 2200, 4700]), V = step(r, 1.5, 24, 0.5), W = 0.5 * C * 1e-6 * V * V * 1000;
    return exactQ({ marks: 2, stem: `A ${C} μF capacitor is charged to a potential difference of ${V} V. Calculate the energy stored, in mJ.`,
      answers: ansSF(W), scheme: M([['M1', `W = ½CV${sup(2)} = ½ × ${C} × 10⁻⁶ × ${V}${sup(2)}`], ['A1', `<strong>${sf(W)}</strong> mJ`]]) });
  }),
  T('PHYSICS', 'U4', 'rc', (r) => {
    const C = pick(r, [100, 220, 470, 1000, 2200]), Rk = pick(r, [1, 2.2, 4.7, 10, 22, 47]), V0 = ri(r, 3, 15), t = dp(C * 1e-6 * Rk * 1e3 * step(r, 0.3, 2.5, 0.1), 2), V = V0 * Math.exp(-t / (C * 1e-6 * Rk * 1e3));
    return exactQ({ marks: 4, stem: `A ${C} μF capacitor charged to ${V0} V discharges through a ${Rk} kΩ resistor. Calculate the potential difference across the capacitor after ${t} s.`,
      answers: ansSF(V), scheme: M([['M1', `RC = ${sf(C * 1e-6 * Rk * 1e3)} s`], ['M1', `V = V₀e${sup('−t/RC')}`], ['A1', `<strong>${sf(V)}</strong> V`]]) });
  }),
  T('PHYSICS', 'U4', 'bil', (r) => {
    const B = step(r, 0.02, 0.8, 0.01), I = step(r, 0.5, 12, 0.5), L = ri(r, 3, 60), th = pick(r, [90, 30, 45, 60]), F = B * I * L / 100 * Math.sin(th * DEG);
    return exactQ({ marks: 2, stem: `A wire of length ${L} cm carrying a current of ${I} A is placed in a uniform magnetic field of flux density ${B} T, at ${th}° to the field. Calculate the force on the wire in N.`,
      answers: ansSF(F), scheme: M([['M1', `F = BIl sin θ = ${B} × ${I} × ${L / 100} × sin ${th}°`], ['A1', `<strong>${sf(F)}</strong> N`]]) });
  }),
  T('PHYSICS', 'U4', 'radius', (r) => {
    const v = step(r, 0.5, 9, 0.1), B = step(r, 0.05, 1.2, 0.05), rr = mp * v * 1e6 / (B * e) * 100;
    return exactQ({ marks: 4, stem: `A proton travelling at ${v} × 10⁶ m s⁻¹ enters a uniform magnetic field of flux density ${B} T at right angles to the field. Calculate the radius of its circular path in cm. (mass of proton = 1.67 × 10⁻²⁷ kg)`,
      answers: ansSF(rr), scheme: M([['M1', 'Bqv = mv² / r'], ['M1', 'r = mv / (Bq)'], ['A1', `<strong>${sf(rr)}</strong> cm`]]) });
  }),
  T('PHYSICS', 'U4', 'faraday', (r) => {
    const N = ri(r, 50, 800), B = step(r, 0.05, 0.9, 0.05), A = ri(r, 4, 60), t = step(r, 0.05, 2, 0.05), emf = N * B * A * 1e-4 / t;
    return exactQ({ marks: 3, stem: `A coil of ${N} turns and area ${A} cm² is at right angles to a uniform magnetic field of ${B} T. The field is reduced uniformly to zero in ${t} s. Calculate the magnitude of the induced e.m.f. in V.`,
      answers: ansSF(emf), scheme: M([['M1', `ΔΦ = BA = ${B} × ${A} × 10⁻⁴`], ['M1', 'ε = NΔΦ / Δt'], ['A1', `<strong>${sf(emf)}</strong> V`]]) });
  }),
  contextRubric('PHYSICS', 'U4', 'alpha', 6, ['gold foil', 'a thin metal foil', 'gold leaf a few atoms thick'], (ctx) => ({
    stem: `In the alpha particle scattering experiment, alpha particles were fired at ${ctx}. Explain how the observations led to the nuclear model of the atom.`,
    criteria: [crit('B1', 'Most alpha particles passed straight through.', ['straight through', 'undeflected', 'most']), crit('B1', 'So the atom is mostly empty space.', ['empty space', 'mostly empty']), crit('B1', 'Some were deflected through large angles.', ['deflected', 'large angle', 'scattered']), crit('B1', 'So the nucleus is positively charged.', ['positive', 'repel']), crit('B1', 'Very few rebounded (> 90°).', ['rebound', 'back', 'very few']), crit('B1', 'So the mass is concentrated in a tiny nucleus.', ['concentrated', 'small', 'tiny', 'dense'])],
    scheme: 'Most undeflected ⇒ atom mostly empty space; some deflected ⇒ concentrated positive charge; very few back-scattered ⇒ most mass in a very small nucleus.'
  })),

  // ---------- WPH15 ----------
  T('PHYSICS', 'U5', 'shc', (r) => {
    const m = step(r, 0.1, 3, 0.05), cc = pick(r, [385, 450, 900, 2400, 4180, 130, 500]), dT = ri(r, 3, 60), E = m * cc * dT / 1000;
    return exactQ({ marks: 2, stem: `Calculate the energy, in kJ, required to raise the temperature of ${m} kg of a material of specific heat capacity ${cc} J kg⁻¹ K⁻¹ by ${dT} K.`,
      answers: ansSF(E), scheme: M([['M1', `ΔE = mcΔθ = ${m} × ${cc} × ${dT}`], ['A1', `<strong>${sf(E)}</strong> kJ`]]) });
  }),
  T('PHYSICS', 'U5', 'idealgas', (r) => {
    const p = ri(r, 80, 400), V = step(r, 0.5, 30, 0.5), T = ri(r, -20, 150), n = p * 1e3 * V * 1e-3 / (R * (T + 273));
    return exactQ({ marks: 3, stem: `A container of volume ${V} dm³ holds an ideal gas at a pressure of ${p} kPa and a temperature of ${T} °C. Calculate the number of moles of gas present.`,
      answers: ansSF(n), scheme: M([['M1', `T = ${T + 273} K, V = ${V} × 10⁻³ m³`], ['M1', 'n = pV / RT'], ['A1', `<strong>${sf(n)}</strong> mol`]]) });
  }),
  T('PHYSICS', 'U5', 'meanke', (r) => {
    const T = ri(r, 150, 900), E = 1.5 * kB * T / 1e-21;
    return exactQ({ marks: 2, stem: `Calculate the mean kinetic energy of a molecule of an ideal gas at ${T} K. Give your answer in units of 10⁻²¹ J.`,
      answers: ansSF(E), scheme: M([['M1', `½m⟨c²⟩ = 3/2 kT = 1.5 × 1.38 × 10⁻²³ × ${T}`], ['A1', `<strong>${sf(E)}</strong> × 10⁻²¹ J`]]) });
  }),
  T('PHYSICS', 'U5', 'decay', (r) => {
    const th = ri(r, 2, 60), t = ri(r, 1, 150), unit = pick(r, ['minutes', 'hours', 'days', 'years']), pc = 100 * Math.pow(0.5, t / th);
    return exactQ({ marks: 3, stem: `A radioactive isotope has a half-life of ${th} ${unit}. Calculate the percentage of the original nuclei remaining after ${t} ${unit}.`,
      answers: ansSF(pc), scheme: M([['M1', `λ = ln 2 / ${th}`], ['M1', `N/N₀ = e${sup('−λt')}`], ['A1', `<strong>${sf(pc)}</strong>%`]]) });
  }),
  T('PHYSICS', 'U5', 'shm', (r) => {
    const m = step(r, 0.05, 2, 0.05), kk = ri(r, 5, 200), T = 2 * Math.PI * Math.sqrt(m / kk);
    return exactQ({ marks: 2, stem: `A mass of ${m} kg oscillates on a spring of stiffness ${kk} N m⁻¹. Calculate the period of oscillation in s.`,
      answers: ansSF(T), scheme: M([['M1', `T = 2π√(m/k) = 2π√(${m}/${kk})`], ['A1', `<strong>${sf(T)}</strong> s`]]) });
  }),
  T('PHYSICS', 'U5', 'vmax', (r) => {
    const f = step(r, 0.2, 8, 0.1), A = ri(r, 1, 25), v = 2 * Math.PI * f * A / 100;
    return exactQ({ marks: 3, stem: `A body performs simple harmonic motion with frequency ${f} Hz and amplitude ${A} cm. Calculate its maximum speed in m s⁻¹.`,
      answers: ansSF(v), scheme: M([['M1', `ω = 2πf = ${sf(2 * Math.PI * f)} rad s⁻¹`], ['M1', `v${sub('max')} = ωA`], ['A1', `<strong>${sf(v)}</strong> m s⁻¹`]]) });
  }),
  T('PHYSICS', 'U5', 'wien', (r) => {
    const T = ri(r, 2500, 30000), lam = 2.898e-3 / T * 1e9;
    return exactQ({ marks: 2, stem: `A star has a surface temperature of ${T} K. Calculate the wavelength, in nm, at which it emits radiation of maximum intensity. (Wien's constant = 2.898 × 10⁻³ m K)`,
      answers: ansSF(lam), scheme: M([['M1', `λ${sub('max')} = 2.898 × 10⁻³ / ${T}`], ['A1', `<strong>${sf(lam)}</strong> nm`]]) });
  }),
  T('PHYSICS', 'U5', 'redshift', (r) => {
    const lam = pick(r, [393.4, 396.8, 486.1, 656.3, 434.0]), dl = step(r, 0.5, 40, 0.1), v = dl / lam * c / 1000;
    return exactQ({ marks: 3, stem: `A spectral line with a laboratory wavelength of ${lam} nm is observed at ${dp(lam + dl, 1)} nm in the spectrum of a distant galaxy. Calculate the recession speed of the galaxy in km s⁻¹.`,
      answers: ansSF(v), scheme: M([['M1', `z = Δλ/λ = ${dl}/${lam}`], ['M1', 'v = zc'], ['A1', `<strong>${sf(v)}</strong> km s⁻¹`]]) });
  }),
  T('PHYSICS', 'U5', 'stefan', (r) => {
    const T = ri(r, 3000, 12000), Rs = step(r, 0.3, 8, 0.1), L = 5.67e-8 * 4 * Math.PI * (Rs * 6.96e8) ** 2 * T ** 4 / 3.83e26;
    return exactQ({ marks: 4, stem: `A star has radius ${Rs} times the radius of the Sun and surface temperature ${T} K. Calculate its luminosity as a multiple of the Sun's luminosity. (σ = 5.67 × 10⁻⁸ W m⁻² K⁻⁴, radius of Sun = 6.96 × 10⁸ m, luminosity of Sun = 3.83 × 10²⁶ W)`,
      answers: ansSF(L), scheme: M([['M1', 'L = σAT⁴ with A = 4πr²'], ['M1', 'Divide by 3.83 × 10²⁶ W'], ['A1', `<strong>${sf(L)}</strong>`]]) });
  }),
  contextRubric('PHYSICS', 'U5', 'resonance', 4, ['a footbridge as people walk across it', 'a car panel at a particular engine speed', 'a wine glass exposed to a loud note', 'a building during an earthquake', 'a washing machine during its spin cycle'], (ctx) => ({
    stem: `Explain why large-amplitude oscillations may occur in ${ctx}, and how they can be reduced.`,
    criteria: [crit('B1', 'Driving (forcing) frequency equals natural frequency.', ['natural frequency', 'driving frequency', 'forcing frequency', 'equal']), crit('B1', 'Resonance occurs.', ['resonance', 'resonat']), crit('B1', 'Maximum energy transfer / amplitude increases.', ['energy transfer', 'maximum', 'amplitude']), crit('B1', 'Damping reduces amplitude.', ['damp', 'dampers', 'absorb'])],
    scheme: 'When the driving frequency matches the natural frequency, resonance gives maximum energy transfer and large amplitude; damping dissipates energy and reduces the amplitude.'
  })),

  // ---------- WPH16 (Practical II) ----------
  T('PHYSICS', 'U6', 'loglog', (r) => {
    const n = pick(r, [0.5, 1.5, 2, -1, -2, 3]), x1 = step(r, 0.2, 1, 0.05), x2 = dp(x1 + step(r, 0.8, 2.5, 0.05), 2), cc = step(r, -1, 2, 0.05), y1 = dp(n * x1 + cc, 2), y2 = dp(n * x2 + cc, 2), grad = (y2 - y1) / (x2 - x1);
    return exactQ({ marks: 3, stem: `A student suspects that y = ax${sup('n')}. A graph of ln y against ln x is a straight line passing through (${x1}, ${y1}) and (${x2}, ${y2}). Determine the value of n.`,
      answers: ansSF(grad), scheme: M([['M1', 'ln y = n ln x + ln a, so n = gradient'], ['M1', `n = (${y2} − ${y1}) / (${x2} − ${x1})`], ['A1', `n = <strong>${sf(grad)}</strong>`]]) });
  }),
  T('PHYSICS', 'U6', 'pcdiff', (r) => {
    const [q, acc] = pick(r, [['g', 9.81], ['the speed of sound in air', 340], ['the specific heat capacity of water', 4180], ['the Young modulus of copper (GPa)', 130], ['the resistivity of constantan (× 10⁻⁷ Ω m)', 4.9]]), val = sf(acc * (1 + (r() * 0.16 - 0.08)), 3), pd = Math.abs(val - acc) / acc * 100;
    return exactQ({ marks: 2, stem: `A student obtains a value of ${val} for ${q}. The accepted value is ${acc}. Calculate the percentage difference.`,
      answers: ansSF(pd), scheme: M([['M1', `|${val} − ${acc}| / ${acc} × 100`], ['A1', `<strong>${sf(pd)}</strong>%`]]) });
  }),
  T('PHYSICS', 'U6', 'combunc', (r) => {
    const m = step(r, 20, 300, 0.1), um = 0.1, L = step(r, 2, 6, 0.01), uL = 0.01, pc = um / m * 100 + 3 * uL / L * 100;
    return exactQ({ marks: 3, stem: `A cube has mass (${m} ± ${um}) g and side length (${L} ± ${uL}) cm. Calculate the percentage uncertainty in its density.`,
      answers: ansSF(pc), scheme: M([['M1', `%U(m) = ${sf(um / m * 100)}%`], ['M1', `%U(V) = 3 × ${sf(uL / L * 100)}%`], ['A1', `Total = <strong>${sf(pc)}</strong>%`]]) });
  }),
  contextRubric('PHYSICS', 'U6', 'plan', 8, ['how the period of a simple pendulum depends on its length, to determine g', 'how the activity of a radioactive source varies with distance (inverse square law for gamma)', 'how the time constant of an RC circuit depends on resistance', 'how the frequency of the first harmonic of a string depends on tension', 'the relationship between pressure and temperature for a fixed mass of gas', 'the damping of a mass-spring system by a card'], (ctx) => ({
    stem: `Plan an experiment to investigate ${ctx}. Your plan should include the variables, how measurements are made, how the data are analysed, and safety.`,
    criteria: [crit('B1', 'Identifies independent and dependent variables.', ['independent', 'dependent']), crit('B1', 'Identifies control variable(s).', ['control', 'constant', 'kept the same']), crit('B1', 'Correct apparatus with resolution.', ['stopwatch', 'metre rule', 'datalogger', 'counter', 'thermometer', 'micrometer', 'pressure gauge']), crit('B1', 'Repeats and averages; reduces uncertainty (e.g. timing multiple oscillations).', ['repeat', 'mean', 'multiple', '10 oscillations', 'average']), crit('B1', 'Suitable linearising graph.', ['graph', 'log', 'ln', 'straight line', 'gradient']), crit('B1', 'Explains how the result is obtained from the graph.', ['gradient', 'intercept']), crit('B1', 'Identifies an anomaly / systematic error treatment.', ['anomal', 'systematic', 'zero error', 'background']), crit('B1', 'Relevant safety precaution.', ['safety', 'goggles', 'tongs', 'clamp', 'risk'])],
    scheme: 'Clearly stated IV/DV/CVs; apparatus with suitable resolution; repeats and techniques to reduce uncertainty; linearised graph with the quantity from gradient/intercept; treatment of anomalies; specific safety.'
  }))
];

const MOLAR = [['sodium chloride, NaCl', 58.5], ['calcium carbonate, CaCO₃', 100.1], ['magnesium oxide, MgO', 40.3], ['sodium hydroxide, NaOH', 40.0], ['copper(II) sulfate, CuSO₄', 159.6], ['glucose, C₆H₁₂O₆', 180.0], ['potassium manganate(VII), KMnO₄', 158.0], ['sodium carbonate, Na₂CO₃', 106.0], ['ammonium nitrate, NH₄NO₃', 80.0], ['ethanoic acid, CH₃COOH', 60.0]];
const GASES = [['carbon dioxide, CO₂', 44.0], ['oxygen, O₂', 32.0], ['methane, CH₄', 16.0], ['ammonia, NH₃', 17.0], ['nitrogen, N₂', 28.0], ['sulfur dioxide, SO₂', 64.1], ['chlorine, Cl₂', 71.0]];
const ELECTRODES = [['Mg²⁺(aq) + 2e⁻ ⇌ Mg(s)', -2.37], ['Zn²⁺(aq) + 2e⁻ ⇌ Zn(s)', -0.76], ['Fe²⁺(aq) + 2e⁻ ⇌ Fe(s)', -0.44], ['Ni²⁺(aq) + 2e⁻ ⇌ Ni(s)', -0.25], ['Pb²⁺(aq) + 2e⁻ ⇌ Pb(s)', -0.13], ['Cu²⁺(aq) + 2e⁻ ⇌ Cu(s)', 0.34], ['I₂(aq) + 2e⁻ ⇌ 2I⁻(aq)', 0.54], ['Fe³⁺(aq) + e⁻ ⇌ Fe²⁺(aq)', 0.77], ['Ag⁺(aq) + e⁻ ⇌ Ag(s)', 0.80], ['Br₂(aq) + 2e⁻ ⇌ 2Br⁻(aq)', 1.09], ['Cl₂(aq) + 2e⁻ ⇌ 2Cl⁻(aq)', 1.36]];

const CHEMISTRY = [
  // ---------- WCH11 ----------
  T('CHEMISTRY', 'U1', 'moles', (r) => {
    const [name, Mr] = pick(r, MOLAR), m = step(r, 0.5, 50, 0.05), n = m / Mr;
    return exactQ({ marks: 2, stem: `Calculate the amount, in mol, of ${name} in ${m} g. (M${sub('r')} = ${Mr})`,
      answers: ansSF(n), scheme: M([['M1', `n = m / M = ${m} / ${Mr}`], ['A1', `<strong>${sf(n)}</strong> mol`]]) });
  }),
  T('CHEMISTRY', 'U1', 'conc', (r) => {
    const [name, Mr] = pick(r, MOLAR), m = step(r, 0.5, 20, 0.05), V = pick(r, [100, 250, 500, 1000]), cc = m / Mr / (V / 1000);
    return exactQ({ marks: 3, stem: `${m} g of ${name} (M${sub('r')} = ${Mr}) is dissolved in water and made up to ${V} cm³ of solution. Calculate the concentration of the solution in mol dm⁻³.`,
      answers: ansSF(cc), scheme: M([['M1', `n = ${m} / ${Mr} = ${sf(n4(m / Mr))} mol`], ['M1', `c = n / (${V}/1000)`], ['A1', `<strong>${sf(cc)}</strong> mol dm⁻³`]]) });
  }),
  T('CHEMISTRY', 'U1', 'gasvol', (r) => {
    const [name, Mr] = pick(r, GASES), m = step(r, 0.2, 30, 0.1), V = m / Mr * 24.0;
    return exactQ({ marks: 2, stem: `Calculate the volume, in dm³, occupied by ${m} g of ${name} at room temperature and pressure. (Molar volume = 24.0 dm³ mol⁻¹, M${sub('r')} = ${Mr})`,
      answers: ansSF(V), scheme: M([['M1', `n = ${m} / ${Mr}`], ['A1', `V = n × 24.0 = <strong>${sf(V)}</strong> dm³`]]) });
  }),
  T('CHEMISTRY', 'U1', 'yield', (r) => {
    const m = step(r, 2, 50, 0.5), theo = m / 100.1 * 56.1, act = dp(theo * (0.55 + r() * 0.4), 2), y = act / theo * 100;
    return exactQ({ marks: 4, stem: `${m} g of calcium carbonate is heated strongly: CaCO₃ → CaO + CO₂. ${act} g of calcium oxide is obtained. Calculate the percentage yield. (M${sub('r')}: CaCO₃ = 100.1, CaO = 56.1)`,
      answers: ansSF(y), scheme: M([['M1', `n(CaCO₃) = ${m} / 100.1`], ['M1', `Theoretical mass CaO = ${sf(theo)} g`], ['A1', `Yield = <strong>${sf(y)}</strong>%`]]) });
  }),
  T('CHEMISTRY', 'U1', 'atomecon', (r) => {
    const [eq, want, total] = pick(r, [['C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂ (desired product: ethanol)', 92.0, 180.0], ['CaCO₃ → CaO + CO₂ (desired product: calcium oxide)', 56.1, 100.1], ['C₂H₄ + H₂O → C₂H₅OH (desired product: ethanol)', 46.0, 46.0], ['C₂H₅Br + NaOH → C₂H₅OH + NaBr (desired product: ethanol)', 46.0, 148.9], ['Fe₂O₃ + 3CO → 2Fe + 3CO₂ (desired product: iron)', 111.6, 243.7], ['2NaCl + 2H₂O → 2NaOH + Cl₂ + H₂ (desired product: sodium hydroxide)', 80.0, 153.0]]);
    const ae = want / total * 100;
    return exactQ({ marks: 2, stem: `Calculate the atom economy for the reaction ${eq}. Total M${sub('r')} of reactants = ${total}; M${sub('r')} of desired product(s) = ${want}.`,
      answers: ansSF(ae), scheme: M([['M1', `(${want} / ${total}) × 100`], ['A1', `<strong>${sf(ae)}</strong>%`]]) });
  }, { variants: 6 }),
  contextRubric('CHEMISTRY', 'U1', 'ie', 4, ['from sodium to argon across Period 3', 'down Group 1 from lithium to caesium', 'between magnesium and aluminium', 'between phosphorus and sulfur', 'down Group 2 from beryllium to barium'], (ctx) => ({
    stem: `Explain the trend or difference in first ionisation energy ${ctx}.`,
    criteria: [crit('B1', 'Refers to nuclear charge / number of protons.', ['nuclear charge', 'protons']), crit('B1', 'Refers to distance / shells / orbital energy.', ['shell', 'distance', 'radius', 'orbital', 'sub-shell', 'subshell']), crit('B1', 'Refers to shielding.', ['shield']), crit('B1', 'Refers to electron pairing repulsion or attraction to nucleus.', ['repulsion', 'paired', 'attraction'])],
    scheme: 'Answer should link nuclear charge, shielding, distance from the nucleus (and sub-shell / spin-pair repulsion where relevant) to the attraction for the outer electron.'
  })),
  contextRubric('CHEMISTRY', 'U1', 'bonding', 4, ['sodium chloride has a high melting temperature', 'diamond is very hard and does not conduct electricity', 'graphite conducts electricity', 'magnesium has a higher melting temperature than sodium', 'iodine sublimes at a low temperature', 'silicon dioxide has a very high melting temperature'], (ctx) => ({
    stem: `In terms of structure and bonding, explain why ${ctx}.`,
    criteria: [crit('B1', 'Identifies the structure (giant ionic/covalent/metallic or simple molecular).', ['giant', 'lattice', 'simple molecular', 'molecular', 'metallic']), crit('B1', 'Identifies the type of bonds/forces.', ['ionic', 'covalent', 'electrostatic', 'london', 'delocalised']), crit('B1', 'Relates strength/number of bonds to energy needed.', ['strong', 'weak', 'energy', 'many']), crit('B1', 'Links to the property (mobile charge / overcome).', ['overcome', 'mobile', 'free', 'charge carriers'])],
    scheme: 'Name the structure, the bonding/forces involved, their strength and how they explain the property.'
  })),

  // ---------- WCH12 ----------
  T('CHEMISTRY', 'U2', 'enthalpy', (r) => {
    const m = ri(r, 50, 250), dT = step(r, 5, 45, 0.5), mf = step(r, 0.2, 2, 0.05), [fuel, Mr] = pick(r, [['ethanol', 46.0], ['methanol', 32.0], ['propan-1-ol', 60.0], ['butan-1-ol', 74.0]]);
    const dH = -(m * 4.18 * dT / 1000) / (mf / Mr);
    return exactQ({ marks: 4, stem: `Burning ${mf} g of ${fuel} (M${sub('r')} = ${Mr}) raised the temperature of ${m} g of water by ${dT} °C. Calculate the enthalpy change of combustion of ${fuel} in kJ mol⁻¹. (c = 4.18 J g⁻¹ °C⁻¹)`,
      answers: ansSF(dH), scheme: M([['M1', `Q = mcΔT = ${m} × 4.18 × ${dT} = ${sf(m * 4.18 * dT)} J`], ['M1', `n = ${mf} / ${Mr}`], ['A1', `ΔH = <strong>${sf(dH)}</strong> kJ mol⁻¹ (negative sign required)`]]) });
  }),
  T('CHEMISTRY', 'U2', 'titrate', (r) => {
    const cb = step(r, 0.05, 0.5, 0.005), Vb = step(r, 15, 35, 0.05), Va = 25.0, diprotic = r() < 0.4, ca = cb * Vb / (diprotic ? 2 : 1) / Va;
    return exactQ({ marks: 3, stem: `${Va} cm³ of ${diprotic ? 'sulfuric acid, H₂SO₄' : 'hydrochloric acid, HCl'} was neutralised by ${Vb} cm³ of ${cb} mol dm⁻³ sodium hydroxide solution. Calculate the concentration of the acid in mol dm⁻³.`,
      answers: ansSF(ca), scheme: M([['M1', `n(NaOH) = ${cb} × ${Vb}/1000`], ['M1', `Ratio acid : NaOH = 1 : ${diprotic ? 2 : 1}`], ['A1', `<strong>${sf(ca)}</strong> mol dm⁻³`]]) });
  }),
  T('CHEMISTRY', 'U2', 'bonds', (r) => {
    const set = pick(r, [
      ['CH₄ + 2O₂ → CO₂ + 2H₂O', '4(C–H) + 2(O=O)', '2(C=O) + 4(O–H)', 4 * 413 + 2 * 498, 2 * 805 + 4 * 464],
      ['H₂ + Cl₂ → 2HCl', '(H–H) + (Cl–Cl)', '2(H–Cl)', 436 + 243, 2 * 432],
      ['C₂H₄ + H₂ → C₂H₆', '(C=C) + 4(C–H) + (H–H)', '(C–C) + 6(C–H)', 612 + 4 * 413 + 436, 347 + 6 * 413],
      ['N₂ + 3H₂ → 2NH₃', '(N≡N) + 3(H–H)', '6(N–H)', 945 + 3 * 436, 6 * 391],
      ['2H₂ + O₂ → 2H₂O', '2(H–H) + (O=O)', '4(O–H)', 2 * 436 + 498, 4 * 464]
    ]);
    const dH = set[3] - set[4];
    return exactQ({ marks: 3, stem: `Use mean bond enthalpies (kJ mol⁻¹: C–H 413, C–C 347, C=C 612, O=O 498, C=O 805, O–H 464, H–H 436, Cl–Cl 243, H–Cl 432, N≡N 945, N–H 391) to calculate ΔH for ${set[0]} in kJ mol⁻¹.`,
      answers: ansInt(dH), scheme: M([['M1', `Bonds broken: ${set[1]} = ${set[3]}`], ['M1', `Bonds made: ${set[2]} = ${set[4]}`], ['A1', `ΔH = <strong>${dH}</strong> kJ mol⁻¹`]]) });
  }, { variants: 5 }),
  contextRubric('CHEMISTRY', 'U2', 'group', 4, ['the reactivity of Group 2 metals with water increases down the group', 'the thermal stability of Group 2 carbonates increases down the group', 'the solubility of Group 2 hydroxides increases down the group', 'chlorine displaces bromide ions but iodine does not', 'the boiling temperatures of the halogens increase down the group', 'hydrogen iodide is a stronger reducing agent than hydrogen chloride'], (ctx) => ({
    stem: `Explain why ${ctx}.`,
    criteria: [crit('B1', 'Refers to ion/atomic radius or number of shells.', ['radius', 'shells', 'size', 'larger']), crit('B1', 'Refers to shielding or attraction to nucleus / polarisation / London forces.', ['shield', 'attraction', 'polaris', 'london', 'electrons']), crit('B1', 'Refers to energy needed or bond strength.', ['energy', 'ionisation', 'bond', 'weaker', 'stronger']), crit('B1', 'Links to the stated trend.', ['therefore', 'so', 'more reactive', 'less', 'more'])],
    scheme: 'Link atomic/ionic size and shielding to attraction, polarisation, intermolecular forces or bond strength, then to the observed trend.'
  })),

  // ---------- WCH13 (Practical I) ----------
  T('CHEMISTRY', 'U3', 'concordant', (r) => {
    const base = step(r, 18, 30, 0.05), t1 = dp(base + step(r, 0.4, 1.2, 0.05), 2), t2 = dp(base, 2), t3 = dp(base + pick(r, [0.05, 0.1, -0.05]), 2), mean = (t2 + t3) / 2;
    return exactQ({ marks: 2, stem: `A student records titres of ${t1.toFixed(2)} cm³ (rough), ${t2.toFixed(2)} cm³ and ${t3.toFixed(2)} cm³. Calculate the mean titre using concordant results.`,
      answers: [String(dp(mean, 2)), String(dp(mean, 3))], scheme: M([['M1', 'Ignore rough; use titres within 0.10 cm³'], ['A1', `Mean = <strong>${dp(mean, 2)}</strong> cm³`]]) });
  }),
  T('CHEMISTRY', 'U3', 'burette', (r) => {
    const t = step(r, 10, 40, 0.05), pc = 2 * 0.05 / t * 100;
    return exactQ({ marks: 2, stem: `A burette has an uncertainty of ±0.05 cm³ for each reading. Calculate the percentage uncertainty in a titre of ${t.toFixed(2)} cm³.`,
      answers: ansSF(pc), scheme: M([['M1', 'Two readings: 2 × 0.05 = 0.10 cm³'], ['A1', `(0.10 / ${t.toFixed(2)}) × 100 = <strong>${sf(pc)}</strong>%`]]) });
  }),
  contextRubric('CHEMISTRY', 'U3', 'procedure', 6, ['prepare a standard solution of sodium carbonate', 'carry out an acid–base titration to find the concentration of hydrochloric acid', 'prepare a sample of 1-bromobutane by heating under reflux', 'determine the enthalpy change of neutralisation', 'carry out flame tests to identify metal ions', 'test for the presence of a halide ion in solution'], (ctx) => ({
    stem: `Describe how a student would ${ctx}, including safety precautions.`,
    criteria: [crit('B1', 'Correct apparatus named.', ['burette', 'pipette', 'volumetric flask', 'condenser', 'polystyrene cup', 'nichrome', 'thermometer', 'balance']), crit('B1', 'Correct sequence of steps.', ['then', 'add', 'heat', 'record', 'swirl', 'dissolve']), crit('B1', 'Technique to improve accuracy.', ['rinse', 'dropwise', 'meniscus', 'repeat', 'concordant', 'lid', 'distilled']), crit('B1', 'Correct observation or end point.', ['colour', 'precipitate', 'end point', 'indicator', 'maximum']), crit('B1', 'Calculation or use of results described.', ['calculate', 'mean', 'moles', 'concentration']), crit('B1', 'Relevant hazard and precaution.', ['goggles', 'fume cupboard', 'gloves', 'flammable', 'corrosive', 'irritant'])],
    scheme: 'Correct apparatus; logical steps; accuracy techniques (rinsing, dropwise near end point, concordant titres); observations; how results are processed; specific hazards and precautions.'
  })),

  // ---------- WCH14 ----------
  T('CHEMISTRY', 'U4', 'phstrong', (r) => {
    const base = r() < 0.5, conc = sf(step(r, 0.001, 0.9, 0.001), 2), pH = base ? 14 + Math.log10(conc) : -Math.log10(conc);
    return exactQ({ marks: 2, stem: `Calculate the pH of ${conc} mol dm⁻³ ${base ? 'sodium hydroxide solution at 298 K (K${w} = 1.00 × 10⁻¹⁴ mol² dm⁻⁶)'.replace('${w}', '<sub>w</sub>') : 'hydrochloric acid'}.`,
      answers: [String(dp(pH, 2)), String(dp(pH, 1))], scheme: M([['M1', base ? `[H⁺] = K${sub('w')} / ${conc}` : `[H⁺] = ${conc}`], ['A1', `pH = <strong>${dp(pH, 2)}</strong>`]]) });
  }),
  T('CHEMISTRY', 'U4', 'phweak', (r) => {
    const [acid, Ka] = pick(r, [['ethanoic acid', 1.74e-5], ['methanoic acid', 1.78e-4], ['propanoic acid', 1.35e-5], ['benzoic acid', 6.31e-5], ['chloroethanoic acid', 1.38e-3]]), conc = step(r, 0.01, 1, 0.01), pH = -Math.log10(Math.sqrt(Ka * conc));
    return exactQ({ marks: 3, stem: `Calculate the pH of a ${conc} mol dm⁻³ solution of ${acid} (K${sub('a')} = ${Ka.toExponential(2).replace('e', ' × 10^').replace(/\^(-?\d+)/, (m0, p) => `<sup>${p}</sup>`)} mol dm⁻³).`,
      answers: [String(dp(pH, 2)), String(dp(pH, 1))], scheme: M([['M1', `[H⁺] = √(K${sub('a')} × ${conc})`], ['M1', 'Assume [HA] ≈ initial concentration'], ['A1', `pH = <strong>${dp(pH, 2)}</strong>`]]) });
  }),
  T('CHEMISTRY', 'U4', 'kc', (r) => {
    const a = step(r, 0.05, 0.8, 0.01), b = step(r, 0.05, 0.8, 0.01), hi = step(r, 0.2, 2.5, 0.01), Kc = hi * hi / (a * b);
    return exactQ({ marks: 3, stem: `For H₂(g) + I₂(g) ⇌ 2HI(g), the equilibrium concentrations are [H₂] = ${a} mol dm⁻³, [I₂] = ${b} mol dm⁻³ and [HI] = ${hi} mol dm⁻³. Calculate K${sub('c')}.`,
      answers: ansSF(Kc), scheme: M([['M1', `K${sub('c')} = [HI]² / ([H₂][I₂])`], ['A1', `<strong>${sf(Kc)}</strong> (no units)`]]) });
  }),
  T('CHEMISTRY', 'U4', 'kp', (r) => {
    const p1 = step(r, 5, 150, 0.5), p2 = step(r, 5, 150, 0.5), Kp = p2 * p2 / p1;
    return exactQ({ marks: 3, stem: `For N₂O₄(g) ⇌ 2NO₂(g), at equilibrium the partial pressure of N₂O₄ is ${p1} kPa and of NO₂ is ${p2} kPa. Calculate K${sub('p')} in kPa.`,
      answers: ansSF(Kp), scheme: M([['M1', `K${sub('p')} = p(NO₂)² / p(N₂O₄)`], ['A1', `<strong>${sf(Kp)}</strong> kPa`]]) });
  }),
  T('CHEMISTRY', 'U4', 'order', (r) => {
    const m = ri(r, 0, 2), n = ri(r, 1, 2), fa = pick(r, [2, 3]), fb = pick(r, [2, 3, 0.5]), f = fa ** m * fb ** n;
    return exactQ({ marks: 2, stem: `The rate equation for a reaction is rate = k[A]${sup(m)}[B]${sup(n)}. By what factor does the rate change when [A] is multiplied by ${fa} and [B] is multiplied by ${fb}?`,
      answers: ansSF(f), scheme: M([['M1', `${fa}${sup(m)} × ${fb}${sup(n)}`], ['A1', `<strong>${sf(f)}</strong>`]]) });
  }),
  T('CHEMISTRY', 'U4', 'halflife', (r) => {
    const t = ri(r, 20, 600), kk = Math.LN2 / t * 1000;
    return exactQ({ marks: 2, stem: `A first-order reaction has a half-life of ${t} s. Calculate the rate constant, giving your answer in units of 10⁻³ s⁻¹.`,
      answers: ansSF(kk), scheme: M([['M1', `k = ln 2 / t${sub('½')} = 0.693 / ${t}`], ['A1', `<strong>${sf(kk)}</strong> × 10⁻³ s⁻¹`]]) });
  }),
  contextRubric('CHEMISTRY', 'U4', 'lechatelier', 6, ['increasing the pressure on N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔH = −92 kJ mol⁻¹', 'increasing the temperature of 2SO₂(g) + O₂(g) ⇌ 2SO₃(g), ΔH = −197 kJ mol⁻¹', 'adding a catalyst to CO(g) + 2H₂(g) ⇌ CH₃OH(g)', 'increasing the temperature of N₂O₄(g) ⇌ 2NO₂(g), ΔH = +58 kJ mol⁻¹', 'removing ethyl ethanoate from an esterification equilibrium'], (ctx) => ({
    stem: `Discuss the effect on the position of equilibrium, the value of the equilibrium constant, and the rate of reaction of ${ctx}.`,
    criteria: [crit('B1', 'Correct direction of shift.', ['shift', 'right', 'left', 'forward', 'backward', 'no change']), crit('B1', 'Justified by moles of gas or ΔH sign.', ['moles of gas', 'fewer', 'exothermic', 'endothermic']), crit('B1', 'States whether K changes (only temperature changes K).', ['k', 'constant', 'only temperature', 'unchanged']), crit('B1', 'Effect on rate explained.', ['rate', 'faster', 'collisions', 'activation energy']), crit('B1', 'Uses collision theory / Maxwell–Boltzmann.', ['collision', 'maxwell', 'boltzmann', 'energy']), crit('B1', 'Industrial compromise or yield comment.', ['compromise', 'yield', 'cost'])],
    scheme: 'Shift predicted from Le Chatelier with justification; K changes only with temperature; rate explained via collision theory; comment on compromise conditions.'
  })),

  // ---------- WCH15 ----------
  T('CHEMISTRY', 'U5', 'ecell', (r) => {
    const i = ri(r, 0, ELECTRODES.length - 1); let j = ri(r, 0, ELECTRODES.length - 1); if (j === i) j = (i + 3) % ELECTRODES.length;
    const [a, b] = [ELECTRODES[i], ELECTRODES[j]], E = dp(Math.abs(a[1] - b[1]), 2);
    return exactQ({ marks: 2, stem: `Use the standard electrode potentials ${a[0]}, E° = ${a[1].toFixed(2)} V and ${b[0]}, E° = ${b[1].toFixed(2)} V to calculate the standard e.m.f. of a cell made from these two half-cells.`,
      answers: [String(E)], scheme: M([['M1', 'E°cell = E°(more positive) − E°(less positive)'], ['A1', `<strong>${E.toFixed(2)}</strong> V`]]) });
  }),
  T('CHEMISTRY', 'U5', 'gibbs', (r) => {
    const n = ri(r, 1, 6), E = step(r, 0.1, 2.5, 0.01), G = -n * 96500 * E / 1000;
    return exactQ({ marks: 2, stem: `A cell reaction involves the transfer of ${n} mol of electrons and has E°cell = ${E.toFixed(2)} V. Calculate ΔG° in kJ mol⁻¹. (F = 96 500 C mol⁻¹)`,
      answers: ansSF(G), scheme: M([['M1', `ΔG° = −nFE° = −${n} × 96 500 × ${E.toFixed(2)}`], ['A1', `<strong>${sf(G)}</strong> kJ mol⁻¹`]]) });
  }),
  T('CHEMISTRY', 'U5', 'stotal', (r) => {
    const Ssys = ri(r, -250, 250), dH = ri(r, -300, 200), T = pick(r, [298, 373, 500, 1000]), St = Ssys - dH * 1000 / T;
    return exactQ({ marks: 3, stem: `For a reaction at ${T} K, ΔS${sub('system')} = ${Ssys} J K⁻¹ mol⁻¹ and ΔH = ${dH} kJ mol⁻¹. Calculate ΔS${sub('total')} in J K⁻¹ mol⁻¹.`,
      answers: ansSF(St), scheme: M([['M1', `ΔS${sub('surr')} = −ΔH/T = ${sf(-dH * 1000 / T)}`], ['A1', `ΔS${sub('total')} = <strong>${sf(St)}</strong> J K⁻¹ mol⁻¹`]]) });
  }),
  T('CHEMISTRY', 'U5', 'redox', (r) => {
    const cm = step(r, 0.01, 0.05, 0.001), V = step(r, 12, 30, 0.05), n = cm * V / 1000 * 5, conc = n / 0.025;
    return exactQ({ marks: 4, stem: `25.0 cm³ of an acidified solution of iron(II) ions reacted with ${V.toFixed(2)} cm³ of ${cm} mol dm⁻³ KMnO₄. MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺. Calculate the concentration of Fe²⁺ in mol dm⁻³.`,
      answers: ansSF(conc), scheme: M([['M1', `n(MnO₄⁻) = ${cm} × ${V.toFixed(2)}/1000`], ['M1', 'n(Fe²⁺) = 5 × n(MnO₄⁻)'], ['A1', `<strong>${sf(conc)}</strong> mol dm⁻³`]]) });
  }),
  contextRubric('CHEMISTRY', 'U5', 'colour', 6, ['[Cu(H₂O)₆]²⁺', '[Fe(H₂O)₆]³⁺', '[Co(H₂O)₆]²⁺', '[Cr(H₂O)₆]³⁺', '[Ni(H₂O)₆]²⁺', '[CuCl₄]²⁻'], (ctx) => ({
    stem: `Explain why the complex ion ${ctx} is coloured, and why changing the ligand can change its colour.`,
    criteria: [crit('B1', 'd-orbitals split by ligands.', ['split', 'd orbital', 'd-orbital', 'd sub-shell']), crit('B1', 'Partially filled d sub-shell.', ['partially', 'incomplete', 'unpaired']), crit('B1', 'Electrons absorb energy / visible light and are promoted.', ['absorb', 'promot', 'excite']), crit('B1', 'ΔE = hf; complementary colour transmitted/reflected.', ['complement', 'transmit', 'reflect', 'hf']), crit('B1', 'Different ligand changes size of splitting.', ['different ligand', 'splitting', 'energy gap']), crit('B1', 'So a different frequency is absorbed.', ['frequency', 'wavelength'])],
    scheme: 'Ligands split the d-orbitals; electrons in a partially filled d sub-shell absorb visible light (ΔE = hf); complementary colour seen; a different ligand changes ΔE and the frequency absorbed.'
  })),

  // ---------- WCH16 (Practical II) ----------
  T('CHEMISTRY', 'U6', 'pcerror', (r) => {
    const acc = pick(r, [-57.1, -1367, -726, -2021, -890]), exp = sf(acc * (0.6 + r() * 0.35), 3), pe = Math.abs(exp - acc) / Math.abs(acc) * 100;
    return exactQ({ marks: 2, stem: `A student's experimental enthalpy change was ${exp} kJ mol⁻¹. The data book value is ${acc} kJ mol⁻¹. Calculate the percentage error.`,
      answers: ansSF(pe), scheme: M([['M1', `|${exp} − (${acc})| / ${Math.abs(acc)} × 100`], ['A1', `<strong>${sf(pe)}</strong>%`]]) });
  }),
  T('CHEMISTRY', 'U6', 'organicyield', (r) => {
    const m = step(r, 2, 15, 0.1), [rx, M1, M2] = pick(r, [['benzoic acid (M 122.0) to methyl benzoate (M 136.0)', 122.0, 136.0], ['phenylamine (M 93.0) to N-phenylethanamide (M 135.0)', 93.0, 135.0], ['butan-1-ol (M 74.0) to 1-bromobutane (M 137.0)', 74.0, 137.0], ['salicylic acid (M 138.0) to aspirin (M 180.0)', 138.0, 180.0]]);
    const theo = m / M1 * M2, act = dp(theo * (0.4 + r() * 0.5), 2), y = act / theo * 100;
    return exactQ({ marks: 3, stem: `A student converts ${m} g of ${rx} in a 1 : 1 reaction and obtains ${act} g of pure product. Calculate the percentage yield.`,
      answers: ansSF(y), scheme: M([['M1', `n = ${m} / ${M1}`], ['M1', `Theoretical mass = ${sf(theo)} g`], ['A1', `<strong>${sf(y)}</strong>%`]]) });
  }),
  contextRubric('CHEMISTRY', 'U6', 'purify', 6, ['purify a solid organic product by recrystallisation', 'separate and purify a liquid product using a separating funnel and distillation', 'prepare and purify aspirin', 'identify an unknown organic compound using chemical tests', 'determine the rate of reaction using a continuous monitoring method'], (ctx) => ({
    stem: `Describe how to ${ctx}. Justify each step.`,
    criteria: [crit('B1', 'Correct key apparatus.', ['buchner', 'separating funnel', 'condenser', 'filter', 'distillation', 'colorimeter', 'gas syringe']), crit('B1', 'Minimum hot solvent / correct reagents.', ['minimum', 'hot solvent', 'reagent', 'sodium hydrogencarbonate', 'anhydrous']), crit('B1', 'Removal of impurities justified.', ['insoluble impurities', 'soluble impurities', 'remove', 'wash']), crit('B1', 'Drying step.', ['dry', 'anhydrous', 'desiccator']), crit('B1', 'Purity check.', ['melting', 'boiling', 'sharp', 'chromatography']), crit('B1', 'Hazard and precaution.', ['flammable', 'fume cupboard', 'goggles', 'water bath'])],
    scheme: 'Logical sequence with justification of each stage, drying, a purity check (melting/boiling temperature) and relevant safety.'
  }))
];

function n4(v) { return Number(v.toPrecision(4)); }

const BIOLOGY = [
  T('BIOLOGY', 'U1', 'cardiac', (r) => {
    const sv = ri(r, 55, 130), hr = ri(r, 50, 190), co = sv * hr / 1000;
    return exactQ({ marks: 2, stem: `A person has a stroke volume of ${sv} cm³ and a heart rate of ${hr} beats per minute. Calculate their cardiac output in dm³ min⁻¹.`,
      answers: ansSF(co), scheme: M([['M1', `CO = SV × HR = ${sv} × ${hr} cm³ min⁻¹`], ['A1', `<strong>${sf(co)}</strong> dm³ min⁻¹`]]) });
  }),
  T('BIOLOGY', 'U1', 'bmi', (r) => {
    const m = ri(r, 45, 130), hgt = step(r, 1.45, 2.0, 0.01), b = m / (hgt * hgt);
    return exactQ({ marks: 2, stem: `Calculate the body mass index (BMI) of a person of mass ${m} kg and height ${hgt} m.`,
      answers: ansSF(b), scheme: M([['M1', `BMI = mass / height² = ${m} / ${hgt}²`], ['A1', `<strong>${sf(b)}</strong> kg m⁻²`]]) });
  }),
  T('BIOLOGY', 'U1', 'pcchange', (r) => {
    const [what, unit] = pick(r, [['blood cholesterol concentration', 'mmol dm⁻³'], ['systolic blood pressure', 'mmHg'], ['resting heart rate', 'beats min⁻¹'], ['incidence of CVD', 'cases per 100 000']]), a = step(r, 3, 220, 0.5), b = dp(a * (0.6 + r() * 0.8), 1), pc = (b - a) / a * 100;
    return exactQ({ marks: 2, stem: `In a study, mean ${what} changed from ${a} ${unit} to ${b} ${unit}. Calculate the percentage change (use a negative value for a decrease).`,
      answers: ansSF(pc), scheme: M([['M1', `(${b} − ${a}) / ${a} × 100`], ['A1', `<strong>${sf(pc)}</strong>%`]]) });
  }),
  contextRubric('BIOLOGY', 'U1', 'cvd', 6, ['a diet high in saturated fat', 'smoking', 'high blood pressure', 'a high LDL : HDL ratio', 'physical inactivity', 'a high salt intake'], (ctx) => ({
    stem: `Explain how ${ctx} can increase the risk of developing cardiovascular disease.`,
    criteria: [crit('B1', 'Damage to the endothelium.', ['endothelium', 'endothelial', 'damage']), crit('B1', 'Inflammatory response / white blood cells.', ['inflammat', 'white blood', 'macrophage']), crit('B1', 'Cholesterol / atheroma / plaque formation.', ['atheroma', 'plaque', 'cholesterol', 'ldl']), crit('B1', 'Narrowing of the artery lumen / raised blood pressure.', ['narrow', 'lumen', 'pressure']), crit('B1', 'Blood clotting cascade / thrombosis.', ['clot', 'thrombus', 'thrombin', 'fibrin', 'platelet']), crit('B1', 'Consequence: reduced blood/oxygen flow, MI or stroke.', ['oxygen', 'heart attack', 'myocardial', 'stroke', 'ischaemia'])],
    scheme: 'Endothelial damage → inflammatory response → atheroma (cholesterol, LDL) → narrowing → raised pressure → clot (platelets, thrombin, fibrin) → reduced oxygen to tissue → MI / stroke.'
  })),
  contextRubric('BIOLOGY', 'U1', 'enzyme', 4, ['increasing temperature above the optimum', 'decreasing pH below the optimum', 'adding a competitive inhibitor', 'increasing substrate concentration', 'increasing enzyme concentration'], (ctx) => ({
    stem: `Explain the effect of ${ctx} on the initial rate of an enzyme-controlled reaction.`,
    criteria: [crit('B1', 'Refers to the active site.', ['active site']), crit('B1', 'Refers to enzyme–substrate complexes / collisions.', ['enzyme-substrate', 'enzyme–substrate', 'complex', 'collision']), crit('B1', 'Refers to tertiary structure / bonds / shape.', ['tertiary', 'hydrogen bond', 'ionic bond', 'shape', 'denature']), crit('B1', 'Correct effect on rate stated.', ['decrease', 'increase', 'rate', 'plateau', 'limiting'])],
    scheme: 'Relate the change to the shape of the active site (tertiary structure) and the frequency of enzyme–substrate complex formation, stating the effect on rate.'
  })),
  contextRubric('BIOLOGY', 'U1', 'transport', 4, ['oxygen across the alveolar epithelium', 'glucose into cells via carrier proteins', 'sodium ions out of cells against a concentration gradient', 'water into a root hair cell', 'large molecules secreted from a cell'], (ctx) => ({
    stem: `Describe and explain how ${ctx} is transported across the cell membrane.`,
    criteria: [crit('B1', 'Names the correct process.', ['diffusion', 'facilitated', 'active transport', 'osmosis', 'exocytosis']), crit('B1', 'Concentration / water potential gradient direction.', ['gradient', 'high to low', 'against', 'water potential']), crit('B1', 'Role of protein / phospholipid bilayer.', ['carrier', 'channel', 'protein', 'bilayer', 'vesicle']), crit('B1', 'ATP requirement identified.', ['atp', 'energy', 'passive'])],
    scheme: 'Correct mechanism named, direction relative to gradient, membrane component involved, and whether ATP is required.'
  })),

  T('BIOLOGY', 'U2', 'magnif', (r) => {
    const img = ri(r, 8, 120), act = ri(r, 2, 120), unit = pick(r, ['μm', 'nm']), mult = unit === 'μm' ? 1000 : 1e6, M0 = img * mult / act;
    return exactQ({ marks: 2, stem: `In an electron micrograph, an organelle measures ${img} mm. Its actual length is ${act} ${unit}. Calculate the magnification.`,
      answers: ansSF(M0), scheme: M([['M1', `Convert: ${img} mm = ${img * mult} ${unit}`], ['A1', `M = image / actual = <strong>×${sf(M0)}</strong>`]]) });
  }),
  T('BIOLOGY', 'U2', 'mitotic', (r) => {
    const tot = ri(r, 80, 400), div = ri(r, 5, Math.floor(tot / 2)), mi = div / tot * 100;
    return exactQ({ marks: 2, stem: `In a root tip squash, ${div} out of ${tot} cells observed were undergoing mitosis. Calculate the mitotic index as a percentage.`,
      answers: ansSF(mi), scheme: M([['M1', `MI = cells in mitosis / total cells × 100`], ['A1', `<strong>${sf(mi)}</strong>%`]]) });
  }),
  T('BIOLOGY', 'U2', 'diversity', (r) => {
    const ns = Array.from({ length: ri(r, 4, 6) }, () => ri(r, 1, 40)), N = ns.reduce((s, v) => s + v, 0), D = N * (N - 1) / ns.reduce((s, v) => s + v * (v - 1), 0);
    if (!Number.isFinite(D)) return null;
    return exactQ({ marks: 3, stem: `A survey of a habitat found ${ns.length} species with the following numbers of individuals: ${ns.join(', ')}. Calculate the index of diversity, D = N(N − 1) / Σn(n − 1).`,
      answers: ansSF(D), scheme: M([['M1', `N = ${N}`], ['M1', `Σn(n − 1) = ${ns.reduce((s, v) => s + v * (v - 1), 0)}`], ['A1', `D = <strong>${sf(D)}</strong>`]]) });
  }),
  contextRubric('BIOLOGY', 'U2', 'conservation', 6, ['zoo captive breeding programmes', 'seed banks', 'reintroduction programmes', 'national parks and protected areas', 'international agreements such as CITES'], (ctx) => ({
    stem: `Evaluate the role of ${ctx} in the conservation of endangered species.`,
    criteria: [crit('B1', 'Describes how it conserves species.', ['protect', 'breed', 'store', 'preserve', 'habitat']), crit('B1', 'Genetic diversity considered.', ['genetic diversity', 'inbreeding', 'gene pool', 'alleles']), crit('B1', 'Education / research benefits.', ['education', 'research', 'awareness']), crit('B1', 'Limitation or problem.', ['however', 'limitation', 'expensive', 'cost', 'disease', 'behaviour']), crit('B1', 'Reintroduction / habitat issues.', ['reintroduc', 'habitat loss', 'wild']), crit('B1', 'Reaches a judgement.', ['overall', 'conclusion', 'depends', 'most effective'])],
    scheme: 'Balanced evaluation: benefits (breeding, genetic diversity, research, education) vs limitations (cost, inbreeding, behaviour, habitat loss) with a supported judgement.'
  })),
  contextRubric('BIOLOGY', 'U2', 'stem', 4, ['totipotent cells in early embryos', 'pluripotent embryonic stem cells', 'adult multipotent stem cells in bone marrow', 'induced pluripotent stem cells'], (ctx) => ({
    stem: `Explain how ${ctx} can become specialised, and discuss one ethical issue in their use.`,
    criteria: [crit('B1', 'Differential gene expression.', ['gene expression', 'genes switched', 'transcription', 'mrna']), crit('B1', 'Only some genes are active / proteins made.', ['protein', 'active', 'switched on']), crit('B1', 'Changes to cell structure / function.', ['structure', 'function', 'specialis']), crit('B1', 'Ethical issue explained.', ['ethic', 'embryo', 'consent', 'destroy', 'religio'])],
    scheme: 'Differential gene expression: some genes transcribed, specific proteins made, cell modified for function; plus an ethical point (destruction of embryos, consent, regulation).'
  })),

  T('BIOLOGY', 'U3', 'rate', (r) => {
    const t = ri(r, 12, 300), rate = 1000 / t;
    return exactQ({ marks: 2, stem: `In an enzyme investigation, the end point was reached after ${t} s. Calculate the rate of reaction as 1000/t, in s⁻¹.`,
      answers: ansSF(rate), scheme: M([['M1', `Rate = 1000 / ${t}`], ['A1', `<strong>${sf(rate)}</strong> s⁻¹`]]) });
  }),
  T('BIOLOGY', 'U3', 'mass', (r) => {
    const a = step(r, 1.5, 6, 0.01), b = dp(a * (0.75 + r() * 0.5), 2), pc = (b - a) / a * 100;
    return exactQ({ marks: 2, stem: `A potato cylinder had an initial mass of ${a.toFixed(2)} g. After 24 hours in a sucrose solution its mass was ${b.toFixed(2)} g. Calculate the percentage change in mass (negative for a decrease).`,
      answers: ansSF(pc), scheme: M([['M1', `(${b} − ${a}) / ${a} × 100`], ['A1', `<strong>${sf(pc)}</strong>%`]]) });
  }),
  contextRubric('BIOLOGY', 'U3', 'core', 6, ['the effect of temperature on membrane permeability using beetroot', 'the effect of enzyme concentration on the rate of an enzyme-controlled reaction', 'the vitamin C content of fruit juice using DCPIP', 'the water potential of a plant tissue', 'the tensile strength of plant fibres', 'the antimicrobial properties of plants'], (ctx) => ({
    stem: `Describe a method to investigate ${ctx}.`,
    criteria: [crit('B1', 'Independent variable and range.', ['independent', 'range', 'vary', 'different']), crit('B1', 'Dependent variable and how measured.', ['dependent', 'colorimeter', 'measure', 'mass', 'volume', 'zone']), crit('B1', 'Control variables.', ['control', 'same', 'constant', 'volume', 'size']), crit('B1', 'Repeats / means.', ['repeat', 'mean', 'replicate']), crit('B1', 'Control experiment / calibration.', ['control experiment', 'calibrat', 'standard']), crit('B1', 'Safety or ethics.', ['safety', 'goggles', 'aseptic', 'scalpel'])],
    scheme: 'IV with suitable range; DV and measurement technique; named control variables; repeats; control experiment or calibration; safety.'
  })),

  T('BIOLOGY', 'U4', 'npp', (r) => {
    const gpp = ri(r, 5000, 40000), resp = ri(r, Math.floor(gpp * 0.3), Math.floor(gpp * 0.8)), npp = gpp - resp;
    return exactQ({ marks: 1, stem: `The gross primary productivity of a grassland is ${gpp} kJ m⁻² year⁻¹ and plant respiratory losses are ${resp} kJ m⁻² year⁻¹. Calculate the net primary productivity.`,
      answers: ansInt(npp), scheme: M([['B1', `NPP = GPP − R = <strong>${npp}</strong> kJ m⁻² year⁻¹`]]) });
  }),
  T('BIOLOGY', 'U4', 'efficiency', (r) => {
    const a = ri(r, 2000, 50000), b = ri(r, Math.floor(a * 0.02), Math.floor(a * 0.2)), eff = b / a * 100;
    return exactQ({ marks: 2, stem: `Primary consumers receive ${a} kJ m⁻² year⁻¹ and transfer ${b} kJ m⁻² year⁻¹ to secondary consumers. Calculate the efficiency of energy transfer as a percentage.`,
      answers: ansSF(eff), scheme: M([['M1', `${b} / ${a} × 100`], ['A1', `<strong>${sf(eff)}</strong>%`]]) });
  }),
  T('BIOLOGY', 'U4', 'lincoln', (r) => {
    const n1 = ri(r, 20, 120), n2 = ri(r, 20, 120), m = ri(r, 3, Math.min(n1, n2) - 1), N = n1 * n2 / m;
    return exactQ({ marks: 2, stem: `${n1} woodlice were captured, marked and released. Later, ${n2} were captured, of which ${m} were marked. Estimate the population size to the nearest whole number.`,
      answers: ansInt(N), scheme: M([['M1', `N = (${n1} × ${n2}) / ${m}`], ['A1', `<strong>${Math.round(N)}</strong>`]]) });
  }),
  contextRubric('BIOLOGY', 'U4', 'immune', 6, ['a bacterial infection such as tuberculosis', 'a viral infection such as HIV', 'vaccination against measles', 'a second exposure to the same antigen', 'a bacterium that becomes resistant to antibiotics'], (ctx) => ({
    stem: `Explain the response of the body, or the population of microorganisms, in the case of ${ctx}.`,
    criteria: [crit('B1', 'Antigen recognition / presentation.', ['antigen', 'presenting', 'macrophage']), crit('B1', 'T helper cells activated.', ['t helper', 'cytokine', 't cell']), crit('B1', 'B cells / plasma cells produce antibodies.', ['b cell', 'plasma', 'antibod']), crit('B1', 'Memory cells and faster secondary response.', ['memory', 'secondary', 'faster']), crit('B1', 'Killer T cells or phagocytosis.', ['killer', 'phagocyt', 'lysis']), crit('B1', 'Mutation / selection (resistance) or HIV T-cell destruction.', ['mutation', 'selection', 'resistan', 'destroy', 'aids'])],
    scheme: 'Antigen presentation → T helper activation → clonal selection/expansion of B cells (plasma, antibodies) and T killer cells → memory cells; for resistance: mutation, selection pressure, survival and reproduction.'
  })),
  contextRubric('BIOLOGY', 'U4', 'photosynthesis', 4, ['the light-dependent reactions', 'the Calvin cycle', 'the effect of light intensity as a limiting factor', 'the effect of CO₂ concentration as a limiting factor'], (ctx) => ({
    stem: `Describe and explain ${ctx} of photosynthesis.`,
    criteria: [crit('B1', 'Correct location (thylakoid / stroma).', ['thylakoid', 'stroma', 'grana']), crit('B1', 'Correct inputs/outputs (ATP, reduced NADP, RuBP, GP).', ['atp', 'nadp', 'rubp', 'gp', 'gald', 'triose']), crit('B1', 'Correct process (photolysis, RuBisCO, chemiosmosis).', ['photolysis', 'rubisco', 'chemiosmosis', 'electron']), crit('B1', 'Explains limiting factor effect.', ['limit', 'rate', 'increase'])],
    scheme: 'Location, key molecules and processes, and the effect on the overall rate.'
  })),

  T('BIOLOGY', 'U5', 'rq', (r) => {
    const co2 = step(r, 0.5, 12, 0.1), o2 = dp(co2 / pick(r, [0.7, 0.8, 0.9, 1.0, 1.1]), 2), rq = co2 / o2;
    return exactQ({ marks: 2, stem: `An organism produced ${co2} cm³ of CO₂ and used ${o2} cm³ of O₂ in the same time. Calculate its respiratory quotient.`,
      answers: ansSF(rq), scheme: M([['M1', 'RQ = CO₂ produced / O₂ consumed'], ['A1', `<strong>${sf(rq)}</strong>`]]) });
  }),
  T('BIOLOGY', 'U5', 'conduct', (r) => {
    const d = ri(r, 5, 120), t = step(r, 0.5, 20, 0.1), v = d / 100 / (t / 1000);
    return exactQ({ marks: 2, stem: `An action potential travels ${d} cm along an axon in ${t} ms. Calculate the conduction velocity in m s⁻¹.`,
      answers: ansSF(v), scheme: M([['M1', `v = ${d / 100} m / ${t / 1000} s`], ['A1', `<strong>${sf(v)}</strong> m s⁻¹`]]) });
  }),
  contextRubric('BIOLOGY', 'U5', 'nerve', 6, ['the generation of an action potential', 'saltatory conduction in a myelinated neurone', 'synaptic transmission at a cholinergic synapse', 'the refractory period', 'the effect of a drug that blocks sodium channels'], (ctx) => ({
    stem: `Describe and explain ${ctx}.`,
    criteria: [crit('B1', 'Resting potential / Na⁺–K⁺ pump.', ['resting', 'pump', '-70', '−70']), crit('B1', 'Voltage-gated Na⁺ channels open, depolarisation.', ['sodium', 'na+', 'depolaris']), crit('B1', 'K⁺ channels open, repolarisation.', ['potassium', 'k+', 'repolaris']), crit('B1', 'Myelin / nodes / neurotransmitter.', ['myelin', 'node', 'ranvier', 'acetylcholine', 'neurotransmitter']), crit('B1', 'Threshold / all-or-nothing.', ['threshold', 'all or nothing', 'all-or-nothing']), crit('B1', 'Consequence explained.', ['faster', 'one direction', 'unidirectional', 'no action potential', 'blocked'])],
    scheme: 'Ion movements through specific channels, threshold, depolarisation/repolarisation, the role of myelin or neurotransmitter, and the consequence.'
  })),
  contextRubric('BIOLOGY', 'U5', 'genetech', 6, ['the polymerase chain reaction (PCR)', 'gel electrophoresis in DNA profiling', 'producing genetically modified crops', 'gene therapy for cystic fibrosis', 'producing human insulin using bacteria'], (ctx) => ({
    stem: `Describe the main stages of ${ctx} and evaluate one benefit and one concern.`,
    criteria: [crit('B1', 'Correct first stage.', ['denatur', 'restriction', 'isolate', 'extract', 'cut']), crit('B1', 'Correct enzymes or tools.', ['polymerase', 'ligase', 'restriction enzyme', 'vector', 'plasmid', 'primer']), crit('B1', 'Correct subsequent stages.', ['anneal', 'extend', 'insert', 'separate', 'transform']), crit('B1', 'Detection / selection.', ['marker', 'probe', 'fluorescent', 'select']), crit('B1', 'Benefit stated.', ['benefit', 'yield', 'treat', 'identify', 'cheap']), crit('B1', 'Concern stated.', ['concern', 'ethic', 'risk', 'cross-pollination', 'immune', 'cost'])],
    scheme: 'Logical stages with correct enzymes/tools, detection/selection, and a balanced benefit/concern.'
  })),

  T('BIOLOGY', 'U6', 'mean', (r) => {
    const vals = Array.from({ length: 5 }, () => step(r, 1, 30, 0.1)), mean = vals.reduce((s, v) => s + v, 0) / 5;
    return exactQ({ marks: 1, stem: `Five repeat measurements of the time for a colour change were ${vals.join(', ')} minutes. Calculate the mean.`,
      answers: ansSF(mean), scheme: M([['B1', `Mean = <strong>${sf(mean)}</strong> min`]]) });
  }),
  T('BIOLOGY', 'U6', 'chisq', (r) => {
    const tot = ri(r, 80, 400), ratio = pick(r, [[3, 1], [1, 1], [9, 3, 3, 1], [1, 2, 1]]), sum = ratio.reduce((s, v) => s + v, 0);
    const obs = ratio.map(v => { const ev = tot * v / sum; return Math.max(1, Math.round(ev + (r() - 0.5) * ev * 0.3)); });
    const total = obs.reduce((a, b) => a + b, 0), expd = ratio.map(v => total * v / sum);
    const x2 = obs.reduce((s, o, i) => s + (o - expd[i]) ** 2 / expd[i], 0);
    return exactQ({ marks: 4, stem: `A genetic cross was expected to give phenotypes in the ratio ${ratio.join(' : ')}. The observed numbers were ${obs.join(', ')} (total ${total}). Calculate the chi-squared (χ²) value.`,
      answers: ansSF(x2), scheme: M([['M1', `Expected = ${expd.map(v => sf(v, 4)).join(', ')}`], ['M1', 'χ² = Σ(O − E)² / E'], ['A1', `χ² = <strong>${sf(x2)}</strong>`]]) });
  }),
  contextRubric('BIOLOGY', 'U6', 'stats', 6, ['whether there is a correlation between light intensity and the number of plant species in quadrats', 'whether the mean length of leaves differs between sun and shade', 'whether observed offspring numbers fit a Mendelian ratio', 'whether exercise affects heart rate'], (ctx) => ({
    stem: `A student is investigating ${ctx}. Describe how they should collect the data and choose and use an appropriate statistical test.`,
    criteria: [crit('B1', 'Random / systematic sampling.', ['random', 'systematic', 'transect', 'quadrat', 'sample']), crit('B1', 'Sufficient sample size / repeats.', ['sample size', 'repeat', 'at least', 'large']), crit('B1', 'Correct test named.', ['spearman', 't-test', 't test', 'chi', 'mann-whitney']), crit('B1', 'Null hypothesis stated.', ['null hypothesis', 'no difference', 'no correlation', 'no association']), crit('B1', 'Compare with critical value at p = 0.05.', ['critical value', '0.05', '5%', 'significance']), crit('B1', 'Correct conclusion logic.', ['reject', 'accept', 'significant'])],
    scheme: 'Appropriate sampling with adequate sample size; correct test; null hypothesis; degrees of freedom/critical value at p = 0.05; reject/accept logic.'
  }))
];

export default [...PHYSICS, ...CHEMISTRY, ...BIOLOGY];
void NA; void em;
