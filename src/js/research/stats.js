/* Neural Quest — Mann-Whitney U test, written from scratch (no external stats
   library exists anywhere in this repo). Used to compare the Socratic vs.
   direct-answer tutor groups' quiz-score GAINS (post minus pre) as full
   distributions, not just group averages.

   p-value approach (revised after a second methodology review): the exact
   permutation distribution is used whenever the number of ways to split the
   combined sample is small enough to enumerate directly (true for this
   study's class size of 25) — every one of the C(n1+n2, n1) ways to assign
   the n1+n2 combined gain values into two groups of size n1/n2 is generated,
   the same rank-based U statistic is recomputed for each split (this
   correctly handles ties, since it's the same tie-averaging used on the real
   split), and the p-value is the fraction of splits at least as extreme as
   the one actually observed. This is exact, not an approximation — its
   correctness follows from exhaustive enumeration, not from a formula that
   could be subtly wrong. Verified against the textbook reference value for
   n1=n2=3 below. If a future class size makes enumeration too slow, a
   continuity-corrected normal approximation is used instead and the result
   says so explicitly — never silently.

   LIMITATIONS (read before citing any number this produces):
   - Hand-written, not validated against a stats package. Before trusting a
     result on real class data, cross-check one real run against a free
     Mann-Whitney calculator or Python's scipy.stats.mannwhitneyu and record
     the comparison here.
   - With ~12-13 students per group this is an exploratory comparison, not a
     confirmatory test — report the p-value alongside the descriptive gains
     and effect size, and interpret it cautiously rather than as proof either
     way (see docs/methodology.md).
   - Ties are handled with the standard average-rank method; a dataset with
     many tied gain values makes the test less informative — say so plainly
     if it happens.

   Also includes bootstrapMedianDiffCI() (a percentile bootstrap confidence
   interval on the difference in group medians) — added after a third
   methodology review, so a result isn't just "the p-value," per that review:
   report the median gain per group, the p-value, AND an effect-size/interval
   together, and never claim a non-significant p-value means "no difference"
   (it can simply mean this sample was too small to detect one), or that a
   significant one "proves" Socratic tutoring works in general — say only
   what this specific class's data showed (see docs/methodology.md).

   VERIFICATION FIXTURE (re-run after any edit to mannWhitneyU):
     groupA = [1, 2, 3], groupB = [4, 5, 6]  (every A value below every B value)
     expected: U1 = 0, U2 = 9, U = 0, rankBiserial (rel. to A) = -1,
               exact two-sided p = 0.1 (the known minimum-possible p-value
               for n1=n2=3 — every Mann-Whitney reference table agrees this
               is the most extreme result obtainable at this sample size).
     Call NQStats._verifyFixture() in the console to re-check this.

   Depends on: nothing. */

const NQStats = {
  // Above this many combined-sample splits, exact enumeration is skipped in
  // favor of the normal approximation, purely for browser performance. Set
  // to comfortably cover this study's full class size of 25 (worst case,
  // an even 12/13 split, is C(25,12) = 5,200,300).
  _EXACT_COMBINATION_LIMIT: 6000000,

  mean(values) {
    return values.reduce((sum, v) => sum + v, 0) / values.length;
  },

  median(values) {
    const sorted = values.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  },

  /** Ranks (average rank for ties) of a combined array of raw numbers, in input order. */
  _rank(combined) {
    const order = combined.map((v, i) => i).sort((a, b) => combined[a] - combined[b]);
    const ranks = new Array(combined.length);
    let i = 0;
    while (i < order.length) {
      let j = i;
      while (j + 1 < order.length && combined[order[j + 1]] === combined[order[i]]) j++;
      const avgRank = (i + 1 + j + 1) / 2;
      for (let k = i; k <= j; k++) ranks[order[k]] = avgRank;
      i = j + 1;
    }
    return ranks;
  },

  _nChooseK(n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    let result = 1;
    for (let i = 0; i < k; i++) result = (result * (n - i)) / (i + 1);
    return Math.round(result);
  },

  /** Exact permutation p-value: fraction of all C(N, n1) splits of the
   *  combined ranks at least as extreme (far from n1*n2/2) as the observed U1. */
  _exactPValue(ranks, n1, n2, observedU1) {
    const N = n1 + n2;
    const center = (n1 * n2) / 2;
    const targetDev = Math.abs(observedU1 - center);
    let total = 0;
    let extreme = 0;
    const chosen = [];

    const recurse = (start) => {
      if (chosen.length === n1) {
        total++;
        let sum = 0;
        for (let i = 0; i < chosen.length; i++) sum += ranks[chosen[i]];
        const u1 = sum - (n1 * (n1 + 1)) / 2;
        if (Math.abs(u1 - center) >= targetDev - 1e-9) extreme++;
        return;
      }
      const remainingNeeded = n1 - chosen.length;
      for (let i = start; i <= N - remainingNeeded; i++) {
        chosen.push(i);
        recurse(i + 1);
        chosen.pop();
      }
    };
    recurse(0);
    return { pValue: extreme / total, method: 'exact', combinationsChecked: total };
  },

  /** Standard normal CDF via the Abramowitz-Stegun approximation (max error ~1.5e-7). */
  _normalCdf(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
    const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z >= 0 ? 1 - p : p;
  },

  /** Continuity-corrected, tie-corrected normal approximation — used only
   *  when exact enumeration would be too slow. */
  _normalApproxPValue(ranks, n1, n2, observedU1) {
    const N = n1 + n2;
    const mean = (n1 * n2) / 2;

    // Tie correction term: sum over tie groups of (t^3 - t), t = group size.
    const counts = {};
    ranks.forEach((r) => { counts[r] = (counts[r] || 0) + 1; });
    let tieSum = 0;
    Object.values(counts).forEach((t) => {
      if (t > 1) tieSum += t ** 3 - t;
    });

    const variance = (n1 * n2 * (N + 1)) / 12 - (n1 * n2 * tieSum) / (12 * N * (N - 1));
    const sigma = Math.sqrt(Math.max(variance, 0));
    if (sigma === 0) return { pValue: 1, method: 'normal-approximation', sigma: 0 };

    const diff = observedU1 - mean;
    const continuity = diff > 0 ? -0.5 : (diff < 0 ? 0.5 : 0);
    const z = (diff + continuity) / sigma;
    const pValue = 2 * (1 - this._normalCdf(Math.abs(z)));
    return { pValue: Math.min(1, Math.max(0, pValue)), method: 'normal-approximation', z };
  },

  /**
   * Mann-Whitney U test for two independent samples (groupA, groupB: plain
   * number arrays, e.g. per-student quiz-score gains for each tutor group).
   * Ties get the standard averaged rank. Returns U1/U2/U, the rank-biserial
   * correlation relative to groupA (negative means groupA's values tend to
   * rank lower than groupB's; positive means higher), and a two-sided
   * p-value — exact by full enumeration when feasible, otherwise a
   * clearly-labeled normal approximation.
   */
  mannWhitneyU(groupA, groupB) {
    const n1 = groupA.length;
    const n2 = groupB.length;
    const combined = groupA.concat(groupB);
    const ranks = this._rank(combined);

    let rSumA = 0;
    for (let i = 0; i < n1; i++) rSumA += ranks[i];

    const u1 = rSumA - (n1 * (n1 + 1)) / 2;
    const u2 = n1 * n2 - u1;
    const u = Math.min(u1, u2);
    const rankBiserial = n1 * n2 === 0 ? null : 2 * (u1 / (n1 * n2)) - 1;

    let pResult = { pValue: null, method: 'not computed' };
    if (n1 > 0 && n2 > 0) {
      const combinationCount = this._nChooseK(n1 + n2, n1);
      pResult = combinationCount > 0 && combinationCount <= this._EXACT_COMBINATION_LIMIT
        ? this._exactPValue(ranks, n1, n2, u1)
        : this._normalApproxPValue(ranks, n1, n2, u1);
    }

    return {
      n1, n2, u1, u2, u, rankBiserial, pValue: pResult.pValue, pValueMethod: pResult.method,
      medianA: this.median(groupA), medianB: this.median(groupB),
    };
  },

  /**
   * Percentile bootstrap confidence interval for the difference in medians
   * (medianA - medianB) between two independent samples — added so a result
   * isn't reported as only a p-value. Resamples each group with replacement
   * `iterations` times, recomputes the median difference each time, and
   * takes the percentile interval. With very small/discrete samples (e.g.
   * integer quiz-score gains) the interval can look coarse/lumpy — that's a
   * real property of the data at this sample size, not a bug.
   */
  bootstrapMedianDiffCI(groupA, groupB, iterations = 10000, confidenceLevel = 0.95) {
    const n1 = groupA.length;
    const n2 = groupB.length;
    if (n1 === 0 || n2 === 0) return { observedDiff: null, ciLow: null, ciHigh: null, iterations: 0 };

    const observedDiff = this.median(groupA) - this.median(groupB);
    const diffs = new Array(iterations);
    for (let i = 0; i < iterations; i++) {
      const sampleA = Array.from({ length: n1 }, () => groupA[Math.floor(Math.random() * n1)]);
      const sampleB = Array.from({ length: n2 }, () => groupB[Math.floor(Math.random() * n2)]);
      diffs[i] = this.median(sampleA) - this.median(sampleB);
    }
    diffs.sort((a, b) => a - b);
    const alpha = 1 - confidenceLevel;
    const lowIndex = Math.floor((alpha / 2) * iterations);
    const highIndex = Math.ceil((1 - alpha / 2) * iterations) - 1;
    return {
      observedDiff,
      ciLow: diffs[Math.max(0, lowIndex)],
      ciHigh: diffs[Math.min(iterations - 1, highIndex)],
      iterations,
      confidenceLevel,
    };
  },

  /** Hand-verification helper — logs actual vs. expected for the fixture above. */
  _verifyFixture() {
    const result = this.mannWhitneyU([1, 2, 3], [4, 5, 6]);
    const expected = { u1: 0, u2: 9, u: 0, rankBiserial: -1, pValue: 0.1 };
    const ok = result.u1 === expected.u1 && result.u2 === expected.u2
      && result.u === expected.u && Math.abs(result.rankBiserial - expected.rankBiserial) < 1e-9
      && result.pValueMethod === 'exact' && Math.abs(result.pValue - expected.pValue) < 1e-9;
    console.log(ok ? 'NQStats fixture PASSED' : 'NQStats fixture FAILED', { expected, actual: result });
    return ok;
  },
};
