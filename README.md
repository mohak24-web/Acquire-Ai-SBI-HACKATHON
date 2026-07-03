# AcquireAI — Agentic Customer Acquisition for Banking

![AcquireAI Banner](https://via.placeholder.com/1000x300/0a0a1a/3b82f6?text=AcquireAI+-+Autonomous+Multi-Agent+Banking)

**AcquireAI** is an Agentic AI platform that deploys a team of 5 specialized, autonomous AI agents to manage the entire banking customer acquisition funnel — from lead discovery to completed onboarding.

Built for the **Agentic AI & Emerging Tech** Hackathon (Customer Acquisition track).

---

## 🎯 The Problem
Banks today face increasing challenges in acquiring customers at scale:
*   **High Acquisition Costs**: Traditional manual processes and generic marketing lead to high customer acquisition costs (CAC).
*   **Drop-offs**: Complex, rigid digital onboarding journeys result in high abandonment rates (often >65%).
*   **Lack of Personalization**: Rule-based chatbots are frustrating and fail to understand nuanced customer needs.

## 🚀 Our Solution: A Team of AI Agents
AcquireAI uses **multi-agent orchestration** instead of a single chatbot. Five specialized agents collaborate autonomously:

1.  **🔍 Lead Scout**: Discovers and scores leads using explainable AI.
2.  **🎯 Profiler**: Builds rich personas and detects life events (marriage, new job, home purchase).
3.  **💬 Conversation Agent**: Conducts hyper-personalized, multilingual conversations (English & Hindi) that adapt in real-time.
4.  **📋 Onboarding Agent**: Guides customers through an adaptive, paperless KYC flow using DigiLocker and Aadhaar eKYC.
5.  **🏦 Product Recommender**: Intelligently matches banking products to the customer's income, goals, and life stage.

---

## 🏗️ Architecture & Tech Stack

### AI & Orchestration
*   **LangGraph**: Multi-agent state machine orchestration
*   **Google Gemini**: Core LLM for reasoning and conversation
*   **BHASHINI**: Integration for 22-language translation

### Backend (Python/FastAPI)
*   **FastAPI**: High-performance async REST & WebSocket API
*   **SQLite**: Lightweight data persistence
*   **Uvicorn**: ASGI server

### Frontend (Next.js 14)
*   **Next.js (App Router)**: Server-side rendered React framework
*   **TypeScript**: Type-safe development
*   **Vanilla CSS**: Premium dark-mode UI with glassmorphism

---

## 📂 Project Structure

```
acquireai/
├── backend/                           # Python FastAPI Backend
│   ├── main.py                        # API endpoints & WebSocket logic
│   ├── requirements.txt               
│   └── data/                          # Mock leads and products
│
├── frontend/                          # Next.js Frontend
│   ├── src/app/                       
│   │   ├── dashboard/                 # Analytics dashboard
│   │   ├── leads/                     # Lead pipeline & AI scoring
│   │   ├── chat/                      # Live chat & agent thinking UI
│   │   └── agents/                    # Agent orchestration monitor
│   ├── src/components/                
│   └── src/data/                      # Shared mock data
│
├── idea_deck.pdf                      # Hackathon Pitch Deck
└── README.md                          
```

---

## ⚙️ How to Run Locally

### 1. Start the Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```
*API running at `http://localhost:8000`*
*Swagger Docs at `http://localhost:8000/docs`*

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
*App running at `http://localhost:3000`*

---

## 🖥️ Platform Features

*   **Analytics Dashboard (`/dashboard`)**: Real-time acquisition funnel, conversion rates, and agent activity feed.
*   **Lead Pipeline (`/leads`)**: AI-scored prospects with explainable reasoning traces.
*   **Live Chat (`/chat`)**: Interact with the Conversation Agent. Watch the "Agent Thinking" sequence as it analyzes profiles and recommends products inline.
*   **Agent Monitor (`/agents`)**: Visual orchestration flow diagram showing how the Orchestrator routes tasks to worker agents.

---

## 🇮🇳 India Stack Integration
AcquireAI is built natively for the Indian ecosystem:
*   **Account Aggregator (AA)**: Consent-based financial data access.
*   **DigiLocker**: Paperless KYC.
*   **UPI**: Payment verification.
*   **BHASHINI**: Multilingual reach.

---
*Built with ❤️ for Hackathon 2026*
