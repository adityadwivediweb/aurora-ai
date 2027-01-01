from uuid import uuid4
from fastapi.testclient import TestClient
from app.main import app


def test_task_lifecycle():
    with TestClient(app) as api:
        tid = str(uuid4())
        assert api.post("/tasks", json={"id": tid, "title": "Test"}).status_code == 200
        assert api.patch(f"/tasks/{tid}", json={"done": True}).json()["done"] is True
        assert api.delete(f"/tasks/{tid}").status_code == 200
        assert api.delete(f"/tasks/{tid}").status_code == 404
