# ElectIQ Full-Stack Application

ElectIQ is a responsive, interactive web application that demystifies the election process. Utilizing a premium Indian Flag color aesthetic (Deep Navy, Saffron, Election Green), the platform guides users through timelines, FAQs, quizzes, and provides an intelligent ChatBot capable of real-time insights into voting procedures.

## Features List

- **Interactive Election Timeline:** Horizontal scrollable stages of the election process, from Registration to Oath Taking.
- **"How Voting Works" Visualizer:** Step-by-step glassmorphism cards triggering detailed informational modals.
- **Election Quiz:** A dynamic 5-question test with immediate visual feedback and scoring.
- **Smart AI ChatBot:** Intelligent assistant that sends questions to the FastAPI `/api/chat` endpoint (proxied to Google Gemini) with real loading and error states, plus suggested questions.
- **Dynamic FAQ Accordion:** Beautiful expanding components to answer common voting inquiries.
- **Google Analytics Integration:** Live traffic tracking.
- **Full Accessibility:** Semantic HTML with `aria-labels` attached to all interactive elements.

## Tech Stack

### Frontend
- React 18
- Vite
- Lucide React (Icons)
- Vanilla CSS with Glassmorphism
- Google Analytics

### Backend
- Python 3.11
- FastAPI
- Pytest (for API validation)
- Google Generative AI / Gemini SDK
- Uvicorn
- Docker

## Local Setup Instructions

1. **Clone the repository and access the folders:**
   ```bash
   cd electiq
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
   Run the tests to ensure stability:
   ```bash
   pytest
   ```
   Start the FastAPI backend:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8080 --reload
   ```

3. **Frontend Setup:**
   In a new terminal window:
   ```bash
   cd ../frontend
   ```
   Create a `.env` file from `frontend/.env.example`:
   ```
   VITE_API_URL=http://localhost:8080
   ```
   Install dependencies and start:
   ```bash
   npm install
   npm run dev
   ```

## Environment Variables

**Backend** (`backend/.env` from `backend/.env.example`):
- `GOOGLE_API_KEY` — Google Gemini API key (required for `/api/chat`; the backend returns a clear 503 if missing).
- `ALLOWED_ORIGINS` — comma-separated list of allowed frontend origins for CORS (defaults to `http://localhost:5173` and `http://localhost:3000`).

**Frontend** (`frontend/.env` from `frontend/.env.example`):
- `VITE_API_URL` — backend API URL used by the chatbot (default `http://localhost:8080`).

The Gemini API key is backend-only; the frontend proxies chat through `/api/chat` and never handles the key directly.

## API Documentation

- `GET /api/timeline`
  - **Returns:** `List[dict]` of election stages including duration and rules.
- `GET /api/faq`
  - **Returns:** `List[dict]` containing question `q` and answer `a` pairs.
- `GET /api/quiz`
  - **Returns:** `List[dict]` of questions, multiple-choice options, and answers.
- `POST /api/chat`
  - **Body:** `{ "message": "string" }`
  - **Returns:** `{ "reply": "string" }` (Proxies request securely to Gemini API with sanitization).

## Deployment Guide

The platform is designed to be easily deployed to **Google Cloud Run**. 
A `Dockerfile` is provided in the `backend/` directory, along with a `cloudbuild.yaml` file in the root.

1. **Build and Submit via Google Cloud Build:**
   ```bash
   gcloud builds submit --config cloudbuild.yaml .
   ```
2. For Frontend hosting, deploy the compiled `/dist` directory via **Firebase Hosting** or **Vercel** pointing to the newly generated Cloud Run backend URL.

## Security
- Input validation on all endpoints
- CORS restricted to configured frontend origins (`ALLOWED_ORIGINS` env var; localhost defaults for dev)
- Environment variables for sensitive keys
- TrustedHost middleware enabled

## Google Services
- Google Gemini API (AI chatbot)
- Google Fonts API (typography)
- Google Cloud Run (deployment via cloudbuild.yaml)

## Election Information Disclaimer
ElectIQ provides general information about U.S. federal elections. Voting rules, deadlines, ID requirements, and procedures vary by state and local jurisdiction. This site is not a substitute for official election guidance — always verify details with your local election office or your state's official election website before voting.
