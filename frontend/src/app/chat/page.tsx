'use client';

import { useState, useRef, useEffect } from 'react';
import styles from './chat.module.css';
import { conversations, type Conversation, type Message, products } from '@/data/mockData';

const thinkingSequence = [
  { icon: '🔍', text: 'Lead Scout analyzing profile...', key: 'scout' },
  { icon: '🎯', text: 'Product Recommender matching products...', key: 'recommender' },
  { icon: '💬', text: 'Conversation Agent crafting response...', key: 'conversation' },
];

const mockResponses: Record<string, { text: string; agentName: string; productIdx?: number }> = {
  default: {
    text: "Thank you for your interest! I've analyzed your profile and I can see some great opportunities for you. Would you like me to walk you through our most relevant products based on your financial goals?",
    agentName: 'Conversation Agent',
  },
  home: {
    text: "Great news! Based on your income profile, you're pre-approved for our Home Loan Flexi at 8.35% p.a. 🏠\n\nKey highlights:\n• Loan up to ₹5 Crore\n• Doorstep document pickup\n• Disbursal in 48 hours\n• Balance transfer from other banks accepted\n\nWould you like me to start the pre-approval process? It takes just 10 minutes with DigiLocker KYC!",
    agentName: 'Conversation Agent',
    productIdx: 1,
  },
  card: {
    text: "Our Platinum Credit Card is perfect for your lifestyle! 💳\n\n✨ Welcome bonus: 10,000 reward points\n🍽️ 10X rewards on dining\n✈️ Complimentary lounge access at 1000+ airports\n⛽ 1% fuel surcharge waiver\n\nAnnual fee: ₹2,999 (waived on spending ₹2L/year)\n\nWith your income, you qualify for instant approval. Shall I proceed?",
    agentName: 'Conversation Agent',
    productIdx: 4,
  },
  invest: {
    text: "Smart thinking on investments! 📈 Based on your risk profile and income, here's what I recommend:\n\n1. **Mutual Fund SIP** — Start with ₹10,000/month in our top-rated large-cap fund\n2. **Fixed Deposit** — Park your emergency fund at 7.75% p.a.\n\nHistorical returns for our recommended SIP: 15.2% CAGR over 5 years.\n\nWant me to set up an auto-debit SIP? Takes 2 minutes!",
    agentName: 'Conversation Agent',
    productIdx: 6,
  },
  loan: {
    text: "I've checked your eligibility for our Personal Loan Express! 💰\n\n✅ You're pre-approved for up to ₹25 Lakh\n📊 EMI for ₹10L over 5 years: ~₹21,500/month\n⚡ Instant disbursal to your account\n📋 Minimal docs: Just PAN + Aadhaar\n\nInterest rate: 10.49% p.a. (special rate for salaried professionals)\n\nShall I start the application? It's 100% paperless!",
    agentName: 'Conversation Agent',
    productIdx: 2,
  },
};

function getResponseForMessage(msg: string): { text: string; agentName: string; productIdx?: number } {
  const lower = msg.toLowerCase();
  if (lower.includes('home') || lower.includes('flat') || lower.includes('property') || lower.includes('house'))
    return mockResponses.home;
  if (lower.includes('credit') || lower.includes('card') || lower.includes('reward') || lower.includes('dining'))
    return mockResponses.card;
  if (lower.includes('invest') || lower.includes('sip') || lower.includes('mutual') || lower.includes('fd') || lower.includes('deposit'))
    return mockResponses.invest;
  if (lower.includes('loan') || lower.includes('emi') || lower.includes('borrow'))
    return mockResponses.loan;
  return mockResponses.default;
}

export default function ChatPage() {
  const [activeConv, setActiveConv] = useState(conversations[0]);
  const [messages, setMessages] = useState<Record<string, Message[]>>(
    Object.fromEntries(conversations.map((c) => [c.id, [...c.messages]]))
  );
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [language, setLanguage] = useState<'EN' | 'HI'>('EN');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;

    const userMessage: Message = {
      id: `msg-new-${Date.now()}`,
      sender: 'customer',
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => ({
      ...prev,
      [activeConv.id]: [...(prev[activeConv.id] || []), userMessage],
    }));
    setInput('');
    setIsThinking(true);
    setThinkingStep(0);

    // Simulate agent thinking sequence
    for (let i = 0; i < thinkingSequence.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 700));
      setThinkingStep(i + 1);
    }

    await new Promise((resolve) => setTimeout(resolve, 500));

    const response = getResponseForMessage(userMessage.text);
    const agentMessage: Message = {
      id: `msg-agent-${Date.now()}`,
      sender: 'agent',
      text: response.text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      agentName: response.agentName,
      productCard: response.productIdx !== undefined ? products[response.productIdx] : undefined,
    };

    setMessages((prev) => ({
      ...prev,
      [activeConv.id]: [...(prev[activeConv.id] || []), agentMessage],
    }));
    setIsThinking(false);
    setThinkingStep(0);
  };

  const currentMessages = messages[activeConv.id] || [];
  const avatarColors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];

  return (
    <div>
      <div className="page-header">
        <h1><span className="gradient-text">Live Chat</span></h1>
        <p>AI-powered customer conversations</p>
      </div>

      <div className={styles.chatPage}>
        {/* Conversation List */}
        <div className={styles.conversationList}>
          <div className={styles.convListHeader}>
            <h3>Conversations</h3>
            <input
              type="text"
              className={styles.convSearch}
              placeholder="Search conversations..."
              id="chat-search"
            />
          </div>
          <div className={styles.convItems}>
            {conversations.map((conv, idx) => (
              <div
                key={conv.id}
                id={`conv-item-${conv.id}`}
                className={`${styles.convItem} ${activeConv.id === conv.id ? styles.active : ''}`}
                onClick={() => setActiveConv(conv)}
              >
                <div
                  className={styles.convAvatar}
                  style={{ background: `linear-gradient(135deg, ${avatarColors[idx % avatarColors.length]}, ${avatarColors[idx % avatarColors.length]}88)` }}
                >
                  {conv.customerName.split(' ').map((n) => n[0]).join('')}
                </div>
                <div className={styles.convInfo}>
                  <span className={styles.convName}>{conv.customerName}</span>
                  <span className={styles.convPreview}>{conv.lastMessage}</span>
                </div>
                <div className={styles.convMeta}>
                  <span className={styles.convTime}>{conv.lastTime}</span>
                  {conv.unread > 0 && (
                    <span className={styles.convUnread}>{conv.unread}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className={styles.chatArea}>
          {/* Header */}
          <div className={styles.chatHeader}>
            <div className={styles.chatProfileInfo}>
              <div
                className={styles.chatAvatar}
                style={{ background: `linear-gradient(135deg, ${avatarColors[conversations.indexOf(activeConv) % avatarColors.length]}, ${avatarColors[conversations.indexOf(activeConv) % avatarColors.length]}88)` }}
              >
                {activeConv.customerName.split(' ').map((n) => n[0]).join('')}
              </div>
              <div className={styles.chatProfileDetails}>
                <h3>{activeConv.customerName}</h3>
                <div className={styles.chatProfileMeta}>
                  <span>Score: {activeConv.score}</span>
                  <span className={`badge badge-${activeConv.stage}`}>{activeConv.stage}</span>
                  <span>🌐 {activeConv.language}</span>
                </div>
              </div>
            </div>
            <div className={styles.headerActions}>
              <div className={styles.langToggle}>
                <button
                  className={`${styles.langBtn} ${language === 'EN' ? styles.activeLang : ''}`}
                  onClick={() => setLanguage('EN')}
                  id="lang-en"
                >
                  EN
                </button>
                <button
                  className={`${styles.langBtn} ${language === 'HI' ? styles.activeLang : ''}`}
                  onClick={() => setLanguage('HI')}
                  id="lang-hi"
                >
                  HI
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className={styles.chatMessages}>
            {currentMessages.map((msg) => (
              <div key={msg.id}>
                {msg.sender === 'system' ? (
                  <div className={`${styles.messageRow} ${styles.system}`}>
                    <div className={`${styles.messageBubble} ${styles.systemMsg}`}>
                      {msg.text}
                    </div>
                  </div>
                ) : msg.productCard && !msg.text ? (
                  <div className={`${styles.messageRow} ${styles.agent}`}>
                    <div className={styles.productCard}>
                      <div className={styles.productCardHeader}>
                        <span className={styles.productCardIcon}>{msg.productCard.icon}</span>
                        <div>
                          <div className={styles.productCardTitle}>{msg.productCard.name}</div>
                          {msg.productCard.interestRate && (
                            <div className={styles.productCardRate}>{msg.productCard.interestRate}</div>
                          )}
                        </div>
                      </div>
                      <div className={styles.productCardFeatures}>
                        {msg.productCard.features.map((f, i) => (
                          <span key={i} className={styles.productFeatureTag}>{f}</span>
                        ))}
                      </div>
                      <button className={styles.productCardCta} id={`apply-${msg.productCard.id}`}>
                        Apply Now →
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={`${styles.messageRow} ${msg.sender === 'customer' ? styles.customer : styles.agent}`}>
                    <div className={`${styles.messageBubble} ${msg.sender === 'customer' ? styles.customerMsg : styles.agentMsg}`}>
                      {msg.agentName && (
                        <span className={styles.agentLabel}>{msg.agentName}</span>
                      )}
                      {msg.text}
                      <span className={styles.messageTime}>{msg.timestamp}</span>
                    </div>
                  </div>
                )}
                {msg.productCard && msg.text && (
                  <div className={`${styles.messageRow} ${styles.agent}`} style={{ marginTop: 8 }}>
                    <div className={styles.productCard}>
                      <div className={styles.productCardHeader}>
                        <span className={styles.productCardIcon}>{msg.productCard.icon}</span>
                        <div>
                          <div className={styles.productCardTitle}>{msg.productCard.name}</div>
                          {msg.productCard.interestRate && (
                            <div className={styles.productCardRate}>{msg.productCard.interestRate}</div>
                          )}
                        </div>
                      </div>
                      <div className={styles.productCardFeatures}>
                        {msg.productCard.features.map((f, i) => (
                          <span key={i} className={styles.productFeatureTag}>{f}</span>
                        ))}
                      </div>
                      <button className={styles.productCardCta}>Apply Now →</button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Thinking Indicator */}
            {isThinking && (
              <div className={`${styles.messageRow} ${styles.agent}`}>
                <div className={styles.thinkingIndicator}>
                  {thinkingSequence.map((step, idx) => (
                    <div
                      key={step.key}
                      className={`${styles.thinkingStep} ${
                        idx < thinkingStep ? styles.completedStep :
                        idx === thinkingStep ? styles.activeStep :
                        styles.pendingStep
                      }`}
                    >
                      {idx < thinkingStep ? (
                        <span className={styles.thinkingCheck}>✓</span>
                      ) : idx === thinkingStep ? (
                        <span className={styles.thinkingSpinner} />
                      ) : (
                        <span style={{ width: 14, display: 'inline-block' }}>○</span>
                      )}
                      <span>{step.icon} {step.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className={styles.chatInput}>
            <div className={styles.inputWrapper}>
              <input
                type="text"
                className={styles.chatInputField}
                placeholder={language === 'EN' ? 'Type your message...' : 'अपना संदेश टाइप करें...'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={isThinking}
                id="chat-input-field"
              />
            </div>
            <button
              className={styles.sendBtn}
              onClick={handleSend}
              disabled={!input.trim() || isThinking}
              id="chat-send-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
