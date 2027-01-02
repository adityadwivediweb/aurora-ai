from fastapi.testclient import TestClient
from app import main


def test_assistant_only_suggests(monkeypatch):
    monkeypatch.setattr(main, "suggest_tasks", lambda text, today: [{"title": text}])
    with TestClient(main.app) as api:
        before = len(api.get("/tasks").json())
        res = api.post("/assistant", json={"text": "Revise", "today": "2027-01-01"})
        assert res.json() == [{"title": "Revise"}]
        assert len(api.get("/tasks").json()) == before
