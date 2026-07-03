"""
AcquireAI — Agentic AI Customer Acquisition Platform for Banking
FastAPI Backend with WebSocket support, multi-agent simulation, and realistic mock data.
"""

import asyncio
import json
import random
import os
from datetime import datetime, timedelta, timezone
from typing import Optional
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ─── App Setup ────────────────────────────────────────────────────────────────

app = FastAPI(
    title="AcquireAI",
    description="Agentic AI Customer Acquisition Platform for Banking",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Data Loading ─────────────────────────────────────────────────────────────

DATA_DIR = Path(__file__).parent / "data"


def _load_json(filename: str) -> list:
    with open(DATA_DIR / filename, "r", encoding="utf-8") as f:
        return json.load(f)


PROSPECTS: list[dict] = _load_json("prospects.json")
PRODUCTS: list[dict] = _load_json("products.json")

# Index for fast lookup
PROSPECTS_BY_ID: dict[str, dict] = {p["id"]: p for p in PROSPECTS}
PRODUCTS_BY_ID: dict[str, dict] = {p["id"]: p for p in PRODUCTS}

# ─── In-memory chat history store ─────────────────────────────────────────────

CHAT_HISTORIES: dict[str, list[dict]] = {}

# ─── Agent Definitions ────────────────────────────────────────────────────────

AGENTS = [
    {
        "agent_id": "orchestrator",
        "agent_name": "Orchestrator Agent",
        "description": "Central coordinator that routes tasks, manages workflow, and ensures seamless handoffs between specialist agents.",
        "status": "idle",
        "current_task": None,
        "tasks_completed_today": random.randint(80, 150),
        "avg_response_time": "1.2s",
        "icon": "🎯",
    },
    {
        "agent_id": "lead_scorer",
        "agent_name": "Lead Scoring Agent",
        "description": "Analyzes prospect digital signals, life events, and demographics to compute real-time lead scores with explainable reasoning.",
        "status": "idle",
        "current_task": None,
        "tasks_completed_today": random.randint(40, 80),
        "avg_response_time": "2.8s",
        "icon": "📊",
    },
    {
        "agent_id": "product_recommender",
        "agent_name": "Product Recommendation Agent",
        "description": "Matches prospect profiles to optimal banking products using eligibility rules, life-event context, and propensity modeling.",
        "status": "idle",
        "current_task": None,
        "tasks_completed_today": random.randint(35, 70),
        "avg_response_time": "3.1s",
        "icon": "🏦",
    },
    {
        "agent_id": "conversation_agent",
        "agent_name": "Conversation Agent",
        "description": "Engages prospects in natural, professional conversations — handles objections, explains products, and guides through onboarding.",
        "status": "idle",
        "current_task": None,
        "tasks_completed_today": random.randint(25, 60),
        "avg_response_time": "2.4s",
        "icon": "💬",
    },
    {
        "agent_id": "compliance_agent",
        "agent_name": "Compliance & KYC Agent",
        "description": "Ensures all interactions comply with RBI regulations, verifies KYC readiness, and flags potential compliance risks.",
        "status": "idle",
        "current_task": None,
        "tasks_completed_today": random.randint(20, 50),
        "avg_response_time": "1.8s",
        "icon": "🛡️",
    },
]

# ─── Pydantic Models ──────────────────────────────────────────────────────────


class ScoreRequest(BaseModel):
    force_refresh: bool = False


class ScoreResponse(BaseModel):
    lead_id: str
    previous_score: int
    new_score: int
    score_delta: int
    reasoning: str
    scoring_factors: list[dict]
    scored_at: str


class DashboardStats(BaseModel):
    total_leads: int
    qualified_leads: int
    conversion_rate: float
    active_conversations: int
    funnel_data: dict
    daily_conversions: list[dict]
    agent_activity: list[dict]
    top_products: list[dict]
    revenue_potential: str


# ─── Helper: Product Recommendation Engine ────────────────────────────────────


def _recommend_products_for_lead(lead: dict) -> list[dict]:
    """Rule-based product recommendation engine with confidence scores."""
    recommendations = []
    income = lead["monthly_income"]
    events = lead.get("life_events", [])
    existing = lead.get("existing_products", [])
    signals = lead.get("digital_signals", {})

    # Home Loan
    if "home_purchase_intent" in events and income >= 40000:
        score = min(98, 60 + signals.get("loan_page_visits", 0) * 2)
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-006"],
            "match_score": score,
            "reasoning": f"Strong home purchase intent detected with {signals.get('loan_page_visits', 0)} loan page visits. "
                         f"Monthly income of ₹{income:,} exceeds minimum requirement of ₹40,000. "
                         f"{'Special rate applicable for government employee.' if 'Government' in lead.get('occupation', '') else 'Competitive rates available for salaried professionals.'}",
            "estimated_loan_amount": f"₹{min(income * 60, 50000000):,.0f}",
            "monthly_emi_estimate": f"₹{int(min(income * 60, 50000000) * 0.0075):,}",
        })

    # Car Loan
    if "car_purchase_intent" in events and income >= 25000:
        score = min(95, 55 + signals.get("loan_page_visits", 0) * 3)
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-007"],
            "match_score": score,
            "reasoning": f"Car purchase intent identified. Income of ₹{income:,}/month supports car loan EMI comfortably. "
                         f"Quick 30-minute approval available for salaried professionals.",
            "estimated_loan_amount": f"₹{min(income * 10, 2500000):,.0f}",
            "monthly_emi_estimate": f"₹{int(min(income * 10, 2500000) * 0.018):,}",
        })

    # Credit Card recommendations
    if income >= 100000 and "Credit Card (Platinum)" not in existing:
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-004"],
            "match_score": 88,
            "reasoning": f"High monthly income of ₹{income:,} qualifies for ElitePlus Platinum card. "
                         f"Airport lounge access and travel insurance align with professional lifestyle. "
                         f"{'Upgrade from current card recommended.' if any('Credit Card' in p for p in existing) else 'No existing credit card — excellent acquisition opportunity.'}",
        })
    elif income >= 25000 and not any("Credit Card" in p for p in existing):
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-003"],
            "match_score": 75,
            "reasoning": f"Income of ₹{income:,}/month qualifies for RewardsPro Silver card. "
                         f"Good entry-level card to build credit history. "
                         f"Digital-savvy user with {signals.get('upi_transactions_monthly', 0)} UPI transactions will benefit from cashback offers.",
        })

    # Salary Account
    if "new_job" in events and "Salary Account" not in existing and income >= 25000:
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-002"],
            "match_score": 82,
            "reasoning": f"Recent job change detected — ideal time for salary account migration. "
                         f"CorpEdge account offers complimentary ₹2L health insurance and salary advance facility. "
                         f"Employer {lead.get('employer', 'N/A')} may be in our corporate tie-up list.",
        })

    # Savings Account
    if not any(p in existing for p in ["Savings Account", "Salary Account"]):
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-001"],
            "match_score": 70,
            "reasoning": "No existing deposit relationship. SmartSave account with zero minimum balance "
                         "and instant Video KYC opening is the perfect entry point. "
                         "Auto-sweep feature will help maximize returns on idle funds.",
        })

    # SIP / Investments
    if "investment_planning" in events or signals.get("investment_page_visits", 0) > 10:
        score = min(94, 60 + signals.get("investment_page_visits", 0) * 2)
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-009"],
            "match_score": score,
            "reasoning": f"Strong investment interest with {signals.get('investment_page_visits', 0)} investment page visits. "
                         f"{'Tax planning needs detected — ELSS funds recommended for Section 80C benefits. ' if 'tax_planning' in events else ''}"
                         f"SIP starting at ₹{max(500, int(income * 0.1)):,}/month recommended based on income level.",
            "suggested_monthly_sip": f"₹{max(500, int(income * 0.1)):,}",
        })

    # Fixed Deposit
    if income >= 50000 and ("retirement_planning" in events or "Fixed Deposit" not in existing):
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-008"],
            "match_score": 72,
            "reasoning": f"{'Retirement planning need identified — FD provides capital safety with guaranteed returns. ' if 'retirement_planning' in events else ''}"
                         f"{'Senior citizen rate of +0.50% applicable. ' if lead.get('age', 0) >= 60 else ''}"
                         f"Current rates up to 7.25% p.a. with flexible tenure options.",
        })

    # Life Insurance
    if "recent_marriage" in events or "child_education" in events or "retirement_planning" in events:
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-010"],
            "match_score": 78,
            "reasoning": f"Life stage events detected: {', '.join(e.replace('_', ' ').title() for e in events)}. "
                         f"Life insurance is critical for family financial security. "
                         f"Tax benefits under Section 80C make this a smart financial decision.",
            "suggested_cover": f"₹{max(5000000, income * 120):,.0f}",
        })

    # Personal Loan for business
    if "business_expansion" in events and income >= 30000:
        recommendations.append({
            "product": PRODUCTS_BY_ID["PROD-005"],
            "match_score": 73,
            "reasoning": f"Business expansion signals detected. FlexiPersonal loan can provide quick working capital "
                         f"up to ₹25L without collateral. Disbursement within 4 hours for pre-approved customers.",
        })

    # Sort by match score
    recommendations.sort(key=lambda x: x["match_score"], reverse=True)
    return recommendations[:5]  # Top 5


# ─── Helper: Lead Scoring Engine ──────────────────────────────────────────────


def _rescore_lead(lead: dict) -> dict:
    """Simulate AI-powered lead rescoring with detailed factor analysis."""
    signals = lead.get("digital_signals", {})
    events = lead.get("life_events", [])
    income = lead["monthly_income"]

    factors = []
    score = 30  # Base score

    # Digital engagement factor
    app_sessions = signals.get("mobile_app_sessions", 0)
    if app_sessions > 50:
        delta = 15
        score += delta
        factors.append({"factor": "Digital Engagement", "impact": f"+{delta}", "detail": f"Very high app engagement ({app_sessions} sessions/month) indicates strong digital affinity"})
    elif app_sessions > 25:
        delta = 10
        score += delta
        factors.append({"factor": "Digital Engagement", "impact": f"+{delta}", "detail": f"Moderate app engagement ({app_sessions} sessions/month)"})
    else:
        delta = 5
        score += delta
        factors.append({"factor": "Digital Engagement", "impact": f"+{delta}", "detail": f"Low app engagement ({app_sessions} sessions/month) — may prefer branch banking"})

    # Purchase intent signals
    loan_visits = signals.get("loan_page_visits", 0)
    invest_visits = signals.get("investment_page_visits", 0)
    if loan_visits > 10 or invest_visits > 15:
        delta = 20
        score += delta
        factors.append({"factor": "Purchase Intent", "impact": f"+{delta}", "detail": f"Strong purchase signals: {loan_visits} loan page visits, {invest_visits} investment page visits"})
    elif loan_visits > 5 or invest_visits > 8:
        delta = 12
        score += delta
        factors.append({"factor": "Purchase Intent", "impact": f"+{delta}", "detail": f"Moderate intent signals: {loan_visits} loan, {invest_visits} investment page visits"})
    else:
        delta = 4
        score += delta
        factors.append({"factor": "Purchase Intent", "impact": f"+{delta}", "detail": f"Low browsing activity: {loan_visits} loan, {invest_visits} investment visits"})

    # Income factor
    if income >= 150000:
        delta = 18
        score += delta
        factors.append({"factor": "Income Level", "impact": f"+{delta}", "detail": f"High income bracket (₹{income:,}/month) — qualifies for premium products"})
    elif income >= 80000:
        delta = 12
        score += delta
        factors.append({"factor": "Income Level", "impact": f"+{delta}", "detail": f"Mid-high income (₹{income:,}/month) — good product eligibility"})
    elif income >= 40000:
        delta = 8
        score += delta
        factors.append({"factor": "Income Level", "impact": f"+{delta}", "detail": f"Moderate income (₹{income:,}/month)"})
    else:
        delta = 4
        score += delta
        factors.append({"factor": "Income Level", "impact": f"+{delta}", "detail": f"Entry-level income (₹{income:,}/month) — focus on basic products"})

    # Life events multiplier
    high_value_events = {"home_purchase_intent", "recent_marriage", "new_job", "business_expansion"}
    matched_events = set(events) & high_value_events
    if len(matched_events) >= 2:
        delta = 15
        score += delta
        factors.append({"factor": "Life Events", "impact": f"+{delta}", "detail": f"Multiple high-value life events: {', '.join(e.replace('_', ' ').title() for e in matched_events)}"})
    elif len(matched_events) == 1:
        delta = 10
        score += delta
        factors.append({"factor": "Life Events", "impact": f"+{delta}", "detail": f"Key life event detected: {list(matched_events)[0].replace('_', ' ').title()}"})
    elif events:
        delta = 5
        score += delta
        factors.append({"factor": "Life Events", "impact": f"+{delta}", "detail": f"Life events: {', '.join(e.replace('_', ' ').title() for e in events)}"})

    # Cross-sell opportunity
    existing = lead.get("existing_products", [])
    if 0 < len(existing) <= 2:
        delta = 8
        score += delta
        factors.append({"factor": "Cross-sell Potential", "impact": f"+{delta}", "detail": f"Existing customer with {len(existing)} product(s) — high cross-sell potential"})
    elif len(existing) == 0:
        delta = 5
        score += delta
        factors.append({"factor": "Acquisition Opportunity", "impact": f"+{delta}", "detail": "New-to-bank prospect — full acquisition opportunity"})

    # UPI activity
    upi = signals.get("upi_transactions_monthly", 0)
    if upi > 100:
        delta = 7
        score += delta
        factors.append({"factor": "Transaction Volume", "impact": f"+{delta}", "detail": f"Very high UPI activity ({upi} txns/month) — digitally active customer"})

    # Add some realistic variance
    score = min(99, max(20, score + random.randint(-3, 5)))

    new_reasoning = (
        f"AI-rescored lead based on {len(factors)} behavioral and demographic factors. "
        f"Primary drivers: {factors[0]['factor']} and {factors[1]['factor'] if len(factors) > 1 else 'N/A'}. "
        f"{'Strong conversion candidate — recommend immediate engagement.' if score >= 80 else ''}"
        f"{'Moderate potential — nurture with targeted content.' if 60 <= score < 80 else ''}"
        f"{'Early-stage lead — build awareness with educational content.' if score < 60 else ''}"
    )

    return {
        "new_score": score,
        "reasoning": new_reasoning,
        "factors": factors,
    }


# ─── Helper: Chat Response Engine ─────────────────────────────────────────────

def _build_greeting(lead: dict) -> str:
    name = lead["name"].split()[0]
    if lead["preferred_language"] == "hi":
        return (
            f"नमस्ते {name} जी! 🙏\n\n"
            f"मैं AcquireAI का बैंकिंग सलाहकार हूँ। आपकी प्रोफ़ाइल देखकर लगता है कि हमारे पास आपके लिए "
            f"कुछ बेहतरीन बैंकिंग समाधान हैं।\n\n"
            f"मैं देख सकता/सकती हूँ कि आप {lead['city']} में {lead['occupation']} के रूप में कार्यरत हैं। "
            f"आपकी ज़रूरतों के हिसाब से मैं आपको सबसे उपयुक्त प्रोडक्ट्स सुझा सकता/सकती हूँ।\n\n"
            f"क्या आप मुझे बताएंगे कि आज आप किस बैंकिंग सेवा में रुचि रखते हैं?"
        )
    return (
        f"Hello {name}! 👋\n\n"
        f"I'm your AcquireAI banking advisor. Based on your profile, I can see you're "
        f"a {lead['occupation']} based in {lead['city']}"
        f"{' at ' + lead['employer'] if lead.get('employer') and 'Self' not in lead.get('employer', '') else ''}.\n\n"
        f"I've analyzed your financial profile and have some personalized banking "
        f"recommendations that I think would be really valuable for you.\n\n"
        f"How can I help you today? I can assist with:\n"
        f"• 🏠 Home & Car Loans\n"
        f"• 💳 Credit Cards\n"
        f"• 📈 Investments & SIPs\n"
        f"• 🏦 Savings & Deposit Accounts\n"
        f"• 🛡️ Insurance Products"
    )


def _generate_chat_response(lead: dict, message: str, history: list[dict]) -> dict:
    """Generate contextual mock chat response based on lead profile and message content."""
    msg_lower = message.lower()
    name = lead["name"].split()[0]
    is_hindi = lead["preferred_language"] == "hi"
    recommendations = _recommend_products_for_lead(lead)

    # Detect topic from message
    topic = "general"
    product_cards = []

    if any(w in msg_lower for w in ["home loan", "house", "flat", "property", "ghar", "makaan", "home"]):
        topic = "home_loan"
    elif any(w in msg_lower for w in ["car loan", "car", "vehicle", "gaadi", "auto"]):
        topic = "car_loan"
    elif any(w in msg_lower for w in ["credit card", "card", "credit"]):
        topic = "credit_card"
    elif any(w in msg_lower for w in ["invest", "sip", "mutual fund", "wealth", "nivesh", "paisa"]):
        topic = "investment"
    elif any(w in msg_lower for w in ["fd", "fixed deposit", "deposit", "savings", "bachat"]):
        topic = "deposit"
    elif any(w in msg_lower for w in ["insurance", "bima", "life cover", "protection"]):
        topic = "insurance"
    elif any(w in msg_lower for w in ["personal loan", "loan", "emi"]):
        topic = "personal_loan"
    elif any(w in msg_lower for w in ["rate", "interest", "kitna", "byaj"]):
        topic = "rates"
    elif any(w in msg_lower for w in ["document", "kyc", "dastavez", "kagaz"]):
        topic = "documents"
    elif any(w in msg_lower for w in ["hi", "hello", "hey", "namaste", "namaskar"]):
        topic = "greeting"
    elif any(w in msg_lower for w in ["thank", "thanks", "dhanyavad", "shukriya"]):
        topic = "thanks"
    elif any(w in msg_lower for w in ["no", "not interested", "nahi", "costly", "expensive", "mehenga"]):
        topic = "objection"
    elif any(w in msg_lower for w in ["compare", "other bank", "better", "competitor"]):
        topic = "comparison"
    elif any(w in msg_lower for w in ["apply", "start", "open", "kholna", "shuru"]):
        topic = "onboarding"

    # Agent pipeline tracking
    agents_involved = []
    thinking_steps = []

    # Build response based on topic
    if topic == "greeting":
        response_text = _build_greeting(lead)
        agents_involved = ["orchestrator", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": f"New conversation initiated with {lead['name']}. Routing to Conversation Agent for personalized greeting."},
            {"agent": "Conversation Agent", "thought": f"Preparing greeting in {'Hindi' if is_hindi else 'English'}. Pulling profile context: {lead['occupation']} in {lead['city']}, lead score {lead['lead_score']}."},
        ]

    elif topic == "home_loan":
        hl_product = PRODUCTS_BY_ID["PROD-006"]
        product_cards = [{"product": hl_product, "match_score": 95}]
        agents_involved = ["orchestrator", "product_recommender", "conversation_agent", "compliance_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Home loan inquiry detected. Routing to Product Recommendation Agent for eligibility check and Conversation Agent for response."},
            {"agent": "Lead Scoring Agent", "thought": f"Updating engagement score — home loan discussion increases purchase intent signal by +15 points."},
            {"agent": "Product Recommendation Agent", "thought": f"Checking eligibility: Income ₹{lead['monthly_income']:,}/month ✓, Age {lead['age']} ✓. Max eligible amount: ₹{min(lead['monthly_income'] * 60, 50000000):,.0f}. Current rate: 8.35% p.a."},
            {"agent": "Compliance Agent", "thought": "KYC status verified. Property documentation requirements flagged. RBI LTV ratio guidelines applicable."},
        ]
        if is_hindi:
            max_amount = min(lead['monthly_income'] * 60, 50000000)
            emi = int(max_amount * 0.0075)
            response_text = (
                f"{name} जी, बहुत बढ़िया! 🏠 मुझे आपको हमारे **DreamHome Loan** के बारे में बताते हुए खुशी हो रही है।\n\n"
                f"आपकी प्रोफ़ाइल के आधार पर:\n"
                f"• **अधिकतम ऋण राशि:** ₹{max_amount:,.0f}\n"
                f"• **ब्याज दर:** 8.35% प्रति वर्ष से शुरू\n"
                f"• **अनुमानित EMI:** ₹{emi:,}/माह (30 वर्ष अवधि पर)\n"
                f"• **अवधि:** 30 वर्ष तक\n\n"
                f"**विशेष लाभ:**\n"
                f"• महिला उधारकर्ताओं के लिए 0.05% की अतिरिक्त छूट\n"
                f"• फ्लोटिंग रेट पर कोई प्रीपेमेंट चार्ज नहीं\n"
                f"• Section 24(b) और 80C के तहत कर लाभ\n\n"
                f"क्या आपने कोई प्रॉपर्टी देखी है या अभी खोज रहे हैं?"
            )
        else:
            max_amount = min(lead['monthly_income'] * 60, 50000000)
            emi = int(max_amount * 0.0075)
            response_text = (
                f"Great choice, {name}! 🏠 I'd love to walk you through our **DreamHome Loan**.\n\n"
                f"Based on your profile as a {lead['occupation']} earning ₹{lead['monthly_income']:,}/month, here's what I can offer:\n\n"
                f"📋 **Your Personalized Offer:**\n"
                f"• **Max Loan Amount:** ₹{max_amount:,.0f}\n"
                f"• **Interest Rate:** Starting from 8.35% p.a.\n"
                f"• **Estimated EMI:** ₹{emi:,}/month (on 30-year tenure)\n"
                f"• **Tenure:** Up to 30 years\n\n"
                f"🌟 **Key Benefits:**\n"
                f"• Zero prepayment charges on floating rate\n"
                f"• Free property legal verification\n"
                f"• Tax benefits under Section 24(b) & 80C\n"
                f"{'• Special rates for government employees! 🎖️' if 'Government' in lead.get('occupation', '') else ''}\n\n"
                f"📄 **Documents needed:** PAN, Aadhaar, 12-month bank statement, property papers, and salary slips/ITR.\n\n"
                f"Have you finalized a property, or are you still searching? I can also help with a pre-approved loan letter to strengthen your negotiation position!"
            )

    elif topic == "car_loan":
        cl_product = PRODUCTS_BY_ID["PROD-007"]
        product_cards = [{"product": cl_product, "match_score": 88}]
        agents_involved = ["orchestrator", "product_recommender", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Car loan inquiry detected. Routing to Product Recommendation Agent."},
            {"agent": "Product Recommendation Agent", "thought": f"Car loan eligibility: Income ₹{lead['monthly_income']:,} ✓. Max financing: up to 100% on-road price. Recommended budget: ₹{min(lead['monthly_income'] * 10, 2500000):,.0f}."},
            {"agent": "Conversation Agent", "thought": "Preparing car loan pitch with EMI calculator and manufacturer tie-up details."},
        ]
        max_car = min(lead['monthly_income'] * 10, 2500000)
        emi = int(max_car * 0.018)
        if is_hindi:
            response_text = (
                f"{name} जी, कार लोन के लिए बढ़िया सोच रहे हैं! 🚗\n\n"
                f"हमारा **AutoDrive Car Loan** आपको बेहतरीन डील दे सकता है:\n\n"
                f"• **वित्तपोषण:** ऑन-रोड कीमत का 100% तक\n"
                f"• **ब्याज दर:** 8.70% प्रति वर्ष से\n"
                f"• **आपके बजट में:** ₹{max_car:,.0f} तक\n"
                f"• **EMI:** लगभग ₹{emi:,}/माह\n"
                f"• **स्वीकृति:** सैलरीड के लिए 30 मिनट में\n\n"
                f"क्या आपने कोई गाड़ी पसंद की है?"
            )
        else:
            response_text = (
                f"Exciting, {name}! 🚗 Let me tell you about our **AutoDrive Car Loan**.\n\n"
                f"📋 **Your Offer:**\n"
                f"• **Financing:** Up to 100% of on-road price\n"
                f"• **Interest Rate:** From 8.70% p.a.\n"
                f"• **Your Budget Range:** Up to ₹{max_car:,.0f}\n"
                f"• **Estimated EMI:** ₹{emi:,}/month (7-year tenure)\n"
                f"• **Approval:** 30 minutes flat for salaried professionals!\n\n"
                f"🎁 **Perks:** Free roadside assistance for 1 year + no foreclosure charges after 12 months.\n\n"
                f"We have tie-ups with 20+ manufacturers including Maruti, Hyundai, Tata, and MG. "
                f"Do you have a car in mind, or would you like me to suggest options within your budget?"
            )

    elif topic == "credit_card":
        if lead["monthly_income"] >= 100000:
            cc_product = PRODUCTS_BY_ID["PROD-004"]
            match_s = 90
        else:
            cc_product = PRODUCTS_BY_ID["PROD-003"]
            match_s = 80
        product_cards = [{"product": cc_product, "match_score": match_s}]
        agents_involved = ["orchestrator", "product_recommender", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Credit card inquiry. Checking income tier for card recommendation."},
            {"agent": "Product Recommendation Agent", "thought": f"Income ₹{lead['monthly_income']:,}/month → {'Platinum' if lead['monthly_income'] >= 100000 else 'Silver'} tier card recommended."},
            {"agent": "Conversation Agent", "thought": f"Highlighting {'premium lounge + travel benefits' if lead['monthly_income'] >= 100000 else 'cashback + rewards points'} based on profile."},
        ]
        if lead["monthly_income"] >= 100000:
            response_text = (
                f"{'बढ़िया!' if is_hindi else 'Excellent choice!'} {name}{'जी' if is_hindi else ''}, "
                f"{'आपकी इनकम के आधार पर मैं आपको' if is_hindi else 'based on your income profile, I recommend'} "
                f"our **ElitePlus Platinum Credit Card** {'सुझाऊँगा' if is_hindi else ''}. 💳\n\n"
                f"🌟 **Premium Benefits:**\n"
                f"• 5x Reward Points on every ₹100 spent\n"
                f"• 8 Complimentary Airport Lounge visits/year ✈️\n"
                f"• ₹25L Travel Insurance cover\n"
                f"• 24/7 Concierge services\n"
                f"• Golf privileges at select courses ⛳\n"
                f"• 10% off at 500+ partner restaurants 🍽️\n\n"
                f"💰 **Fee:** ₹2,500/year (waived on ₹3L annual spend — very achievable for you!)\n\n"
                f"{'क्या मैं आवेदन शुरू करूँ?' if is_hindi else 'Shall I start the application process? It takes just 5 minutes!'}"
            )
        else:
            response_text = (
                f"{'बढ़िया!' if is_hindi else 'Great!'} {name}, "
                f"I'd recommend our **RewardsPro Silver Credit Card** for you. 💳\n\n"
                f"🎯 **Key Benefits:**\n"
                f"• 1 Reward Point per ₹100 spent\n"
                f"• 5% cashback on online shopping 🛒\n"
                f"• Movie ticket offers — Buy 1 Get 1 🎬\n"
                f"• 1% fuel surcharge waiver ⛽\n"
                f"• EMI conversion on large purchases\n\n"
                f"💰 **Fee:** Just ₹500/year (waived on ₹50K annual spend)\n\n"
                f"It's a perfect starter card to build your credit history while earning great rewards!"
            )

    elif topic == "investment":
        sip_product = PRODUCTS_BY_ID["PROD-009"]
        product_cards = [{"product": sip_product, "match_score": 92}]
        agents_involved = ["orchestrator", "product_recommender", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Investment inquiry. Routing to Product Recommendation Agent for risk-profiled SIP suggestions."},
            {"agent": "Product Recommendation Agent", "thought": f"Risk profile analysis: Age {lead['age']}, Income ₹{lead['monthly_income']:,}. Recommended: {'Aggressive equity SIPs' if lead['age'] < 35 else 'Balanced hybrid funds'} with ₹{max(500, int(lead['monthly_income'] * 0.1)):,}/month."},
            {"agent": "Conversation Agent", "thought": "Preparing investment pitch with goal-based planning and tax benefits explanation."},
        ]
        suggested_sip = max(500, int(lead['monthly_income'] * 0.1))
        if is_hindi:
            response_text = (
                f"{name} जी, निवेश की सोच बहुत अच्छी है! 📈\n\n"
                f"हमारा **WealthBuilder SIP** आपकी संपत्ति बनाने में मदद करेगा:\n\n"
                f"• सिर्फ ₹500/माह से शुरू करें\n"
                f"• 200+ म्यूचुअल फंड स्कीम\n"
                f"• AI-आधारित फंड सिफारिशें\n"
                f"• ELSS से टैक्स बचत (80C)\n\n"
                f"**आपके लिए सुझाव:** ₹{suggested_sip:,}/माह SIP\n"
                f"{'अगर आप 30 साल के हैं तो एग्रेसिव इक्विटी फंड्स बेहतर होंगे।' if lead['age'] < 35 else 'बैलेंस्ड फंड्स आपकी उम्र के लिए उपयुक्त होंगे।'}\n\n"
                f"क्या आप अपना रिस्क प्रोफाइल जानना चाहेंगे?"
            )
        else:
            response_text = (
                f"Smart thinking, {name}! 📈 Let me introduce our **WealthBuilder Mutual Fund SIP** platform.\n\n"
                f"Based on your profile (Age: {lead['age']}, Income: ₹{lead['monthly_income']:,}/month), here's my recommendation:\n\n"
                f"📊 **Suggested SIP:** ₹{suggested_sip:,}/month\n"
                f"🎯 **Risk Profile:** {'Aggressive Growth (equity-heavy)' if lead['age'] < 35 else 'Balanced (equity + debt mix)'}\n"
                f"📅 **Investment Horizon:** {'10-15 years for maximum compounding' if lead['age'] < 35 else '5-10 years balanced approach'}\n\n"
                f"💡 **Why SIP?**\n"
                f"• ₹{suggested_sip:,}/month × 10 years at 12% avg returns = ~₹{int(suggested_sip * 230):,} corpus\n"
                f"• Rupee cost averaging reduces timing risk\n"
                f"• ELSS SIPs save up to ₹46,800 in taxes (Section 80C)\n\n"
                f"🤖 Our AI-powered fund selector can match you with the best-performing funds based on your goals. "
                f"Would you like to:\n"
                f"1. Take a quick risk assessment quiz?\n"
                f"2. See top-performing funds?\n"
                f"3. Set up a goal-based investment plan?"
            )

    elif topic == "deposit":
        fd_product = PRODUCTS_BY_ID["PROD-008"]
        product_cards = [{"product": fd_product, "match_score": 82}]
        agents_involved = ["orchestrator", "product_recommender", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Deposit/FD inquiry. Routing to Product Recommendation Agent."},
            {"agent": "Product Recommendation Agent", "thought": f"FD rates: 7.25% p.a. (standard), 7.75% (senior citizen). {'Senior citizen rate applicable.' if lead['age'] >= 60 else 'Standard rate applicable.'} Tax-saver FD option available."},
        ]
        rate = "7.75%" if lead['age'] >= 60 else "7.25%"
        response_text = (
            f"{'बढ़िया विकल्प है' if is_hindi else 'Great option'}, {name}! 🏦\n\n"
            f"Our **SecureGrowth Fixed Deposit** offers:\n\n"
            f"• **Interest Rate:** Up to {rate} p.a.{' (includes 0.50% senior citizen bonus!)' if lead['age'] >= 60 else ''}\n"
            f"• **Tenure:** 7 days to 10 years — flexible!\n"
            f"• **Special:** Tax-saving FD with 5-year lock-in (Section 80C benefits)\n"
            f"• **Loan against FD:** Up to 90% of deposit value\n"
            f"• **Payout options:** Monthly / Quarterly / At maturity\n\n"
            f"💡 **Pro Tip:** Our auto-sweep facility automatically moves excess savings account balance to FD rates — "
            f"you earn more without locking funds!\n\n"
            f"How much are you looking to deposit, and what tenure works best for you?"
        )

    elif topic == "insurance":
        ins_product = PRODUCTS_BY_ID["PROD-010"]
        product_cards = [{"product": ins_product, "match_score": 80}]
        agents_involved = ["orchestrator", "product_recommender", "conversation_agent", "compliance_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Insurance inquiry. Engaging Product Recommendation and Compliance agents."},
            {"agent": "Product Recommendation Agent", "thought": f"Recommended cover: ₹{max(5000000, lead['monthly_income'] * 120):,.0f} based on income multiple method (10x annual income)."},
            {"agent": "Compliance Agent", "thought": "IRDAI guidelines compliance check passed. Medical examination may be required for sum assured above ₹50L."},
        ]
        cover = max(5000000, lead['monthly_income'] * 120)
        response_text = (
            f"{name}, protecting your family's future is incredibly important. 🛡️\n\n"
            f"Our **ShieldLife Insurance Plan** recommendation for you:\n\n"
            f"📋 **Recommended Cover:** ₹{cover:,.0f}\n"
            f"(Based on 10x annual income methodology)\n\n"
            f"**Plan Options:**\n"
            f"• **Term Plan:** Pure protection, lowest premium (~₹{int(cover * 0.0005):,}/year)\n"
            f"• **Endowment Plan:** Protection + Savings + Maturity benefit\n"
            f"• **ULIP:** Protection + Market-linked investment\n\n"
            f"🎁 **Add-on Riders:**\n"
            f"• Critical Illness Cover\n"
            f"• Accidental Death Benefit\n"
            f"• Waiver of Premium\n\n"
            f"💰 **Tax Benefits:** Premium deductible under Section 80C, maturity exempt under Section 10(10D)\n\n"
            f"Would you prefer a pure term plan for maximum coverage or an endowment plan with savings component?"
        )

    elif topic == "rates":
        agents_involved = ["orchestrator", "product_recommender"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Rate inquiry. Pulling latest rate card from Product Recommendation Agent."},
            {"agent": "Product Recommendation Agent", "thought": "Compiling personalized rate card based on customer profile and eligibility."},
        ]
        response_text = (
            f"Here's our current rate card, {name}: 📊\n\n"
            f"**Loan Products:**\n"
            f"| Product | Rate |\n"
            f"|---------|------|\n"
            f"| Home Loan | 8.35% - 9.75% p.a. |\n"
            f"| Car Loan | 8.70% - 12.50% p.a. |\n"
            f"| Personal Loan | 10.49% - 18.00% p.a. |\n\n"
            f"**Deposit Products:**\n"
            f"| Product | Rate |\n"
            f"|---------|------|\n"
            f"| Savings Account | 3.0% - 4.0% p.a. |\n"
            f"| Fixed Deposit | 3.50% - 7.25% p.a. |\n"
            f"| Senior Citizen FD | Up to 7.75% p.a. |\n\n"
            f"💡 Rates may vary based on your credit score and relationship with the bank. "
            f"Would you like me to check your personalized rate for any specific product?"
        )

    elif topic == "documents":
        agents_involved = ["orchestrator", "compliance_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Document/KYC inquiry. Routing to Compliance Agent."},
            {"agent": "Compliance Agent", "thought": "Preparing document checklist. Checking if customer has completed eKYC. Video KYC option available for instant verification."},
        ]
        response_text = (
            f"{'ज़रूर' if is_hindi else 'Sure'}, {name}! Here's what you'll typically need: 📄\n\n"
            f"**Universal Documents (for all products):**\n"
            f"✅ PAN Card\n"
            f"✅ Aadhaar Card (for eKYC)\n"
            f"✅ Passport-size photograph\n\n"
            f"**For Loans (additional):**\n"
            f"📋 3-6 months salary slips or ITR\n"
            f"📋 6-12 months bank statements\n"
            f"📋 Property documents (for Home Loan)\n"
            f"📋 Vehicle quotation (for Car Loan)\n\n"
            f"**For Accounts:**\n"
            f"📋 Address proof (Aadhaar/Utility Bill)\n\n"
            f"💡 **Good news!** You can complete KYC instantly through our Video KYC facility — "
            f"no branch visit needed. It takes just 5 minutes!\n\n"
            f"Which product are you looking to apply for? I'll give you the exact checklist."
        )

    elif topic == "objection":
        agents_involved = ["orchestrator", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Objection detected. Routing to Conversation Agent for empathetic handling."},
            {"agent": "Conversation Agent", "thought": f"Customer expressing hesitation. Deploying consultative approach — acknowledge concern, provide value, don't push."},
        ]
        if is_hindi:
            response_text = (
                f"{name} जी, मैं आपकी चिंता समझता/समझती हूँ। 🤝\n\n"
                f"कोई जल्दबाज़ी नहीं है। मेरा उद्देश्य सिर्फ आपको सही जानकारी देना है ताकि आप सोच-समझकर फैसला ले सकें।\n\n"
                f"अगर आपको लगता है कि:\n"
                f"• **कीमत ज़्यादा है** → हम आपके बजट के हिसाब से विकल्प दे सकते हैं\n"
                f"• **अभी ज़रूरत नहीं** → कोई बात नहीं, जब भी चाहें बात करें\n"
                f"• **दूसरे बैंक से तुलना** → मैं आपको तुलनात्मक जानकारी दे सकता/सकती हूँ\n\n"
                f"क्या कोई विशेष चिंता है जिसे मैं दूर कर सकता/सकती हूँ?"
            )
        else:
            response_text = (
                f"I completely understand, {name}. No pressure at all! 🤝\n\n"
                f"My goal is to provide you with the right information so you can make an informed decision "
                f"at your own pace. There's absolutely no obligation.\n\n"
                f"If your concern is about:\n"
                f"• **Cost/Fees** → I can suggest zero-fee alternatives or fee-waiver options\n"
                f"• **Timing** → No rush! I can share details for you to review later\n"
                f"• **Comparing options** → Happy to provide a transparent comparison with other banks\n"
                f"• **Trust** → We're regulated by RBI and your deposits are DICGC insured up to ₹5L\n\n"
                f"Is there a specific concern I can address? Or would you prefer I email you a detailed "
                f"brochure to review at your convenience?"
            )

    elif topic == "comparison":
        agents_involved = ["orchestrator", "product_recommender", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Competitive comparison request. Engaging Product Recommendation Agent for positioning analysis."},
            {"agent": "Product Recommendation Agent", "thought": "Pulling competitive rate analysis. Highlighting our USPs vs top 5 banks."},
        ]
        response_text = (
            f"Great question, {name}! Here's how we stack up: 📊\n\n"
            f"**Home Loan Comparison:**\n"
            f"| Bank | Rate | Processing Fee |\n"
            f"|------|------|----------------|\n"
            f"| **AcquireBank (Us)** | **8.35%** | **0.25%** |\n"
            f"| SBI | 8.50% | 0.35% |\n"
            f"| HDFC | 8.55% | 0.50% |\n"
            f"| ICICI | 8.60% | 0.50% |\n\n"
            f"**Our Edge:**\n"
            f"✅ Lowest processing fee in the industry\n"
            f"✅ Zero prepayment charges (floating rate)\n"
            f"✅ Faster approval (48 hours vs industry avg 7 days)\n"
            f"✅ Dedicated relationship manager\n"
            f"✅ Digital-first process — minimal branch visits\n\n"
            f"Would you like a detailed comparison for a specific product?"
        )

    elif topic == "onboarding":
        agents_involved = ["orchestrator", "conversation_agent", "compliance_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": f"Onboarding intent detected! Transitioning {lead['name']} to onboarding pipeline."},
            {"agent": "Compliance Agent", "thought": "Initiating KYC verification process. Checking Aadhaar-based eKYC availability."},
            {"agent": "Conversation Agent", "thought": "Guiding through step-by-step application process."},
        ]
        if is_hindi:
            response_text = (
                f"बहुत बढ़िया, {name} जी! आइए शुरू करते हैं! 🚀\n\n"
                f"**आवेदन प्रक्रिया (सिर्फ 3 स्टेप):**\n\n"
                f"**Step 1: ✅ eKYC सत्यापन**\n"
                f"• आधार-आधारित OTP सत्यापन (2 मिनट)\n"
                f"• या Video KYC (5 मिनट)\n\n"
                f"**Step 2: 📋 दस्तावेज़ अपलोड**\n"
                f"• PAN कार्ड की फोटो\n"
                f"• आय प्रमाण (सैलरी स्लिप/ITR)\n\n"
                f"**Step 3: ✍️ डिजिटल हस्ताक्षर**\n"
                f"• eSign से आवेदन पूरा करें\n\n"
                f"पूरी प्रक्रिया **15 मिनट** में पूरी हो जाएगी!\n\n"
                f"क्या आप अभी शुरू करना चाहेंगे? मैं आपको Video KYC का लिंक भेज सकता/सकती हूँ।"
            )
        else:
            response_text = (
                f"Fantastic, {name}! Let's get you started! 🚀\n\n"
                f"**Application Process (Just 3 Simple Steps):**\n\n"
                f"**Step 1: ✅ eKYC Verification** (2 minutes)\n"
                f"• Aadhaar OTP-based instant verification\n"
                f"• Or Video KYC from the comfort of your home\n\n"
                f"**Step 2: 📋 Document Upload** (5 minutes)\n"
                f"• PAN Card photo\n"
                f"• Income proof (salary slips / ITR)\n"
                f"• Address proof (if not same as Aadhaar)\n\n"
                f"**Step 3: ✍️ Digital Signature** (2 minutes)\n"
                f"• eSign your application — no physical paperwork!\n\n"
                f"⏱️ **Total time: ~10-15 minutes** | 📱 **100% digital process**\n\n"
                f"I can:\n"
                f"1. 📲 Send you the Video KYC link right now\n"
                f"2. 📧 Email the application form to {lead['contact']['email']}\n"
                f"3. 📞 Have our relationship manager call you\n\n"
                f"What works best for you?"
            )

    elif topic == "thanks":
        agents_involved = ["orchestrator", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Positive sentiment detected. Wrapping up with next-step CTA."},
            {"agent": "Conversation Agent", "thought": "Closing conversation warmly with clear follow-up options."},
        ]
        if is_hindi:
            response_text = (
                f"धन्यवाद {name} जी! 🙏 आपसे बात करके अच्छा लगा।\n\n"
                f"मैं यहाँ 24/7 उपलब्ध हूँ। जब भी कोई सवाल हो, बेझिझक पूछें!\n\n"
                f"शुभकामनाएं! 😊"
            )
        else:
            response_text = (
                f"You're very welcome, {name}! 😊 It was great chatting with you.\n\n"
                f"I'm available 24/7 if you have any more questions. Here's what you can do next:\n"
                f"• 📱 Continue our chat anytime\n"
                f"• 📧 Check your email for product brochures\n"
                f"• 📞 Call our priority helpline: 1800-123-4567 (toll-free)\n\n"
                f"Wishing you all the best! 🌟"
            )

    elif topic == "personal_loan":
        pl_product = PRODUCTS_BY_ID["PROD-005"]
        product_cards = [{"product": pl_product, "match_score": 85}]
        agents_involved = ["orchestrator", "product_recommender", "conversation_agent"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": "Personal loan inquiry. Routing to Product Recommendation Agent."},
            {"agent": "Product Recommendation Agent", "thought": f"Personal loan eligibility: Income ₹{lead['monthly_income']:,} ✓. Max eligible: ₹{min(lead['monthly_income'] * 20, 2500000):,.0f}. Pre-approved status: checking..."},
            {"agent": "Conversation Agent", "thought": "Preparing personal loan offer with EMI options."},
        ]
        max_pl = min(lead['monthly_income'] * 20, 2500000)
        response_text = (
            f"{'ज़रूर' if is_hindi else 'Sure'}, {name}! Our **FlexiPersonal Loan** is perfect for quick funding. 💰\n\n"
            f"📋 **Your Offer:**\n"
            f"• **Eligible Amount:** Up to ₹{max_pl:,.0f}\n"
            f"• **Interest Rate:** From 10.49% p.a.\n"
            f"• **Tenure:** 12 to 60 months (flexible)\n"
            f"• **Disbursal:** Within 4 hours (pre-approved)\n"
            f"• **Collateral:** None required!\n\n"
            f"📊 **EMI Examples:**\n"
            f"| Amount | 2 Years | 3 Years | 5 Years |\n"
            f"|--------|---------|---------|--------|\n"
            f"| ₹5L | ₹23,300 | ₹16,250 | ₹10,750 |\n"
            f"| ₹10L | ₹46,600 | ₹32,500 | ₹21,500 |\n"
            f"| ₹15L | ₹69,900 | ₹48,750 | ₹32,250 |\n\n"
            f"How much do you need, and what tenure would you prefer?"
        )

    else:
        # General / fallback response
        agents_involved = ["orchestrator", "conversation_agent", "product_recommender"]
        thinking_steps = [
            {"agent": "Orchestrator Agent", "thought": f"Processing general inquiry from {lead['name']}. Analyzing context and routing to Conversation Agent."},
            {"agent": "Product Recommendation Agent", "thought": f"Running profile analysis: {len(recommendations)} potential products identified based on life events and digital signals."},
            {"agent": "Conversation Agent", "thought": f"Generating contextual response. Lead score: {lead['lead_score']}, Stage: {lead['acquisition_stage']}."},
        ]
        if recommendations:
            product_cards = [{"product": recommendations[0]["product"], "match_score": recommendations[0]["match_score"]}]

        top_recs = recommendations[:3] if recommendations else []
        rec_text = "\n".join(
            f"• **{r['product']['name']}** (Match: {r['match_score']}%) — {r['reasoning'][:80]}..."
            for r in top_recs
        )

        if is_hindi:
            response_text = (
                f"{name} जी, आपकी प्रोफ़ाइल का विश्लेषण करने के बाद, यहाँ आपके लिए मेरी शीर्ष सिफारिशें हैं: 🎯\n\n"
                f"{rec_text}\n\n"
                f"किस प्रोडक्ट के बारे में विस्तार से जानना चाहेंगे?\n\n"
                f"आप मुझसे लोन, क्रेडिट कार्ड, निवेश, या बीमा के बारे में पूछ सकते हैं। 😊"
            )
        else:
            response_text = (
                f"Based on my analysis of your profile, {name}, here are my top recommendations for you: 🎯\n\n"
                f"{rec_text}\n\n"
                f"Which product would you like to explore in detail? I can provide:\n"
                f"• Detailed product features and benefits\n"
                f"• Personalized rate calculations\n"
                f"• EMI estimates\n"
                f"• Application process walkthrough\n\n"
                f"Just tell me what interests you most! 😊"
            )

    return {
        "response_text": response_text,
        "topic": topic,
        "agents_involved": agents_involved,
        "thinking_steps": thinking_steps,
        "product_cards": product_cards,
    }


# ─── API Endpoints ────────────────────────────────────────────────────────────


@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AcquireAI Backend",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "agents_online": len(AGENTS),
        "leads_loaded": len(PROSPECTS),
        "products_loaded": len(PRODUCTS),
    }


@app.get("/api/dashboard/stats")
async def get_dashboard_stats():
    """Returns comprehensive dashboard statistics including funnel data, conversions, and agent activity."""
    # Funnel counts
    stage_counts = {}
    for stage in ["discovered", "qualified", "engaged", "onboarding", "converted"]:
        stage_counts[stage] = sum(1 for p in PROSPECTS if p["acquisition_stage"] == stage)

    total = len(PROSPECTS)
    converted = stage_counts["converted"]
    qualified = sum(1 for p in PROSPECTS if p["lead_score"] >= 70)

    # Daily conversions (last 7 days mock)
    today = datetime.now(timezone.utc)
    daily_conversions = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        daily_conversions.append({
            "date": day.strftime("%Y-%m-%d"),
            "day_label": day.strftime("%a"),
            "conversions": random.randint(2, 8),
            "new_leads": random.randint(5, 15),
            "engagements": random.randint(10, 30),
        })

    # Agent activity log
    agent_actions = [
        {"timestamp": (today - timedelta(minutes=2)).isoformat(), "agent": "Lead Scoring Agent", "action": f"Re-scored LEAD-002 (Priya Venkatesh): 89 → 92 (+3)", "icon": "📊"},
        {"timestamp": (today - timedelta(minutes=8)).isoformat(), "agent": "Product Recommendation Agent", "action": "Generated 4 recommendations for LEAD-008 (Deepika Nair) — Home Loan, SIP, Insurance, CC upgrade", "icon": "🏦"},
        {"timestamp": (today - timedelta(minutes=15)).isoformat(), "agent": "Conversation Agent", "action": "Completed onboarding conversation with LEAD-005 (Vikram Singh Rathore) — Hindi language", "icon": "💬"},
        {"timestamp": (today - timedelta(minutes=23)).isoformat(), "agent": "Compliance Agent", "action": "KYC verification completed for LEAD-008 (Deepika Nair) — Video KYC approved", "icon": "🛡️"},
        {"timestamp": (today - timedelta(minutes=31)).isoformat(), "agent": "Orchestrator Agent", "action": "Routed LEAD-014 (Nisha Agarwal) to Home Loan pipeline — high purchase intent detected", "icon": "🎯"},
        {"timestamp": (today - timedelta(minutes=45)).isoformat(), "agent": "Lead Scoring Agent", "action": "Batch re-scoring completed for 20 leads — 3 leads upgraded to 'qualified'", "icon": "📊"},
        {"timestamp": (today - timedelta(hours=1)).isoformat(), "agent": "Conversation Agent", "action": "Handled credit card objection for LEAD-004 (Sneha Reddy) — provided fee waiver info", "icon": "💬"},
        {"timestamp": (today - timedelta(hours=1, minutes=20)).isoformat(), "agent": "Product Recommendation Agent", "action": "Updated product matching model — improved match accuracy by 4.2%", "icon": "🏦"},
    ]

    # Top products
    top_products = [
        {"product_id": "PROD-006", "name": "DreamHome Loan", "recommendations_count": 142, "conversion_rate": 34.5, "icon": "🏠"},
        {"product_id": "PROD-009", "name": "WealthBuilder SIP", "recommendations_count": 128, "conversion_rate": 28.1, "icon": "📈"},
        {"product_id": "PROD-004", "name": "ElitePlus Credit Card", "recommendations_count": 95, "conversion_rate": 42.3, "icon": "💳"},
        {"product_id": "PROD-003", "name": "RewardsPro Credit Card", "recommendations_count": 87, "conversion_rate": 38.7, "icon": "💳"},
        {"product_id": "PROD-010", "name": "ShieldLife Insurance", "recommendations_count": 76, "conversion_rate": 19.8, "icon": "🛡️"},
    ]

    return {
        "total_leads": total,
        "qualified_leads": qualified,
        "conversion_rate": round((converted / total) * 100, 1) if total > 0 else 0,
        "active_conversations": random.randint(3, 8),
        "avg_lead_score": round(sum(p["lead_score"] for p in PROSPECTS) / total, 1),
        "revenue_potential": "₹4.2 Cr",
        "funnel_data": {
            "discovered": stage_counts["discovered"],
            "qualified": stage_counts["qualified"],
            "engaged": stage_counts["engaged"],
            "onboarding": stage_counts["onboarding"],
            "converted": stage_counts["converted"],
        },
        "daily_conversions": daily_conversions,
        "agent_activity": agent_actions,
        "top_products": top_products,
    }


@app.get("/api/leads")
async def get_leads(
    stage: Optional[str] = Query(None, description="Filter by acquisition stage"),
    score_min: Optional[int] = Query(None, ge=0, le=100, description="Minimum lead score"),
    score_max: Optional[int] = Query(None, ge=0, le=100, description="Maximum lead score"),
    sort_by: Optional[str] = Query("lead_score", description="Sort field"),
    sort_order: Optional[str] = Query("desc", description="Sort order: asc or desc"),
    search: Optional[str] = Query(None, description="Search by name, city, or occupation"),
):
    """Returns all leads with optional filtering, sorting, and search."""
    filtered = PROSPECTS[:]

    if stage:
        filtered = [p for p in filtered if p["acquisition_stage"] == stage]
    if score_min is not None:
        filtered = [p for p in filtered if p["lead_score"] >= score_min]
    if score_max is not None:
        filtered = [p for p in filtered if p["lead_score"] <= score_max]
    if search:
        search_lower = search.lower()
        filtered = [
            p for p in filtered
            if search_lower in p["name"].lower()
            or search_lower in p["city"].lower()
            or search_lower in p["occupation"].lower()
            or search_lower in p.get("employer", "").lower()
        ]

    reverse = sort_order != "asc"
    if sort_by in ("lead_score", "monthly_income", "age"):
        filtered.sort(key=lambda p: p.get(sort_by, 0), reverse=reverse)
    elif sort_by == "name":
        filtered.sort(key=lambda p: p["name"], reverse=reverse)
    elif sort_by == "created_at":
        filtered.sort(key=lambda p: p["created_at"], reverse=reverse)

    return {
        "total": len(filtered),
        "leads": filtered,
        "filters_applied": {
            "stage": stage,
            "score_min": score_min,
            "score_max": score_max,
            "search": search,
        },
    }


@app.get("/api/leads/{lead_id}")
async def get_lead(lead_id: str):
    """Returns a single lead with full profile and AI-generated insights."""
    lead = PROSPECTS_BY_ID.get(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail=f"Lead {lead_id} not found")

    recommendations = _recommend_products_for_lead(lead)

    # Build insights
    signals = lead.get("digital_signals", {})
    insights = [
        {
            "type": "engagement",
            "title": "Digital Engagement Score",
            "value": "High" if signals.get("mobile_app_sessions", 0) > 40 else "Medium" if signals.get("mobile_app_sessions", 0) > 20 else "Low",
            "detail": f"{signals.get('mobile_app_sessions', 0)} app sessions, {signals.get('upi_transactions_monthly', 0)} UPI transactions/month",
        },
        {
            "type": "intent",
            "title": "Purchase Intent",
            "value": "Strong" if signals.get("loan_page_visits", 0) > 10 or signals.get("investment_page_visits", 0) > 15 else "Moderate" if signals.get("loan_page_visits", 0) > 5 or signals.get("investment_page_visits", 0) > 8 else "Exploring",
            "detail": f"{signals.get('loan_page_visits', 0)} loan pages, {signals.get('investment_page_visits', 0)} investment pages visited",
        },
        {
            "type": "revenue",
            "title": "Estimated Revenue Potential",
            "value": f"₹{max(50000, lead['monthly_income'] * 2):,.0f}/year",
            "detail": "Based on income, product eligibility, and cross-sell opportunities",
        },
    ]

    return {
        "lead": lead,
        "recommendations": recommendations[:5],
        "insights": insights,
        "chat_history": CHAT_HISTORIES.get(lead_id, []),
    }


@app.post("/api/leads/{lead_id}/score")
async def rescore_lead(lead_id: str, body: ScoreRequest = ScoreRequest()):
    """Trigger AI re-scoring of a lead."""
    lead = PROSPECTS_BY_ID.get(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail=f"Lead {lead_id} not found")

    previous_score = lead["lead_score"]
    result = _rescore_lead(lead)

    # Update in-memory data
    lead["lead_score"] = result["new_score"]
    lead["lead_score_reasoning"] = result["reasoning"]

    return ScoreResponse(
        lead_id=lead_id,
        previous_score=previous_score,
        new_score=result["new_score"],
        score_delta=result["new_score"] - previous_score,
        reasoning=result["reasoning"],
        scoring_factors=result["factors"],
        scored_at=datetime.now(timezone.utc).isoformat(),
    )


@app.get("/api/products")
async def get_products(category: Optional[str] = Query(None)):
    """Returns all banking products, optionally filtered by category."""
    products = PRODUCTS[:]
    if category:
        products = [p for p in products if p["category"].lower() == category.lower()]
    return {
        "total": len(products),
        "products": products,
        "categories": list(set(p["category"] for p in PRODUCTS)),
    }


@app.get("/api/products/recommend/{lead_id}")
async def recommend_products(lead_id: str):
    """AI-powered product recommendations for a specific lead."""
    lead = PROSPECTS_BY_ID.get(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail=f"Lead {lead_id} not found")

    recommendations = _recommend_products_for_lead(lead)

    return {
        "lead_id": lead_id,
        "lead_name": lead["name"],
        "total_recommendations": len(recommendations),
        "recommendations": recommendations,
        "recommendation_context": {
            "income_bracket": "High" if lead["monthly_income"] >= 150000 else "Mid" if lead["monthly_income"] >= 80000 else "Entry",
            "life_events_considered": lead.get("life_events", []),
            "existing_products": lead.get("existing_products", []),
            "digital_engagement_level": "High" if lead["digital_signals"].get("mobile_app_sessions", 0) > 40 else "Medium",
        },
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/agents/status")
async def get_agents_status():
    """Returns current status of all 5 AI agents."""
    # Simulate some agents being busy
    statuses = []
    for agent in AGENTS:
        # Random status simulation
        status_roll = random.random()
        if status_roll < 0.15:
            status = "processing"
            task = random.choice([
                f"Scoring lead {random.choice(PROSPECTS)['name']}",
                f"Generating recommendations for {random.choice(PROSPECTS)['name']}",
                f"Processing chat with {random.choice(PROSPECTS)['name']}",
                f"Verifying KYC for {random.choice(PROSPECTS)['name']}",
                f"Routing inquiry from {random.choice(PROSPECTS)['name']}",
            ])
        else:
            status = "idle"
            task = None

        statuses.append({
            **agent,
            "status": status,
            "current_task": task,
            "uptime": "99.7%",
            "last_active": (datetime.now(timezone.utc) - timedelta(minutes=random.randint(0, 30))).isoformat(),
        })

    return {
        "agents": statuses,
        "system_status": "operational",
        "total_tasks_today": sum(a["tasks_completed_today"] for a in AGENTS),
        "avg_system_response_time": "2.3s",
    }


# ─── WebSocket Chat ───────────────────────────────────────────────────────────


@app.websocket("/ws/chat/{lead_id}")
async def websocket_chat(websocket: WebSocket, lead_id: str):
    """Real-time chat with the AI acquisition system for a specific lead."""
    lead = PROSPECTS_BY_ID.get(lead_id)
    if not lead:
        await websocket.close(code=4004, reason=f"Lead {lead_id} not found")
        return

    await websocket.accept()

    # Initialise chat history
    if lead_id not in CHAT_HISTORIES:
        CHAT_HISTORIES[lead_id] = []

    # Send connection confirmation
    await websocket.send_json({
        "type": "connection_established",
        "lead_id": lead_id,
        "lead_name": lead["name"],
        "preferred_language": lead["preferred_language"],
        "lead_score": lead["lead_score"],
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    # Auto-send greeting if no history
    if not CHAT_HISTORIES[lead_id]:
        await asyncio.sleep(0.5)

        # Orchestrator thinking
        await websocket.send_json({
            "type": "agent_thinking",
            "agent": "Orchestrator Agent",
            "icon": "🎯",
            "thought": f"New conversation with {lead['name']}. Retrieving profile and preparing personalized greeting.",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })
        await asyncio.sleep(1.0)

        # Conversation agent thinking
        await websocket.send_json({
            "type": "agent_thinking",
            "agent": "Conversation Agent",
            "icon": "💬",
            "thought": f"Generating greeting in {'Hindi' if lead['preferred_language'] == 'hi' else 'English'}. Loading {len(lead.get('life_events', []))} life events and {len(lead.get('existing_products', []))} existing products for context.",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })
        await asyncio.sleep(1.5)

        greeting = _build_greeting(lead)
        greeting_msg = {
            "type": "agent_response",
            "message": greeting,
            "agent": "Conversation Agent",
            "icon": "💬",
            "topic": "greeting",
            "product_cards": [],
            "agents_involved": ["orchestrator", "conversation_agent"],
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        await websocket.send_json(greeting_msg)
        CHAT_HISTORIES[lead_id].append({
            "role": "assistant",
            "message": greeting,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

    try:
        while True:
            data = await websocket.receive_text()

            try:
                payload = json.loads(data)
                user_message = payload.get("message", data)
            except json.JSONDecodeError:
                user_message = data

            # Store user message
            CHAT_HISTORIES[lead_id].append({
                "role": "user",
                "message": user_message,
                "timestamp": datetime.now(timezone.utc).isoformat(),
            })

            # Acknowledge receipt
            await websocket.send_json({
                "type": "message_received",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            })

            # Generate response
            result = _generate_chat_response(lead, user_message, CHAT_HISTORIES[lead_id])

            # Simulate multi-agent pipeline with thinking events
            for step in result["thinking_steps"]:
                await asyncio.sleep(random.uniform(0.8, 1.8))
                await websocket.send_json({
                    "type": "agent_thinking",
                    "agent": step["agent"],
                    "icon": next((a["icon"] for a in AGENTS if a["agent_name"] == step["agent"]), "🤖"),
                    "thought": step["thought"],
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                })

            # Final response with slight delay
            await asyncio.sleep(random.uniform(0.5, 1.2))

            # Build product cards for response
            response_product_cards = []
            for pc in result.get("product_cards", []):
                product = pc["product"]
                response_product_cards.append({
                    "product_id": product["id"],
                    "name": product["name"],
                    "category": product["category"],
                    "description": product["description"][:150] + "...",
                    "interest_rate_range": product.get("interest_rate_range", "N/A"),
                    "match_score": pc["match_score"],
                    "key_features": product["features"][:4],
                })

            response_msg = {
                "type": "agent_response",
                "message": result["response_text"],
                "agent": "Conversation Agent",
                "icon": "💬",
                "topic": result["topic"],
                "product_cards": response_product_cards,
                "agents_involved": result["agents_involved"],
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
            await websocket.send_json(response_msg)

            # Store assistant response
            CHAT_HISTORIES[lead_id].append({
                "role": "assistant",
                "message": result["response_text"],
                "topic": result["topic"],
                "timestamp": datetime.now(timezone.utc).isoformat(),
            })

    except WebSocketDisconnect:
        pass  # Client disconnected — normal behaviour


# ─── Startup ──────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
