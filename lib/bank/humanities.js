import { T, exactQ, rubricQ, crit, ri, pick, step, sf, dp, ansSF, ansInt, M } from './core.js';

function essay(subject, unit, key, marks, contexts, build) {
  return T(subject, unit, key, (r, i) => rubricQ({ marks, ...build(contexts[i % contexts.length], r) }), { variants: contexts.length });
}

const EVAL = (extra = []) => [
  crit('AO1', 'Accurate definition / knowledge of the key concept.', ['is defined', 'refers to', 'means', 'definition', ...extra]),
  crit('AO2', 'Applies knowledge to the context given.', ['in this case', 'for example', 'this market', 'the country', 'the firm', 'extract']),
  crit('AO3', 'Develops a chain of analysis (cause → effect).', ['leads to', 'therefore', 'because', 'as a result', 'which means']),
  crit('AO4', 'Evaluates with counter-argument and a supported judgement.', ['however', 'depends', 'on the other hand', 'overall', 'in conclusion', 'short run', 'long run'])
];

const GOODS = ['cigarettes', 'petrol', 'fresh bread', 'smartphones', 'cinema tickets', 'electricity', 'luxury cars', 'rice', 'bottled water', 'airline flights', 'coffee', 'cement'];

const ECON = [
  T('ECONOMICS', 'U1', 'ped', (r) => {
    const p1 = step(r, 1, 50, 0.5), p2 = dp(p1 * (1 + pick(r, [-0.2, -0.1, 0.1, 0.15, 0.2, 0.25])), 2), q1 = ri(r, 100, 5000), q2 = Math.round(q1 * (1 + step(r, -0.4, 0.4, 0.02))), good = pick(r, GOODS);
    if (q2 === q1) return null;
    const ped = ((q2 - q1) / q1) / ((p2 - p1) / p1);
    return exactQ({ marks: 2, stem: `When the price of ${good} changed from $${p1} to $${p2}, quantity demanded changed from ${q1} to ${q2} units per week. Calculate the price elasticity of demand.`,
      answers: ansSF(ped), scheme: M([['M1', `%ΔQd = ${sf((q2 - q1) / q1 * 100)}%, %ΔP = ${sf((p2 - p1) / p1 * 100)}%`], ['A1', `PED = <strong>${sf(ped)}</strong>`]]) });
  }),
  T('ECONOMICS', 'U1', 'yed', (r) => {
    const dy = pick(r, [5, 8, 10, -4, -6, 12]), dq = pick(r, [-15, -6, 3, 8, 12, 20, 25]), good = pick(r, GOODS), yed = dq / dy;
    return exactQ({ marks: 2, stem: `Following a ${Math.abs(dy)}% ${dy > 0 ? 'rise' : 'fall'} in average real incomes, the quantity demanded of ${good} ${dq > 0 ? 'rose' : 'fell'} by ${Math.abs(dq)}%. Calculate the income elasticity of demand.`,
      answers: ansSF(yed), scheme: M([['M1', `YED = %ΔQd / %ΔY = ${dq} / ${dy}`], ['A1', `<strong>${sf(yed)}</strong>`]]) });
  }),
  T('ECONOMICS', 'U1', 'incidence', (r) => {
    const p0 = step(r, 2, 40, 0.5), tax = step(r, 0.5, 8, 0.5), share = pick(r, [0.25, 0.4, 0.5, 0.6, 0.75]), p1 = dp(p0 + tax * share, 2), q = ri(r, 100, 3000), rev = tax * q;
    return exactQ({ marks: 2, stem: `A specific indirect tax of $${tax} per unit is imposed on ${pick(r, GOODS)}. The equilibrium price rises from $${p0} to $${p1} and the new equilibrium quantity is ${q} units. Calculate the total tax revenue received by the government.`,
      answers: ansSF(rev), scheme: M([['M1', `Revenue = tax per unit × quantity = ${tax} × ${q}`], ['A1', `$<strong>${sf(rev, 4)}</strong>`]]) });
  }),
  T('ECONOMICS', 'U1', 'cs', (r) => {
    const pmax = ri(r, 20, 120), p = ri(r, 5, pmax - 5), q = ri(r, 50, 2000), cs = 0.5 * (pmax - p) * q;
    return exactQ({ marks: 2, stem: `A linear demand curve meets the price axis at $${pmax}. At the market price of $${p}, ${q} units are bought. Calculate the consumer surplus.`,
      answers: ansSF(cs), scheme: M([['M1', `CS = ½ × (${pmax} − ${p}) × ${q}`], ['A1', `$<strong>${sf(cs, 4)}</strong>`]]) });
  }),
  essay('ECONOMICS', 'U1', 'maxprice', 12, ['rented housing in a large city', 'bread during a food crisis', 'petrol', 'electricity', 'medicines', 'basic rice'], (ctx) => ({
    stem: `Evaluate the likely effects of the government imposing a maximum price on ${ctx}.`,
    criteria: [...EVAL(['maximum price', 'price ceiling']), crit('AO3', 'Diagram analysis: excess demand / shortage.', ['excess demand', 'shortage', 'below equilibrium']), crit('AO4', 'Considers black markets / rationing / elasticity.', ['black market', 'rationing', 'elastic', 'inelastic', 'queue'])],
    scheme: 'Maximum price below equilibrium → excess demand (diagram); benefits for low-income consumers vs shortages, black markets, rationing, reduced supply in the long run; magnitude depends on PED/PES; supported judgement.'
  })),
  essay('ECONOMICS', 'U1', 'externality', 12, ['sugary drinks', 'plastic packaging', 'cars in city centres', 'coal-fired electricity', 'vaccinations', 'university education'], (ctx) => ({
    stem: `Discuss the use of indirect taxes or subsidies to correct market failure arising from ${ctx}.`,
    criteria: [...EVAL(['externalit', 'market failure', 'social cost', 'social benefit']), crit('AO3', 'Diagram: MSC/MPC or MSB/MPB and welfare loss.', ['msc', 'mpc', 'msb', 'mpb', 'welfare loss', 'deadweight']), crit('AO4', 'Government failure / information problems.', ['government failure', 'information', 'valuing', 'regressive', 'inelastic'])],
    scheme: 'Identify the externality, show welfare loss, explain how the tax/subsidy internalises it, evaluate (PED, valuation of the externality, regressivity, government failure, alternatives).'
  })),

  T('ECONOMICS', 'U2', 'inflation', (r) => {
    const a = step(r, 100, 180, 0.1), b = dp(a * (1 + step(r, -0.02, 0.12, 0.001)), 1), inf = (b - a) / a * 100;
    return exactQ({ marks: 2, stem: `A country's consumer price index rose from ${a} to ${b} over one year. Calculate the rate of inflation.`,
      answers: ansSF(inf), scheme: M([['M1', `(${b} − ${a}) / ${a} × 100`], ['A1', `<strong>${sf(inf)}</strong>%`]]) });
  }),
  T('ECONOMICS', 'U2', 'realgdp', (r) => {
    const nom = ri(r, 50, 3000), def = step(r, 90, 160, 0.5), real = nom / def * 100;
    return exactQ({ marks: 2, stem: `Nominal GDP is $${nom} bn and the GDP deflator is ${def} (base year = 100). Calculate real GDP in $ bn.`,
      answers: ansSF(real), scheme: M([['M1', `Real GDP = nominal × 100 / deflator`], ['A1', `$<strong>${sf(real)}</strong> bn`]]) });
  }),
  T('ECONOMICS', 'U2', 'multiplier', (r) => {
    const mpc = pick(r, [0.5, 0.6, 0.75, 0.8, 0.9]), inj = ri(r, 2, 80), m = 1 / (1 - mpc), dY = m * inj;
    return exactQ({ marks: 3, stem: `In a closed economy with no government, the marginal propensity to consume is ${mpc}. Investment increases by $${inj} bn. Calculate the eventual change in national income in $ bn.`,
      answers: ansSF(dY), scheme: M([['M1', `Multiplier = 1 / (1 − ${mpc}) = ${sf(m)}`], ['A1', `ΔY = ${sf(m)} × ${inj} = $<strong>${sf(dY)}</strong> bn`]]) });
  }),
  T('ECONOMICS', 'U2', 'unemp', (r) => {
    const lf = ri(r, 2, 60), u = step(r, 0.1, lf * 0.15, 0.05), rate = u / lf * 100;
    return exactQ({ marks: 2, stem: `A country has a labour force of ${lf} million, of whom ${u} million are unemployed. Calculate the unemployment rate.`,
      answers: ansSF(rate), scheme: M([['M1', `${u} / ${lf} × 100`], ['A1', `<strong>${sf(rate)}</strong>%`]]) });
  }),
  essay('ECONOMICS', 'U2', 'macro', 12, ['an increase in interest rates by the central bank', 'expansionary fiscal policy during a recession', 'supply-side policies to reduce unemployment', 'a large fall in the exchange rate', 'quantitative easing', 'an increase in income tax rates'], (ctx) => ({
    stem: `Evaluate the likely impact of ${ctx} on the macroeconomic objectives of a country.`,
    criteria: [...EVAL(['aggregate demand', 'ad', 'objective']), crit('AO3', 'AD/AS analysis with effect on price level and real output.', ['ad', 'as', 'price level', 'real output', 'gdp']), crit('AO4', 'Conflicts between objectives / time lags / size of multiplier.', ['conflict', 'trade-off', 'time lag', 'multiplier', 'confidence'])],
    scheme: 'Mechanism → AD/AS diagram → effects on growth, inflation, unemployment and the current account; evaluate time lags, size of output gap, multiplier, confidence, conflicts between objectives.'
  })),

  T('ECONOMICS', 'U3', 'profit', (r) => {
    const p = step(r, 5, 80, 0.5), q = ri(r, 100, 5000), fc = ri(r, 500, 50000), ac = step(r, 2, p * 1.2, 0.5), vc = ac * q, pr = p * q - fc - vc;
    return exactQ({ marks: 3, stem: `A firm sells ${q} units at $${p} each. Its fixed costs are $${fc} and its average variable cost is $${ac}. Calculate the firm's profit (negative for a loss).`,
      answers: ansSF(pr), scheme: M([['M1', `TR = ${sf(p * q, 6)}`], ['M1', `TC = ${fc} + ${sf(vc, 6)}`], ['A1', `Profit = $<strong>${sf(pr, 4)}</strong>`]]) });
  }),
  T('ECONOMICS', 'U3', 'cr', (r) => {
    const shares = Array.from({ length: 7 }, () => step(r, 1, 30, 0.5)).sort((a, b) => b - a), n = pick(r, [3, 4, 5]), cr = shares.slice(0, n).reduce((s, v) => s + v, 0);
    return exactQ({ marks: 2, stem: `The market shares (%) of the firms in an industry are ${shares.join(', ')}, with the remainder held by many small firms. Calculate the ${n}-firm concentration ratio.`,
      answers: ansSF(cr), scheme: M([['M1', `Sum of the largest ${n} shares`], ['A1', `<strong>${sf(cr)}</strong>%`]]) });
  }),
  T('ECONOMICS', 'U3', 'mc', (r) => {
    const q1 = ri(r, 10, 200), dq = pick(r, [1, 5, 10]), tc1 = ri(r, 1000, 20000), mc = step(r, 2, 80, 0.5), tc2 = tc1 + mc * dq;
    return exactQ({ marks: 2, stem: `When output rises from ${q1} to ${q1 + dq} units, total cost rises from $${tc1} to $${tc2}. Calculate the marginal cost per unit.`,
      answers: ansSF(mc), scheme: M([['M1', `MC = ΔTC / ΔQ = ${tc2 - tc1} / ${dq}`], ['A1', `$<strong>${sf(mc)}</strong>`]]) });
  }),
  essay('ECONOMICS', 'U3', 'mergers', 12, ['two large supermarket chains', 'two mobile network operators', 'an airline taking over a rival', 'a social media platform acquiring a start-up', 'two pharmaceutical companies', 'a car manufacturer buying a battery supplier'], (ctx) => ({
    stem: `Evaluate the likely effects on consumers of a merger between ${ctx}.`,
    criteria: [...EVAL(['merger', 'horizontal', 'vertical', 'integration']), crit('AO3', 'Economies of scale / market power analysis.', ['economies of scale', 'market power', 'monopoly', 'concentration', 'prices']), crit('AO4', 'Considers competition authority, contestability, efficiency.', ['competition', 'regulat', 'contestab', 'efficien', 'barriers'])],
    scheme: 'Type of integration; possible lower costs (economies of scale) vs higher prices and less choice from market power; dynamic efficiency; regulator role; contestability; judgement.'
  })),
  essay('ECONOMICS', 'U3', 'pricediscrim', 8, ['rail operators', 'airlines', 'cinemas', 'electricity suppliers', 'software companies'], (ctx) => ({
    stem: `Assess the view that price discrimination by ${ctx} benefits consumers.`,
    criteria: [...EVAL(['price discrimination', 'different prices']), crit('AO3', 'Conditions: market power, separate markets, different PED.', ['separate', 'elastic', 'inelastic', 'resale', 'market power'])],
    scheme: 'Conditions required; consumer surplus transferred to producer vs some consumers paying less and output increasing; use of profits; judgement.'
  })),

  T('ECONOMICS', 'U4', 'tot', (r) => {
    const ex = step(r, 80, 140, 0.5), im = step(r, 80, 140, 0.5), tot = ex / im * 100;
    return exactQ({ marks: 2, stem: `A country's index of export prices is ${ex} and its index of import prices is ${im}. Calculate its terms of trade.`,
      answers: ansSF(tot), scheme: M([['M1', `(${ex} / ${im}) × 100`], ['A1', `<strong>${sf(tot)}</strong>`]]) });
  }),
  T('ECONOMICS', 'U4', 'fx', (r) => {
    const rate = step(r, 0.5, 160, 0.05), amt = ri(r, 100, 100000), cur = pick(r, [['¥', 'Japanese yen'], ['₹', 'Indian rupees'], ['€', 'euros'], ['RM', 'Malaysian ringgit'], ['KSh', 'Kenyan shillings']]), v = amt * rate;
    return exactQ({ marks: 1, stem: `The exchange rate is $1 = ${rate} ${cur[1]}. Calculate the value of a $${amt} export in ${cur[1]}.`,
      answers: ansSF(v), scheme: M([['B1', `${amt} × ${rate} = <strong>${sf(v, 4)}</strong> ${cur[1]}`]]) });
  }),
  T('ECONOMICS', 'U4', 'oppcost', (r) => {
    const a1 = ri(r, 10, 100), b1 = ri(r, 10, 100), oc = b1 / a1, cA = pick(r, ['Country X', 'Country A', 'Brazil', 'Vietnam']);
    return exactQ({ marks: 2, stem: `Using all its resources, ${cA} can produce either ${a1} units of cloth or ${b1} units of wheat. Calculate the opportunity cost of 1 unit of cloth in units of wheat.`,
      answers: ansSF(oc), scheme: M([['M1', `${b1} / ${a1}`], ['A1', `<strong>${sf(oc)}</strong> units of wheat`]]) });
  }),
  essay('ECONOMICS', 'U4', 'global', 20, ['tariffs on imported steel', 'joining a free trade area', 'policies to promote export-led growth in a developing economy', 'foreign aid as a strategy for development', 'reliance on primary commodity exports', 'the growth of multinational corporations in developing countries'], (ctx) => ({
    stem: `Evaluate the economic effects of ${ctx}.`,
    criteria: [...EVAL(['comparative advantage', 'globalisation', 'development']), crit('AO3', 'Diagram or data used (e.g. tariff diagram, Prebisch–Singer).', ['diagram', 'world price', 'consumer surplus', 'prebisch', 'terms of trade']), crit('AO4', 'Weighs short- and long-term effects and different stakeholders.', ['stakeholder', 'retaliat', 'long term', 'short term', 'dependency', 'corruption'])],
    scheme: 'Clear analysis with diagram/data, effects on growth, employment, trade balance, inequality and stakeholders; evaluation of magnitude, time horizon, retaliation, institutional context; reasoned conclusion.'
  }))
];

const FIRMS = ['a family-run bakery', 'a global fast-food chain', 'a small online clothing retailer', 'an electric car manufacturer', 'a budget hotel chain', 'a mobile phone network', 'a local gym', 'a coffee shop chain', 'a furniture manufacturer', 'a software start-up'];

const BUSINESS = [
  T('BUSINESS', 'U1', 'share', (r) => {
    const s = ri(r, 1, 900), m = ri(r, s + 50, 5000), sh = s / m * 100;
    return exactQ({ marks: 2, stem: `${pick(r, FIRMS)[0].toUpperCase()}${pick(r, FIRMS).slice(1)} has annual sales of $${s}m in a market worth $${m}m. Calculate its market share.`,
      answers: ansSF(sh), scheme: M([['M1', `${s} / ${m} × 100`], ['A1', `<strong>${sf(sh)}</strong>%`]]) });
  }),
  T('BUSINESS', 'U1', 'turnover', (r) => {
    const st = ri(r, 20, 900), left = ri(r, 1, Math.floor(st * 0.4)), lt = left / st * 100;
    return exactQ({ marks: 2, stem: `A business employed an average of ${st} staff last year; ${left} employees left. Calculate the labour turnover.`,
      answers: ansSF(lt), scheme: M([['M1', `${left} / ${st} × 100`], ['A1', `<strong>${sf(lt)}</strong>%`]]) });
  }),
  T('BUSINESS', 'U1', 'pedrev', (r) => {
    const p = step(r, 2, 60, 0.5), q = ri(r, 500, 20000), ped = pick(r, [-0.4, -0.6, -1.5, -2, -0.8, -1.2]), cut = pick(r, [5, 10, 15, 20]), q2 = q * (1 + ped * -cut / 100), p2 = p * (1 - cut / 100), dR = p2 * q2 - p * q;
    return exactQ({ marks: 4, stem: `A product sells ${q} units a month at $${p}. Its price elasticity of demand is ${ped}. The business cuts the price by ${cut}%. Calculate the change in monthly revenue (negative for a fall).`,
      answers: ansSF(dR), scheme: M([['M1', `New quantity = ${q} × (1 + ${sf(-ped * cut, 3)}%) = ${sf(q2, 5)}`], ['M1', `New price = $${sf(p2, 4)}`], ['A1', `ΔRevenue = $<strong>${sf(dR, 4)}</strong>`]]) });
  }),
  essay('BUSINESS', 'U1', 'motivation', 8, FIRMS, (ctx) => ({
    stem: `Assess whether financial incentives are the most effective way for ${ctx} to motivate its employees.`,
    criteria: [...EVAL(['motivation', 'incentive']), crit('AO3', 'Applies a theory (Maslow, Herzberg, Taylor).', ['maslow', 'herzberg', 'taylor', 'hygiene', 'hierarchy']), crit('AO4', 'Non-financial methods compared.', ['empowerment', 'job enrichment', 'recognition', 'teamwork', 'non-financial'])],
    scheme: 'Use theory to compare financial (piece rate, bonus, commission) and non-financial methods in context; judgement depends on the workforce and task.'
  })),
  essay('BUSINESS', 'U1', 'mix', 8, FIRMS, (ctx) => ({
    stem: `Assess the importance of promotion in the marketing mix of ${ctx}.`,
    criteria: [...EVAL(['marketing mix', '4ps', 'promotion']), crit('AO3', 'Links promotion to product, price and place.', ['product', 'price', 'place', 'integrated']), crit('AO4', 'Considers budget, target market, competition.', ['budget', 'target market', 'competition', 'social media', 'brand'])],
    scheme: 'Role of promotion vs other elements of the mix; depends on target market, competition, product life cycle and budget.'
  })),

  T('BUSINESS', 'U2', 'breakeven', (r) => {
    const fc = ri(r, 1000, 200000), vc = step(r, 1, 60, 0.5), p = dp(vc + step(r, 1, 40, 0.5), 2), be = fc / (p - vc);
    return exactQ({ marks: 2, stem: `A business has fixed costs of $${fc}, a selling price of $${p} per unit and variable costs of $${vc} per unit. Calculate the break-even output to the nearest unit (round up).`,
      answers: ansInt(Math.ceil(be)), scheme: M([['M1', `Contribution per unit = ${p} − ${vc} = ${dp(p - vc, 2)}`], ['A1', `BE = ${fc} / ${dp(p - vc, 2)} = <strong>${Math.ceil(be)}</strong> units`]]) });
  }),
  T('BUSINESS', 'U2', 'mos', (r) => {
    const fc = ri(r, 1000, 100000), cpu = step(r, 1, 30, 0.5), be = Math.ceil(fc / cpu), out = be + ri(r, 10, be);
    return exactQ({ marks: 3, stem: `Fixed costs are $${fc} and contribution per unit is $${cpu}. Current output is ${out} units. Calculate the margin of safety in units (break-even rounded up).`,
      answers: ansInt(out - be), scheme: M([['M1', `BE = ${fc} / ${cpu} → ${be}`], ['A1', `MoS = ${out} − ${be} = <strong>${out - be}</strong> units`]]) });
  }),
  T('BUSINESS', 'U2', 'capacity', (r) => {
    const max = ri(r, 1000, 50000), act = ri(r, Math.floor(max * 0.4), max), cu = act / max * 100;
    return exactQ({ marks: 2, stem: `A factory can produce a maximum of ${max} units a month. It currently produces ${act} units. Calculate its capacity utilisation.`,
      answers: ansSF(cu), scheme: M([['M1', `${act} / ${max} × 100`], ['A1', `<strong>${sf(cu)}</strong>%`]]) });
  }),
  T('BUSINESS', 'U2', 'gpm', (r) => {
    const rev = ri(r, 50, 5000), cos = ri(r, Math.floor(rev * 0.2), Math.floor(rev * 0.9)), g = (rev - cos) / rev * 100;
    return exactQ({ marks: 2, stem: `A business has revenue of $${rev}k and cost of sales of $${cos}k. Calculate its gross profit margin.`,
      answers: ansSF(g), scheme: M([['M1', `GP = ${rev - cos}k`], ['A1', `GPM = <strong>${sf(g)}</strong>%`]]) });
  }),
  essay('BUSINESS', 'U2', 'lean', 8, FIRMS, (ctx) => ({
    stem: `Assess the benefits to ${ctx} of introducing lean production techniques such as just-in-time and kaizen.`,
    criteria: [...EVAL(['lean', 'just-in-time', 'jit', 'kaizen']), crit('AO3', 'Links to waste, stock costs, quality.', ['waste', 'stock', 'inventory', 'quality', 'cost']), crit('AO4', 'Supplier reliability / staff training limitations.', ['supplier', 'reliab', 'training', 'disruption', 'risk'])],
    scheme: 'Benefits (lower stock holding, less waste, quality, flexibility) vs risks (supplier disruption, training costs, cultural change); judgement in context.'
  })),

  T('BUSINESS', 'U3', 'payback', (r) => {
    const cost = ri(r, 20, 900) * 1000, inflow = ri(r, Math.ceil(cost / 8000), Math.ceil(cost / 1500)) * 1000, yrs = cost / inflow;
    return exactQ({ marks: 2, stem: `An investment costs $${cost} and is expected to generate equal net cash inflows of $${inflow} per year. Calculate the payback period in years.`,
      answers: ansSF(yrs), scheme: M([['M1', `${cost} / ${inflow}`], ['A1', `<strong>${sf(yrs)}</strong> years`]]) });
  }),
  T('BUSINESS', 'U3', 'arr', (r) => {
    const cost = ri(r, 50, 900) * 1000, yrs = ri(r, 3, 6), total = cost + ri(r, 10, 600) * 1000, arr = ((total - cost) / yrs) / cost * 100;
    return exactQ({ marks: 3, stem: `A project costs $${cost} and generates total net cash inflows of $${total} over ${yrs} years. Calculate the average rate of return (ARR).`,
      answers: ansSF(arr), scheme: M([['M1', `Total profit = ${total - cost}`], ['M1', `Average annual profit = ${sf((total - cost) / yrs, 5)}`], ['A1', `ARR = <strong>${sf(arr)}</strong>%`]]) });
  }),
  T('BUSINESS', 'U3', 'ratio', (r) => {
    const ca = ri(r, 20, 900), cl = ri(r, 20, 700), inv = ri(r, 1, Math.floor(ca * 0.7)), acid = r() < 0.5, v = acid ? (ca - inv) / cl : ca / cl;
    return exactQ({ marks: 2, stem: `A business has current assets of $${ca}k (including inventory of $${inv}k) and current liabilities of $${cl}k. Calculate its ${acid ? 'acid test ratio' : 'current ratio'}.`,
      answers: ansSF(v), scheme: M([['M1', acid ? `(${ca} − ${inv}) / ${cl}` : `${ca} / ${cl}`], ['A1', `<strong>${sf(v)}</strong> : 1`]]) });
  }),
  T('BUSINESS', 'U3', 'npv', (r) => {
    const cost = ri(r, 50, 400) * 1000, flows = [0, 0, 0].map(() => ri(r, 20, 200) * 1000), df = [0.909, 0.826, 0.751], npv = flows.reduce((s, f, i) => s + f * df[i], 0) - cost;
    return exactQ({ marks: 4, stem: `A project costs $${cost} and generates net cash flows of $${flows.join(', $')} in years 1–3. Using discount factors at 10% of 0.909, 0.826 and 0.751, calculate the net present value.`,
      answers: [String(Math.round(npv)), String(sf(npv, 3)), String(sf(npv, 4))], scheme: M([['M1', 'Multiply each cash flow by its discount factor'], ['M1', 'Subtract the initial cost'], ['A1', `NPV = $<strong>${Math.round(npv)}</strong>`]]) });
  }),
  essay('BUSINESS', 'U3', 'ansoff', 12, FIRMS, (ctx) => ({
    stem: `Evaluate the use of the Ansoff matrix by ${ctx} when deciding on a growth strategy.`,
    criteria: [...EVAL(['ansoff', 'market penetration', 'market development', 'product development', 'diversification']), crit('AO3', 'Links risk to each strategy.', ['risk', 'unfamiliar', 'new market', 'new product']), crit('AO4', 'Limitations: static, ignores competitors / finance.', ['limitation', 'does not', 'ignores', 'competitor', 'finance'])],
    scheme: 'Explain quadrants and risk; apply to context; limitations (simplistic, ignores external environment); judgement.'
  })),

  T('BUSINESS', 'U4', 'fxprice', (r) => {
    const p = ri(r, 5, 500), rate = step(r, 0.6, 1.6, 0.01), v = p * rate;
    return exactQ({ marks: 2, stem: `A UK exporter sells a product for £${p}. The exchange rate is £1 = $${rate}. Calculate the price in US dollars.`,
      answers: ansSF(v), scheme: M([['M1', `${p} × ${rate}`], ['A1', `$<strong>${sf(v, 4)}</strong>`]]) });
  }),
  T('BUSINESS', 'U4', 'growth', (r) => {
    const a = ri(r, 10, 900), b = ri(r, 10, 900), g = (b - a) / a * 100;
    return exactQ({ marks: 2, stem: `A business's export revenue changed from $${a}m to $${b}m. Calculate the percentage change.`,
      answers: ansSF(g), scheme: M([['M1', `(${b} − ${a}) / ${a} × 100`], ['A1', `<strong>${sf(g)}</strong>%`]]) });
  }),
  essay('BUSINESS', 'U4', 'mnc', 20, ['a fast-food chain entering India', 'a car manufacturer opening a factory in Mexico', 'a fashion retailer outsourcing to Bangladesh', 'a technology company entering China', 'a supermarket expanding into Africa', 'a coffee chain entering Italy'], (ctx) => ({
    stem: `Evaluate the factors that should be considered in the case of ${ctx}.`,
    criteria: [...EVAL(['multinational', 'globalisation', 'foreign direct investment']), crit('AO3', 'Push/pull factors, costs, market potential.', ['labour cost', 'market', 'tariff', 'trade bloc', 'infrastructure']), crit('AO4', 'Culture, ethics, political and exchange-rate risk.', ['culture', 'ethic', 'political', 'exchange rate', 'glocal'])],
    scheme: 'Analyse market attractiveness, costs, trade barriers, culture, ethics and risk; weigh factors and reach a justified conclusion.'
  }))
];


export default [...ECON, ...BUSINESS];
void sf;
