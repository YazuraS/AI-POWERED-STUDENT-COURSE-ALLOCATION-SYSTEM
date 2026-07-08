from pydantic import BaseModel


class AIQueryRequest(BaseModel):
    question: str


class AIQueryResponse(BaseModel):
    summary: str
    table: list[dict]
    chart: list[dict]
    sql: str
