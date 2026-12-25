// Deterministic 120-day (4-month) behavioral dataset for the interactive /demo showcase.
// Zero DB, zero auth, zero external API cost.

export interface DemoHabit {
  id: string;
  name: string;
  category: string;
  habitType: "good" | "bad";
  color: string;
  icon: string;
  riskScore: number;
  riskLevel: string;
  status: "pending" | "completed" | "avoided" | "skipped" | "failed";
}

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function buildDemoShowcaseData() {
  const now = new Date();
  const year = now.getFullYear();

  const habits: DemoHabit[] = [
    {
      id: "h-run",
      name: "Morning 5km Run",
      category: "health",
      habitType: "good",
      color: "#10b981",
      icon: "🏃",
      riskScore: 14,
      riskLevel: "low",
      status: "completed",
    },
    {
      id: "h-dsa",
      name: "DSA & Problem Solving",
      category: "learning",
      habitType: "good",
      color: "#6366f1",
      icon: "💻",
      riskScore: 22,
      riskLevel: "low",
      status: "completed",
    },
    {
      id: "h-book",
      name: "System Design Reading",
      category: "productivity",
      habitType: "good",
      color: "#f59e0b",
      icon: "📖",
      riskScore: 38,
      riskLevel: "moderate",
      status: "pending",
    },
    {
      id: "h-meditate",
      name: "10-min Meditation",
      category: "mindfulness",
      habitType: "good",
      color: "#8b5cf6",
      icon: "🧘",
      riskScore: 12,
      riskLevel: "low",
      status: "completed",
    },
    {
      id: "h-doom",
      name: "No Late-Night Doomscrolling",
      category: "mindfulness",
      habitType: "bad",
      color: "#ef4444",
      icon: "📵",
      riskScore: 64,
      riskLevel: "high",
      status: "avoided",
    },
  ];

  // Generate 120 days (4 months) of realistic check-ins and completion rates
  const totalDays = 120;
  const trends: {
    date: string;
    mood: string;
    energy: number;
    sleep: number;
    completionRate: number;
  }[] = [];

  const heatmapDays: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[] = [];
  const moodCounts: Record<string, number> = {
    happy: 0,
    excited: 0,
    neutral: 0,
    tired: 0,
    stressed: 0,
  };

  let activeDays = 0;
  let perfectDays = 0;

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dow = d.getDay();
    const n = seededNoise(i + 17);

    // Progressive improvement over 4 months: earlier months had more mid-week dips
    const monthProgress = (totalDays - i) / totalDays; // 0 -> 1
    const isDipDay = (dow === 3 || dow === 5) && n < 0.55 - monthProgress * 0.25;

    const sleep = isDipDay
      ? Number((5.3 + n * 0.9).toFixed(1))
      : Number((7.2 + n * 1.1).toFixed(1));
    const energy = isDipDay ? Math.round(3 + n * 2) : Math.round(7 + n * 3);
    const mood = isDipDay
      ? n < 0.5
        ? "tired"
        : "stressed"
      : n > 0.72
      ? "excited"
      : n > 0.25
      ? "happy"
      : "neutral";

    moodCounts[mood] = (moodCounts[mood] || 0) + 1;

    const completedCount = isDipDay
      ? Math.max(1, Math.round(1 + n * 2))
      : Math.min(5, Math.round(3.8 + monthProgress * 1.1 + (n - 0.5)));

    const completionRate = Math.round((completedCount / 5) * 100);
    const level: 0 | 1 | 2 | 3 | 4 =
      completedCount === 0
        ? 0
        : completedCount <= 1
        ? 1
        : completedCount <= 2
        ? 2
        : completedCount <= 4
        ? 3
        : 4;

    if (completedCount > 0) activeDays++;
    if (level === 4) perfectDays++;

    trends.push({ date: dateStr, mood, energy, sleep, completionRate });
    heatmapDays.push({ date: dateStr, count: completedCount, level });
  }

  const last7Days = trends.slice(-7).map((t) => t.date);
  const weekGrid: Record<string, Record<string, string>> = {};
  habits.forEach((h, hIdx) => {
    weekGrid[h.id] = {};
    last7Days.forEach((day, dIdx) => {
      if (dIdx === 6 && h.status === "pending") {
        weekGrid[h.id][day] = "pending";
      } else if (dIdx === 2 && hIdx === 4) {
        weekGrid[h.id][day] = "failed";
      } else if (dIdx === 4 && hIdx === 2) {
        weekGrid[h.id][day] = "skipped";
      } else {
        weekGrid[h.id][day] = h.habitType === "bad" ? "avoided" : "completed";
      }
    });
  });

  const avgSleep = Number(
    (trends.reduce((s, t) => s + t.sleep, 0) / trends.length).toFixed(1)
  );
  const avgEnergy = Number(
    (trends.reduce((s, t) => s + t.energy, 0) / trends.length).toFixed(1)
  );

  return {
    habits,
    checkin: { mood: "happy", energy: 8, sleep: 7.8 },
    streak: 47,
    totalCheckins: totalDays,
    last7Days,
    weekGrid,
    risk: {
      score: 18,
      level: "low",
      gated: false,
      daysNeeded: 0,
      factors: [
        { reason: "7.8h sleep — optimal cognitive & willpower baseline", weight: 0 },
        { reason: "Energy 8/10 — high execution window", weight: 0 },
        { reason: "1 late-night scroll slip on Wednesday (+18% watch)", weight: 18 },
      ],
    },
    predictions: [
      {
        habitId: "h-doom",
        habitName: "No Late-Night Doomscrolling",
        habitIcon: "📵",
        riskScore: 64,
        riskLevel: "high",
        riskFactors: [
          { factor: "Historically slips 58% on high-sprint evenings", impact: 34 },
          { factor: "Post-10pm screen exposure window", impact: 30 },
        ],
        recommendation: "Charge phone outside bedroom after 10:15 PM.",
      },
      {
        habitId: "h-book",
        habitName: "System Design Reading",
        habitIcon: "📖",
        riskScore: 38,
        riskLevel: "moderate",
        riskFactors: [
          { factor: "Evening fatigue after 6 PM", impact: 22 },
          { factor: "1 skipped session in last 7 days", impact: 16 },
        ],
        recommendation: "Read 10 pages right after morning DSA block.",
      },
    ],
    correlations: [
      {
        variableA: "sleep",
        variableB: "habit:Morning 5km Run",
        correlationValue: 0.78,
        sampleSize: 112,
        strengthLabel: "strong",
        insight:
          'On days with 7h+ sleep, you complete "Morning 5km Run" 3.2x more often (r = 0.78, 112 days).',
      },
      {
        variableA: "energy",
        variableB: "habit:DSA & Problem Solving",
        correlationValue: 0.69,
        sampleSize: 118,
        strengthLabel: "strong",
        insight:
          'Higher morning energy strongly predicts "DSA & Problem Solving" completion (r = 0.69, 118 days).',
      },
      {
        variableA: "mood_score",
        variableB: "habit:No Late-Night Doomscrolling",
        correlationValue: -0.54,
        sampleSize: 109,
        strengthLabel: "moderate",
        insight:
          'Stressed mood days correlate with late-night doomscrolling slips (r = -0.54, 109 days).',
      },
    ],
    analytics: {
      totalCheckins: totalDays,
      moodCounts,
      dailyTrends: trends,
      avgEnergy,
      avgSleep,
      sleepVsCompletion: [
        { range: "<6h", avgCompletion: 34, days: 14 },
        { range: "6-7h", avgCompletion: 68, days: 24 },
        { range: "7-8h", avgCompletion: 91, days: 58 },
        { range: "8h+", avgCompletion: 94, days: 24 },
      ],
      habitStats: [
        {
          id: "h-run",
          name: "Morning 5km Run",
          icon: "🏃",
          color: "#10b981",
          habitType: "good",
          totalLogs: 118,
          completionRate: 88,
          failureRate: 12,
        },
        {
          id: "h-dsa",
          name: "DSA & Problem Solving",
          icon: "💻",
          color: "#6366f1",
          habitType: "good",
          totalLogs: 120,
          completionRate: 91,
          failureRate: 9,
        },
        {
          id: "h-meditate",
          name: "10-min Meditation",
          icon: "🧘",
          color: "#8b5cf6",
          habitType: "good",
          totalLogs: 115,
          completionRate: 84,
          failureRate: 16,
        },
        {
          id: "h-book",
          name: "System Design Reading",
          icon: "📖",
          color: "#f59e0b",
          habitType: "good",
          totalLogs: 112,
          completionRate: 76,
          failureRate: 24,
        },
        {
          id: "h-doom",
          name: "No Late-Night Doomscrolling",
          icon: "📵",
          color: "#ef4444",
          habitType: "bad",
          totalLogs: 116,
          completionRate: 71,
          failureRate: 29,
        },
      ],
    },
    failurePatterns: [
      {
        habitId: "h-doom",
        habitName: "No Late-Night Doomscrolling",
        habitIcon: "📵",
        failureRate: 29,
        peakFailureDay: "Wednesday",
        peakFailureDayRate: 56,
        topReasons: [
          { reason: "stress", percentage: 48 },
          { reason: "boredom", percentage: 32 },
          { reason: "craving", percentage: 20 },
        ],
        recommendation: "Enable grayscale mode at 10:00 PM on Wednesdays & Fridays.",
      },
      {
        habitId: "h-book",
        habitName: "System Design Reading",
        habitIcon: "📖",
        failureRate: 24,
        peakFailureDay: "Friday",
        peakFailureDayRate: 44,
        topReasons: [
          { reason: "low_energy", percentage: 52 },
          { reason: "busy", percentage: 33 },
          { reason: "forgot", percentage: 15 },
        ],
        recommendation: "Shift reading from 9 PM to 8:30 AM right after DSA.",
      },
    ],
    swrFallback: {
      [`/api/analytics/heatmap?tz=UTC&year=${year}`]: {
        data: {
          year,
          days: heatmapDays,
          habits: habits.map((h) => ({ id: h.id, name: h.name, color: h.color })),
          stats: {
            totalActive: activeDays,
            perfectDays,
            longestStreak: 47,
            currentStreak: 47,
            totalDays,
            completionRate: Math.round((activeDays / totalDays) * 100),
          },
        },
      },
      "/api/analytics/time-of-day": {
        data: {
          buckets: [
            { bucket: "morning", label: "Morning (5am–12pm)", emoji: "🌅", total: 240, completed: 221, rate: 92 },
            { bucket: "afternoon", label: "Afternoon (12pm–5pm)", emoji: "☀️", total: 68, completed: 53, rate: 78 },
            { bucket: "evening", label: "Evening (5pm–9pm)", emoji: "🌆", total: 112, completed: 84, rate: 75 },
            { bucket: "night", label: "Night (9pm–5am)", emoji: "🌙", total: 116, completed: 54, rate: 47 },
          ],
          bestWindow: { bucket: "morning", label: "Morning (5am–12pm)", emoji: "🌅", total: 240, completed: 221, rate: 92 },
          totalSampled: 536,
        },
      },
      "/api/analytics/habit-stacks?tz=UTC": {
        data: {
          totalDaysAnalyzed: 120,
          stacks: [
            {
              habitA: { id: "h-run", name: "Morning 5km Run", color: "#10b981", emoji: "🏃" },
              habitB: { id: "h-dsa", name: "DSA & Problem Solving", color: "#6366f1", emoji: "💻" },
              coOccurrence: 94,
              coOccurrenceRate: 88,
              lift: 2.34,
              strength: "strong",
              suggestion: "When you do Morning 5km Run, also do DSA & Problem Solving — 88% together.",
            },
            {
              habitA: { id: "h-dsa", name: "DSA & Problem Solving", color: "#6366f1", emoji: "💻" },
              habitB: { id: "h-meditate", name: "10-min Meditation", color: "#8b5cf6", emoji: "🧘" },
              coOccurrence: 81,
              coOccurrenceRate: 76,
              lift: 1.82,
              strength: "moderate",
              suggestion: "Anchor 10-min Meditation right after DSA & Problem Solving.",
            },
          ],
        },
      },
      "/api/analytics/streak-recovery?tz=UTC": {
        data: {
          hasBreaks: true,
          recoveryItems: [
            {
              habitId: "h-book",
              habitName: "System Design Reading",
              habitColor: "#f59e0b",
              lastCompleted: last7Days[5],
              streak: 19,
              bestStreak: 31,
              daysMissed: 1,
              checkedInToday: false,
              missedYesterday: false,
              message: "Your 19-day System Design Reading streak is at risk — check in today to protect it!",
            },
          ],
        },
      },
    },
    weeklyReport: {
      weekRange: `${last7Days[0]} → ${last7Days[6]}`,
      completionRate: 89,
      avgSleep: 7.6,
      avgEnergy: 8.1,
      dominantMood: "happy",
      insights: [
        {
          type: "positive" as const,
          title: "Sleep is your #1 performance lever",
          description: "On 7h+ sleep days over the last 4 months, your habit completion averages 92% vs 34% under 6h.",
        },
        {
          type: "warning" as const,
          title: "Wednesday evening friction",
          description: "56% of late-night doomscrolling slips happen mid-week when energy dips below 5/10.",
        },
        {
          type: "insight" as const,
          title: "Morning stack momentum",
          description: "Completing Morning 5km Run raises DSA & Problem Solving completion probability to 88%.",
        },
      ],
    },
    goals: [
      {
        id: "g-1",
        title: "Sub-22m 5K & 1,000km Year",
        outcomeMetric: "580 / 1,000 km logged",
        progress: 78,
        targetDate: "2027-03-31",
        habits: ["🏃 Morning 5km Run", "🧘 10-min Meditation"],
      },
      {
        id: "g-2",
        title: "Staff Engineer Interview Readiness",
        outcomeMetric: "210 / 250 DSA + 12 DDIA chapters",
        progress: 84,
        targetDate: "2027-02-15",
        habits: ["💻 DSA & Problem Solving", "📖 System Design Reading"],
      },
    ],
  };
}
