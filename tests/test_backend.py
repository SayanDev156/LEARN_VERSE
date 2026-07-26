import importlib
import os
import tempfile
import unittest

from fastapi.testclient import TestClient


class BackendAuthTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.user_db_path = os.path.join(self.temp_dir.name, "users.json")
        os.environ["USER_DB_PATH"] = self.user_db_path
        import backend.app as backend_app
        self.backend_app = importlib.reload(backend_app)
        self.client = TestClient(self.backend_app.app)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_health_and_auth_flow(self):
        health_response = self.client.get("/health")
        self.assertEqual(health_response.status_code, 200)
        self.assertEqual(health_response.json()["status"], "ok")

        signup_response = self.client.post(
            "/api/auth/signup",
            json={
                "name": "Test User",
                "email": "test@example.com",
                "password": "Secret123",
                "role": "Student",
            },
        )
        self.assertEqual(signup_response.status_code, 201)
        self.assertEqual(signup_response.json()["message"], "Account created successfully")

        login_response = self.client.post(
            "/api/auth/login",
            json={"email": "test@example.com", "password": "Secret123"},
        )
        self.assertEqual(login_response.status_code, 200)
        self.assertEqual(login_response.json()["message"], "Login successful")


if __name__ == "__main__":
    unittest.main()
