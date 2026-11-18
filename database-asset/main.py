import hmac
import logging
import os
from datetime import date, datetime, time
from decimal import Decimal

import pymysql
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field
from pymysql.cursors import DictCursor

from query_guard import UnsafeQuery, validate_read_query
from scope import MAX_ROWS, QUERY_TIMEOUT_MS, TABLES

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("database-asset")

app = FastAPI(title="Smart Scheduling Database Asset", version="1.0.0")
bearer = HTTPBearer(auto_error=False)


class QueryRequest(BaseModel):
    sql: str = Field(min_length=1, max_length=4000)


def configured_value(name: str) -> str:
    value = os.getenv(name, "")
    if not value:
        raise HTTPException(status_code=503, detail="Database asset is not configured.")
    return value


def get_connection():
    database = configured_value("AI_DB_NAME")
    if database != "ai_db":
        raise HTTPException(status_code=503, detail="Database asset must use ai_db.")

    try:
        return pymysql.connect(
            host=configured_value("AI_DB_HOST"),
            port=int(os.getenv("AI_DB_PORT", "3306")),
            user=configured_value("AI_DB_READ_USER"),
            password=configured_value("AI_DB_READ_PASSWORD"),
            database=database,
            charset="utf8mb4",
            connect_timeout=5,
            read_timeout=8,
            write_timeout=8,
            autocommit=True,
            cursorclass=DictCursor,
        )
    except pymysql.MySQLError as exception:
        logger.error("Could not connect to ai_db: %s", exception.__class__.__name__)
        raise HTTPException(status_code=503, detail="ai_db is unavailable.") from exception


async def require_asset_token(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> None:
    token = os.getenv("DATABASE_ASSET_TOKEN", "")
    if not token:
        raise HTTPException(status_code=503, detail="Database asset token is not configured.")
    if credentials is None or not hmac.compare_digest(credentials.credentials, token):
        raise HTTPException(status_code=401, detail="Unauthorized.")


def json_value(value):
    if isinstance(value, (datetime, date, time)):
        return value.isoformat()
    if isinstance(value, Decimal):
        return str(value)
    if isinstance(value, bytes):
        return value.decode("utf-8", errors="replace")
    return value


@app.get("/health")
async def health() -> dict:
    return {"status": "ok", "service": "database-asset"}


@app.get("/v1/schema", dependencies=[Depends(require_asset_token)])
async def schema() -> dict:
    connection = get_connection()
    try:
        tables = {}
        with connection.cursor() as cursor:
            for table in TABLES:
                cursor.execute(f"SHOW COLUMNS FROM `{table}`")
                tables[table] = [
                    {"name": row["Field"], "type": row["Type"]}
                    for row in cursor.fetchall()
                ]
        return {"database": "ai_db", "tables": tables}
    except pymysql.MySQLError as exception:
        logger.error("Could not read ai_db schema: %s", exception.__class__.__name__)
        raise HTTPException(status_code=503, detail="Could not read ai_db schema.") from exception
    finally:
        connection.close()


@app.post("/v1/query", dependencies=[Depends(require_asset_token)])
async def query(request: QueryRequest) -> dict:
    try:
        sql = validate_read_query(request.sql)
    except UnsafeQuery as exception:
        raise HTTPException(status_code=422, detail=str(exception)) from exception

    connection = get_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute(f"SET SESSION MAX_EXECUTION_TIME={QUERY_TIMEOUT_MS}")
            cursor.execute(sql)
            rows = cursor.fetchmany(MAX_ROWS)
            result = [
                {key: json_value(value) for key, value in row.items()}
                for row in rows
            ]
        return {"database": "ai_db", "row_count": len(result), "rows": result}
    except pymysql.MySQLError as exception:
        logger.warning("Read-only ai_db query failed: %s", exception.__class__.__name__)
        raise HTTPException(status_code=422, detail="The SELECT query could not be completed.") from exception
    finally:
        connection.close()
