from fastapi.testclient import TestClient
from app import main, research


def test_research_saved(monkeypatch):
    monkeypatch.setattr(research, "search_web", lambda t: [{"title": "A", "url": "https://a.in", "content": "x"}])
    monkeypatch.setattr(research, "generate", lambda p: "Summary [1]")
    with TestClient(main.app) as api:
        report = api.post("/research", json={"topic": "Health"}).json()
        assert report["sources"][0]["url"] == "https://a.in"
        assert api.delete(f"/research/{report['id']}").status_code == 200
