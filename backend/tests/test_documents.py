from fastapi.testclient import TestClient
from app import documents, main


def make_pdf(text):  # smallest useful one-page PDF
    stream = f"BT /F1 12 Tf 20 100 Td ({text}) Tj ET"
    return (f"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
            "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n"
            f"4 0 obj<</Length {len(stream)}>>stream\n{stream}\nendstream endobj\n"
            "5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\nstartxref\n0\n%%EOF").encode()


def test_upload_and_ask(monkeypatch):
    monkeypatch.setattr(documents, "generate", lambda p: "ok")
    with TestClient(main.app) as api:
        doc = api.post("/documents", files={"file": ("a.pdf", make_pdf("Brachial plexus nerves"))}).json()
        res = api.post("/documents/ask", json={"question": "What is the brachial plexus?"}).json()
        assert res["answer"] == "ok" and "a.pdf, page 1" in res["sources"]
        assert api.delete(f"/documents/{doc['id']}").status_code == 200
        assert api.post("/documents", files={"file": ("b.pdf", b"hello")}).status_code == 400
