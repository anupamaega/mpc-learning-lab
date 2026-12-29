"""A practice API. The offline deck intentionally includes solutions."""

import re
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .generate import Problem, generate_deck

app = FastAPI(title="MPC Learning Lab", version="0.1.0")
PROBLEMS = {p.id: p for p in generate_deck()}
INTEGER = re.compile(r"[+-]?[0-9]{1,4}")

# Match JavaScript String.trim() at the edges of each comma-separated
# value. Python's default strip() also accepts U+0085 and omits U+FEFF.
ANSWER_SPACE = (
    "\t\n\v\f\r \u00a0\u1680\u2028\u2029\u202f\u205f\u3000\ufeff"
    + "".join(chr(code) for code in range(0x2000, 0x200B))
)


class Attempt(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    id: str = Field(pattern=r"^q-[0-9]{2}$")
    answer: str = Field(max_length=64)


class Feedback(BaseModel):
    correct: bool
    code: Literal["correct", "invalid", "duplicate", "missing", "incorrect"]
    hint: str


def check_answer(problem: Problem, answer: str) -> Feedback:
    r"""Check the same bounded integer literals as the static lesson.

    >>> q = PROBLEMS["q-02"]
    >>> check_answer(q, "\ufeff" + "2").code
    'correct'
    >>> check_answer(q, "\u0085" + "2").code
    'invalid'
    >>> check_answer(q, "2, 02").code
    'duplicate'
    >>> check_answer(q, "3,3").hint
    'At x = 3, y = 1. A root must give y = 0.'
    >>> check_answer(PROBLEMS["q-01"], "1, −3").hint
    'At x = -3, y = 24. A root must give y = 0.'
    """
    parts = [s.strip(ANSWER_SPACE) for s in answer.replace("−", "-").split(",")]
    if len(parts) > 2 or not all(INTEGER.fullmatch(s) for s in parts):
        return Feedback(
            correct=False, code="invalid",
            hint="Enter one integer or two integers separated by a comma.",
        )

    values = [int(s) for s in parts]
    actual = set(values)
    expected = set(problem.roots)
    duplicate = len(actual) != len(parts)
    for x in values:
        if x not in expected:
            # Preserve the duplicate code, but never imply a wrong value
            # would become a solution if it were entered just once.
            y = (problem.a * x + problem.b) * x + problem.c
            return Feedback(
                correct=False, code="duplicate" if duplicate else "incorrect",
                hint=f"At x = {x}, y = {y}. A root must give y = 0.",
            )
    if duplicate:
        if problem.discriminant == 0:
            hint = "A repeated root counts as one distinct value. Enter it once."
        else:
            hint = "The discriminant is positive. Look for two different roots."
        return Feedback(correct=False, code="duplicate", hint=hint)
    if actual == expected:
        return Feedback(correct=True, code="correct", hint="You found every distinct root.")
    return Feedback(
        correct=False, code="missing",
        hint="One root is right. Set the other factor equal to zero too.",
    )


@app.get("/api/problems")
def list_problems() -> list[Problem]:
    return list(PROBLEMS.values())


@app.post("/api/check")
def check(attempt: Attempt) -> Feedback:
    problem = PROBLEMS.get(attempt.id)
    if problem is None:
        raise HTTPException(status_code=404, detail="Unknown problem")
    return check_answer(problem, attempt.answer)
