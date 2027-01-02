from uuid import uuid4
from fastapi.testclient import TestClient
from app.main import app


def test_due_date_and_goal():
    with TestClient(app) as api:
        tid, gid = str(uuid4()), str(uuid4())
        api.post("/tasks", json={"id": tid, "title": "T"})
        assert api.patch(f"/tasks/{tid}", json={"due": "2027-01-05"}).json()["due"] == "2027-01-05"
        assert api.patch(f"/tasks/{tid}", json={"done": True}).json()["due"] == "2027-01-05"
        assert api.patch(f"/tasks/{tid}", json={"due": None}).json()["due"] is None
        api.delete(f"/tasks/{tid}")
        goal = {"id": gid, "title": "G", "student": "MBBS", "deadline": "2027-03-01"}
        assert api.post("/goals", json=goal).status_code == 200
        assert api.delete(f"/goals/{gid}").status_code == 200
