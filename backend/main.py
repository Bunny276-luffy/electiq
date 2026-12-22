import os
import logging
import httpx
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="ElectIQ Backend", description="Backend for the ElectIQ Web Application")

def _get_allowed_origins():
    raw = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000")
    return [origin.strip() for origin in raw.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Gemini API key (required by /api/chat to proxy to the Generative AI API).
# A missing key is validated cleanly: /api/chat returns 503 with a clear message.
GOOGLE_API_KEY_ENV = "GOOGLE_API_KEY"
if not os.getenv(GOOGLE_API_KEY_ENV):
    logger.error(
        "%s is not set. /api/chat will return 503 until a Gemini API key is provided. "
        "See backend/.env.example.",
        GOOGLE_API_KEY_ENV,
    )

# --- Models ---
class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str

# --- Data ---
TIMELINE_DATA = [
    {
        "id": "registration",
        "title": "Voter Registration",
        "description": "The first step is ensuring you are registered to vote in your specific precinct.",
        "duration": "Weeks/Months prior",
        "key_rules": ["Must meet age requirements", "Provide valid ID", "Deadlines vary by state"]
    },
    {
        "id": "nomination",
        "title": "Candidate Nomination",
        "description": "Candidates declare their intent to run and appear on the ballot.",
        "duration": "Months prior",
        "key_rules": ["Gather petition signatures", "File intent", "Pay filing fees"]
    },
    {
        "id": "campaign",
        "title": "Campaign Period",
        "description": "Candidates promote their platforms and participate in debates.",
        "duration": "3-6 Months",
        "key_rules": ["Campaign finance reports", "Equal time rules on air", "Adhere to election laws"]
    },
    {
        "id": "voting",
        "title": "Voting Day",
        "description": "Voters cast their ballots at designated polling places or via mail.",
        "duration": "1 Day (Plus early voting)",
        "key_rules": ["No campaigning near booths", "Polls close at specific times", "Voter privacy"]
    },
    {
        "id": "counting",
        "title": "Vote Counting",
        "description": "Election officials tally the valid ballots cast during the voting period.",
        "duration": "Hours to Days",
        "key_rules": ["Bipartisan oversight", "Provisional ballot checks", "Transparent reporting"]
    },
    {
        "id": "results",
        "title": "Results Certification",
        "description": "Preliminary results are audited and officially certified by election boards.",
        "duration": "2-4 Weeks post-election",
        "key_rules": ["Audits of machine counts", "Resolving disputes", "Official declaration"]
    },
    {
        "id": "oath",
        "title": "Oath Taking",
        "description": "Elected officials are sworn in and assume their respective offices.",
        "duration": "Specific set date",
        "key_rules": ["Swear allegiance to Constitution", "Transition of power", "Begin term"]
    }
]

FAQ_DATA = [
    {"q": "How do I register to vote?", "a": "You can register online, by mail, or in person at your local election office, DMV, or other designated locations."},
    {"q": "What happens if I miss the registration deadline?", "a": "Some states offer Same-Day Registration, allowing you to register and vote on Election Day. Check your local laws."},
    {"q": "Do I need an ID to vote?", "a": "Voter ID laws vary by state. Common acceptable forms include a driver's license, passport, or state-issued ID."},
    {"q": "What if I make a mistake on my ballot?", "a": "If voting in person, you can usually ask a poll worker for a replacement ballot. Do not erase or scribble."},
    {"q": "Can I vote by mail?", "a": "Yes, many states allow mail-in or absentee voting. You must request a ballot by a specific deadline."},
    {"q": "How are electoral votes distributed?", "a": "In most U.S. states, the winner of the popular vote receives all of the state's electoral votes. It's based on congressional representation."},
    {"q": "Is my vote really secret?", "a": "Yes, the secret ballot is a fundamental right. Your name is marked off a voter list, but no one can trace your specific ballot back to you."},
    {"q": "Who operates the polling places?", "a": "Polling places are run by trained poll workers, who are often volunteers from your community supervised by local election officials."}
]

QUIZ_DATA = [
    {
        "id": 1,
        "question": "Which of these is typically the FIRST step in participating as a voter?",
        "options": ["Going to the polling place", "Registering to vote", "Watching a debate", "Requesting a mail ballot"],
        "answer": "Registering to vote"
    },
    {
        "id": 2,
        "question": "What is 'Early Voting'?",
        "options": ["Voting before you turn 18", "Casting a ballot in person before Election Day", "Guessing the results before polls close", "Voting by mail only"],
        "answer": "Casting a ballot in person before Election Day"
    },
    {
        "id": 3,
        "question": "If you are in line when the polls close on Election Day, what should you do?",
        "options": ["Go home immediately", "Stay in line, you have the right to vote", "Come back the next day", "Ask a poll worker to mail it instead"],
        "answer": "Stay in line, you have the right to vote"
    },
    {
        "id": 4,
        "question": "To win the US Presidency, a candidate needs how many Electoral College votes?",
        "options": ["100", "538", "270", "435"],
        "answer": "270"
    },
    {
        "id": 5,
        "question": "What is an 'Absentee Ballot'?",
        "options": ["A blank voting slip", "A ballot cast by someone unable to attend the official polling station", "A ballot for people who are sleeping", "A vote for a disqualified candidate"],
        "answer": "A ballot cast by someone unable to attend the official polling station"
    }
]

# --- Endpoints ---

@app.get("/api/timeline", tags=["Information"])
async def get_timeline(response: Response):
    """
    GET /api/timeline
    Returns all election stages with title, description, duration and rules.
    Returns:
        List[dict]: A list of election stage objects
    """
    response.headers["X-Content-Type-Options"] = "nosniff"
    return TIMELINE_DATA

@app.get("/api/faq", tags=["Information"])
async def get_faq(response: Response):
    """
    GET /api/faq
    Returns the FAQ list with questions and answers.
    Returns:
        List[dict]: A list of FAQ objects
    """
    response.headers["X-Content-Type-Options"] = "nosniff"
    return FAQ_DATA

@app.get("/api/quiz", tags=["Information"])
async def get_quiz(response: Response):
    """
    GET /api/quiz
    Returns 5 quiz questions with options and the correct answer.
    Returns:
        List[dict]: A list of quiz question objects
    """
    response.headers["X-Content-Type-Options"] = "nosniff"
    return QUIZ_DATA

@app.get("/api/metrics", tags=["Information"])
async def get_metrics(response: Response):
    """
    GET /api/metrics
    Returns application metrics and status.
    Returns:
        dict: A basic metrics object.
    """
    response.headers["X-Content-Type-Options"] = "nosniff"
    return {"status": "ok", "active_users": 42}

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, response: Response):
    """Proxies user question to Google Gemini API"""
    response.headers["X-Content-Type-Options"] = "nosniff"
    if len(request.message) > 500:
        raise HTTPException(status_code=400, detail="Message too long")
    api_key = os.getenv(GOOGLE_API_KEY_ENV)
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured on the backend. Set GOOGLE_API_KEY (see backend/.env.example).",
        )
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}",
                json={
                    "system_instruction": {
                        "parts": [{"text": "You are ElectIQ, an expert on U.S. elections and voting. Answer briefly in 2-3 sentences."}]
                    },
                    "contents": [{"parts": [{"text": request.message}]}],
                },
            )
            resp.raise_for_status()
            data = resp.json()
            reply = data["candidates"][0]["content"]["parts"][0]["text"]
            return {"reply": reply}
    except httpx.HTTPStatusError as exc:
        logger.error("Gemini API returned HTTP %s", exc.response.status_code)
        raise HTTPException(status_code=502, detail="The Gemini API returned an error. Please try again later.")
    except Exception as exc:
        logger.error("Failed to reach the Gemini API: %s", exc)
        raise HTTPException(status_code=502, detail="Unable to reach the Gemini API. Please try again later.")
