import os
import re
import uuid
from collections.abc import Sequence

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings


class AIAssistantService:
    def __init__(self, db: Session):
        self.db = db

    def answer(self, question: str):
        sql = self._build_sql(question)
        validated_sql = self._validate_sql(sql)
        rows = self.db.execute(text(validated_sql)).fetchall()
        columns = [col[0] for col in self.db.execute(text("SELECT * FROM (" + validated_sql + ") AS _limit WHERE 1=0")).keys()]
        payload = [dict(zip(columns, row, strict=False)) for row in rows]

        if settings.openai_api_key:
            try:
                sql = self._build_openai_sql(question)
                validated_sql = self._validate_sql(sql)
                rows = self.db.execute(text(validated_sql)).fetchall()
                columns = [col[0] for col in self.db.execute(text("SELECT * FROM (" + validated_sql + ") AS _limit WHERE 1=0")).keys()]
                payload = [dict(zip(columns, row, strict=False)) for row in rows]
            except Exception:
                payload = payload

        return {
            "summary": self._summarize(question, payload),
            "table": payload,
            "chart": self._chart_payload(payload),
            "sql": validated_sql,
        }

    @staticmethod
    def _build_sql(question: str) -> str:
        lowered = question.lower()
        if "allocated to each course" in lowered or "allocated" in lowered and "course" in lowered:
            return AIAssistantService._build_fallback_sql(question)
        if "first preference" in lowered:
            return (
                "SELECT s.name AS student, c.name AS course, a.allocated_preference AS preference "
                "FROM allocations a JOIN students s ON s.id = a.student_id "
                "LEFT JOIN courses c ON c.id = a.allocated_course_id "
                "WHERE a.allocated_preference IS NOT NULL AND a.allocated_preference > 1 "
                "ORDER BY s.name"
            )
        if "rejection rate" in lowered or "rejected" in lowered:
            return (
                "SELECT c.name AS course, COUNT(a.id) FILTER (WHERE a.status = 'REJECTED') AS rejected_students, "
                "COUNT(a.id) AS total_allocations "
                "FROM courses c LEFT JOIN allocations a ON a.allocated_course_id = c.id "
                "GROUP BY c.name ORDER BY rejected_students DESC, c.name"
            )
        if "category" in lowered:
            return (
                "SELECT s.category AS category, COUNT(a.id) AS allocated_students "
                "FROM students s LEFT JOIN allocations a ON a.student_id = s.id "
                "GROUP BY s.category ORDER BY allocated_students DESC, s.category"
            )
        if "seat utilization" in lowered or "utilization" in lowered:
            return (
                "SELECT c.name AS course, c.total_seats, COUNT(a.id) AS allocated_students "
                "FROM courses c LEFT JOIN allocations a ON a.allocated_course_id = c.id "
                "GROUP BY c.id, c.name, c.total_seats ORDER BY c.name"
            )
        if "marks" in lowered:
            return "SELECT name, marks FROM students ORDER BY marks DESC"
        if "top courses" in lowered:
            return (
                "SELECT c.name AS course, COUNT(a.id) AS allocated_students "
                "FROM courses c LEFT JOIN allocations a ON a.allocated_course_id = c.id "
                "GROUP BY c.name ORDER BY allocated_students DESC LIMIT 5"
            )
        return AIAssistantService._build_fallback_sql(question)

    @staticmethod
    def _build_fallback_sql(question: str) -> str:
        return (
            "SELECT c.name AS course, COUNT(a.id) AS allocated_students "
            "FROM courses c LEFT JOIN allocations a ON a.allocated_course_id = c.id "
            "GROUP BY c.name ORDER BY allocated_students DESC"
        )

    def _build_openai_sql(self, question: str) -> str:
        if not settings.openai_api_key:
            return self._build_sql(question)

        try:
            import openai
        except ImportError as exc:
            raise RuntimeError("OpenAI package is not installed") from exc

        client = openai.OpenAI(api_key=settings.openai_api_key)
        response = client.responses.create(
            model=settings.openai_model,
            input=[
                {
                    "role": "system",
                    "content": (
                        "You convert admission-report questions into a single read-only SQL SELECT statement for a PostgreSQL schema. "
                        "Only use tables: students, courses, allocations, seat_matrix, applications. "
                        "Never return destructive SQL."
                    ),
                },
                {"role": "user", "content": question},
            ],
        )
        text = response.output_text if hasattr(response, "output_text") else ""
        if not text:
            return self._build_sql(question)
        return self._validate_sql(text)

    @staticmethod
    def _validate_sql(sql: str) -> str:
        if not sql or not isinstance(sql, str):
            raise ValueError("SQL query is required")

        normalized = re.sub(r"\s+", " ", sql).strip()
        if not re.match(r"^SELECT\b", normalized, re.IGNORECASE):
            raise ValueError("Only SELECT queries are allowed")

        forbidden = [
            r"\bDROP\b",
            r"\bDELETE\b",
            r"\bINSERT\b",
            r"\bUPDATE\b",
            r"\bALTER\b",
            r"\bCREATE\b",
            r"\bTRUNCATE\b",
            r"\bGRANT\b",
            r"\bREVOKE\b",
            r"\bUNION\b",
            r"\bINTO\b",
            r"\bCOPY\b",
            r"\bEXEC\b",
            r"\bEXECUTE\b",
            r"\bCALL\b",
            r"\bWITH\b",
            r"\bRETURNING\b",
            r";",
        ]
        for pattern in forbidden:
            if re.search(pattern, normalized, re.IGNORECASE):
                raise ValueError("Only SELECT queries are allowed")

        return normalized

    @staticmethod
    def _summarize(question: str, rows: Sequence[dict]) -> str:
        if not rows:
            return "No matching data was found."
        first = rows[0]
        if isinstance(first.get("allocated_students"), (int, float)):
            return f"Found {len(rows)} result rows for your question about {question.lower()}."
        return f"Found {len(rows)} result rows for your question about {question.lower()}."

    @staticmethod
    def _chart_payload(rows: Sequence[dict]):
        if not rows:
            return []
        if any("allocated_students" in row for row in rows):
            return [
                {"name": str(row.get("course") or row.get("category") or row.get("student") or "Value"), "value": row.get("allocated_students", 0)}
                for row in rows
            ]
        return [{"name": str(row.get("course") or row.get("category") or row.get("student") or "Value"), "value": 1} for row in rows]
