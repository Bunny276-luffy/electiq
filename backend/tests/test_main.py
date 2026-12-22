import os
# Provide a dummy Gemini key so the app imports cleanly in tests without a real key.
os.environ.setdefault("GOOGLE_API_KEY", "test-key")

from unittest.mock import patch, AsyncMock, Mock
from fastapi.testclient import TestClient
import sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from main import app

client = TestClient(app)

def test_timeline(): assert client.get("/api/timeline").status_code == 200
def test_faq(): assert client.get("/api/faq").status_code == 200
def test_quiz(): assert client.get("/api/quiz").status_code == 200
def test_metrics(): assert client.get("/api/metrics").status_code == 200

def test_chat():
    mock_response = Mock()
    mock_response.raise_for_status.return_value = None
    mock_response.json.return_value = {
        "candidates": [{"content": {"parts": [{"text": "Register at your state election office."}]}}]
    }
    with patch("main.httpx.AsyncClient") as mock_client:
        mock_client.return_value.__aenter__.return_value = AsyncMock()
        mock_client.return_value.__aenter__.return_value.post = AsyncMock(return_value=mock_response)
        resp = client.post("/api/chat", json={"message": "How do I register to vote?"})
    assert resp.status_code == 200
    assert resp.json() == {"reply": "Register at your state election office."}

def test_chat_message_too_long():
    resp = client.post("/api/chat", json={"message": "x" * 501})
    assert resp.status_code == 400

def test_chat_missing_gemini_key(monkeypatch):
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    resp = client.post("/api/chat", json={"message": "test"})
    assert resp.status_code == 503
    assert "Gemini API key" in resp.json()["detail"]
