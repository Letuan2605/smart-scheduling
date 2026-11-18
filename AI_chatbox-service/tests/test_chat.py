import os
import unittest
from unittest.mock import AsyncMock, MagicMock, patch

import httpx
from fastapi import HTTPException

os.environ["AI_SERVICE_TOKEN"] = "test-token"
os.environ["GEMINI_API_KEY"] = "test-gemini-key"
os.environ["AI_DB_USER"] = "ai_readonly"

import main


class ChatRouteTests(unittest.IsolatedAsyncioTestCase):
    headers = {"Authorization": "Bearer test-token"}

    async def request(self, method, path, **kwargs):
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=main.app),
            base_url="http://testserver",
        ) as client:
            return await client.request(method, path, **kwargs)

    async def test_requires_internal_service_token(self):
        response = await self.request(
            "POST", "/v1/chat", json={"question": "Chào bạn"}
        )
        self.assertEqual(response.status_code, 401)

    async def test_uses_read_only_db_tools_and_returns_source(self):
        generations = [
            {
                "candidates": [{
                    "content": {
                        "role": "model",
                        "parts": [{"functionCall": {
                            "name": "get_db_schema",
                            "args": {},
                        }}],
                    },
                }],
            },
            {
                "candidates": [{
                    "content": {
                        "role": "model",
                        "parts": [{"functionCall": {
                            "name": "query_db",
                            "args": {
                                "sql": (
                                    "SELECT COUNT(*) FROM nhan_viens nv "
                                    "JOIN phan_cong_cas pc "
                                    "ON pc.nhan_vien_id = nv.nhan_vien_id"
                                )
                            },
                        }}],
                    },
                }],
            },
            {
                "candidates": [{
                    "content": {
                        "role": "model",
                        "parts": [{"text": "Hiện có 8 nhân viên."}],
                    },
                }],
            },
        ]
        with (
            patch("main.call_gemini", new_callable=AsyncMock) as gemini_call,
            patch(
                "main.get_schema",
                new_callable=AsyncMock,
                return_value={"database": "smart_scheduling", "tables": {"nhan_viens": []}},
            ) as schema_call,
            patch(
                "main.run_read_query",
                new_callable=AsyncMock,
                return_value={"database": "smart_scheduling", "row_count": 1, "rows": [{"COUNT(*)": 8}]},
            ) as query_call,
        ):
            gemini_call.side_effect = generations
            response = await self.request(
                "POST",
                "/v1/chat",
                headers=self.headers,
                json={
                    "question": "Có bao nhiêu nhân viên được phân công ca?",
                    "history": [{"role": "user", "text": "Tôi cần báo cáo nhân sự."}],
                },
            )

        self.assertEqual(response.status_code, 200)
        answer = response.json()["answer"]
        self.assertEqual(answer["blocks"][0]["text"], "Hiện có 8 nhân viên.")
        self.assertEqual(answer["blocks"][1]["type"], "source")
        self.assertIn("chỉ đọc", answer["blocks"][1]["text"])
        schema_call.assert_awaited_once()
        query_call.assert_awaited_once()
        self.assertEqual(gemini_call.await_count, 3)
        follow_up = gemini_call.await_args_list[1].args[0]
        self.assertEqual(follow_up[0]["parts"][0]["text"], "Tôi cần báo cáo nhân sự.")
        self.assertEqual(follow_up[-1]["role"], "user")
        self.assertIn("functionResponse", follow_up[-1]["parts"][0])

    async def test_ordinary_chat_uses_one_gemini_call_and_no_db(self):
        with (
            patch(
                "main.call_gemini",
                new_callable=AsyncMock,
                return_value={
                    "candidates": [{
                        "content": {
                            "role": "model",
                            "parts": [{"text": "Chào bạn!"}],
                        },
                    }],
                },
            ) as gemini_call,
            patch("main.get_schema", new_callable=AsyncMock) as schema_call,
            patch("main.run_read_query", new_callable=AsyncMock) as query_call,
        ):
            response = await self.request(
                "POST",
                "/v1/chat",
                headers=self.headers,
                json={
                    "question": "Chào bạn",
                    "history": [{"role": "assistant", "text": "Xin chào!"}],
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(gemini_call.await_count, 1)
        self.assertEqual(
            gemini_call.await_args.args[0][0]["parts"][0]["text"],
            "Xin chào!",
        )
        schema_call.assert_not_awaited()
        query_call.assert_not_awaited()

    async def test_old_asset_tool_names_are_rejected(self):
        generations = [
            {"candidates": [{"content": {"role": "model", "parts": [
                {"functionCall": {"name": "query_ai_db", "args": {"sql": "SELECT 1"}}}
            ]}}]},
            {"candidates": [{"content": {"role": "model", "parts": [{"text": "Xong"}]}}]},
        ]
        with (
            patch("main.call_gemini", new_callable=AsyncMock, side_effect=generations),
            patch("main.run_read_query", new_callable=AsyncMock) as query_call,
        ):
            response = await self.request(
                "POST", "/v1/chat", headers=self.headers, json={"question": "Thử"}
            )

        self.assertEqual(response.status_code, 200)
        query_call.assert_not_awaited()

    async def test_retries_rate_limited_gemini_request(self):
        rate_limited = MagicMock(
            status_code=429,
            headers={"Retry-After": "0"},
            is_error=True,
        )
        success = MagicMock(
            status_code=200,
            headers={},
            is_error=False,
        )
        success.json.return_value = {"candidates": [{"content": {"parts": [{"text": "OK"}]}}]}
        client = AsyncMock()
        client.__aenter__.return_value = client
        client.post.side_effect = [rate_limited, success]

        with (
            patch("main.httpx.AsyncClient", return_value=client),
            patch("main.asyncio.sleep", new_callable=AsyncMock) as sleep,
        ):
            result = await main.call_gemini(
                [{"role": "user", "parts": [{"text": "Chào"}]}]
            )

        self.assertEqual(result["candidates"][0]["content"]["parts"][0]["text"], "OK")
        self.assertEqual(client.post.await_count, 2)
        sleep.assert_awaited_once_with(0.0)

    async def test_stops_after_bounded_rate_limit_retries(self):
        rate_limited = MagicMock(
            status_code=429,
            headers={"Retry-After": "0"},
            is_error=True,
        )
        client = AsyncMock()
        client.__aenter__.return_value = client
        client.post.return_value = rate_limited

        with (
            patch("main.httpx.AsyncClient", return_value=client),
            patch("main.asyncio.sleep", new_callable=AsyncMock),
        ):
            with self.assertRaises(HTTPException) as raised:
                await main.call_gemini(
                    [{"role": "user", "parts": [{"text": "Chào"}]}]
                )

        self.assertEqual(raised.exception.status_code, 429)
        self.assertEqual(client.post.await_count, main.MAX_GEMINI_ATTEMPTS)

    async def test_missing_api_key_fails_explicitly(self):
        with patch("main.GEMINI_API_KEY", ""):
            response = await self.request(
                "POST",
                "/v1/chat",
                headers=self.headers,
                json={"question": "Chào bạn"},
            )

        self.assertEqual(response.status_code, 503)


class ReadOnlySqlValidationTests(unittest.TestCase):
    def test_accepts_select_with_join_and_trailing_semicolon(self):
        sql = (
            "SELECT nv.ho_ten, COUNT(*) AS so_ca FROM nhan_viens nv "
            "JOIN phan_cong_cas pc ON pc.nhan_vien_id = nv.nhan_vien_id "
            "GROUP BY nv.ho_ten ORDER BY so_ca DESC;"
        )
        self.assertNotIn(";", main.validate_select_sql(sql))

    def test_accepts_with_cte_select(self):
        main.validate_select_sql(
            "WITH t AS (SELECT nhan_vien_id FROM phan_cong_cas) SELECT COUNT(*) FROM t"
        )

    def test_keyword_inside_string_literal_is_allowed(self):
        main.validate_select_sql(
            "SELECT ho_ten FROM nhan_viens WHERE ho_ten = 'update delete set'"
        )

    def test_rejects_every_write_or_unsafe_statement(self):
        bad = [
            "INSERT INTO nhan_viens (ho_ten) VALUES ('a')",
            "UPDATE nhan_viens SET ho_ten = 'a'",
            "DELETE FROM nhan_viens",
            "DROP TABLE nhan_viens",
            "TRUNCATE nhan_viens",
            "ALTER TABLE nhan_viens ADD x INT",
            "CREATE TABLE x (a INT)",
            "GRANT ALL ON *.* TO 'a'@'%'",
            "SELECT 1; DROP TABLE nhan_viens",
            "SELECT 1 -- bo qua",
            "SELECT 1 /* x */",
            "SELECT * FROM nhan_viens INTO OUTFILE '/tmp/x'",
            "SELECT LOAD_FILE('/etc/passwd')",
            "SELECT SLEEP(100)",
            "SELECT * FROM nhan_viens FOR UPDATE",
            "SELECT * FROM information_schema.tables",
            "SELECT user FROM mysql.user",
            "SHOW TABLES",
            "SET GLOBAL read_only = 0",
            "",
        ]
        for sql in bad:
            with self.subTest(sql=sql):
                with self.assertRaises(ValueError):
                    main.validate_select_sql(sql)

    def test_refuses_admin_database_account(self):
        for user in ("root", "ROOT", " admin "):
            with self.subTest(user=user):
                with self.assertRaises(RuntimeError):
                    main.ensure_safe_db_user(user)
        main.ensure_safe_db_user("ai_readonly")


class DatabaseConfigTests(unittest.IsolatedAsyncioTestCase):
    async def test_schema_fails_closed_when_database_not_configured(self):
        with patch("main.DB_PASSWORD", ""):
            with self.assertRaises(HTTPException) as raised:
                await main.get_schema()
        self.assertEqual(raised.exception.status_code, 503)

    async def test_invalid_sql_is_reported_without_touching_database(self):
        with patch("main._connect") as connect:
            result = await main.run_read_query("DELETE FROM nhan_viens")
        connect.assert_not_called()
        self.assertIn("error", result)


if __name__ == "__main__":
    unittest.main()
