"""Regression tests for the public deck, exact roots and answer contract."""

import json
import unittest
from collections import Counter

from fastapi.testclient import TestClient

from engine.api import app
from engine.generate import STATIC_DECK, generate_deck, serialize_deck


class DeckTests(unittest.TestCase):
    def test_reproducible_export(self):
        self.assertEqual(serialize_deck().encode("utf-8"), STATIC_DECK.read_bytes())

    def test_progression(self):
        deck = generate_deck()
        self.assertEqual([p.id for p in deck], [f"q-{i:02}" for i in range(1, 25)])
        self.assertEqual(Counter(p.difficulty for p in deck), {"easy": 8, "medium": 8, "hard": 8})
        self.assertEqual(len({p.roots for p in deck}), len(deck))
        for level in ("easy", "medium", "hard"):
            self.assertTrue(any(p.difficulty == level and p.discriminant == 0 for p in deck))

    def test_vieta_and_multiplicity_without_symbolic_solver(self):
        for p in generate_deck():
            with self.subTest(problem=p.id):
                self.assertNotEqual(p.a, 0)
                self.assertEqual(p.b**2 - 4 * p.a * p.c, p.discriminant)
                self.assertGreaterEqual(p.discriminant, 0)
                self.assertEqual(len(p.roots), 1 if p.discriminant == 0 else 2)
                first, second = min(p.roots), max(p.roots)
                self.assertEqual(-p.a * (first + second), p.b)
                self.assertEqual(p.a * first * second, p.c)
                for root in p.roots:
                    self.assertEqual(p.a * root**2 + p.b * root + p.c, 0)


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.addCleanup(self.client.close)

    def assert_feedback(self, problem_id, answer, code):
        response = self.client.post("/api/check", json={"id": problem_id, "answer": answer})
        self.assertEqual(response.status_code, 200)
        feedback = response.json()
        self.assertEqual(feedback["code"], code)
        self.assertEqual(feedback["correct"], code == "correct")
        self.assertTrue(feedback["hint"].strip())

    def test_online_offline_parity(self):
        response = self.client.get("/api/problems")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), json.loads(STATIC_DECK.read_bytes()))

    def test_distinct_roots_in_any_order(self):
        for p in generate_deck():
            with self.subTest(problem=p.id):
                self.assert_feedback(p.id, ", ".join(map(str, reversed(p.roots))), "correct")
        self.assert_feedback("q-03", " −2 , +2 ", "correct")
        self.assert_feedback("q-04", "-0, 03", "correct")

    def test_diagnostics(self):
        for problem, answer, expected in (
            ("q-01", "1", "missing"),
            ("q-01", "1,1", "duplicate"),
            ("q-01", "1,2", "incorrect"),
            ("q-02", "2, 02", "duplicate"),
            ("q-02", "2, -2", "incorrect"),
            ("q-02", "-2", "incorrect"),
        ):
            with self.subTest(answer=answer):
                self.assert_feedback(problem, answer, expected)

    def test_rejects_expressions_and_malformed_input(self):
        for value in ("", "1,", "1,,3", "1,3,5", "1;3", "1.0,3", "1e0", "2+1", "12345", "x", "1/0"):
            with self.subTest(value=value):
                self.assert_feedback("q-01", value, "invalid")

    def test_request_validation(self):
        for payload, status in (
            ({"id": "q-99", "answer": "1"}, 404),
            ({"id": "q-01", "answer": "1" * 65}, 422),
            ({"id": "q-01", "answer": 2}, 422),
            ({"id": "q-01", "answer": "2", "roots": [2]}, 422),
            ({"id": "../", "answer": "1"}, 422),
        ):
            with self.subTest(payload=payload):
                self.assertEqual(self.client.post("/api/check", json=payload).status_code, status)
