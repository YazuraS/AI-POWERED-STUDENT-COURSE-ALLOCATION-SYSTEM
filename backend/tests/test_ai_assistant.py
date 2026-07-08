import pytest

from app.services.ai_assistant_service import AIAssistantService


def test_validate_sql_rejects_dangerous_statements():
    with pytest.raises(ValueError):
        AIAssistantService._validate_sql("DROP TABLE students")


def test_validate_sql_accepts_safe_select_query():
    sql = "SELECT name, total_seats FROM courses WHERE is_active = true"
    assert AIAssistantService._validate_sql(sql) == sql


def test_fallback_query_for_question_uses_select_statement():
    sql = AIAssistantService._build_fallback_sql("How many students were allocated to each course?")
    assert sql.strip().upper().startswith("SELECT")
    assert "allocations" in sql.lower()
