# Explaining the quadratic lesson

Use this as a rehearsal. Solve one problem on paper before opening its worked solution. Distinguish what the software does, what Codex generated and what you personally checked or changed.

## Try a one-minute demonstration

1. Open [Practice](https://anupamaega.github.io/mpc-learning-lab/). Trace the curve at 1 and 3. The value of the function is zero at both points. Substituting 2 gives −1.
2. Switch to **Explore**. Keep the leading coefficient at 1 and the linear coefficient at −4. Increase the constant from 3 to 4, then to 5. The vertex moves vertically while the axis of symmetry stays at 2.
3. Predict the number of distinct roots before each change. Complete the square to get **(x − 2)² + c − 4**. Since a real square cannot be negative, the last curve has no real roots.
4. Return to **Practice**, go to problem 2, and enter `2, 2`. Explain why a root of multiplicity two belongs in a set just once. Switch to Telugu and check that the attempted answer is still there.

| Constant | Discriminant | Vertex | Distinct real roots |
|---|---|---|---|
| 3 | 4 | (2, −1) | 1, 3 |
| 4 | 0 | (2, 0) | 2 |
| 5 | −4 | (2, 1) | None |

## Questions worth answering

**Why start with roots?** Picking integer roots and expanding their factors guarantees an exercise the current input format can represent. Reversing that process by picking arbitrary coefficients could yield irrational or nonreal roots. The tradeoff is a finite practice set.

**Why are there two implementations?** The static app can run without a Python server. Python generates exact exercises and exposes a local API. TypeScript computes the graph and checks answers in the browser. Test both against the same public deck and also verify independent identities, since matching answers alone can hide a shared error.

**Why a Bézier curve?** A quadratic Bézier has polynomial coordinates of degree at most two in its parameter. With the middle control point halfway across the horizontal interval, the horizontal coordinate is linear. Choosing the intersection of the two endpoint tangents supplies the correct slope and curvature. SVG then draws the curve without a fixed sampling grid.

**What can go wrong?** A rounded readout can look like zero even when a value is slightly different. Marking the precise intercept using the computed root avoids using display rounding as a grading rule. Re-fitting the axes can also change the apparent width of the parabola. Check the tick marks before comparing widths.

**How would you extend it?** Write down equivalent inputs such as 2 and 4/2. Decide what to do with a zero denominator, whitespace, signs and repeated fractions. Test the contract on paper before implementing a bounded rational-number parser.

## Checks to reproduce

- [Desktop practice](desktop.jpg) shows the English exercise at the start of the deck.
- [Mobile practice](telugu-mobile.jpg) shows the same problem in Telugu at a 390 CSS pixel viewport width.
- [Automated checks](https://github.com/anupamaega/mpc-learning-lab/actions) verify Python, the generated file, TypeScript and the production build. The screenshots are from a separate manual browser check. They are not evidence of learning outcomes.
