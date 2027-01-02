from fastapi.testclient import TestClient
from app import code, main


def test_review_and_bad_input(monkeypatch):
    class Reply:
        text = "print('hi')"

    monkeypatch.setattr(code, "github", lambda *a: Reply())
    monkeypatch.setattr(code, "generate", lambda p: "Looks fine")
    body = {"url": "https://github.com/a/b", "path": "main.py", "task": "review"}
    with TestClient(main.app) as api:
        assert api.post("/code", json=body).json()["answer"] == "Looks fine"
        assert api.post("/code", json={**body, "url": "https://evil.com/a/b"}).status_code == 400
        assert api.post("/code", json={**body, "path": "../x.py"}).status_code == 400
        assert api.post("/code", json={**body, "path": ".env"}).status_code == 400
