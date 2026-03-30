import type {
  Case,
  Session,
  Feedback,
  User,
  TranscriptEntry,
} from "@/types";

export const mockUser: User = {
  id: "u1",
  email: "julian.thorne@gmail.com",
  name: "Julian Thorne",
  plan: "pro",
  sessionsCompleted: 18,
};

export const mockCases: Case[] = [
  {
    id: "c1",
    title: "The Sterling Asset Acquisition",
    company: "McKinsey",
    type: "m&a",
    difficulty: "advanced",
    industry: "Financial Services",
    estimatedMinutes: 30,
    description:
      "Your client, a mid-cap PE firm, is evaluating the acquisition of Sterling Asset Management. Assess the strategic rationale and recommend a bid strategy.",
    exhibitCount: 3,
    attempts: 2,
    lastAttemptDate: "2026-03-25",
  },
  {
    id: "c2",
    title: "NovaTech Market Entry",
    company: "BCG",
    type: "market-entry",
    difficulty: "intermediate",
    industry: "Technology",
    estimatedMinutes: 25,
    description:
      "NovaTech, a European SaaS company, wants to expand into the US market. Evaluate the opportunity and recommend an entry strategy.",
    exhibitCount: 2,
    attempts: 1,
    lastAttemptDate: "2026-03-22",
  },
  {
    id: "c3",
    title: "GreenLeaf Profitability Decline",
    company: "Bain",
    type: "profitability",
    difficulty: "beginner",
    industry: "Consumer Goods",
    estimatedMinutes: 20,
    description:
      "GreenLeaf Organics has seen a 15% decline in operating margins over the past two years. Identify the root causes and recommend actions.",
    exhibitCount: 2,
    attempts: 0,
  },
  {
    id: "c4",
    title: "Meridian Airlines Pricing Strategy",
    company: "McKinsey",
    type: "pricing",
    difficulty: "advanced",
    industry: "Aviation",
    estimatedMinutes: 35,
    description:
      "Meridian Airlines is losing market share to low-cost carriers. Develop a dynamic pricing strategy that preserves yield while improving load factors.",
    exhibitCount: 4,
    attempts: 0,
  },
  {
    id: "c5",
    title: "Sahara Solar Growth Plan",
    company: "Dalberg",
    type: "growth",
    difficulty: "intermediate",
    industry: "Energy",
    estimatedMinutes: 25,
    description:
      "Sahara Solar wants to triple revenue in 3 years. Evaluate growth levers across product, geography, and channel.",
    exhibitCount: 2,
    attempts: 3,
    lastAttemptDate: "2026-03-27",
  },
  {
    id: "c6",
    title: "Atlas Logistics Operations Overhaul",
    company: "Deloitte",
    type: "operations",
    difficulty: "intermediate",
    industry: "Logistics",
    estimatedMinutes: 25,
    description:
      "Atlas Logistics has 30% higher costs than competitors. Diagnose operational inefficiencies and design a transformation roadmap.",
    exhibitCount: 3,
    attempts: 1,
    lastAttemptDate: "2026-03-20",
  },
  {
    id: "c7",
    title: "HealthBridge Platform M&A",
    company: "BCG",
    type: "m&a",
    difficulty: "advanced",
    industry: "Healthcare",
    estimatedMinutes: 30,
    description:
      "A hospital network is considering acquiring HealthBridge, a telehealth platform. Evaluate strategic fit, synergies, and integration risks.",
    exhibitCount: 3,
    attempts: 0,
  },
  {
    id: "c8",
    title: "QuickBite Franchise Expansion",
    company: "Bain",
    type: "growth",
    difficulty: "beginner",
    industry: "Food & Beverage",
    estimatedMinutes: 20,
    description:
      "QuickBite, a fast-casual restaurant chain, wants to expand from 50 to 200 locations. Assess market potential and recommend a rollout plan.",
    exhibitCount: 2,
    attempts: 0,
  },
  {
    id: "c9",
    title: "CarbonX Emissions Pricing",
    company: "McKinsey",
    type: "pricing",
    difficulty: "intermediate",
    industry: "Energy",
    estimatedMinutes: 25,
    description:
      "CarbonX sells carbon offsets to enterprises. Design a pricing model that balances volume growth with per-unit margins.",
    exhibitCount: 2,
    attempts: 1,
    lastAttemptDate: "2026-03-18",
  },
  {
    id: "c10",
    title: "Pinnacle Insurance Profitability",
    company: "Oliver Wyman",
    type: "profitability",
    difficulty: "advanced",
    industry: "Insurance",
    estimatedMinutes: 30,
    description:
      "Pinnacle Insurance has seen combined ratios exceed 100% for three consecutive years. Identify drivers and recommend corrective actions.",
    exhibitCount: 3,
    attempts: 0,
  },
  {
    id: "c11",
    title: "EduVerse Digital Transformation",
    company: "L.E.K.",
    type: "operations",
    difficulty: "beginner",
    industry: "Education",
    estimatedMinutes: 20,
    description:
      "EduVerse, a traditional textbook publisher, wants to pivot to digital learning. Evaluate the operational changes required.",
    exhibitCount: 1,
    attempts: 2,
    lastAttemptDate: "2026-03-15",
  },
  {
    id: "c12",
    title: "TerraFarm Market Entry — Southeast Asia",
    company: "Kearney",
    type: "market-entry",
    difficulty: "intermediate",
    industry: "Agriculture",
    estimatedMinutes: 25,
    description:
      "TerraFarm, an agritech startup, wants to enter Southeast Asia. Assess market attractiveness and recommend a go-to-market strategy.",
    exhibitCount: 2,
    attempts: 0,
  },
];

const sampleTranscript: TranscriptEntry[] = [
  {
    id: "t1",
    role: "interviewer",
    content:
      "Let me introduce the case. Your client is a mid-cap private equity firm evaluating the acquisition of Sterling Asset Management, a boutique wealth management firm managing approximately $4.2 billion in AUM. They've asked you to assess the strategic rationale. How would you approach this?",
    timestamp: 0,
  },
  {
    id: "t2",
    role: "candidate",
    content:
      "Thank you. I'd like to structure my approach around four key dimensions: first, the strategic rationale — why Sterling, why now; second, the financial attractiveness — valuation, returns, and deal economics; third, operational synergies and integration risks; and fourth, the competitive landscape and alternatives. Shall I start with the strategic rationale?",
    timestamp: 45,
    annotation: {
      type: "strength",
      text: "Excellent MECE structure. Clear articulation of approach with logical prioritization.",
    },
  },
  {
    id: "t3",
    role: "interviewer",
    content:
      "That's a solid framework. Yes, let's start with strategic rationale. What factors would you consider?",
    timestamp: 90,
  },
  {
    id: "t4",
    role: "candidate",
    content:
      "For strategic rationale, I'd examine three areas. First, market positioning — does Sterling give our client access to a new client segment or geography? Second, capability building — does Sterling bring differentiated investment strategies, technology, or talent? Third, growth acceleration — can the combined entity grow faster together than apart? Could you share what Sterling's client base looks like?",
    timestamp: 120,
  },
  {
    id: "t5",
    role: "interviewer",
    content:
      "Sterling primarily serves high-net-worth individuals in the Northeast US, with average account sizes of $2.5 million. Their client retention rate is 96%. They've grown AUM by 12% annually over the past five years.",
    timestamp: 180,
  },
  {
    id: "t6",
    role: "candidate",
    content:
      "Those are strong metrics. A 96% retention rate signals strong client relationships and service quality. The 12% AUM growth suggests both organic inflows and market appreciation. Let me estimate the fee revenue — at a typical 75 basis point fee on $4.2 billion AUM, that's roughly $31.5 million in annual revenue. Does that align with their actual financials?",
    timestamp: 220,
    annotation: {
      type: "insight",
      text: "Strong quantitative instinct. Quick mental math to anchor the revenue estimate. Consider also asking about fee structure tiers.",
    },
  },
  {
    id: "t7",
    role: "interviewer",
    content:
      "Close — their blended fee rate is actually 82 basis points due to their premium positioning. Revenue was $34.4 million last year with EBITDA margins of 35%.",
    timestamp: 270,
  },
  {
    id: "t8",
    role: "candidate",
    content:
      "So EBITDA of approximately $12 million. At typical wealth management multiples of 10-14x EBITDA, we're looking at an enterprise value of $120 to $168 million. Given the premium retention and growth rates, I'd expect them to command the higher end. This acquisition could make sense if our client can drive margin expansion through scale or cross-selling.",
    timestamp: 310,
    annotation: {
      type: "correction",
      text: "Good valuation range, but should have probed for potential risks — key person dependency, regulatory changes — before jumping to a recommendation.",
    },
  },
];

export const mockSession: Session = {
  id: "s1",
  caseId: "c1",
  userId: "u1",
  status: "completed",
  startedAt: "2026-03-28T10:00:00Z",
  completedAt: "2026-03-28T10:24:00Z",
  durationSeconds: 1440,
  transcript: sampleTranscript,
};

export const mockFeedbacks: Feedback[] = [
  {
    id: "f1",
    sessionId: "s1",
    caseId: "c1",
    attemptNumber: 2,
    attemptDate: "2026-03-25",
    overallScore: 82,
  dimensions: [
    {
      name: "Structuring",
      score: 84,
      comment:
        "Clear MECE framework. Strong initial structure with four well-defined dimensions. Could improve by explicitly stating hypotheses.",
    },
    {
      name: "Quantitative",
      score: 92,
      comment:
        "Excellent mental math. Quick and accurate revenue estimation. Good instinct for anchoring with industry benchmarks.",
    },
    {
      name: "Business Acumen",
      score: 76,
      comment:
        "Solid market knowledge but missed key risk factors. Should probe regulatory landscape and key person dependencies earlier.",
    },
    {
      name: "Presence",
      score: 88,
      comment:
        "Confident delivery. Good use of signposting and transitions. Maintained composure when corrected on fee rate.",
    },
  ],
  executiveSummary:
    "Strong overall performance demonstrating analytical rigor and structured thinking. The candidate showed excellent quantitative skills with quick, accurate mental math. The main area for improvement is around risk assessment — the candidate moved toward valuation conclusions before fully exploring downside scenarios and integration challenges.",
  strengths: [
    "Highly structured approach with clear MECE framework",
    "Strong quantitative skills — quick, accurate mental math",
    "Good use of clarifying questions to gather information",
    "Confident and composed communication style",
  ],
  improvements: [
    "Probe risks and challenges before moving to conclusions",
    "Consider alternative scenarios and sensitivities",
    "Ask about key person dependencies in people-heavy businesses",
    "Explore integration complexity earlier in the analysis",
  ],
  nextSteps: [
    "Practice risk identification frameworks",
    "Work on M&A integration case scenarios",
    "Drill mental math: volume estimation exercises",
  ],
  },
  {
    id: "f0",
    sessionId: "s0",
    caseId: "c1",
    attemptNumber: 1,
    attemptDate: "2026-03-18",
    overallScore: 68,
    dimensions: [
      { name: "Structuring", score: 72, comment: "Reasonable framework but lacked MECE discipline. Overlapping buckets in the initial structure." },
      { name: "Quantitative", score: 78, comment: "Good instincts but made an arithmetic error on the revenue estimate. Recovered after the interviewer's correction." },
      { name: "Business Acumen", score: 55, comment: "Missed several key strategic angles. Did not consider regulatory risk or competitive dynamics." },
      { name: "Presence", score: 70, comment: "Nervous start but gained confidence mid-session. Could improve pacing." },
    ],
    executiveSummary: "Promising first attempt with solid quantitative foundations. The candidate needs to develop more rigorous structuring habits and broaden commercial awareness before the next round.",
    strengths: [
      "Quick mental math despite early nerves",
      "Good recovery after being corrected",
    ],
    improvements: [
      "Build MECE structures before diving into analysis",
      "Broaden industry knowledge for financial services",
      "Slow down — rushing led to arithmetic errors",
      "Consider competitive dynamics earlier",
    ],
    nextSteps: [
      "Practice MECE structuring drills",
      "Review financial services industry primers",
      "Mental math speed drills",
    ],
  },
  {
    id: "f2",
    sessionId: "s2",
    caseId: "c5",
    attemptNumber: 3,
    attemptDate: "2026-03-27",
    overallScore: 90,
    dimensions: [
      { name: "Structuring", score: 92, comment: "Excellent framework — crisp, mutually exclusive, and prioritized. Best structure seen in this case." },
      { name: "Quantitative", score: 88, comment: "Strong market sizing and growth math. Minor rounding inconsistency but caught it unprompted." },
      { name: "Business Acumen", score: 91, comment: "Deep understanding of energy market dynamics and go-to-market strategy." },
      { name: "Presence", score: 89, comment: "Confident and articulate. Natural conversational flow." },
    ],
    executiveSummary: "Outstanding performance showing significant improvement from earlier attempts. The candidate demonstrated MBB-ready structuring and deep commercial insight.",
    strengths: [
      "MBB-caliber structuring",
      "Strong commercial instincts in energy sector",
      "Self-correcting on quantitative work",
      "Confident, partner-ready delivery",
    ],
    improvements: [
      "Minor: could tighten initial hypothesis statement",
    ],
    nextSteps: [
      "Move to advanced M&A cases",
      "Practice under tighter time constraints",
    ],
  },
  {
    id: "f3",
    sessionId: "s3",
    caseId: "c5",
    attemptNumber: 2,
    attemptDate: "2026-03-24",
    overallScore: 78,
    dimensions: [
      { name: "Structuring", score: 80, comment: "Good framework but could be more concise." },
      { name: "Quantitative", score: 82, comment: "Solid math, good estimation approach." },
      { name: "Business Acumen", score: 74, comment: "Decent but missed a key growth lever." },
      { name: "Presence", score: 76, comment: "Steady but could be more dynamic." },
    ],
    executiveSummary: "Solid second attempt. Improvement visible in structuring and quant. Continue developing commercial instincts.",
    strengths: ["Improved structure from attempt 1", "Good estimation methodology"],
    improvements: ["Explore all growth levers systematically", "Be more decisive in recommendations"],
    nextSteps: ["Practice growth cases with time pressure", "Review energy sector trends"],
  },
  {
    id: "f4",
    sessionId: "s4",
    caseId: "c5",
    attemptNumber: 1,
    attemptDate: "2026-03-20",
    overallScore: 62,
    dimensions: [
      { name: "Structuring", score: 60, comment: "Framework was too broad and lacked prioritization." },
      { name: "Quantitative", score: 68, comment: "Struggled with market sizing. Estimates were off by 2x." },
      { name: "Business Acumen", score: 58, comment: "Limited understanding of energy sector dynamics." },
      { name: "Presence", score: 64, comment: "Hesitant delivery. Long pauses between points." },
    ],
    executiveSummary: "First attempt — foundations present but significant room for improvement across all dimensions.",
    strengths: ["Attempted a structured approach", "Asked good clarifying questions"],
    improvements: ["Narrow and prioritize frameworks", "Study energy sector fundamentals", "Practice market sizing methodology", "Work on delivery confidence"],
    nextSteps: ["Market sizing drills", "Energy sector case primers", "Framework practice"],
  },
];

// Backwards-compatible single export
export const mockFeedback = mockFeedbacks[0];

export function getFeedbacksForCase(caseId: string): Feedback[] {
  return mockFeedbacks
    .filter((f) => f.caseId === caseId)
    .sort((a, b) => b.attemptNumber - a.attemptNumber);
}
