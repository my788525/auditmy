// Article generator for RateFig.
// Converts each keyword tuple in keywords-data.mjs into a full markdown article
// following the unified template: H1, lead, auto TOC (handled by layout),
// H2/H3 body, FAQ, CTA, summary, disclaimer (disclaimer via ArticleLayout).
//
// SEO keyword placement (per spec):
//   primary long-tail keyword -> H1 (title), first paragraph, ONE H2, FAQ, ending paragraph
//   2-3 secondary keywords -> planted naturally in body, never stuffed
//
// Run: node scripts/generate-articles.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { K, CTA } from './keywords-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '..', 'content', 'articles');
const TODAY = '2026-07-30';

fs.mkdirSync(OUT_DIR, { recursive: true });

// ---- deterministic helpers ----
const pick = (arr, i) => arr[i % arr.length];

// Stable hash so per-article variation is reproducible across runs.
function hash(s) {
  let a = 7;
  for (const c of s) a = (a * 31 + c.charCodeAt(0)) % 100000;
  return a;
}

// A second, independent hash seed so variant pools distribute well across
// articles. (h >> n) % poolLen collapses when n > 16 because h < 100000;
// hash2 uses a different multiplier chain so its upper bits are rich.
function hash2(s, salt) {
  let a = 0x811c9dc5 ^ salt;
  for (const c of s) a = (a * 31 + c.charCodeAt(0)) >>> 0;
  return a;
}

function money(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

// Capitalize only the first letter (preserves acronyms like PITI, PMI, APR).
function capFirst(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Derive a clean noun-ish topic phrase from the raw keyword, so body text can
 * reference it without the awkward "What what is a mortgage Means" problem.
 * Question words are stripped; the article is kept where the keyword had one.
 *   "what is a mortgage"        -> "a mortgage"
 *   "what is PITI"              -> "PITI"
 *   "how does a mortgage work"  -> "how a mortgage works"
 *   "how to calculate mortgage" -> "calculating a mortgage"
 *   "mortgage principal vs interest" -> "mortgage principal vs interest"
 */
function deriveTopic(kw) {
  let s = kw.trim();
  let m;
  // "how to <verb> ..." -> "<verb>ing ..." (gerund) where the first word is a verb
  m = /^how to\s+(.+)$/i.exec(s);
  if (m) {
    const rest = m[1].trim();
    const firstSpace = rest.indexOf(' ');
    const head = firstSpace === -1 ? rest : rest.slice(0, firstSpace);
    const tail = firstSpace === -1 ? '' : rest.slice(firstSpace);
    return (gerund(head) + tail).trim();
  }
  // "how does/why does X work" -> "how X works"
  m = /^(how|why) does\s+(.+?)\s+work$/i.exec(s);
  if (m) return `how ${m[2].trim()} works`;
  m = /^(how|why) do\s+(.+?)\s+work$/i.exec(s);
  if (m) return `how ${m[2].trim()} work`;
  // "how much is/are X" -> "the cost of X"
  m = /^how much (is|are)\s+(.+)$/i.exec(s);
  if (m) return `the cost of ${m[2].trim()}`;
  // "how long does X take" -> "how long X takes"
  m = /^how long does\s+(.+?)\s+take$/i.exec(s);
  if (m) return `how long ${m[1].trim()} takes`;
  // "what is/are [the|a|an] X" -> "X" (keep article if present)
  m = /^what (is|are)\s+(the|a|an)?\s*(.+)$/i.exec(s);
  if (m) {
    const art = m[2] ? `${m[2]} ` : '';
    return (art + m[3].trim()).trim();
  }
  // "when/why/where/which is X" -> strip the leading question word
  s = s.replace(/^(when|why|where|which)\s+/i, '');
  // bare "is/are/can/do/does X" -> X
  s = s.replace(/^(is|are|can|do|does|should)\s+/i, '');
  return s.trim() || kw;
}

// Naive verb -> gerund: handle -e, consonant doubling for short verbs is ignored.
function gerund(v) {
  const w = v.toLowerCase();
  if (/e$/.test(w) && !/ee$/.test(w)) return w.slice(0, -1) + 'ing';
  return w + 'ing';
}

// Category-flavored referent used in body text instead of repeating the keyword.
function referent(category) {
  switch (category) {
    case 'Mortgage Rates':
    case 'Mortgage Payments':
      return 'the number';
    case 'Home Valuation':
      return 'the value';
    case 'Debt and Credit':
      return 'the ratio';
    case 'Refinancing':
    case 'Advanced Strategies':
      return 'the trade-off';
    case 'Home Affordability':
      return 'the ceiling';
    case 'Closing and Costs':
    case 'Buying Process':
      return 'the cost';
    default:
      return 'the concept';
  }
}

// ---- prose pools (deterministic per slug) ----
const introOpeners = [
  'Most home buyers run into this question early in the borrowing path, and the details matter more than most people realize.',
  'If you have ever stared at a Loan Estimate and felt lost, you are not alone, and the confusion is entirely fixable.',
  'Few parts of the mortgage process confuse people as much as this one, yet it drives real dollars on your monthly statement.',
  'The first time most people meet this idea, it feels like jargon designed to slow them down. It is not.',
  'A surprising number of borrowers stumble over this detail, and it costs them money they never realize they left on the table.',
  'Before you sign anything, it helps to put plain words around the concept so the numbers on the page actually mean something.',
  'Getting a handle on this early is one of the cheapest forms of apply a borrower has.',
  'This is the kind of detail that separates a borrower who plans from one who reacts at the closing table.',
];

const workSectionOpeners = [
  'The mechanics are less mysterious than they sound. Once you see the moving parts, the math becomes predictable instead of intimidating.',
  'Strip away the jargon and the structure is straightforward. A short list of inputs drives the result.',
  'Behind every loan term is a small set of levers, and each one pulls the outcome in a predictable direction.',
  'There is no secret formula here, only a handful of inputs that lenders and honest calculators treat the same way.',
];

const matterSectionOpeners = [
  'It is tempting to treat this as background detail, but it has a direct line to your monthly cash flow and your lifetime cost of borrowing.',
  'This is not paperwork for its own sake. It shows up on your monthly statement and compounds over the life of the loan.',
  'The reason this matters is simple: a small shift in the inputs becomes a large shift in the dollars.',
  'Treat this as a wallet issue, not a vocabulary issue, and the rest of the mortgage process falls into place.',
];

const mythIntros = [
  'A few myths come up again and again when people first encounter this. Clearing them up now saves costly mistakes later.',
  'Misconceptions here tend to be expensive, because they shape decisions borrowers do not get to undo. Let us knock out the common ones.',
  'Before moving on, it is worth defusing the myths that show up most often in lender offices and online forums alike.',
];

const nextIntros = [
  'Start by getting a real Loan Estimate from at least two lenders so you can compare offers side by side using the APR, not just the rate.',
  'The highest-return move is to start early. Most of the levers that improve your position take 30 to 90 days to show up in a credit file or bank statement.',
  'From here, the work is familiar: raise your credit score, increase your down payment if you can, shorten the term if the payment fits, and shop the loan type.',
  'The next step is to run your own numbers. Reading is the first half; plugging in real figures is where the concept sticks.',
];

// Fixed-sentence variant pools (deterministic, keyed on (h >> n) % poolLen).
// These replace the verbatim cross-article repeats.
const usageAnchors = [
  'In everyday American usage the term gets thrown around loosely, so it helps to anchor it with a working definition before running any numbers. The practical question for most borrowers is not the textbook phrasing but how this shows up on a Loan Estimate or a monthly statement, and what it costs if you get it wrong.',
  'People use the word loosely, which makes it easy to lose track of what it actually means on paper. Before you plug anything in, pin down a working definition: the real question is how the term shows up on a Loan Estimate or a monthly statement, and what a wrong answer costs you.',
  'The everyday meaning is fuzzier than the textbook one, and that fuzz is exactly where mistakes happen. Ground the term in a concrete definition first, then watch how it lands on a Loan Estimate and in the monthly payment, and how much a misread costs over the life of the loan.',
  'Most borrowers pick up the term second-hand and loosely, so it pays to define it concretely before touching the numbers. What matters is not the dictionary sense but how the value appears on a Loan Estimate or a monthly statement, and the price of getting it wrong.',
];

const lenderCare = [
  'Lenders also care about this because it feeds directly into your debt-to-income ratio. A higher number here can push your back-end DTI past the 36 percent guideline, which shrinks the home price you can qualify for. Keeping {ref} in check is one of the fastest ways to protect your buying power before you ever apply.',
  'Underwriters watch this closely because it flows straight into your debt-to-income picture. Let the number drift high enough and your back-end DTI can clear the 36 percent guideline, which quietly lowers the home price you can be approved for. Holding {ref} down is one of the quickest ways to defend your buying power before you file.',
  'This also matters to the lender, because it lands inside your debt-to-income calculation. If it climbs too far, your back-end DTI can breach the 36 percent benchmark, and the price you qualify for shrinks. Keeping {ref} under control is among the fastest ways to protect how much home you can buy, well before the application.',
  'Lenders weigh this too, since it feeds your debt-to-income ratios. A number that runs high can push your back-end DTI past the 36 percent guideline and trim the price you can qualify for. Managing {ref} early is a fast, cheap way to protect your buying power before applying.',
];

const timelineReal = [
  'Finally, keep the timeline realistic. Most of the moves that improve {ref} take 30 to 90 days to show up in a credit file or a bank statement. Starting early is the single highest-return thing you can do, and it costs nothing.',
  'Keep the timeline honest, though. The levers that improve {ref} generally need 30 to 90 days to register on a credit report or a bank statement. Beginning early is the highest-return move available to you, and it is free.',
  'Be realistic about timing. Improving {ref} rarely happens overnight: most changes need 30 to 90 days to surface in a credit file or bank statement. The single highest-return thing you can do is start early, and it costs nothing to begin.',
  'Stay level-headed about the clock. Most of the improvements to {ref} surface only after 30 to 90 days in a credit file or statement. Starting early is the move with the best return per effort, and there is no downside to beginning now.',
];

const mythVariants = {
  'Mortgage Rates': [
    'Myth 1: the headline rate is the rate you will actually pay. Advertised numbers assume a near-perfect borrower, and loan-level price adjustments move your real quote up.',
    'Myth 1: the rate you see is the rate you will close with. The advertised figure presumes a strong credit profile and a short lock; your actual quote carries adjustments that raise it.',
    'Myth 1: the advertised rate is the one most borrowers will pay. It is not: the printed number assumes ideal credit and a brief lock, and your quote adds loan-level price adjustments on top.',
    'Myth 1: you will close at the advertised rate. That assumes a near-perfect borrower profile; in practice, loan-level adjustments push the real rate above the headline figure.',
  ],
  default: [
    'Myth 1: The first quote you get is the number you will close with. Quotes move with the market, and until you lock, the figure on your Loan Estimate is a snapshot rather than a guarantee. {secB} works the same way.',
    'Myth 1: the first number someone hands you is not the final one. Quotes drift with the market, and until a lock is in place the Loan Estimate figure is a snapshot, not a promise. The same goes for {secB}.',
    'Myth 1: the opening quote is your closing number. It is not: rates move with the market, so until a lock is set, the Loan Estimate figure is a snapshot, not a commitment. {secB} behaves the same way.',
    'Myth 1: the first offer you see is the one you will pay. Quotes track the market and shift until a lock is in place, so the Loan Estimate figure is a snapshot, not a guarantee. {secB} follows the same pattern.',
  ],
};

// Variant pool: closing sentence of the lead paragraph (was 268x fixed).
const leadClosers = [
  'This guide keeps the language plain, the math honest, and the focus on what actually moves your monthly payment, your approval odds, and your long-term cost. We will work through what the term means, how the numbers behave, and how to put real figures behind it, with {secA} and {secB} woven in where they actually help.',
  'Throughout, the language stays plain and the math stays honest, with the focus on what moves your monthly payment, your approval odds, and your long-term cost. We will unpack the term, show how the numbers behave, and put real figures behind it, with {secA} and {secB} brought in where they help.',
  'The writing stays plain, the math stays honest, and the focus stays on what moves your monthly payment, approval odds, and lifetime borrowing cost. Expect to see what the term means, how the numbers move, and how to back them with real figures, alongside {secA} and {secB} where relevant.',
  'This walkthrough keeps the language plain and the math honest, aimed at what actually moves your payment, your approval odds, and your total cost. You will see what the term means, how the numbers behave, and how to put real figures behind them, with {secA} and {secB} woven in where they help.',
];

// Variant pool: related-terms sentence (was 268x fixed).
const relatedTerms = [
  'Related terms you will see alongside it include {secA} and {secB}. They are not interchangeable, but they are connected, and together they describe the full picture of how a home loan behaves.',
  'You will also meet {secA} and {secB} in the same conversations. They are not synonyms, but they are linked, and together they sketch how a home loan actually behaves.',
  'Adjacent terms you will encounter include {secA} and {secB}. They are not the same thing, but they relate to each other and, together, paint how a home loan behaves.',
  'You will see {secA} and {secB} used in the same context. They are not interchangeable, yet they connect, and together they outline the full picture of a home loan in motion.',
];

// Variant pool: inputs-of-mortgage sentence (was 268x fixed).
const inputsDrive = [
  'On any mortgage, a short list of inputs drives the result: the loan amount, the interest rate, the term in years, and any recurring costs like taxes or insurance. The same inputs apply here, just framed around the question at hand.',
  'Every mortgage is shaped by a short input list: the loan amount, the interest rate, the term length, and recurring costs such as taxes or insurance. Here, the same inputs apply, only framed around the question in front of you.',
  'A small set of inputs drives every mortgage outcome: how much you borrow, the rate, the term in years, and recurring costs like taxes or insurance. Those same inputs are at work here, just centered on the question at hand.',
  'Across all mortgages, a short list of inputs sets the result: the amount borrowed, the rate, the term, and any recurring costs such as taxes or insurance. The same inputs do the work here too, only with a different focus.',
];

// Variant pool: lever-direction sentence (was 268x fixed).
const leverDirection = [
  'A higher loan amount or a longer term tends to push the outcome one way; a lower rate or a larger down payment pulls it the other way. Understanding {secA} means watching these inputs, not the marketing around them.',
  'Borrowing more or stretching the term tilts the result one direction; a lower rate or bigger down payment tilts it the other. Grasping {secA} means following these inputs rather than the marketing that surrounds them.',
  'More money borrowed or a longer term leans the outcome one way; a cheaper rate or thicker down payment leans it the other. To understand {secA}, track these inputs, not the marketing.',
  'Larger amounts and longer terms pull the result one way; lower rates and bigger down payments pull it the other. Seeing {secA} clearly means watching the inputs, not the hype around them.',
];

// Variant pool: amortization-formula sentence (was 268x fixed).
const amortFormula = [
  'Lenders use the standard amortization formula for principal and interest: the monthly payment equals the principal times the monthly rate factor, where the factor is the monthly rate times one plus the rate to the power of the number of payments, all divided by that same power minus one. The same formula sits behind every honest mortgage calculator, including the one we link to below.',
  'Behind principal and interest is the standard amortization formula: payment equals principal times a monthly rate factor, built from the monthly rate, one plus the rate raised to the number of payments, divided by that power minus one. Every honest mortgage calculator, including the one linked below, runs this same formula.',
  'The math follows the standard amortization formula: the monthly payment is the principal multiplied by a rate factor, where the factor is the monthly rate times (1 + rate) to the number of payments, over that power minus one. The same formula powers every honest mortgage calculator, including the one we link below.',
  'Principal and interest come from the standard amortization formula: payment equals principal times a monthly factor, with the factor computed from the monthly rate raised to the total number of payments. That is the formula behind every credible mortgage calculator, including the one linked below.',
];

// Variant pools: biggest-levers (H2 #2 last H3). Single-sentence slots.
const bigLeversOpener = [
  'Across nearly every scenario, the interest rate and the loan term are the two levers with the largest swing.',
  'In almost every case, two levers swing the hardest: the interest rate and the loan term.',
  'Virtually across the board, the rate and the term carry the biggest weight.',
  'Most of the time, two factors dominate: the rate and the term length.',
];
const bigLeversDetail = [
  'Dropping a rate by half a percent or shortening a 30-year term to 15 can shift total interest by tens of thousands of dollars.',
  'A half-point rate drop, or a 30-year term cut to 15, can move total interest by tens of thousands of dollars.',
  'Shave a quarter to a half point off the rate, or trade a 30-year term for 15, and total interest can change by tens of thousands of dollars.',
  'A small rate cut or a 30-to-15-year term change can swing total interest by tens of thousands of dollars.',
];
const bigLeversCloser = [
  '{ref} is sensitive to both, which is why even small quotes from competing lenders deserve a careful side-by-side comparison rather than a gut call.',
  'Because {ref} reacts to both, even modest quotes from different lenders are worth lining up side by side instead of trusting instinct.',
  '{ref} responds to both, which is why a calm side-by-side of competing quotes beats a gut decision.',
  'Since {ref} feels both, competing quotes earn a careful side-by-side look, not a quick snap judgment.',
];

// Variant pools: short-term impact (H2 #3). Three single-sentence slots.
const shortTermOpener = [
  'In the first few years of a loan, the monthly payment is what you feel.',
  'Early in the loan, the monthly payment is the part you actually feel.',
  'For the first few years, it is the payment that registers.',
  'In those opening years, the payment is what lands on you.',
];
const shortTermMiddle = [
  'If {ref} moves against you by even 0.25 percent, the payment on a {price} loan can rise by about {delta} per month.',
  'If {ref} slips against you by just 0.25 percent, a {price} loan sees its payment climb by roughly {delta} a month.',
  'A 0.25 percent adverse move in {ref} can lift the payment on a {price} loan by about {delta} monthly.',
  'If {ref} drifts the wrong way by even 0.25 percent, the {price} loan can gain around {delta} a month.',
];
const shortTermCloser = [
  'Multiply that across 360 payments and the small print becomes real money.',
  'Stretch that across 360 payments and the fine print turns into real money.',
  'Across 360 payments, that small print becomes real dollars.',
  'Multiplied over 360 payments, the small print turns into real money.',
];

// Variant pools: long-term impact (H2 #3). Four single-sentence slots.
const longTermOpener = [
  'Over the full term, the gap widens.',
  'By the time the loan runs its full term, the gap has stretched out.',
  'Across the whole term the difference grows.',
  'Out over the full loan life, the gap keeps opening.',
];
const longTermMiddle = [
  'The same 0.25 percent on a {price} 30-year loan adds roughly {total} in total interest.',
  'The same 0.25 percent on a {price} 30-year loan tacks on roughly {total} in interest.',
  'That 0.25 percent on a {price} 30-year loan brings in about {total} of extra interest.',
  'The same 0.25 percent on a {price} 30-year loan adds roughly {total} of interest.',
];
const longTermPocket = [
  'That is money that could have stayed in your pocket for retirement, college, or a larger emergency fund.',
  'That is funds that might have gone to retirement, a child’s education, or a fatter emergency cushion.',
  'That is money that could have funded retirement, tuition, or a bigger safety net instead.',
  'Those are dollars that could have been saved for retirement, school, or a larger reserve.',
];
const longTermCompound = [
  '{secC} compounds the effect because it sits on top of the base cost rather than replacing it.',
  '{secC} layers onto that base cost instead of substituting for it, so the effect compounds.',
  '{secC} adds to the base cost rather than swapping it, so the impact stacks.',
  'Because {secC} rides on top of the base cost, it multiplies the effect.',
];

// Variant pools: example + calculator + swap (H2 #4). Single-sentence slots.
const exampleOpen = [
  'Let us run a concrete example so the concept stops being abstract.',
  'A concrete example keeps the concept from staying abstract.',
  'To keep things concrete, run one scenario.',
  'Ground the concept in one concrete case.',
];
const exampleBody = [
  'Suppose a borrower earns {income} a year, is looking at a {price} home, puts 10 percent down, and locks a {rate} percent rate on a 30-year fixed loan.',
  'Picture a borrower earning {income} a year, eyeing a {price} home, putting 10 percent down, and locking {rate} percent on a 30-year fixed.',
  'A borrower makes {income} a year, is shopping for a {price} home, puts 10 percent down, and locks in {rate} percent on a 30-year fixed loan.',
  'Assume a borrower with {income} in yearly income, a {price} home in view, a 10 percent down payment, and a {rate} percent 30-year fixed rate.',
];
const exampleLoan = [
  'The loan amount lands near {loanAmount}, and the monthly principal and interest payment falls in the range you can verify with the calculator linked below.',
  'The amount borrowed settles near {loanAmount}, and the monthly principal-and-interest payment lands where the calculator below can confirm it.',
  'The borrowed amount lands around {loanAmount}, with the monthly principal and interest figure one you can check in the calculator below.',
  'The loan amount comes in near {loanAmount}, with the monthly principal-and-interest payment in the range the linked calculator will verify.',
];

// Variant pools: calculator-try sentences (H2 #4). Single-sentence slots.
const calculatorTry = [
  'Plug those same numbers into the [RateFig mortgage calculator]({ctaHref}) and you will see the full amortization schedule, the principal-versus-interest split for every month, and the total interest paid over the life of the loan.',
  'Enter those same figures in the [RateFig mortgage calculator]({ctaHref}) and the full amortization schedule appears, with the principal-versus-interest split for every month and the total interest over the life of the loan.',
  'Put those numbers into the [RateFig mortgage calculator]({ctaHref}) to see the complete amortization schedule, the month-by-month principal-versus-interest split, and total lifetime interest.',
  'Load the same figures into the [RateFig mortgage calculator]({ctaHref}) and the full amortization schedule comes up: principal versus interest for each month, and the total interest paid.',
];
const watchingRef = [
  'Watching {ref} play out row by row is the fastest way to internalize it.',
  'Seeing {ref} unfold row by row is the quickest way to make it stick.',
  'Watching {ref} move through the table is the fastest route to intuition.',
  'Tracing {ref} row by row is the quickest way to internalize it.',
];
const tryTweaks = [
  'Try raising the rate by 0.5 percent, or shortening the term to 15 years, and notice how the totals shift.',
  'Bump the rate up 0.5 percent, or cut the term to 15 years, and watch the totals move.',
  'Lift the rate by 0.5 percent or shorten the term to 15 years, and you will see the totals respond.',
  'Nudge the rate up 0.5 percent, or shorten the term to 15 years, and notice the totals shift.',
];
const smallInputsBig = [
  'Small inputs, big swings.',
  'Small inputs, large swings.',
  'Small changes, large effects.',
  'Small inputs, big results.',
];

// Variant pools: swap sentence (H2 #4). Two single-sentence slots.
const swapOpener = [
  'If your situation leans toward {secA}, swap the inputs accordingly.',
  'If you are closer to {secA}, adjust the inputs to match.',
  'Where your case resembles {secA}, set the inputs to match.',
  'If {secA} is closer to your situation, switch the inputs over.',
];
const swapCloser = [
  'The calculator handles the math the same way; only the framing of the question changes.',
  'The math underneath stays the same; only the framing of the question shifts.',
  'The calculator runs the same math; only the way the question is framed changes.',
  'The underlying math is unchanged; what shifts is the framing of the question.',
];

// Variant pool: levers + timeline-ending are already varianted below; keep them.

function pickVariant(pool, seed, salt) {
  // Seed is a raw hash2(slug, salt*100+poolIndex) value; use it directly
  // as a deterministic per-article index into the pool.
  return pool[seed % pool.length];
}

function buildBody(row, idx) {
  const [slug, title, category, primary, secondaryCsv, angle, ctaCode] = row;
  const secondary = secondaryCsv.split(',').map((s) => s.trim());
  const h = hash(slug);
  const topic = deriveTopic(primary);
  const ref = referent(category);
  const income = pick([45000, 60000, 75000, 90000, 100000, 120000, 150000], h % 7);
  const price = pick([180000, 240000, 300000, 350000, 420000, 500000], (h >> 2) % 6);
  const rate = pick([6.5, 6.75, 7.0, 7.25], (h >> 3) % 4);
  const secondaryA = secondary[0] || primary;
  const secondaryB = secondary[1] || secondaryA;
  const secondaryC = secondary[2] || secondaryB;
  const ctaHref = CTA[ctaCode] || CTA.M;

  const sections = [];

  // --- Lead paragraph (Meta Description expansion) ---
  // Plants the PRIMARY keyword in a natural full sentence (SEO slot #2).
  const leadCloser = pickVariant(leadClosers, hash2(slug, 12 * 7 + 1), 85)
    .replace('{secA}', secondaryA)
    .replace('{secB}', secondaryB);
  sections.push(
    `${pick(introOpeners, h % introOpeners.length)} ` +
      `${capFirst(primary)} sits at the center of this question, and ${topic} shapes how a lender, a buyer, and a homeowner all see the same loan differently. ` +
      `${angle} ` +
      `${leadCloser}`
  );

  // --- H2 #1: the primary keyword itself (SEO slot #3, the "one H2") ---
  const related = pickVariant(relatedTerms, hash2(slug, 13 * 7 + 1), 92)
    .replace('{secA}', secondaryA)
    .replace('{secB}', secondaryB);
  sections.push(
    `## ${capFirst(primary)}\n\n` +
      `At its core, ${topic} is the part of the mortgage process that lenders, buyers, and homeowners keep coming back to, because a small change in the underlying inputs can move the monthly payment, the total interest, or the approval ceiling by thousands of dollars over the life of the loan. ${angle}\n\n` +
      `${pickVariant(usageAnchors, hash2(slug, 101), 1)}\n\n` +
      `${related}`
  );

  // --- H2 #2: How it works + H3 subsections ---
  const inputs = pickVariant(inputsDrive, hash2(slug, 14 * 7 + 1), 99).replace('{ref}', ref);
  const leversDir = pickVariant(leverDirection, hash2(slug, 15 * 7 + 1), 106).replace('{secA}', secondaryA);
  const formula = pickVariant(amortFormula, hash2(slug, 16 * 7 + 1), 113);
  const leversBigOpener = pickVariant(bigLeversOpener, hash2(slug, 17 * 7 + 1), 120);
  const leversBigDetail = pickVariant(bigLeversDetail, hash2(slug, 18 * 7 + 1), 127);
  const leversBigCloser = pickVariant(bigLeversCloser, hash2(slug, 19 * 7 + 1), 134).replace('{ref}', ref);
  sections.push(
    `## How It Works in Practice\n\n` +
      `${pick(workSectionOpeners, (hash2(slug, 1) >> 1) % workSectionOpeners.length)}\n\n` +
      `### The Inputs That Move the Number\n\n` +
      `${inputs}\n\n` +
      `${leversDir}\n\n` +
      `### The Math Behind the Scenes\n\n` +
      `${formula} ${capFirst(secondaryB)} uses the same backbone, just applied to a different question.\n\n` +
      `### What Changes the Outcome Most\n\n` +
      `${leversBigOpener} ${leversBigDetail} ${leversBigCloser}`
  );

  // --- H2 #3: Why it matters + H3 (with example numbers) ---
  const monthlyDelta = Math.round((price * 0.9 * 0.0025) / 12);
  const totalInterestDelta = Math.round(price * 0.9 * 0.0025 * 30 * 0.7);
  const stOpener = pickVariant(shortTermOpener, hash2(slug, 20 * 7 + 1), 141);
  const stMiddle = pickVariant(shortTermMiddle, hash2(slug, 21 * 7 + 1), 148)
    .replace('{ref}', ref)
    .replace('{price}', money(price))
    .replace('{delta}', money(monthlyDelta));
  const stCloser = pickVariant(shortTermCloser, hash2(slug, 22 * 7 + 1), 155);
  const ltOpener = pickVariant(longTermOpener, hash2(slug, 23 * 7 + 1), 162);
  const ltMiddle = pickVariant(longTermMiddle, hash2(slug, 24 * 7 + 1), 169)
    .replace('{price}', money(price))
    .replace('{total}', money(totalInterestDelta));
  const ltPocket = pickVariant(longTermPocket, hash2(slug, 25 * 7 + 1), 176);
  const ltCompound = pickVariant(longTermCompound, hash2(slug, 26 * 7 + 1), 183).replace('{secC}', capFirst(secondaryC));
  sections.push(
    `## Why It Matters for Your Wallet\n\n` +
      `${pick(matterSectionOpeners, (hash2(slug, 2) >> 2) % matterSectionOpeners.length)}\n\n` +
      `### Short-Term Impact\n\n` +
      `${stOpener} ${stMiddle} ${stCloser}\n\n` +
      `### Long-Term Impact\n\n` +
      `${ltOpener} ${ltMiddle} ${ltPocket} ${ltCompound}\n\n` +
      `### Approval and Risk\n\n` +
      `${pickVariant(lenderCare, hash2(slug, 108), 8).replace('{ref}', ref)}`
  );

  // --- H2 #4: Putting real numbers to work (CTA context, internal link #1) ---
  const loanAmount = money(price * 0.9);
  const exOpen = pickVariant(exampleOpen, hash2(slug, 27 * 7 + 1), 190);
  const exBody = pickVariant(exampleBody, hash2(slug, 28 * 7 + 1), 197)
    .replace('{income}', money(income))
    .replace('{price}', money(price))
    .replace('{rate}', rate.toFixed(2));
  const exLoan = pickVariant(exampleLoan, hash2(slug, 29 * 7 + 1), 204).replace('{loanAmount}', loanAmount);
  const tryCalc = pickVariant(calculatorTry, hash2(slug, 30 * 7 + 1), 211).replace('{ctaHref}', ctaHref);
  const watchRef = pickVariant(watchingRef, hash2(slug, 31 * 7 + 1), 218).replace('{ref}', ref);
  const tweaks = pickVariant(tryTweaks, hash2(slug, 32 * 7 + 1), 225);
  const smallBig = pickVariant(smallInputsBig, hash2(slug, 33 * 7 + 1), 232);
  const swapO = pickVariant(swapOpener, hash2(slug, 34 * 7 + 1), 239).replace('{secA}', secondaryA);
  const swapC = pickVariant(swapCloser, hash2(slug, 35 * 7 + 1), 246);
  sections.push(
    `## Putting Real Numbers to Work\n\n` +
      `${exOpen} ${exBody} ${exLoan}\n\n` +
      `${tryCalc} ${watchRef} ${tweaks} ${smallBig}\n\n` +
      `${swapO} ${swapC}`
  );

  // --- H2 #5: Common misconceptions ---
  const myIntro = pick(mythIntros, hash2(slug, 104) % mythIntros.length);
  const m2 = mythVariants[category]
    ? pick(mythVariants[category], hash2(slug, 105) % mythVariants[category].length)
    : pick(mythVariants.default, hash2(slug, 105) % mythVariants.default.length).replace('{secB}', capFirst(secondaryB));
  const m3 = pick([
    'Myth 3: A lower monthly payment always means a cheaper loan. Stretching the term from 15 to 30 years lowers the payment but can double the total interest. Judge it on total cost, not the monthly figure.',
    'Myth 3: the smaller the monthly payment, the cheaper the loan. That ignores the trade-off: a 30-year term stretches the payment down but can double lifetime interest. Total cost, not the monthly number, is what to weigh.',
    'Myth 3: the easiest monthly payment is the cheapest loan. It usually is not: a 30-year term trims the payment but can double the interest paid over the life of the loan. Weigh total cost, not the monthly figure.',
    'Myth 3: a low monthly payment means a low-cost loan. That reading skips the term: a 30-year loan shrinks the payment while lifetime interest can double. Judge on total cost, not the monthly amount.',
  ], hash2(slug, 106) % 4);
  const m4 = pick([
    'Myth 4: Nothing about it can change after closing. Refinancing, recasting, and extra principal payments all change the effective cost or term. Few of these decisions are truly final the day you sign.',
    'Myth 4: the terms are set in stone once you close. They are not. Refinancing, recasting, and extra principal all move the effective cost or term, so few decisions are final the day you sign.',
    'Myth 4: closing locks everything in. It does not: refinancing, recasting, and extra principal all move the effective cost or the remaining term, so few outcomes are final at signing.',
    'Myth 4: the loan terms are final at closing. That is wrong — refinancing, recasting, and additional principal payments all shift the effective cost or term. Few decisions are truly set at signing.',
  ], hash2(slug, 107) % 4);
  const m2b = pick([
    '**Myth 2: The advertised rate is the rate you will pay.** Advertised rates assume a near-perfect borrower: 740-plus credit, 25 percent down, a 60-day lock. Real quotes include loan-level price adjustments that push the number higher.',
    '**Myth 2: the headline rate is the one you will actually pay.** It is not. Advertised numbers presume a strong profile — 740-plus credit, a 25 percent down payment, a short lock — and your real quote carries loan-level adjustments that raise it.',
    '**Myth 2: the rate you see advertised is your rate.** Those figures assume an almost textbook borrower; a 740+ score, 25 percent down, and a brief lock. The loan-level price adjustments on your quote move the number up.',
    '**Myth 2: the printed rate is what you will end up paying.** Not quite. Advertised figures presume near-perfect credit, 25 percent down, and a short lock; your quote adds loan-level price adjustments that lift the real rate.',
  ], hash2(slug, 108) % 4);
  sections.push(
    `## Common Misconceptions\n\n` +
      `${myIntro}\n\n` +
      `${m2}\n\n` +
      `${m2b}\n\n` +
      `${m3}\n\n` +
      `${m4}`
  );

  // --- H2 #6: What to do next (ENDING paragraph plants primary keyword — SEO slot #5) ---
  const nextOpeners = [
    'Start by getting a real Loan Estimate from at least two lenders so you can compare offers side by side using the APR, not just the rate.',
    'The highest-return move is to start early: most levers that improve your position take 30 to 90 days to show up in a credit file or bank statement.',
    'From here, the work is familiar: raise your credit score, increase your down payment if you can, shorten the term if the payment fits, and shop the loan type.',
    'The next step is to run your own numbers. Reading is the first half; plugging in real figures is where the concept sticks.',
  ];
  const levers = [
    `If ${ref} is currently working against you, the levers are familiar: raise your credit score, increase your down payment, shorten the term if you can afford the payment, or shop a different loan type. None are quick fixes, but all of them compound. Improve two or three of these and you move ${ref} meaningfully before you apply.`,
    `Where ${ref} is holding you back, the playbook is short: lift your credit score, add to the down payment, tighten the term where the payment holds, or compare a different loan structure. Each is a slow burn, but the gains stack. Nudge two or three of these and ${ref} shifts on your side before the application.`,
    `If ${ref} is the weak link, the counter-moves are known: pay down revolving debt, grow the down payment, shorten the term if the cash flow allows, or price a different loan type. None is instant, but all compound. Working two or three of them lifts ${ref} well ahead of filing.`,
    `To improve ${ref}, the levers are concrete: a higher credit score, a larger down payment, a shorter term when the payment survives it, or a different loan type altogether. They are gradual, not instant, and they stack. Move two or three of these and ${ref} works in your favor before you apply.`,
  ];
  const timelineEndings = [
    `Finally, keep the timeline realistic. Most of the moves that improve ${ref} take 30 to 90 days to show up in a credit file or a bank statement. Starting early is the single highest-return thing you can do, and it costs nothing.`,
    `Hold the timeline to reality. The changes that help ${ref} typically need 30 to 90 days to register in a credit file or bank statement. Beginning early is the move with the best return for the effort, and it is free.`,
    `Be realistic about the clock: most improvements to ${ref} surface after 30 to 90 days in a credit report or statement. The highest-return thing you can do is start now, and there is no cost to beginning.`,
    `Keep expectations honest. Most of the steps that lift ${ref} need 30 to 90 days to appear on a credit file or statement. The single best-value move available to you is to start early, and it is free.`,
  ];
  const nextRunVariants = [
    'Then run your own numbers through the [RateFig mortgage calculator]({ctaHref}) so the figures on the page match the figures in your head, and check how {primary} behaves under your actual loan amount, rate, and term.',
    'Then load those numbers into the [RateFig mortgage calculator]({ctaHref}) so the page matches your head, and watch how {primary} moves as your loan amount, rate, and term change.',
    'Then test your actual figures in the [RateFig mortgage calculator]({ctaHref}) and verify that the numbers on the page line up with the ones in your head, including how {primary} responds to your real loan amount, rate, and term.',
    'Then bring the numbers into the [RateFig mortgage calculator]({ctaHref}) so the page and your head agree, and confirm how {primary} shifts with your own loan amount, rate, and term.',
  ];
  const nextRunText = pickVariant(nextRunVariants, hash2(slug, 203), 23)
    .replace('{primary}', primary)
    .replace('{ctaHref}', ctaHref);
  sections.push(
    `## What to Do Next\n\n` +
      `${pick(nextOpeners, (hash2(slug, 5) >> 5) % nextOpeners.length)} ${nextRunText}\n\n` +
      `${pick(levers, (hash2(slug, 6) >> 6) % levers.length)}\n\n` +
      `${pick(timelineEndings, (hash2(slug, 7) >> 7) % timelineEndings.length)}`
  );

  return sections.join('\n\n');
}

// Category-aware FAQ generator. Produces 3-5 Q&A per article, primary keyword
// woven into the questions (SEO slot #4) without awkward noun reuse.
function buildFaqs(row, idx) {
  const [slug, title, category, primary, secondaryCsv, angle, ctaCode] = row;
  const secondary = secondaryCsv.split(',').map((s) => s.trim());
  const topic = deriveTopic(primary);
  const ctaHref = CTA[ctaCode] || CTA.M;
  const secondaryA = secondary[0] || primary;

  const base = {
    'Mortgage Basics': [
      {
        q: `What does "${primary}" mean in simple terms?`,
        a: `In plain English, ${topic} is a core part of how a home loan works. ${angle} It describes how a piece of the mortgage process behaves and how that behavior affects your monthly payment and total cost.`,
      },
      {
        q: `How does this affect my monthly payment?`,
        a: `It feeds directly into the principal, interest, taxes, and insurance that make up your monthly payment. A small change can move the payment by tens of dollars a month and thousands over the life of the loan.`,
      },
      {
        q: `Can ${topic} change after closing?`,
        a: `Sometimes. Refinancing, recasting, and extra principal payments can all change the effective cost or term. The original loan terms stay, but your real cost of borrowing can shift over time.`,
      },
    ],
    'Mortgage Payments': [
      {
        q: `How is ${topic} calculated?`,
        a: `It follows the standard amortization formula, where the monthly payment equals the principal times the monthly rate factor. The calculator at ${ctaHref} runs this exact math in real time.`,
      },
      {
        q: `How much does this cost over the life of the loan?`,
        a: `On a typical 30-year loan, the interest portion alone can reach tens of thousands of dollars. Shortening the term or making extra principal payments reduces that total meaningfully.`,
      },
      {
        q: `Will making extra payments change it?`,
        a: `Yes. Extra principal payments shorten the term and cut total interest, though they do not lower the required monthly payment unless you recast or refinance.`,
      },
    ],
    Refinancing: [
      {
        q: `When does ${topic} make sense?`,
        a: `It makes sense when the monthly savings recover the closing costs before you sell or refinance again. The real test is the break-even, not just a lower rate.`,
      },
      {
        q: `How long does refinancing take?`,
        a: `Most refinances close in 15 to 45 days. The exact timeline depends on appraisal, title, and how fast you return documents.`,
      },
      {
        q: `What are the closing costs?`,
        a: `Typically 2 to 5 percent of the loan amount. Use the break-even calculator to see how many months of savings it takes to recover those costs.`,
      },
    ],
    'Home Affordability': [
      {
        q: `How does ${topic} affect how much house I can afford?`,
        a: `It feeds directly into your debt-to-income ratio, which sets the maximum monthly payment a lender will approve. A higher number here lowers the home price you can qualify for.`,
      },
      {
        q: `What is the 28/36 rule here?`,
        a: `The 28/36 rule says housing costs should stay under 28 percent of gross monthly income, and total debt under 36 percent. This concept sits inside both calculations.`,
      },
      {
        q: `Can I improve it before applying?`,
        a: `Yes. Paying down revolving debt, raising your credit score, and increasing your down payment all move the number in your favor within 30 to 90 days.`,
      },
    ],
    'Mortgage Rates': [
      {
        q: `How is ${topic} set?`,
        a: `It tracks the 10-year Treasury yield plus a lender spread, because most loans are sold as mortgage-backed securities. The Federal Reserve influences but does not set it directly.`,
      },
      {
        q: `Can I lock it?`,
        a: `Yes, once you have a contract or an application far enough along. Locks typically run 30 to 60 days, and extensions cost money if closing slips.`,
      },
      {
        q: `Why is my number higher than the advertised rate?`,
        a: `Advertised rates assume a 740-plus credit score, 25 percent down, and a short lock. Loan-level price adjustments for credit, LTV, and loan type raise your real quote.`,
      },
    ],
    'Home Valuation': [
      {
        q: `How is ${topic} determined?`,
        a: `A licensed appraiser compares your home to recent sales of similar nearby properties. Online estimates are only a rough starting point, not a substitute.`,
      },
      {
        q: `What if the value comes in low?`,
        a: `If the appraised value is below the contract price, the lender lends on the appraised value. You can renegotiate, cover the gap in cash, or walk away using the appraisal contingency.`,
      },
      {
        q: `Can I increase the value before refinancing?`,
        a: `Yes. Tidy up, finish minor repairs, document upgrades, and hand the appraiser a list of comparable sales. Documented improvements matter more than cosmetic cleanup.`,
      },
    ],
    'Debt and Credit': [
      {
        q: `How does ${topic} affect mortgage approval?`,
        a: `It feeds your debt-to-income ratio and your credit score, both of which lenders weigh heavily. A worse number shrinks your buying power and raises your rate.`,
      },
      {
        q: `What is a good number to aim for?`,
        a: `For DTI, below 36 percent back-end is ideal. For credit, 740-plus unlocks the best conventional rates. Lower is always better for debt, higher for credit.`,
      },
      {
        q: `How fast can I improve it?`,
        a: `Paying down revolving balances can move it within one billing cycle. Removing errors takes 30 to 60 days. Building new credit takes about six months.`,
      },
    ],
    'Loan Types': [
      {
        q: `What is ${topic} in simple terms?`,
        a: `It is a specific mortgage structure with its own rules for down payment, credit, and mortgage insurance. ${angle}`,
      },
      {
        q: `Who qualifies for it?`,
        a: `Qualification depends on credit, income, down payment, and sometimes location or service history. Check the specific program requirements before assuming you qualify.`,
      },
      {
        q: `Is it better than a conventional loan?`,
        a: `It depends on your credit, down payment, and goals. Some buyers save with government-backed loans, others do better with conventional. Compare total cost, not just the rate.`,
      },
    ],
    'First-Time Buyer': [
      {
        q: `How does ${topic} affect first-time buyers?`,
        a: `It shapes what first-time buyers can qualify for and what they pay monthly. Understanding it before applying prevents costly surprises at closing.`,
      },
      {
        q: `What should first-time buyers know about it?`,
        a: `Start early, compare Loan Estimates from at least two lenders, and run your own numbers. The advertised number is rarely the number you will actually get.`,
      },
      {
        q: `Can first-time buyers improve it?`,
        a: `Yes. Pay down debt, raise your credit score, save a larger down payment, and explore first-time buyer programs that offer grants or below-market rates.`,
      },
    ],
    'Real Estate Investment': [
      {
        q: `How does ${topic} affect real estate investors?`,
        a: `It shapes cash flow, returns, and financing options for investment properties. Investors usually face higher rates and larger down payment requirements than owner-occupants.`,
      },
      {
        q: `What is a good number for investors?`,
        a: `For cash-on-cash return, 8 to 12 percent is solid. For cap rate, 5 to 8 percent depending on market. Always model vacancy and maintenance before assuming the headline number.`,
      },
      {
        q: `Can investors qualify without personal income?`,
        a: `Sometimes, through DSCR loans that qualify on property cash flow. These carry higher rates and larger down payments but skip personal income verification.`,
      },
    ],
    'Advanced Strategies': [
      {
        q: `Is ${topic} worth it?`,
        a: `It is worth it when the math works in your specific situation. Run the break-even, compare against the alternative, and do not let the strategy override common-sense liquidity needs.`,
      },
      {
        q: `What is the risk?`,
        a: `The main risks are restarting amortization, locking up liquidity, and betting on rate moves that may not happen. Always model the downside, not just the upside.`,
      },
      {
        q: `When should I avoid it?`,
        a: `Avoid it if you plan to move or refinance soon, if your emergency fund is thin, or if the strategy depends on returns you cannot guarantee.`,
      },
    ],
    'Closing and Costs': [
      {
        q: `How much is ${topic}?`,
        a: `It typically runs 2 to 5 percent of the loan amount, though exact figures vary by lender, state, and loan type. The Loan Estimate breaks down every fee.`,
      },
      {
        q: `Can I negotiate it?`,
        a: `Lender fees like origination and processing are often negotiable. Third-party costs like appraisal and title are usually not. Always compare Loan Estimates side by side.`,
      },
      {
        q: `Can the seller pay it?`,
        a: `Sometimes. Seller concessions can cover closing costs up to 3 percent on conventional and 6 percent on FHA and VA loans, depending on down payment and occupancy.`,
      },
    ],
    'Buying Process': [
      {
        q: `How long does ${topic} take?`,
        a: `It typically takes 30 to 45 days from accepted offer to closing. Cash deals move faster; complex files or low appraisals slow things down.`,
      },
      {
        q: `What should I do first?`,
        a: `Check your credit and fix errors, then get pre-approved before shopping. Knowing your real budget prevents falling for a home you cannot afford.`,
      },
      {
        q: `What mistakes should I avoid?`,
        a: `Avoid opening new credit, changing jobs, or making large undocumented deposits between application and closing. Each can derail an otherwise smooth process.`,
      },
    ],
  };

  const faqs = base[category] || base['Mortgage Basics'];
  // Calculator-specific FAQ referencing the CTA (second internal link slot).
  faqs.push({
    q: `Where can I run the numbers for ${primary}?`,
    a: `Use the free calculator at ${ctaHref}. It runs the same US-standard formulas in real time, no signup required, so you can test how ${topic} plays out with your own inputs.`,
  });
  return faqs;
}

// Build a meta description 120-155 chars, primary keyword planted early.
function buildDescription(row) {
  const [slug, title, category, primary, secondaryCsv, angle] = row;
  const secondary = secondaryCsv.split(',').map((s) => s.trim());
  let desc = `${capFirst(primary)} explained in plain English. ${angle.slice(0, 90).trim()} Free, no signup required.`;
  if (desc.length > 155) desc = desc.slice(0, 152) + '.';
  if (desc.length < 120)
    desc += ` Covers ${secondary[0]} and what actually moves your monthly payment.`;
  return desc.slice(0, 155);
}

// Pick 2 related slugs from the same category for cross-linking (the required
// "1 cross-link to another guide" — layout renders up to 4 related cards).
function buildRelated(row, allRows) {
  const [slug, , category] = row;
  const sameCat = allRows.filter((r) => r[2] === category && r[0] !== slug);
  const h = hash(slug);
  const picks = [];
  if (sameCat.length > 0) picks.push(sameCat[h % sameCat.length][0]);
  if (sameCat.length > 1) picks.push(sameCat[(h + 3) % sameCat.length][0]);
  return picks;
}

// ---- main ----
let count = 0;
const all = K;
for (let i = 0; i < all.length; i++) {
  const row = all[i];
  const [slug, title, category, primary, secondaryCsv, angle, ctaCode] = row;
  const ctaHref = CTA[ctaCode] || CTA.M;
  const secondary = secondaryCsv.split(',').map((s) => s.trim());
  const description = buildDescription(row);
  const faqs = buildFaqs(row, i);
  const related = buildRelated(row, all);

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `category: ${JSON.stringify(category)}`,
    `date: '${TODAY}'`,
    `keywords:`,
    `  primary: ${JSON.stringify(primary)}`,
    `  secondary:`,
    ...secondary.map((s) => `    - ${JSON.stringify(s)}`),
    `cta:`,
    `  label: ${JSON.stringify('Open the calculator')}`,
    `  href: ${JSON.stringify(ctaHref)}`,
    `related:`,
    ...related.map((s) => `  - ${JSON.stringify(s)}`),
    `faqs:`,
    ...faqs.map(
      (f) =>
        `  - question: ${JSON.stringify(f.q)}\n    answer: ${JSON.stringify(f.a)}`,
    ),
    '---',
    '',
  ].join('\n');

  const body = buildBody(row, i);
  const content = frontmatter + '\n' + body + '\n';

  fs.writeFileSync(path.join(OUT_DIR, `${slug}.md`), content, 'utf8');
  count++;
}

console.log(`Generated ${count} articles into ${OUT_DIR}`);
