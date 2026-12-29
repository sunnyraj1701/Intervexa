import type { Difficulty, GeneratedQuestion, InterviewType } from "@/lib/types";

type RoleBank = {
  matches: RegExp;
  technical: string[];
  behavioral: string[];
};

const roleQuestionBanks: RoleBank[] = [
  {
    matches: /\b(frontend|front-end|react|next\.?js|ui developer|web developer)\b/i,
    technical: [
      "Explain how React reconciliation works and how you diagnose unnecessary re-renders in a large interface.",
      "How do you decide between Server Components, Client Components, and static rendering in a modern Next.js application?",
      "Describe how you would optimize Core Web Vitals (LCP, INP, CLS) on a sluggish dashboard page.",
      "How do you structure state management and server-cache invalidation across complex forms and lists?",
      "Walk through how you make an interactive modal or combobox genuinely accessible for keyboard and screen-reader users.",
      "How do CSS specificity, layout containment, and responsive grid choices affect maintainability at scale?",
    ],
    behavioral: [
      "Tell me about a time a design handoff had edge cases or ambiguity. How did you partner with design to resolve it?",
      "Describe a frontend bug that only appeared for real users in production. How did you isolate and fix it?",
      "Tell me about a time you pushed back on a feature scope or UI pattern to protect performance or usability.",
      "Walk through a code review where you helped a teammate improve code clarity or maintainability.",
    ],
  },
  {
    matches: /\b(backend|back-end|api|node\.?js|distributed|systems engineer)\b/i,
    technical: [
      "How would you design an idempotent REST API for creating orders or payments under flaky network retries?",
      "Explain how database indexes work in PostgreSQL and how you investigate a slow query using EXPLAIN ANALYZE.",
      "How do you prevent race conditions when multiple requests update the same record concurrently?",
      "Compare caching strategies (cache-aside, write-through, TTL invalidation) and explain when each breaks down.",
      "Walk through how you secure an authentication and session system against CSRF, brute-force, and token leakage.",
      "How do you design graceful degradation, rate limiting, and retries when a downstream service becomes unreliable?",
    ],
    behavioral: [
      "Tell me about a production outage or latency spike you helped resolve. What did you learn afterward?",
      "Describe a technical tradeoff where you chose simplicity over a more complex architecture.",
      "Tell me about a time you improved the reliability or observability of a service others depended on.",
      "How do you communicate risky migrations or breaking API changes to consuming teams?",
    ],
  },
  {
    matches: /\b(data|analytics|business analyst|bi analyst|machine learning|ml engineer|data scientist|ai engineer)\b/i,
    technical: [
      "How do you audit data quality, missingness, and leakage before training a model or publishing a report?",
      "Explain the bias-variance tradeoff and how you choose validation splits for time-series versus tabular data.",
      "Which SQL window functions or aggregation techniques do you rely on most for cohort and funnel analysis?",
      "How do you design an A/B test, select a primary metric, and guard against false positives?",
      "Describe how you monitor a deployed ML model for drift and decide when to retrain or roll back.",
      "How do you balance model accuracy against latency, interpretability, and cost in a production setting?",
    ],
    behavioral: [
      "Tell me about a time your data analysis changed a stakeholder's decision or recommendation.",
      "Describe an analysis where your initial result turned out to be misleading. How did you uncover why?",
      "How have you explained a complex statistical finding to a non-technical audience?",
      "Tell me about a project where you had incomplete data and still had to move forward responsibly.",
    ],
  },
  {
    matches: /\b(ux|ui|designer|design|user experience|user researcher|product designer)\b/i,
    technical: [
      "How do you prioritize user problems when qualitative interviews and product analytics tell different stories?",
      "Walk through how you test an early prototype and turn ambiguous user feedback into concrete design iterations.",
      "How do you design scalable component systems and tokens while keeping teams creative and consistent?",
      "How do you balance visual polish, accessibility contrast/focus requirements, and tight engineering timelines?",
      "Describe how you measure whether a redesigned workflow actually solved the underlying user pain point.",
      "How do you approach designing empty states, loading states, and error recovery paths?",
    ],
    behavioral: [
      "Tell me about a design decision you changed after observing unexpected user behavior.",
      "Describe a time you collaborated closely with engineers to preserve design quality under constraints.",
      "Tell me about a critique or stakeholder review that was difficult, and how you navigated it.",
      "Share a project where you advocated for the user when business pressure pulled in another direction.",
    ],
  },
  {
    matches: /\b(product manager|product owner|product lead|pm)\b/i,
    technical: [
      "How do you decide which customer problem deserves priority on a crowded quarterly roadmap?",
      "Walk through how you would define north-star and guardrail metrics for a new AI feature.",
      "How do you validate a risky product hypothesis before committing significant engineering resources?",
      "Describe how you write clear requirements that align engineers and designers without over-specifying solutions.",
      "How do you evaluate build-vs-buy decisions when speed to market matters?",
      "How would you diagnose a sudden 15% drop in weekly active retention?",
    ],
    behavioral: [
      "Tell me about a product decision where you balanced competing user needs and business goals.",
      "Describe a launch that missed expectations. What did you learn and change afterward?",
      "Tell me about a time you aligned stakeholders who strongly disagreed on product direction.",
      "Share an example of killing or deprioritizing a feature you personally believed in.",
    ],
  },
  {
    matches: /\b(devops|sre|cloud|platform|infrastructure|kubernetes|security)\b/i,
    technical: [
      "How do you design zero-downtime deployment pipelines with safe rollback strategies?",
      "Explain the difference between SLIs, SLOs, and SLAs, and how error budgets guide engineering priorities.",
      "How do you structure secrets management, least-privilege IAM, and audit logging in a cloud environment?",
      "Walk through how you diagnose high memory pressure or cascading timeouts across containerized services.",
      "How do you approach infrastructure-as-code drift detection and environment parity between staging and production?",
      "What backup and disaster recovery drills actually prove your recovery objectives work?",
    ],
    behavioral: [
      "Tell me about a time you automated a painful manual process and what impact it had on the team.",
      "Describe a stressful incident where you kept communication calm and structured.",
      "Tell me about a time you balanced developer velocity against security or reliability safeguards.",
      "How do you conduct blameless postmortems that actually prevent repeat incidents?",
    ],
  },
  {
    matches: /\b(developer|engineer|software|full[\s-]?stack|programmer|sde|qa|test engineer)\b/i,
    technical: [
      "Walk through how you would architect a full-stack web feature from database schema to API contract to UI state.",
      "How do you debug an intermittent bug when you cannot reproduce it reliably on your local machine?",
      "Explain how you choose appropriate data structures and time/space tradeoffs for a performance-sensitive path.",
      "How do you decide what to cover with unit tests, integration tests, and end-to-end tests?",
      "Describe how you design relational database schemas to keep queries fast and data consistent.",
      "How do you safely refactor legacy code while still shipping new features?",
    ],
    behavioral: [
      "Tell me about a challenging technical problem you solved and why you chose that approach over alternatives.",
      "Describe a time you improved the reliability, performance, or maintainability of a project.",
      "Tell me about a disagreement with a teammate over a technical design. How did you resolve it?",
      "How do you give constructive feedback in code reviews and respond when your own code is critiqued?",
    ],
  },
  {
    matches: /\b(marketing|growth|content|seo|communications|brand)\b/i,
    technical: [
      "How do you structure a campaign funnel, define conversion events, and choose the right attribution window?",
      "How do you test messaging and channel hypotheses on a limited budget?",
      "Which leading and lagging metrics tell you whether brand or content marketing is truly compounding?",
      "How do you turn customer interviews and search intent data into high-converting copy?",
      "Describe how you segment an audience to improve relevance and retention.",
    ],
    behavioral: [
      "Tell me about a campaign you launched that underperformed. How did you diagnose and pivot?",
      "Describe a time you collaborated with product or sales to align on positioning.",
      "Tell me about a creative risk you took that paid off.",
      "How do you prioritize competing requests from different stakeholders?",
    ],
  },
  {
    matches: /\b(sales|account executive|business development|customer success)\b/i,
    technical: [
      "How do you run a discovery call to uncover the buyer's real urgency and decision criteria?",
      "How do you handle pricing or competitor objections without immediately discounting?",
      "How do you forecast your pipeline accurately and spot stalled deals early?",
      "Walk through how you onboard a new account to reach measurable value quickly.",
      "How do you identify expansion or churn risk before renewal season?",
    ],
    behavioral: [
      "Tell me about a difficult objection or skeptic you won over.",
      "Describe a deal or renewal you lost. What changed in your process afterward?",
      "Tell me about a time you built long-term trust with a customer despite saying no.",
      "How do you partner with product and support when a customer hits a blocker?",
    ],
  },
];

function getDifficultyOrder(difficulty: Difficulty, count: number): Difficulty[] {
  if (difficulty === "easy") {
    return Array.from({ length: count }, (_, i) => (i === count - 1 && count >= 4 ? "medium" : "easy"));
  }
  if (difficulty === "hard") {
    return Array.from({ length: count }, (_, i) => (i === 0 ? "medium" : "hard"));
  }
  return Array.from({ length: count }, (_, i) => {
    if (i === 0) return "easy";
    if (i >= count - 1 && count >= 4) return "hard";
    return "medium";
  });
}

export function getCuratedQuestions({
  role,
  type = "mixed",
  difficulty = "medium",
  topics = "",
  count = 5,
}: {
  role: string;
  type?: InterviewType;
  difficulty?: Difficulty;
  topics?: string;
  count?: number;
}): GeneratedQuestion[] {
  const safeCount = Math.max(3, Math.min(8, Math.round(count)));
  const matchedBank = roleQuestionBanks.find(({ matches }) => matches.test(role));

  const fallbackTechnical = [
    `What core fundamentals or tools matter most for a ${role}, and how have you applied them?`,
    `Walk through a complex problem you solved relevant to a ${role} and explain the tradeoffs you made.`,
    `How do you measure quality, accuracy, or success in your day-to-day work as a ${role}?`,
    `How do you break down an ambiguous task into clear, deliverable milestones?`,
    `Describe a process or workflow you improved and how you verified it actually helped.`,
  ];

  const fallbackBehavioral = [
    `What experience prepares you best to make an impact quickly as a ${role}?`,
    "Tell me about a time you navigated a disagreement with a teammate and reached a productive outcome.",
    "Describe a mistake or setback you experienced recently. What did you change afterward?",
    "Tell me about a time you had to learn an unfamiliar skill or domain under a tight deadline.",
    "What accomplishment best demonstrates how you approach collaboration and ownership?",
  ];

  const technicalPool = matchedBank ? matchedBank.technical : fallbackTechnical;
  const behavioralPool = matchedBank ? matchedBank.behavioral : fallbackBehavioral;
  const topicList = topics
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const selected: string[] = [];

  if (type === "technical") {
    selected.push(...technicalPool.slice(0, safeCount));
  } else if (type === "behavioral") {
    selected.push(...behavioralPool.slice(0, safeCount));
  } else {
    let t = 0;
    let b = 0;
    while (selected.length < safeCount && (t < technicalPool.length || b < behavioralPool.length)) {
      if (selected.length % 2 === 0 && t < technicalPool.length) {
        selected.push(technicalPool[t++]);
      } else if (b < behavioralPool.length) {
        selected.push(behavioralPool[b++]);
      } else if (t < technicalPool.length) {
        selected.push(technicalPool[t++]);
      }
    }
  }

  // Fill any remaining slots if count > bank size
  const combined = [...technicalPool, ...behavioralPool];
  let idx = 0;
  while (selected.length < safeCount && idx < combined.length) {
    if (!selected.includes(combined[idx])) {
      selected.push(combined[idx]);
    }
    idx += 1;
  }

  // If user specified custom topics and we're falling back, weave the first topic into a question
  if (topicList.length > 0 && selected.length > 0) {
    selected[selected.length - 1] = `How have you applied ${topicList.slice(0, 3).join(", ")} in a real project or problem relevant to a ${role}?`;
  }

  const difficulties = getDifficultyOrder(difficulty, selected.length);
  return selected.slice(0, safeCount).map((question, index) => ({
    question,
    difficulty: difficulties[index] ?? difficulty,
  }));
}

export function getStarterQuestions(role: string): string[] {
  return getCuratedQuestions({ role, type: "mixed", difficulty: "medium", count: 5 }).map((q) => q.question);
}
