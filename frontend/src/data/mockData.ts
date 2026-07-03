// ============================================
// AcquireAI — Mock Data
// ============================================

export interface Lead {
  id: string;
  name: string;
  city: string;
  age: number;
  income: string;
  occupation: string;
  score: number;
  stage: 'discovered' | 'qualified' | 'engaged' | 'onboarding' | 'converted';
  productInterest: string[];
  signals: string[];
  aiReasoning: string;
  lastActivity: string;
  preferredLanguage: string;
  phone: string;
  email: string;
}

export interface Message {
  id: string;
  sender: 'customer' | 'agent' | 'system';
  text: string;
  timestamp: string;
  agentName?: string;
  productCard?: Product;
  thinkingSteps?: string[];
}

export interface Conversation {
  id: string;
  leadId: string;
  customerName: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  messages: Message[];
  stage: string;
  score: number;
  language: string;
}

export interface AgentStatus {
  id: string;
  name: string;
  role: string;
  icon: string;
  status: 'active' | 'processing' | 'idle';
  tasksToday: number;
  avgResponseTime: string;
  currentTask: string | null;
  activityData: number[];
  color: string;
}

export interface Activity {
  id: string;
  agentName: string;
  agentInitials: string;
  agentColor: string;
  action: string;
  timestamp: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  interestRate?: string;
  features: string[];
  minAmount?: string;
  maxAmount?: string;
  tenure?: string;
  icon: string;
}

export interface TaskLog {
  id: string;
  agentName: string;
  task: string;
  duration: string;
  status: 'completed' | 'in-progress' | 'queued';
  timestamp: string;
}

// ── Dashboard Stats ──────────────────────────
export const dashboardStats = {
  totalLeads: { value: 1247, change: 12, trend: 'up' as const },
  qualifiedLeads: { value: 834, change: 8, trend: 'up' as const },
  conversionRate: { value: 23.4, change: 2.1, trend: 'up' as const },
  activeConversations: { value: 47, change: 0, trend: 'neutral' as const },
};

export const funnelData = [
  { stage: 'Discovered', count: 1247, percentage: 100, color: '#3b82f6' },
  { stage: 'Qualified', count: 834, percentage: 66.9, color: '#6366f1' },
  { stage: 'Engaged', count: 512, percentage: 41.1, color: '#8b5cf6' },
  { stage: 'Onboarding', count: 198, percentage: 15.9, color: '#a855f7' },
  { stage: 'Converted', count: 147, percentage: 11.8, color: '#10b981' },
];

export const dailyConversions = [
  { day: 'Mon', value: 18 },
  { day: 'Tue', value: 24 },
  { day: 'Wed', value: 21 },
  { day: 'Thu', value: 32 },
  { day: 'Fri', value: 28 },
  { day: 'Sat', value: 15 },
  { day: 'Sun', value: 9 },
];

// ── Products ─────────────────────────────────
export const products: Product[] = [
  {
    id: 'prod-1',
    name: 'Premium Savings Account',
    category: 'Savings',
    interestRate: '7.1% p.a.',
    features: ['Zero balance', 'Free debit card', 'Cashback rewards', '24/7 digital banking'],
    minAmount: '₹0',
    icon: '🏦',
  },
  {
    id: 'prod-2',
    name: 'Home Loan Flexi',
    category: 'Loans',
    interestRate: '8.35% p.a.',
    features: ['Up to ₹5 Cr', 'Doorstep service', 'Quick disbursal', 'Balance transfer option'],
    tenure: 'Up to 30 years',
    icon: '🏠',
  },
  {
    id: 'prod-3',
    name: 'Personal Loan Express',
    category: 'Loans',
    interestRate: '10.49% p.a.',
    features: ['Instant approval', 'No collateral', 'Flexible EMI', 'Minimal documentation'],
    maxAmount: '₹40 Lakh',
    icon: '💰',
  },
  {
    id: 'prod-4',
    name: 'Fixed Deposit Plus',
    category: 'Deposits',
    interestRate: '7.75% p.a.',
    features: ['Senior citizen bonus', 'Auto-renewal', 'Loan against FD', 'Flexible tenure'],
    minAmount: '₹10,000',
    icon: '📊',
  },
  {
    id: 'prod-5',
    name: 'Platinum Credit Card',
    category: 'Cards',
    features: ['5X reward points', 'Airport lounge access', 'Fuel surcharge waiver', 'Zero foreign transaction fee'],
    icon: '💳',
  },
  {
    id: 'prod-6',
    name: 'Business Current Account',
    category: 'Business',
    features: ['Free NEFT/RTGS', 'Overdraft facility', 'Bulk payments', 'Dedicated RM'],
    icon: '🏢',
  },
  {
    id: 'prod-7',
    name: 'Mutual Fund SIP',
    category: 'Investments',
    features: ['Start ₹500/month', 'Top-rated funds', 'Auto-debit', 'Tax saving options'],
    minAmount: '₹500/month',
    icon: '📈',
  },
  {
    id: 'prod-8',
    name: 'Vehicle Loan',
    category: 'Loans',
    interestRate: '8.65% p.a.',
    features: ['90% on-road funding', 'Quick processing', 'Used car option', 'Pre-approved offers'],
    maxAmount: '₹1 Cr',
    icon: '🚗',
  },
  {
    id: 'prod-9',
    name: 'Gold Loan Instant',
    category: 'Loans',
    interestRate: '9.50% p.a.',
    features: ['Instant disbursal', 'Safe vault storage', 'Part-payment allowed', 'No income proof'],
    icon: '✨',
  },
  {
    id: 'prod-10',
    name: 'NRI Account',
    category: 'Savings',
    interestRate: '6.85% p.a.',
    features: ['NRE/NRO options', 'Repatriation facility', 'Multi-currency', 'Power of Attorney'],
    icon: '🌍',
  },
];

// ── Leads ────────────────────────────────────
export const leads: Lead[] = [
  {
    id: 'lead-1',
    name: 'Priya Sharma',
    city: 'Mumbai',
    age: 32,
    income: '₹18L p.a.',
    occupation: 'Software Engineer',
    score: 87,
    stage: 'engaged',
    productInterest: ['Home Loan Flexi', 'Premium Savings Account'],
    signals: ['Recent salary hike', 'Searching for flats on MagicBricks', 'High savings ratio'],
    aiReasoning: 'Strong income trajectory with 40% YoY growth. Active property search signals detected from web behavior. CIBIL score 785+ indicates excellent creditworthiness. Recently married — life event trigger for home purchase.',
    lastActivity: '5 mins ago',
    preferredLanguage: 'English',
    phone: '+91 98765 XXXXX',
    email: 'priya.s@email.com',
  },
  {
    id: 'lead-2',
    name: 'Rahul Verma',
    city: 'Delhi',
    age: 45,
    income: '₹32L p.a.',
    occupation: 'Business Owner',
    score: 92,
    stage: 'onboarding',
    productInterest: ['Business Current Account', 'Fixed Deposit Plus'],
    signals: ['Expanding business', 'Multiple GSTIN', 'High transaction volume'],
    aiReasoning: 'Established business with 3 GSTINs across states. Monthly turnover ₹25L+. Currently banking with competitor — high-value acquisition target. Business expansion signals from GST filing patterns.',
    lastActivity: '12 mins ago',
    preferredLanguage: 'Hindi',
    phone: '+91 99887 XXXXX',
    email: 'rahul.verma@biz.com',
  },
  {
    id: 'lead-3',
    name: 'Ananya Krishnan',
    city: 'Bangalore',
    age: 28,
    income: '₹24L p.a.',
    occupation: 'Product Manager',
    score: 78,
    stage: 'qualified',
    productInterest: ['Platinum Credit Card', 'Mutual Fund SIP'],
    signals: ['High digital spend', 'Frequent traveler', 'No existing credit card'],
    aiReasoning: 'Young professional with high disposable income. Spending patterns on food delivery and travel apps indicate lifestyle banking potential. No credit card in bureau — first-mover advantage.',
    lastActivity: '23 mins ago',
    preferredLanguage: 'English',
    phone: '+91 87654 XXXXX',
    email: 'ananya.k@email.com',
  },
  {
    id: 'lead-4',
    name: 'Vikram Singh',
    city: 'Jaipur',
    age: 55,
    income: '₹12L p.a.',
    occupation: 'Retired Govt. Officer',
    score: 71,
    stage: 'discovered',
    productInterest: ['Fixed Deposit Plus', 'Premium Savings Account'],
    signals: ['Recent retirement', 'Pension income', 'Large gratuity received'],
    aiReasoning: 'Recently retired with substantial gratuity (est. ₹30L+). Seeking stable returns — ideal FD candidate. Senior citizen interest rate benefits applicable. Risk-averse profile matches deposit products.',
    lastActivity: '1 hour ago',
    preferredLanguage: 'Hindi',
    phone: '+91 94123 XXXXX',
    email: 'vikram.s@email.com',
  },
  {
    id: 'lead-5',
    name: 'Sneha Patel',
    city: 'Ahmedabad',
    age: 35,
    income: '₹22L p.a.',
    occupation: 'CA (Chartered Accountant)',
    score: 85,
    stage: 'engaged',
    productInterest: ['Home Loan Flexi', 'Mutual Fund SIP'],
    signals: ['Tax planning searches', 'Home loan EMI calculator usage', 'High savings balance'],
    aiReasoning: 'Finance professional with deep product understanding. Active tax-saving searches suggest year-end planning. Home loan calculator engagement indicates purchase intent within 3-6 months.',
    lastActivity: '30 mins ago',
    preferredLanguage: 'English',
    phone: '+91 97654 XXXXX',
    email: 'sneha.p@email.com',
  },
  {
    id: 'lead-6',
    name: 'Arjun Nair',
    city: 'Kochi',
    age: 40,
    income: '₹45L p.a.',
    occupation: 'NRI (Dubai)',
    score: 94,
    stage: 'onboarding',
    productInterest: ['NRI Account', 'Home Loan Flexi', 'Fixed Deposit Plus'],
    signals: ['NRI status', 'Property investment intent', 'High remittance volume'],
    aiReasoning: 'High-income NRI with active remittance to India (₹3L+/month). Property search in Kerala detected. NRE account opens cross-sell opportunities for home loan and FD. Premium segment customer.',
    lastActivity: '8 mins ago',
    preferredLanguage: 'English',
    phone: '+971 50 XXX XXXX',
    email: 'arjun.nair@email.com',
  },
  {
    id: 'lead-7',
    name: 'Meera Reddy',
    city: 'Hyderabad',
    age: 29,
    income: '₹16L p.a.',
    occupation: 'Data Scientist',
    score: 65,
    stage: 'discovered',
    productInterest: ['Personal Loan Express', 'Platinum Credit Card'],
    signals: ['Wedding planning', 'Loan comparison sites', 'Social media engagement'],
    aiReasoning: 'Upcoming wedding event (social media signals). Personal loan searches for wedding expenses. Moderate score due to limited credit history but strong income. Credit card can build relationship.',
    lastActivity: '2 hours ago',
    preferredLanguage: 'English',
    phone: '+91 96543 XXXXX',
    email: 'meera.r@email.com',
  },
  {
    id: 'lead-8',
    name: 'Deepak Gupta',
    city: 'Lucknow',
    age: 50,
    income: '₹8L p.a.',
    occupation: 'School Teacher',
    score: 42,
    stage: 'discovered',
    productInterest: ['Gold Loan Instant', 'Premium Savings Account'],
    signals: ['Gold loan inquiry', 'Education loan for child', 'Moderate savings'],
    aiReasoning: 'Stable government employment but moderate income. Gold loan inquiry suggests liquidity need. Child education age — potential education loan cross-sell. Lower score due to limited wallet share potential.',
    lastActivity: '3 hours ago',
    preferredLanguage: 'Hindi',
    phone: '+91 93210 XXXXX',
    email: 'deepak.g@email.com',
  },
  {
    id: 'lead-9',
    name: 'Kavitha Sundaram',
    city: 'Chennai',
    age: 38,
    income: '₹28L p.a.',
    occupation: 'Doctor (Surgeon)',
    score: 88,
    stage: 'qualified',
    productInterest: ['Home Loan Flexi', 'Platinum Credit Card', 'Mutual Fund SIP'],
    signals: ['Clinic expansion', 'High medical equipment purchases', 'Premium lifestyle'],
    aiReasoning: 'Medical professional with growing practice. High-value target for premium products. Clinic expansion signals business banking opportunity. Lifestyle spending indicates premium card fitment.',
    lastActivity: '45 mins ago',
    preferredLanguage: 'English',
    phone: '+91 98765 XXXXX',
    email: 'kavitha.s@email.com',
  },
  {
    id: 'lead-10',
    name: 'Rohit Malhotra',
    city: 'Chandigarh',
    age: 33,
    income: '₹20L p.a.',
    occupation: 'Army Officer',
    score: 76,
    stage: 'engaged',
    productInterest: ['Vehicle Loan', 'Premium Savings Account'],
    signals: ['Vehicle loan calculator', 'Defence salary account', 'PCS transfer'],
    aiReasoning: 'Defence personnel with stable income and good credit profile. Vehicle loan search for SUV category. Transfer posting creates new banking relationship opportunity. Defence salary accounts have retention value.',
    lastActivity: '1 hour ago',
    preferredLanguage: 'English',
    phone: '+91 88765 XXXXX',
    email: 'rohit.m@email.com',
  },
  {
    id: 'lead-11',
    name: 'Fatima Sheikh',
    city: 'Pune',
    age: 27,
    income: '₹14L p.a.',
    occupation: 'UI/UX Designer',
    score: 58,
    stage: 'discovered',
    productInterest: ['Personal Loan Express', 'Mutual Fund SIP'],
    signals: ['Freelance income', 'Investment app usage', 'First-time investor'],
    aiReasoning: 'Young creative professional with freelance income streams. Investment app engagement signals financial awareness growth. First-time investor — SIP is ideal entry product. Score moderate due to variable income.',
    lastActivity: '4 hours ago',
    preferredLanguage: 'English',
    phone: '+91 97890 XXXXX',
    email: 'fatima.s@email.com',
  },
  {
    id: 'lead-12',
    name: 'Suresh Iyer',
    city: 'Coimbatore',
    age: 62,
    income: '₹15L p.a.',
    occupation: 'Textile Mill Owner',
    score: 35,
    stage: 'discovered',
    productInterest: ['Business Current Account', 'Gold Loan Instant'],
    signals: ['Business stress signals', 'Multiple existing loans', 'Seasonal cash flow'],
    aiReasoning: 'Traditional business with seasonal revenue patterns. Multiple existing loans indicate high leverage — risk factor. Gold loan inquiry suggests working capital pressure. Lower acquisition priority due to credit risk.',
    lastActivity: '6 hours ago',
    preferredLanguage: 'English',
    phone: '+91 94567 XXXXX',
    email: 'suresh.i@email.com',
  },
];

// ── Conversations ────────────────────────────
export const conversations: Conversation[] = [
  {
    id: 'conv-1',
    leadId: 'lead-1',
    customerName: 'Priya Sharma',
    lastMessage: 'Can you tell me more about the home loan rates?',
    lastTime: '5 min ago',
    unread: 2,
    stage: 'engaged',
    score: 87,
    language: 'English',
    messages: [
      {
        id: 'msg-1-1',
        sender: 'system',
        text: 'Conversation started — Lead Scout identified high-intent signals',
        timestamp: '10:30 AM',
      },
      {
        id: 'msg-1-2',
        sender: 'customer',
        text: 'Hi, I\'m looking for a home loan. We\'re planning to buy a flat in Andheri West.',
        timestamp: '10:31 AM',
      },
      {
        id: 'msg-1-3',
        sender: 'agent',
        text: 'Hello Priya! Welcome to AcquireBank. I\'d be happy to help you with your home purchase journey. 🏠\n\nBased on your profile, I can see you\'re well-positioned for our Home Loan Flexi product. Let me share the details:',
        timestamp: '10:31 AM',
        agentName: 'Conversation Agent',
      },
      {
        id: 'msg-1-4',
        sender: 'agent',
        text: '',
        timestamp: '10:32 AM',
        agentName: 'Product Recommender',
        productCard: products[1],
      },
      {
        id: 'msg-1-5',
        sender: 'customer',
        text: 'The interest rate looks good! What would be my EMI for ₹80 lakhs over 20 years?',
        timestamp: '10:33 AM',
      },
      {
        id: 'msg-1-6',
        sender: 'agent',
        text: 'Great question! For ₹80 lakhs at 8.35% over 20 years:\n\n📊 Monthly EMI: ~₹68,900\n💰 Total Interest: ~₹85.4L\n📋 Processing Fee: 0.5% (₹40,000)\n\nWith your income profile, this is very comfortable — EMI-to-income ratio would be around 46%, well within our guidelines.\n\nWould you like me to start the pre-approval process? It takes just 10 minutes!',
        timestamp: '10:34 AM',
        agentName: 'Conversation Agent',
      },
      {
        id: 'msg-1-7',
        sender: 'customer',
        text: 'Can you tell me more about the home loan rates?',
        timestamp: '10:36 AM',
      },
    ],
  },
  {
    id: 'conv-2',
    leadId: 'lead-2',
    customerName: 'Rahul Verma',
    lastMessage: 'हां, मुझे बिज़नेस अकाउंट खोलना है',
    lastTime: '12 min ago',
    unread: 0,
    stage: 'onboarding',
    score: 92,
    language: 'Hindi',
    messages: [
      {
        id: 'msg-2-1',
        sender: 'system',
        text: 'Conversation started — Lead qualified with score 92',
        timestamp: '10:15 AM',
      },
      {
        id: 'msg-2-2',
        sender: 'customer',
        text: 'मुझे अपने बिज़नेस के लिए एक करंट अकाउंट चाहिए। क्या आपके पास कोई अच्छा प्लान है?',
        timestamp: '10:16 AM',
      },
      {
        id: 'msg-2-3',
        sender: 'agent',
        text: 'नमस्ते राहुल जी! 🙏 AcquireBank में आपका स्वागत है।\n\nआपके बिज़नेस प्रोफाइल को देखते हुए, हमारा Business Current Account आपके लिए एकदम सही होगा।',
        timestamp: '10:17 AM',
        agentName: 'Conversation Agent',
      },
      {
        id: 'msg-2-4',
        sender: 'agent',
        text: '',
        timestamp: '10:17 AM',
        agentName: 'Product Recommender',
        productCard: products[5],
      },
      {
        id: 'msg-2-5',
        sender: 'customer',
        text: 'हां, मुझे बिज़नेस अकाउंट खोलना है',
        timestamp: '10:20 AM',
      },
    ],
  },
  {
    id: 'conv-3',
    leadId: 'lead-3',
    customerName: 'Ananya Krishnan',
    lastMessage: 'What rewards do I get on dining?',
    lastTime: '23 min ago',
    unread: 1,
    stage: 'qualified',
    score: 78,
    language: 'English',
    messages: [
      {
        id: 'msg-3-1',
        sender: 'system',
        text: 'Conversation started — Outbound engagement initiated',
        timestamp: '09:45 AM',
      },
      {
        id: 'msg-3-2',
        sender: 'agent',
        text: 'Hi Ananya! 👋 I noticed you might be interested in our premium credit card offerings. As a young professional in Bangalore, our Platinum Credit Card could be a great fit for your lifestyle.',
        timestamp: '09:46 AM',
        agentName: 'Conversation Agent',
      },
      {
        id: 'msg-3-3',
        sender: 'customer',
        text: 'Oh interesting! I\'ve been thinking about getting a credit card actually. What are the benefits?',
        timestamp: '09:48 AM',
      },
      {
        id: 'msg-3-4',
        sender: 'agent',
        text: '',
        timestamp: '09:49 AM',
        agentName: 'Product Recommender',
        productCard: products[4],
      },
      {
        id: 'msg-3-5',
        sender: 'agent',
        text: 'The Platinum Card is perfect for frequent travelers like you! With 5X rewards on all online spends and complimentary airport lounge access, it practically pays for itself. 🎉\n\nPlus, there\'s zero joining fee for the first year!',
        timestamp: '09:50 AM',
        agentName: 'Conversation Agent',
      },
      {
        id: 'msg-3-6',
        sender: 'customer',
        text: 'What rewards do I get on dining?',
        timestamp: '09:52 AM',
      },
    ],
  },
  {
    id: 'conv-4',
    leadId: 'lead-6',
    customerName: 'Arjun Nair',
    lastMessage: 'I want to open an NRE account and also explore home loans',
    lastTime: '8 min ago',
    unread: 3,
    stage: 'onboarding',
    score: 94,
    language: 'English',
    messages: [
      {
        id: 'msg-4-1',
        sender: 'system',
        text: 'High-value NRI lead detected — Priority routing activated',
        timestamp: '10:20 AM',
      },
      {
        id: 'msg-4-2',
        sender: 'customer',
        text: 'Hello, I\'m an NRI based in Dubai. I want to open an NRE account and also explore home loans for a property in Kochi.',
        timestamp: '10:21 AM',
      },
      {
        id: 'msg-4-3',
        sender: 'agent',
        text: 'Welcome, Arjun! 🌟 Great to connect with you from Dubai.\n\nI can see you\'re interested in both NRI banking and property investment in Kerala. That\'s a combination we handle very well! Let me present our NRI-focused solutions:',
        timestamp: '10:22 AM',
        agentName: 'Conversation Agent',
      },
      {
        id: 'msg-4-4',
        sender: 'agent',
        text: '',
        timestamp: '10:22 AM',
        agentName: 'Product Recommender',
        productCard: products[9],
      },
      {
        id: 'msg-4-5',
        sender: 'agent',
        text: '',
        timestamp: '10:23 AM',
        agentName: 'Product Recommender',
        productCard: products[1],
      },
      {
        id: 'msg-4-6',
        sender: 'customer',
        text: 'I want to open an NRE account and also explore home loans',
        timestamp: '10:25 AM',
      },
    ],
  },
];

// ── Agent Statuses ───────────────────────────
export const agentStatuses: AgentStatus[] = [
  {
    id: 'agent-1',
    name: 'Orchestrator',
    role: 'Central Coordinator',
    icon: '🎯',
    status: 'active',
    tasksToday: 342,
    avgResponseTime: '0.3s',
    currentTask: 'Routing lead-6 to priority queue',
    activityData: [3, 5, 8, 12, 7, 9, 11, 6, 8, 10, 14, 9],
    color: '#3b82f6',
  },
  {
    id: 'agent-2',
    name: 'Lead Scout',
    role: 'Lead Discovery & Scoring',
    icon: '🔍',
    status: 'processing',
    tasksToday: 156,
    avgResponseTime: '1.2s',
    currentTask: 'Scoring batch of 23 new leads from web signals',
    activityData: [2, 4, 6, 3, 8, 5, 7, 4, 6, 9, 5, 7],
    color: '#06b6d4',
  },
  {
    id: 'agent-3',
    name: 'Product Recommender',
    role: 'Product Matching & Pricing',
    icon: '💡',
    status: 'active',
    tasksToday: 89,
    avgResponseTime: '0.8s',
    currentTask: null,
    activityData: [1, 3, 2, 5, 4, 6, 3, 5, 7, 4, 6, 8],
    color: '#8b5cf6',
  },
  {
    id: 'agent-4',
    name: 'Conversation Agent',
    role: 'Customer Engagement & Chat',
    icon: '💬',
    status: 'active',
    tasksToday: 234,
    avgResponseTime: '2.1s',
    currentTask: 'Responding to Priya Sharma about home loan EMI',
    activityData: [5, 8, 12, 9, 15, 11, 8, 13, 10, 16, 12, 14],
    color: '#10b981',
  },
  {
    id: 'agent-5',
    name: 'Compliance Checker',
    role: 'KYC & Regulatory Validation',
    icon: '🛡️',
    status: 'idle',
    tasksToday: 67,
    avgResponseTime: '1.5s',
    currentTask: null,
    activityData: [1, 2, 3, 1, 4, 2, 3, 1, 2, 3, 2, 1],
    color: '#f59e0b',
  },
];

// ── Recent Activities ────────────────────────
export const recentActivities: Activity[] = [
  {
    id: 'act-1',
    agentName: 'Lead Scout',
    agentInitials: 'LS',
    agentColor: '#06b6d4',
    action: 'Scored Priya Sharma — 87/100 (High Intent)',
    timestamp: '2 mins ago',
  },
  {
    id: 'act-2',
    agentName: 'Conversation Agent',
    agentInitials: 'CA',
    agentColor: '#10b981',
    action: 'Engaged Rahul Verma in Hindi — Business account inquiry',
    timestamp: '5 mins ago',
  },
  {
    id: 'act-3',
    agentName: 'Product Recommender',
    agentInitials: 'PR',
    agentColor: '#8b5cf6',
    action: 'Matched Arjun Nair with NRI Account + Home Loan bundle',
    timestamp: '8 mins ago',
  },
  {
    id: 'act-4',
    agentName: 'Orchestrator',
    agentInitials: 'OR',
    agentColor: '#3b82f6',
    action: 'Escalated Arjun Nair to priority queue — NRI high-value',
    timestamp: '8 mins ago',
  },
  {
    id: 'act-5',
    agentName: 'Compliance Checker',
    agentInitials: 'CC',
    agentColor: '#f59e0b',
    action: 'KYC validated for Sneha Patel — Aadhaar + PAN verified',
    timestamp: '15 mins ago',
  },
  {
    id: 'act-6',
    agentName: 'Lead Scout',
    agentInitials: 'LS',
    agentColor: '#06b6d4',
    action: 'Discovered 23 new leads from web signal analysis',
    timestamp: '20 mins ago',
  },
  {
    id: 'act-7',
    agentName: 'Conversation Agent',
    agentInitials: 'CA',
    agentColor: '#10b981',
    action: 'Sent credit card offer to Ananya Krishnan — Outbound campaign',
    timestamp: '25 mins ago',
  },
  {
    id: 'act-8',
    agentName: 'Product Recommender',
    agentInitials: 'PR',
    agentColor: '#8b5cf6',
    action: 'Generated personalized FD rates for Vikram Singh — Senior citizen',
    timestamp: '30 mins ago',
  },
  {
    id: 'act-9',
    agentName: 'Orchestrator',
    agentInitials: 'OR',
    agentColor: '#3b82f6',
    action: 'Auto-assigned 12 leads to engagement queue',
    timestamp: '35 mins ago',
  },
  {
    id: 'act-10',
    agentName: 'Compliance Checker',
    agentInitials: 'CC',
    agentColor: '#f59e0b',
    action: 'Flagged Suresh Iyer for enhanced due diligence — High leverage',
    timestamp: '45 mins ago',
  },
];

// ── Task Log ─────────────────────────────────
export const taskLogs: TaskLog[] = [
  { id: 'task-1', agentName: 'Lead Scout', task: 'Score lead batch #847 (23 leads)', duration: '4.2s', status: 'completed', timestamp: '10:35 AM' },
  { id: 'task-2', agentName: 'Orchestrator', task: 'Route high-priority lead Arjun Nair', duration: '0.3s', status: 'completed', timestamp: '10:34 AM' },
  { id: 'task-3', agentName: 'Conversation Agent', task: 'Generate response for Priya Sharma', duration: '2.1s', status: 'in-progress', timestamp: '10:34 AM' },
  { id: 'task-4', agentName: 'Product Recommender', task: 'Match products for lead-6 (NRI profile)', duration: '0.8s', status: 'completed', timestamp: '10:33 AM' },
  { id: 'task-5', agentName: 'Compliance Checker', task: 'KYC validation — Sneha Patel', duration: '3.5s', status: 'completed', timestamp: '10:30 AM' },
  { id: 'task-6', agentName: 'Conversation Agent', task: 'Hindi response generation for Rahul Verma', duration: '2.8s', status: 'completed', timestamp: '10:28 AM' },
  { id: 'task-7', agentName: 'Lead Scout', task: 'Web signal crawl — property portals', duration: '12.4s', status: 'completed', timestamp: '10:25 AM' },
  { id: 'task-8', agentName: 'Orchestrator', task: 'Batch assignment — 12 leads to queue', duration: '0.5s', status: 'completed', timestamp: '10:22 AM' },
  { id: 'task-9', agentName: 'Product Recommender', task: 'Senior citizen FD rate calculation', duration: '0.6s', status: 'completed', timestamp: '10:20 AM' },
  { id: 'task-10', agentName: 'Compliance Checker', task: 'Enhanced due diligence — Suresh Iyer', duration: '5.2s', status: 'completed', timestamp: '10:18 AM' },
  { id: 'task-11', agentName: 'Conversation Agent', task: 'Outbound campaign — Credit card offers', duration: '1.5s', status: 'completed', timestamp: '10:15 AM' },
  { id: 'task-12', agentName: 'Lead Scout', task: 'CIBIL score enrichment — batch 846', duration: '8.3s', status: 'completed', timestamp: '10:12 AM' },
  { id: 'task-13', agentName: 'Orchestrator', task: 'Priority recalculation — all active leads', duration: '1.2s', status: 'completed', timestamp: '10:10 AM' },
  { id: 'task-14', agentName: 'Product Recommender', task: 'Vehicle loan eligibility — Rohit Malhotra', duration: '0.9s', status: 'completed', timestamp: '10:08 AM' },
  { id: 'task-15', agentName: 'Compliance Checker', task: 'AML screening — new lead batch', duration: '6.1s', status: 'completed', timestamp: '10:05 AM' },
  { id: 'task-16', agentName: 'Conversation Agent', task: 'Follow-up scheduling — 8 engaged leads', duration: '1.8s', status: 'completed', timestamp: '10:02 AM' },
  { id: 'task-17', agentName: 'Lead Scout', task: 'Social signal analysis — LinkedIn data', duration: '15.2s', status: 'completed', timestamp: '09:58 AM' },
  { id: 'task-18', agentName: 'Orchestrator', task: 'Daily report generation', duration: '2.4s', status: 'completed', timestamp: '09:55 AM' },
  { id: 'task-19', agentName: 'Product Recommender', task: 'Cross-sell analysis — existing customers', duration: '3.7s', status: 'queued', timestamp: '09:50 AM' },
  { id: 'task-20', agentName: 'Conversation Agent', task: 'Sentiment analysis — active conversations', duration: '4.5s', status: 'completed', timestamp: '09:48 AM' },
];
