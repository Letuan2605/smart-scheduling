import argparse
import logging
import os
import re
import time

import pymysql
from pymysql.cursors import SSDictCursor

from scope import TABLES

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("ai-db-sync")


def env(name: str) -> str:
    value = os.getenv(name, "")
    if not value:
        raise RuntimeError(f"Required sync setting {name} is missing.")
    return value


def quote_identifier(value: str) -> str:
    return "`" + value.replace("`", "``") + "`"


def connect(prefix: str, database_name: str):
    return pymysql.connect(
        host=env(f"{prefix}_HOST"),
        port=int(os.getenv(f"{prefix}_PORT", "3306")),
        user=env(f"{prefix}_USER"),
        password=env(f"{prefix}_PASSWORD"),
        database=database_name,
        charset="utf8mb4",
        connect_timeout=8,
        read_timeout=30,
        write_timeout=30,
        autocommit=False,
    )


def ensure_database_boundary() -> tuple[str, str]:
    source_name = env("SYNC_SOURCE_DB_NAME")
    target_name = env("SYNC_TARGET_DB_NAME")
    if source_name.lower() == "ai_db" or target_name != "ai_db":
        raise RuntimeError("Sync must read a source DB and write only to ai_db.")
    return source_name, target_name


def source_create_statement(source_cursor, table: str) -> str:
    source_cursor.execute(f"SHOW CREATE TABLE {quote_identifier(table)}")
    result = source_cursor.fetchone()
    if not result:
        raise RuntimeError(f"Source table {table} does not exist.")
    return result[1]


def stage_table(source_cursor, target_cursor, table: str) -> str:
    stage = f"__sync_{table}"
    target_cursor.execute(f"DROP TABLE IF EXISTS {quote_identifier(stage)}")
    statement = source_create_statement(source_cursor, table)
    staged_statement, count = re.subn(
        r"^CREATE TABLE `[^`]+`",
        f"CREATE TABLE {quote_identifier(stage)}",
        statement,
        count=1,
    )
    if count != 1:
        raise RuntimeError(f"Could not prepare schema for {table}.")
    target_cursor.execute(staged_statement)
    return stage


def copy_table(source_cursor, target_cursor, table: str, stage: str) -> int:
    source_cursor.execute(f"SELECT * FROM {quote_identifier(table)}")
    columns = [column[0] for column in source_cursor.description]
    column_sql = ", ".join(quote_identifier(column) for column in columns)
    value_sql = ", ".join(["%s"] * len(columns))
    insert_sql = (
        f"INSERT INTO {quote_identifier(stage)} ({column_sql}) "
        f"VALUES ({value_sql})"
    )

    count = 0
    while True:
        batch = source_cursor.fetchmany(500)
        if not batch:
            return count
        values = [tuple(row[column] for column in columns) for row in batch]
        target_cursor.executemany(insert_sql, values)
        count += len(values)


def sync_once() -> None:
    source_name, target_name = ensure_database_boundary()
    source = connect("SYNC_SOURCE", source_name)
    target = connect("SYNC_TARGET", target_name)
    staged = {}

    try:
        with source.cursor() as source_cursor, target.cursor() as target_cursor:
            source_cursor.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ")
            source_cursor.execute("START TRANSACTION WITH CONSISTENT SNAPSHOT")

            for table in TABLES:
                staged[table] = stage_table(source_cursor, target_cursor, table)

            target.begin()
            counts = {}
            with source.cursor(SSDictCursor) as streaming_cursor:
                for table in TABLES:
                    counts[table] = copy_table(
                        streaming_cursor, target_cursor, table, staged[table]
                    )
            target.commit()

            target_cursor.execute("SHOW TABLES")
            existing = {row[0] for row in target_cursor.fetchall()}
            for table in TABLES:
                target_cursor.execute(
                    f"DROP TABLE IF EXISTS {quote_identifier(f'__previous_{table}')}"
                )

            rename_pairs = []
            for table, stage in staged.items():
                if table in existing:
                    rename_pairs.extend(
                        [
                            f"{quote_identifier(table)} TO {quote_identifier(f'__previous_{table}')}",
                            f"{quote_identifier(stage)} TO {quote_identifier(table)}",
                        ]
                    )
                else:
                    rename_pairs.append(
                        f"{quote_identifier(stage)} TO {quote_identifier(table)}"
                    )
            target_cursor.execute("RENAME TABLE " + ", ".join(rename_pairs))

            for table in TABLES:
                target_cursor.execute(
                    f"DROP TABLE IF EXISTS {quote_identifier(f'__previous_{table}')}"
                )
            target.commit()
            source.commit()

        logger.info("ai_db sync completed; copied tables=%d rows=%d",
                    len(counts), sum(counts.values()))
    except Exception:
        target.rollback()
        source.rollback()
        raise
    finally:
        source.close()
        target.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="One-way allowlisted MySQL snapshot sync.")
    parser.add_argument("--once", action="store_true", help="Run one sync and exit.")
    parser.add_argument("--interval", type=int, default=900, help="Seconds between syncs.")
    arguments = parser.parse_args()
    if arguments.interval < 60:
        parser.error("--interval must be at least 60 seconds.")

    while True:
        next_sync = time.monotonic() + arguments.interval
        try:
            sync_once()
        except Exception as exception:
            logger.exception("ai_db sync failed: %s", exception.__class__.__name__)
            if arguments.once:
                raise
        if arguments.once:
            return
        time.sleep(max(0, next_sync - time.monotonic()))


if __name__ == "__main__":
    main()
