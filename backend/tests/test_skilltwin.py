import json

from fastapi.testclient import TestClient
from app import main, skilltwin
from tests.test_documents import make_pdf


def test_score_and_privacy(monkeypatch):
    seen = []
    reply = {"skills": [{"name": "Python", "found": True}, {"name": "Docker", "found": False}],
             "roadmap": [], "projects": [], "questions": [], "resume_tips": []}
    monkeypatch.setattr(skilltwin, "generate", lambda p, as_json: seen.append(p) or json.dumps(reply))
    pdf = make_pdf("Python developer with web projects me@mail.com 9876543210 and FastAPI experience")
    with TestClient(main.app) as api:
        res = api.post("/skilltwin", files={"file": ("cv.pdf", pdf)}, data={"job": "Backend engineer needing Python and Docker"})
        assert res.json()["score"] == 50
        assert "me@mail.com" not in seen[0] and "9876543210" not in seen[0]
