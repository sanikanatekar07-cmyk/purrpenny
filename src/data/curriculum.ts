import type {
  AppState,
  BadgeDefinition,
  DailyChallenge,
  Lesson,
  LevelInfo,
} from '../types/purrpenny';

export const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Penny Curious', minXp: 0, nextLevelXp: 150 },
  { level: 2, title: 'Coin Keeper', minXp: 150, nextLevelXp: 350 },
  { level: 3, title: 'Savings Sprout', minXp: 350, nextLevelXp: 650 },
  { level: 4, title: 'Budget Builder', minXp: 650, nextLevelXp: 1000 },
  { level: 5, title: 'Wealth Whisperer', minXp: 1000, nextLevelXp: 1500 },
  { level: 6, title: 'Purrpenny Pro', minXp: 1500, nextLevelXp: null },
];

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-lesson',
    title: 'First Whisker Step',
    description: 'Completed your very first financial literacy lesson.',
    criteriaText: 'Complete 1 lesson',
    iconKey: 'book',
  },
  {
    id: 'streak-3',
    title: 'Three-Day Spark',
    description: 'Showed up for your money habits three days in a row.',
    criteriaText: 'Reach a 3-day streak',
    iconKey: 'flame',
  },
  {
    id: 'budget-tracker',
    title: 'Rupee Recorder',
    description: 'Logged at least 5 income or expense entries in your budget.',
    criteriaText: 'Track 5+ transactions',
    iconKey: 'wallet',
  },
  {
    id: 'goal-getter',
    title: 'Jar Filler',
    description: 'Saved ₹10,000 or more across your active savings goals.',
    criteriaText: 'Save ₹10,000+ in goals',
    iconKey: 'target',
  },
  {
    id: 'quiz-ace',
    title: 'Sharp Cookie',
    description: 'Scored 100% on any end-of-lesson quiz.',
    criteriaText: 'Score 100% on a quiz',
    iconKey: 'award',
  },
  {
    id: 'penny-pal',
    title: 'Penny Confidant',
    description: 'Asked Penny AI your first money question.',
    criteriaText: 'Chat with Penny AI',
    iconKey: 'cat',
  },
  {
    id: 'credit-shield',
    title: 'Credit Guardian',
    description: 'Mastered Banking, UPI safety, and CIBIL score fundamentals.',
    criteriaText: 'Complete Banking & Credit lessons',
    iconKey: 'shield',
  },
  {
    id: 'sip-sprout',
    title: 'Compounding Sprout',
    description: 'Completed the Investing 101 lesson on Index Funds & SIPs.',
    criteriaText: 'Complete Investing 101',
    iconKey: 'sprout',
  },
];

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'challenge-upi-audit',
    title: 'The Quiet UPI Audit',
    prompt:
      'Open your UPI app history from the past 7 days and spot one small recurring convenience expense (like delivery fees or unused subscriptions) you can trim this week.',
    actionLabel: 'Complete Today’s Audit (+50 XP)',
    xpReward: 50,
    reflectionQuestion: 'Which area leaks the most unnoticed ₹100–₹300 charges in your week?',
    choices: [
      'Food delivery fees & late-night snacks',
      'Forgotten OTT or app auto-debits',
      'Impulse cab rides instead of metro/bus',
      'Everything looks clean this week!',
    ],
    helpfulFeedback:
      'Awareness beats restriction. Catching just two ₹150 delivery charges a week saves ₹1,200 a month—enough to fund a starter SIP or emergency jar.',
  },
  {
    id: 'challenge-pay-yourself-first',
    title: 'Pay Yourself First Rule',
    prompt:
      'Instead of saving whatever is left at month-end, move a fixed amount to a separate savings account or liquid jar on salary/allowance day.',
    actionLabel: 'Lock In Your Habit (+50 XP)',
    xpReward: 50,
    reflectionQuestion: 'What percentage of your monthly inflow feels realistic to move on Day 1 right now?',
    choices: ['10% starter habit', '20% classic target', '25%+ super saver', 'Starting with ₹500 flat'],
    helpfulFeedback:
      'Even ₹500 moved automatically on Day 1 builds the saving muscle. Once the habit sticks, scaling to 20% feels effortless.',
  },
];

export const LESSONS: Lesson[] = [
  {
    id: 'budgeting-50-30-20',
    order: 1,
    title: 'The 50/30/20 Rule in Rupees',
    subtitle: 'Give every rupee a calm, intentional job without feeling deprived.',
    topic: 'Budgeting',
    level: 'Beginner',
    durationMinutes: 4,
    xpReward: 60,
    summary:
      'Learn how to split your take-home pay into Needs (50%), Wants (30%), and Savings/Investing (20%) with realistic Indian city examples.',
    keyTakeaways: [
      'Calculate percentages on post-tax in-hand income, not CTC.',
      'In metro cities like Bengaluru or Mumbai, rent may push Needs to 55–60%; flex Wants down rather than cutting Savings to zero.',
      'Automate your 20% savings transfer on the 1st or 2nd of every month.',
    ],
    sections: [
      {
        heading: 'Why Budgets Fail (And How 50/30/20 Fixes It)',
        body: 'Most beginners quit budgeting because tracking every ₹20 chai feels exhausting. The 50/30/20 framework zooms out into three big buckets: 50% for essentials you must pay (rent, groceries, metro pass, utility bills), 30% for lifestyle joy (eating out, concerts, weekend trips), and 20% for future you (emergency fund, PPF, SIPs).',
        indiaExample:
          'Suppose a young professional earns ₹40,000 in-hand in Pune. Under 50/30/20: ₹20,000 covers shared PG/rent, dabba groceries, and Wi-Fi; ₹12,000 goes guilt-free to cafes, movies, and clothes; ₹8,000 goes straight into savings on payday.',
        tip: 'If your metro rent pushes Needs to 58%, shift to 58/22/20 instead of dropping savings.',
      },
      {
        heading: 'In-Hand Pay vs. CTC',
        body: 'Always budget from your net in-hand salary—the actual rupees credited to your bank account after EPF, professional tax, and TDS deductions. Budgeting against CTC creates an invisible shortfall every single month.',
        indiaExample:
          'A ₹6 LPA CTC often translates to roughly ₹44,000–₹46,000 in-hand per month depending on your employer’s EPF and bonus structure.',
        tip: 'Keep a separate "Fun & UPI" savings account with a weekly allowance so your main salary account stays calm.',
      },
    ],
    quiz: [
      {
        id: 'q1-1',
        question: 'Which income figure should you use when setting up your 50/30/20 budget?',
        options: [
          'Annual CTC divided by 12',
          'Actual in-hand salary credited after deductions',
          'Expected salary after next year’s appraisal',
        ],
        correctIndex: 1,
        explanation:
          'In-hand (net) income reflects the actual cash available to spend and save every month.',
      },
      {
        id: 'q1-2',
        question: 'On ₹30,000 monthly in-hand income, how much does the 20% Savings bucket represent?',
        options: ['₹3,000', '₹6,000', '₹9,000'],
        correctIndex: 1,
        explanation: '20% of ₹30,000 is ₹6,000 allocated toward emergency funds, debt payoff, or investments.',
      },
      {
        id: 'q1-3',
        question: 'If metro rent pushes your Needs to 58%, what is the healthiest adjustment?',
        options: [
          'Stop saving completely until you get a raise',
          'Trim Wants to 22% so your 20% savings habit stays intact',
          'Put groceries on a credit card EMI',
        ],
        correctIndex: 1,
        explanation: 'Adjusting Wants temporarily preserves your saving habit and prevents high-interest debt.',
      },
    ],
  },
  {
    id: 'saving-emergency-fund',
    order: 2,
    title: 'Building Your Emergency Cushion',
    subtitle: 'Protect yourself from sudden job gaps, medical bills, or phone repairs.',
    topic: 'Saving',
    level: 'Beginner',
    durationMinutes: 5,
    xpReward: 60,
    summary:
      'Discover how much emergency cash you truly need, where to park it safely in India, and why it comes before stock investing.',
    keyTakeaways: [
      'Target 3 to 6 months of essential living expenses—not 6 months of full luxury spending.',
      'Prioritize instant liquidity and capital safety over chasing high returns.',
      'Start with a micro-milestone of ₹15,000 before scaling up.',
    ],
    sections: [
      {
        heading: 'How Much Is Enough?',
        body: 'An emergency fund is your personal shock absorber. Count only essential monthly costs: rent, basic groceries, electricity/phone, EMIs, and transit. Multiply that baseline by 3 months (if you have family support or stable income) up to 6 months (if freelancing or living independently).',
        indiaExample:
          'Consider someone spending ₹22,000/month on essentials in Bengaluru (rent ₹12,000 + food ₹6,000 + bills/commute ₹4,000). A 3-month emergency target is ₹66,000—much less intimidating than 6 months of full salary.',
        tip: 'Name your starter goal "Mini Shield: ₹15,000" so you feel progress fast.',
      },
      {
        heading: 'Where to Keep Emergency Money',
        body: 'Emergency money must be reachable within 24 hours without losing principal. Split it between a sweep-in Savings Account / High-Yield Savings Account (for instant UPI access) and a Liquid Mutual Fund or short-term FD with low premature withdrawal penalty.',
        indiaExample:
          'Never lock your emergency fund in a 5-year tax-saver FD or volatile mid-cap stocks—a market dip could happen the exact week your laptop breaks.',
        tip: 'Keep it in a different bank from your daily spending UPI account so you aren’t tempted to dip into it.',
      },
    ],
    quiz: [
      {
        id: 'q2-1',
        question: 'What should your emergency fund target be based on?',
        options: [
          '3–6 months of essential monthly expenses',
          '12 months of concert and travel budgets',
          'Your total annual CTC',
        ],
        correctIndex: 0,
        explanation: 'Emergency funds cover core survival costs (rent, food, bills, EMIs) for 3–6 months.',
      },
      {
        id: 'q2-2',
        question: 'Which option is LEAST suitable for holding an emergency fund?',
        options: [
          'Savings account with sweep-in FD',
          'Liquid mutual fund',
          '5-year lock-in tax-saving investment or volatile stocks',
        ],
        correctIndex: 2,
        explanation: 'Emergency cash needs instant access and stability, not lock-in periods or market swings.',
      },
      {
        id: 'q2-3',
        question: 'Why keep your emergency fund separate from your primary UPI spending account?',
        options: [
          'To earn 50% interest',
          'To avoid accidentally spending your safety net on routine purchases',
          'Because RBI bans keeping savings in one bank',
        ],
        correctIndex: 1,
        explanation: 'Physical or digital separation creates healthy friction against accidental spending.',
      },
    ],
  },
  {
    id: 'banking-upi-safety',
    order: 3,
    title: 'Smart Banking & UPI Safety',
    subtitle: 'Master savings accounts, FDs, sweep-ins, and scam-proof UPI habits.',
    topic: 'Banking',
    level: 'Beginner',
    durationMinutes: 4,
    xpReward: 60,
    summary:
      'Understand how Indian bank accounts, DICGC insurance, UPI PIN rules, and silent UPI autopay mandates actually work.',
    keyTakeaways: [
      'You NEVER enter your UPI PIN to receive money—PINs are strictly for sending money.',
      'Bank deposits up to ₹5 lakh per bank are insured by DICGC.',
      'Audit your UPI AutoPay mandates monthly to cancel forgotten trials.',
    ],
    sections: [
      {
        heading: 'The Two-Account System',
        body: 'Keeping one salary/savings account for bills and savings, and a secondary zero-balance or Lite UPI wallet for daily chai, autos, and online orders keeps your main bank statement clean and caps daily fraud exposure.',
        indiaExample:
          'Load ₹3,000–₹5,000 into your daily UPI spending account or UPI Lite each week. Even if a merchant link goes wrong, your primary savings stay untouched.',
        tip: 'Review "Manage AutoPay" inside your UPI app on the 1st of every month.',
      },
      {
        heading: 'Spotting UPI & Collect-Request Scams',
        body: 'Fraudsters often send a "Collect Request" pretending you won a refund or OLX buyer payment. Entering your UPI PIN authorizes money leaving your account—never entering it.',
        indiaExample:
          'If someone sends a QR code saying "Scan to receive ₹2,000 cashback," reject it immediately. Receiving money via UPI requires zero PIN entry.',
        tip: 'Check the exact beneficiary name on the UPI screen before typing your 4 or 6-digit PIN.',
      },
    ],
    quiz: [
      {
        id: 'q3-1',
        question: 'When do you need to enter your UPI PIN?',
        options: [
          'Both when sending and receiving money',
          'Only when money leaves your account (paying/sending)',
          'Whenever someone sends you a refund QR code',
        ],
        correctIndex: 1,
        explanation: 'Your UPI PIN is only required to authorize outgoing payments, never to receive funds.',
      },
      {
        id: 'q3-2',
        question: 'How much of a depositor’s money per bank is insured by DICGC in India?',
        options: ['Up to ₹1 lakh', 'Up to ₹5 lakh', 'Unlimited'],
        correctIndex: 1,
        explanation: 'The Deposit Insurance and Credit Guarantee Corporation (DICGC) covers up to ₹5 lakh per depositor per bank.',
      },
      {
        id: 'q3-3',
        question: 'What is the smart way to prevent surprise subscription renewals on UPI?',
        options: [
          'Delete the app from your phone home screen',
          'Check and revoke unused mandates in your UPI AutoPay section',
          'Turn off mobile data overnight',
        ],
        correctIndex: 1,
        explanation: 'Uninstalling an app does not cancel an active mandate; revoke it inside UPI AutoPay settings.',
      },
    ],
  },
  {
    id: 'credit-cibil-mastery',
    order: 4,
    title: 'Credit Cards & Your CIBIL Score',
    subtitle: 'Build a 750+ credit score without falling into the minimum-due trap.',
    topic: 'Credit',
    level: 'Intermediate',
    durationMinutes: 6,
    xpReward: 75,
    summary:
      'Demystify how CIBIL scores (300–900) are calculated, why "Minimum Amount Due" costs 36–42% APR, and how to use credit responsibly.',
    keyTakeaways: [
      'Always pay the "Total Amount Due" before the due date—never just the Minimum Due.',
      'Keep credit utilization under 30% of your card limit.',
      'Avoid applying for multiple cards or BNPL loans in a short window.',
    ],
    sections: [
      {
        heading: 'The Minimum Due Trap',
        body: 'Credit card statements highlight a tiny "Minimum Amount Due" (around 5% of the bill). Paying only the minimum avoids a late fee, but the remaining 95% AND all new purchases immediately start accruing interest at roughly 3%–3.5% per month (over 36%–42% annually!).',
        indiaExample:
          'On a ₹20,000 phone bill, paying only the ₹1,000 minimum due leaves ₹19,000 compounding at ~3.5% per month plus 18% GST on interest.',
        tip: 'Turn on Auto-Debit for Total Amount Due, or treat your credit card like a debit card backed by cash already in your bank.',
      },
      {
        heading: 'What Builds a 750+ CIBIL Score',
        body: 'Payment history carries the biggest weight (~35%), followed by credit utilization (~30%). Keeping usage under 30% of your limit and never missing a due date helps unlock lower interest rates later for education, vehicle, or home loans.',
        indiaExample:
          'If your starter card limit is ₹50,000, try keeping monthly statement balances below ₹15,000—or pay part of the bill mid-month before statement generation.',
        tip: 'Check your free official credit report once a year to spot any unknown BNPL accounts.',
      },
    ],
    quiz: [
      {
        id: 'q4-1',
        question: 'What happens if you pay only the "Minimum Amount Due" on your credit card?',
        options: [
          'Zero interest is charged on the rest',
          'High interest (~36–42% p.a.) applies to the unpaid balance and new spends',
          'Your CIBIL score doubles automatically',
        ],
        correctIndex: 1,
        explanation: 'Paying only the minimum avoids a late penalty, but removes your interest-free grace period.',
      },
      {
        id: 'q4-2',
        question: 'What is a healthy credit utilization ratio to aim for?',
        options: ['Under 30% of your total limit', 'Around 95% every month', '100% plus over-limit'],
        correctIndex: 0,
        explanation: 'Using under 30% of your limit signals responsible borrowing to credit bureaus.',
      },
      {
        id: 'q4-3',
        question: 'Which score range is generally considered strong for loan approvals in India?',
        options: ['300–450', '550–620', '750 and above'],
        correctIndex: 2,
        explanation: 'Scores of 750+ out of 900 typically qualify for smoother approvals and better terms.',
      },
    ],
  },
  {
    id: 'taxes-india-basics',
    order: 5,
    title: 'Income Tax & Filing Made Simple',
    subtitle: 'New vs. Old Tax Regime, Form 16, and why filing ITR helps young earners.',
    topic: 'Taxes',
    level: 'Intermediate',
    durationMinutes: 6,
    xpReward: 75,
    summary:
      'Cut through tax jargon: understand TDS, Form 16, standard deduction, and how the New and Old Tax Regimes compare for beginners.',
    keyTakeaways: [
      'TDS (Tax Deducted at Source) is advance tax your employer/client deducts—not always your final tax liability.',
      'Even if your income falls below the taxable limit, filing an ITR creates valuable proof of income for loans and visas.',
      'The New Regime offers lower default slab rates with fewer exemptions; the Old Regime rewards heavy HRA/80C/80D claims.',
    ],
    sections: [
      {
        heading: 'Form 16, AIS, and Filing Your ITR',
        body: 'Every June, salaried employees receive Form 16 summarizing salary paid and TDS deducted. Before filing by July 31, check your Annual Information Statement (AIS) on the Income Tax portal to verify interest from savings accounts or freelance payments.',
        indiaExample:
          'Even if a bank deducts TDS on a freelance project or FD when your total annual income is within tax rebate limits, filing an ITR lets you claim that TDS back as a refund.',
        tip: 'Keep a folder in Drive for rent receipts, Form 16, and health insurance receipts all year instead of scrambling in March.',
      },
      {
        heading: 'New vs. Old Regime Intuition',
        body: 'If you live with parents, have low rent/HRA, and want simplicity without locking cash into tax-saving products purely for deductions, the New Tax Regime is often straightforward. If you pay substantial rent and maximize Section 80C + health insurance (80D), compare both before choosing.',
        indiaExample:
          'Never lock ₹1.5 lakh into an unsuitable 15-year policy just to "save tax" under Section 80C—always check the product’s liquidity and real purpose first.',
        tip: 'Use the official Income Tax portal calculator each April to compare both regimes with your exact salary.',
      },
    ],
    quiz: [
      {
        id: 'q5-1',
        question: 'Why might a young adult with income below the taxable threshold still file an ITR?',
        options: [
          'To pay extra voluntary penalties',
          'To build verified income history for visas/loans and claim any TDS refunds',
          'It is required to use UPI',
        ],
        correctIndex: 1,
        explanation: 'ITR acknowledgements serve as official financial proof and allow you to reclaim excess TDS.',
      },
      {
        id: 'q5-2',
        question: 'What is Form 16?',
        options: [
          'A credit card application',
          'A certificate from your employer summarizing salary paid and TDS deducted',
          'A mutual fund account statement',
        ],
        correctIndex: 1,
        explanation: 'Employers issue Form 16 annually so employees can accurately verify and file their ITR.',
      },
      {
        id: 'q5-3',
        question: 'What mistake do beginners often make in March around Section 80C?',
        options: [
          'Buying rigid long-term policies they don’t need just for a last-minute tax break',
          'Checking their AIS statement',
          'Filing taxes before the July deadline',
        ],
        correctIndex: 0,
        explanation: 'Tax planning should match your life goals; rushing in March often locks money in unsuitable plans.',
      },
    ],
  },
  {
    id: 'investing-sip-index',
    order: 6,
    title: 'Investing 101: Compounding & SIPs',
    subtitle: 'How ₹1,000/month grows over time and why time beats timing the market.',
    topic: 'Investing',
    level: 'Advanced',
    durationMinutes: 6,
    xpReward: 90,
    summary:
      'Learn the difference between saving and investing, how Systematic Investment Plans (SIPs) work in India, and why low-cost index funds suit beginners.',
    keyTakeaways: [
      'Inflation quietly shrinks cash sitting idle; long-term investing aims to outpace inflation.',
      'A SIP invests a fixed sum monthly automatically, averaging out market ups and downs (Rupee Cost Averaging).',
      'Equity investments fluctuate in the short term—only invest money you don’t need for 5+ years. Returns are never guaranteed.',
    ],
    sections: [
      {
        heading: 'Inflation & Why Saving Alone Isn’t Enough',
        body: 'If everyday expenses rise ~6% a year, money earning 3% in a regular savings account slowly loses purchasing power. Saving protects short-term goals (0–3 years), while long-term goals (5+ years) benefit from growth assets like equity mutual funds.',
        indiaExample:
          'A ₹100 movie snack or coffee today could easily cost ~₹180 in 10 years at 6% inflation. Investing helps your money grow faster than rising prices over long horizons.',
        tip: 'Always match the asset to the timeline: short-term = safe/liquid; 5+ years = growth-oriented.',
      },
      {
        heading: 'How SIPs & Nifty 50 Index Funds Work',
        body: 'An Index Fund simply mirrors a market index like the Nifty 50 (India’s 50 largest listed companies) at a very low annual fee (Expense Ratio). Through a SIP, you buy more units when markets dip and fewer when markets rise—removing guesswork.',
        indiaExample:
          'Starting a ₹2,000/month SIP at age 22 vs. age 32 makes a massive difference because early rupees get an extra decade to compound. Remember: equity returns vary year to year and are never guaranteed.',
        tip: 'Choose "Direct" plans over "Regular" plans if investing on your own to avoid ongoing distributor commissions, and check expense ratios.',
      },
    ],
    quiz: [
      {
        id: 'q6-1',
        question: 'What is Rupee Cost Averaging in a monthly SIP?',
        options: [
          'Buying more units when prices are lower and fewer when prices are higher',
          'Guaranteeing fixed monthly interest like a bank FD',
          'Converting rupees into US dollars automatically',
        ],
        correctIndex: 0,
        explanation: 'Investing a fixed amount regularly buys more units during market dips, smoothing out average cost.',
      },
      {
        id: 'q6-2',
        question: 'What is the ideal minimum time horizon before investing in equity mutual funds?',
        options: ['3 months', '1 year', '5+ years'],
        correctIndex: 2,
        explanation: 'Equity markets can dip in the short term; a 5+ year horizon gives compounding room to work.',
      },
      {
        id: 'q6-3',
        question: 'Which statement about equity mutual fund returns is accurate?',
        options: [
          'They guarantee 15% returns every single year',
          'They are market-linked, fluctuate over time, and are never guaranteed',
          'They are insured like bank FDs up to ₹50 lakh',
        ],
        correctIndex: 1,
        explanation: 'Equity investments carry market risk and never come with guaranteed returns.',
      },
    ],
  },
  {
    id: 'personal-finance-protection',
    order: 7,
    title: 'Insurance & Your Money Roadmap',
    subtitle: 'Keep insurance and investing separate with term life and health cover.',
    topic: 'Personal Finance',
    level: 'Advanced',
    durationMinutes: 5,
    xpReward: 90,
    summary:
      'Discover why personal health insurance matters even if your employer gives cover, and when you actually need pure term life insurance.',
    keyTakeaways: [
      'Don’t rely solely on employer health insurance—get a personal policy while young and healthy.',
      'If family members depend on your income, choose pure Term Life Insurance rather than bundled investment-insurance policies.',
      'Nominees on every bank account, EPF, and mutual fund take 2 minutes to add and prevent huge family stress.',
    ],
    sections: [
      {
        heading: 'Why Personal Health Cover Comes Early',
        body: 'Corporate health insurance disappears the day you switch jobs or take a study break. Buying an individual health policy in your early 20s locks in lower premiums and clears waiting periods while you’re healthy.',
        indiaExample:
          'A sudden hospitalization in a metro city can easily cost ₹1.5–₹3 lakh—wiping out years of savings if uninsured.',
        tip: 'Check for "no room-rent capping" and low waiting periods when reading policy brochures.',
      },
      {
        heading: 'Separate Insurance from Investing',
        body: 'Pure Term Insurance covers only life risk at an affordable premium if you have financial dependents. Bundled endowment or money-back plans mix insurance and low-return savings into expensive, rigid lock-ins.',
        indiaExample:
          'If nobody depends on your income yet (e.g., you’re a student with financially independent parents), focus first on health insurance and your emergency fund before buying term cover.',
        tip: 'Add a nominee to your bank, Demat/MF, and EPF accounts this weekend.',
      },
    ],
    quiz: [
      {
        id: 'q7-1',
        question: 'Why shouldn’t you rely only on your employer’s group health insurance?',
        options: [
          'Employer cover ends if you leave or switch jobs, and waiting periods restart later',
          'Employer policies never cover hospital stays',
          'Personal health insurance is illegal for salaried workers',
        ],
        correctIndex: 0,
        explanation: 'Having personal cover protects you during job transitions and builds continuous waiting-period credit.',
      },
      {
        id: 'q7-2',
        question: 'Who primarily needs Term Life Insurance?',
        options: [
          'Anyone with financial dependents relying on their income',
          'Only retired citizens over 70',
          'Students with no dependents or loans',
        ],
        correctIndex: 0,
        explanation: 'Term insurance replaces lost income for people who depend on you financially.',
      },
      {
        id: 'q7-3',
        question: 'What is generally wiser than buying a bundled investment + insurance plan?',
        options: [
          'Keeping pure insurance and dedicated investments separate',
          'Skipping both insurance and investments',
          'Putting all savings into credit card reward points',
        ],
        correctIndex: 0,
        explanation: 'Separating term insurance from mutual funds/PPF gives higher transparency, flexibility, and cost efficiency.',
      },
    ],
  },
];

export const INITIAL_APP_STATE: AppState = {
  profile: {
    id: 'local-user-1',
    name: '',
    city: 'Pune',
    monthlyIncomeTarget: 42000,
    primaryGoal: 'Build a 3-month emergency cushion & start a ₹3,000 SIP',
    joinedDate: '2026-10-14',
    isAuthenticated: false,
    authProvider: 'local',
  },
  gamification: {
    xp: 285,
    streakDays: 5,
    lastCheckInDate: '2026-11-29',
    weekCheckIns: [true, true, true, true, true, false, false],
    completedLessonIds: ['budgeting-50-30-20', 'saving-emergency-fund'],
    quizScores: {
      'budgeting-50-30-20': 100,
      'saving-emergency-fund': 67,
    },
    completedChallengeIds: [],
    unlockedBadgeIds: ['first-lesson', 'streak-3', 'quiz-ace'],
    pennyQuestionsAsked: 1,
  },
  transactions: [
    {
      id: 'tx-1',
      title: 'Monthly Stipend & Freelance UI',
      amount: 42000,
      type: 'income',
      category: 'Salary & Income',
      bucket: 'income',
      date: '2026-11-01',
      note: 'Primary November credit',
    },
    {
      id: 'tx-2',
      title: 'Shared Flat Rent & Maintenance',
      amount: 12500,
      type: 'expense',
      category: 'Housing & Rent',
      bucket: 'needs',
      date: '2026-11-03',
      note: 'Kothrud 2BHK share',
    },
    {
      id: 'tx-3',
      title: 'Groceries, Tiffin & Morning Chai',
      amount: 5400,
      type: 'expense',
      category: 'Food & Chai',
      bucket: 'needs',
      date: '2026-11-10',
    },
    {
      id: 'tx-4',
      title: 'Pune Metro Card & Auto Rides',
      amount: 1850,
      type: 'expense',
      category: 'Transport & Metro',
      bucket: 'needs',
      date: '2026-11-14',
    },
    {
      id: 'tx-5',
      title: 'Wi-Fi, Mobile & Electricity Split',
      amount: 1650,
      type: 'expense',
      category: 'Bills & UPI',
      bucket: 'needs',
      date: '2026-11-16',
    },
    {
      id: 'tx-6',
      title: 'Weekend Cafe & Bookshop',
      amount: 2800,
      type: 'expense',
      category: 'Shopping & Lifestyle',
      bucket: 'wants',
      date: '2026-11-21',
    },
    {
      id: 'tx-7',
      title: 'Nifty 50 Index Starter SIP',
      amount: 3000,
      type: 'expense',
      category: 'Savings & SIP',
      bucket: 'savings',
      date: '2026-11-05',
      note: 'Automated 5th-of-month SIP',
    },
  ],
  savingsGoals: [
    {
      id: 'goal-emergency',
      title: 'Emergency Cushion (3 Months)',
      targetAmount: 60000,
      currentAmount: 24500,
      targetDate: '2027-06-01',
      category: 'Safety Net',
    },
    {
      id: 'goal-laptop',
      title: 'Upgrade Work Laptop',
      targetAmount: 45000,
      currentAmount: 14000,
      targetDate: '2027-04-01',
      category: 'Career Gear',
    },
    {
      id: 'goal-trip',
      title: 'Gokarna Friends Trip',
      targetAmount: 12000,
      currentAmount: 7200,
      targetDate: '2027-02-15',
      category: 'Experiences',
    },
  ],
  pennyMessages: [
    {
      id: 'penny-welcome',
      role: 'penny',
      content:
        "Meow-llo! I'm Penny, your calm money companion. Ask me anything about 50/30/20 budgeting, UPI safety, CIBIL scores, PPF vs. SIPs, or how to stretch your ₹42,000 monthly plan—zero jargon, zero judgment.",
      timestamp: '09:00 AM',
    },
  ],
};
