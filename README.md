# MPC Learning Lab

[Open the live lesson](https://anupamaega.github.io/mpc-learning-lab/) · [Telugu on mobile](docs/telugu-mobile.jpg) · [Interview walkthrough](docs/walkthrough.md) · [Test runs](https://github.com/anupamaega/mpc-learning-lab/actions)

Why does adding **1** to the constant in *x² − 4x + 3* change two distinct roots into one?

Try the first two problems side by side. The vertex moves from (2, −1) to (2, 0). At that second point the curve touches the horizontal axis, so entering the number 2 twice is a useful mistake to catch.

![English practice view with a parabola crossing the x-axis at 1 and 3, a trace slider and the answer field](docs/desktop.jpg)

## Quadratics · first lesson

- Work through 24 original exercises in three levels. Switch between English and Telugu without losing an attempt.
- Trace the curve, check distinct integer roots in either order, or expand a factored solution.
- In Explore, vary each coefficient and compare the graph with the discriminant. The leading coefficient skips zero to keep the expression quadratic.

This is a work in progress. The first lesson is limited to integer roots in Practice. Explore can also show irrational roots and cases without real roots. Readouts are rounded to two decimal places. The axes can use different scales and refit when coefficients change.

## Run the app

Use Node 24 and Python 3.12. From the repository root run the following commands.

```sh
npm ci
npm test
npm run build
npm run dev
```

The browser loads a static JSON deck. Only solved problem IDs are stored in this browser. No account or API key is needed. KaTeX loads from a versioned CDN with integrity checks. Plain math remains available if its script fails. The current release requires a web server to load the deck and does not guarantee offline reopening.

## Reproduce the mathematics

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r engine/requirements.txt
python -m unittest discover -s engine/tests -v
python -m engine.generate --check
python -m uvicorn engine.api:app
```

Open [the local API explorer](http://127.0.0.1:8000/docs). Try `GET /api/problems` and then `POST /api/check` with `{"id":"q-02","answer":"2,2"}`. Expect a duplicate-root hint. Try a single 2 next.

## How it fits together

1. **Python.** SymPy expands a fixed progression of integer factors and computes exact discriminants. Run `python -m engine.generate` to regenerate the static file after editing the lesson. The API validates short comma-separated integers and never evaluates expressions.
2. **Browser.** TypeScript independently calculates intercepts and the vertex. SVG draws a quadratic Bézier curve from endpoint tangents. A native range control provides keyboard access to the trace and coefficient controls.
3. **Verification.** The Python suite checks substitutions, multiplicities, Vieta’s relations, invalid input and API parity with the static deck. Node tests compare all answers against the deck and check the bounds for 12,078 coefficient combinations. See the [design notes](docs/design.md).

The export deliberately includes answers for self-study. It is unsuitable for secure assessments. The translation and lesson design still need independent classroom review. No educational outcomes have been measured.

## Development disclosure

OpenAI Codex generated the initial implementation, practice content, translations, design adaptation, documentation and automated tests, and assisted with verification and publication. Scheduled AI-assisted maintenance may contribute additional commits. Account attribution alone does not indicate individual authorship or independent review.
