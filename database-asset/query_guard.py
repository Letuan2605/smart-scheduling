import sqlglot
from sqlglot import exp

from scope import MAX_ROWS, TABLES


class UnsafeQuery(ValueError):
    pass


def validate_read_query(sql: str) -> str:
    statement = sql.strip()
    if not statement or len(statement) > 4000:
        raise UnsafeQuery("Query is empty or too long.")
    if ";" in statement or any(marker in statement for marker in ("--", "/*", "*/", "#")):
        raise UnsafeQuery("Only one uncommented SELECT statement is allowed.")

    try:
        query = sqlglot.parse_one(statement, read="mysql")
    except sqlglot.errors.ParseError as exception:
        raise UnsafeQuery("Invalid MySQL SELECT statement.") from exception

    if not isinstance(query, exp.Select):
        raise UnsafeQuery("Only SELECT statements are allowed.")
    if query.find(exp.Into):
        raise UnsafeQuery("SELECT INTO is not allowed.")
    if query.args.get("locks"):
        raise UnsafeQuery("Locking reads are not allowed.")

    cte_names = {
        cte.alias_or_name.lower()
        for cte in query.find_all(exp.CTE)
        if cte.alias_or_name
    }
    referenced_tables = set()
    for table in query.find_all(exp.Table):
        table_name = table.name.lower()
        if table_name in cte_names:
            continue
        if table.db or table.catalog or table_name not in TABLES:
            raise UnsafeQuery("Query references a table outside the asset allowlist.")
        referenced_tables.add(table_name)

    if not referenced_tables:
        raise UnsafeQuery("Query must read an allowlisted table.")

    limit = query.args.get("limit")
    if limit is None:
        query.set("limit", exp.Limit(expression=exp.Literal.number(MAX_ROWS)))
    else:
        limit_value = limit.expression
        if not isinstance(limit_value, exp.Literal) or not limit_value.is_int:
            raise UnsafeQuery("LIMIT must be an integer.")
        if int(limit_value.this) < 0:
            raise UnsafeQuery("LIMIT must not be negative.")
        if int(limit_value.this) > MAX_ROWS:
            query.set("limit", exp.Limit(expression=exp.Literal.number(MAX_ROWS)))

    return query.sql(dialect="mysql")
