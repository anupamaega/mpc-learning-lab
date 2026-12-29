"""Generate the static deck, or check it for drift with python -m engine.generate --check."""

import argparse
import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Literal

import sympy as sp

Difficulty = Literal["easy", "medium", "hard"]
STATIC_DECK = Path(__file__).resolve().parents[1] / "public" / "problems.json"
X = sp.Symbol("x")

# Each specification is (leading coefficient, first root, second root).
# The order deliberately juxtaposes two intercepts and a single tangent point.
LESSONS: dict[Difficulty, tuple[tuple[int, int, int], ...]] = {
    "easy": (
        (1, 1, 3), (1, 2, 2), (1, -2, 2), (1, 0, 3),
        (1, -3, -1), (1, -1, 3), (1, -3, 0), (1, -2, 1),
    ),
    "medium": (
        (1, -4, 3), (1, -3, -3), (1, -5, 0), (1, -4, 4),
        (1, -2, 5), (1, -5, -2), (1, 2, 5), (1, -5, 1),
    ),
    "hard": (
        (2, -3, 2), (-2, 1, 1), (3, -2, 0), (-3, -1, 4),
        (2, 2, 4), (-2, -4, -1), (3, -3, 3), (-3, -4, 2),
    ),
}


@dataclass(frozen=True)
class Problem:
    id: str
    difficulty: Difficulty
    a: int
    b: int
    c: int
    roots: tuple[int, ...]
    discriminant: int
    equation: str
    factorization: str


def generate_deck() -> tuple[Problem, ...]:
    """Expand exact factors with SymPy. Never parse a learner's text as algebra."""
    deck = []
    for level, specs in LESSONS.items():
        for scale, first, second in specs:
            factors = scale * (X - first) * (X - second)
            polynomial = sp.Poly(factors, X, domain=sp.ZZ)
            a, b, c = map(int, polynomial.all_coeffs())
            deck.append(Problem(
                id=f"q-{len(deck) + 1:02d}",
                difficulty=level,
                a=a,
                b=b,
                c=c,
                roots=tuple(sorted({first, second})),
                discriminant=int(polynomial.discriminant()),
                equation=sp.latex(polynomial.as_expr()) + " = 0",
                factorization=sp.latex(sp.factor(factors)) + " = 0",
            ))
    return tuple(deck)


def serialize_deck() -> str:
    return json.dumps([asdict(p) for p in generate_deck()], indent=2) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the checked-in deck differs.")
    args = parser.parse_args()
    contents = serialize_deck().encode("utf-8")
    if args.check:
        if not STATIC_DECK.exists() or STATIC_DECK.read_bytes() != contents:
            raise SystemExit("Deck differs. Run python -m engine.generate and review the diff.")
    else:
        STATIC_DECK.parent.mkdir(parents=True, exist_ok=True)
        STATIC_DECK.write_bytes(contents)


if __name__ == "__main__":
    main()
