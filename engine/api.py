"""A practice API. The offline deck intentionally includes solutions."""

import re
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .generate import Problem, generate_deck

app = FastAPI(title="MPC Learning Lab", version="0.1.0")
PROBLEMS = {p.id: p for p in generate_deck()}
INTEGER = re.compile(r"[+-]?[0-9]{1,4}")


class Attempt(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    id: str = Field(pattern=r"^q-[0-9]{2}$")
    answer: str = Field(max_length=64)


class Feedback(BaseModel):
    correct: bool
    code: Literal["correct", "invalid", "duplicate", "missing", "incorrect"]
    hint: str


def check_answer(problem: Problem, answer: str) -> Feedback:
    """Accept one or two integer literals. Expressions and decimals are out of scope."""
    parts = [s.strip() for s in answer.replace("−", "-").split(",")]
    if len(parts) > 2 or not all(INTEGER.fullmatch(s) for s in parts):
        return Feedback(
            correct=False, code="invalid",
            hint="Enter one integer or two integers separated by a comma.",
        )

    actual = {int(s) for s in parts}
    expected = set(problem.roots)
    if len(actual) != len(parts):
        if problem.discriminant == 0:
            hint = "A repeated root counts as one distinct value. Enter it once."
        else:
            hint = "The discriminant is positive. Look for two different roots."
        return Feedback(correct=False, code="duplicate", hint=hint)
    if actual == expected:
        return Feedback(correct=True, code="correct", hint="You found every distinct root.")
    if actual < expected:
        return Feedback(
            correct=False, code="missing",
            hint="One root is right. Set the other factor equal to zero too.",
        )
    return Feedback(
        correct=False, code="incorrect",
        hint="Substitute each value into the left side. Does it give zero?",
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
