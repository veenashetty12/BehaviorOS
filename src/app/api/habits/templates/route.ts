import { NextRequest, NextResponse } from "next/server";
import { logError, publicRateLimit } from "@/lib/api-guard";

export const runtime = "nodejs";

interface HabitTemplate {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description: string;
  frequency: "daily" | "weekly";
  targetDays: number[];
  defaultTime?: string;
  category: string;
  tags: string[];
  science: string;
}

interface TemplatePack {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  habits: HabitTemplate[];
}

const TEMPLATE_PACKS: TemplatePack[] = [
  {
    id: "morning-power",
    name: "Morning Power Routine",
    description: "High-performance habits proven to set up your day for success",
    icon: "☀️",
    color: "#f59e0b",
    habits: [
      {
        id: "t-morning-hydration",
        name: "Drink 500ml Water",
        emoji: "💧",
        color: "#3b82f6",
        description: "Rehydrate immediately after waking to kickstart metabolism",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        defaultTime: "07:00",
        category: "health",
        tags: ["hydration", "morning", "energy"],
        science: "Morning hydration boosts cognitive performance by up to 14% (Journal of Nutrition, 2015).",
      },
      {
        id: "t-morning-exercise",
        name: "10-min Movement",
        emoji: "🏃",
        color: "#10b981",
        description: "Light exercise to wake up your body and elevate mood",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        defaultTime: "07:15",
        category: "fitness",
        tags: ["exercise", "morning", "energy"],
        science: "Even 10 minutes of exercise releases BDNF, improving focus for 2–3 hours (Harvard Medical School).",
      },
      {
        id: "t-no-phone-morning",
        name: "No Phone First 30min",
        emoji: "📵",
        color: "#8b5cf6",
        description: "Protect your mind from reactive mode in the first 30 minutes",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        defaultTime: "07:00",
        category: "mindset",
        tags: ["focus", "morning", "dopamine"],
        science: "Delaying phone use reduces cortisol spikes and improves morning mood (Stanford Sleep Lab).",
      },
      {
        id: "t-morning-journal",
        name: "3 Gratitudes",
        emoji: "📓",
        color: "#f97316",
        description: "Write three things you are grateful for each morning",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        defaultTime: "07:30",
        category: "mindset",
        tags: ["gratitude", "journaling", "wellbeing"],
        science: "Gratitude journaling increases long-term well-being by 10% (Emmons & McCullough, 2003).",
      },
    ],
  },
  {
    id: "sleep-optimizer",
    name: "Sleep Optimizer",
    description: "Evidence-backed habits to deepen sleep quality and energy levels",
    icon: "🌙",
    color: "#6366f1",
    habits: [
      {
        id: "t-no-caffeine-pm",
        name: "No Caffeine After 2pm",
        emoji: "☕",
        color: "#92400e",
        description: "Caffeine has a 6-hour half-life — cut it off early to protect sleep",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        category: "sleep",
        tags: ["sleep", "caffeine", "energy"],
        science: "Caffeine taken 6 hours before bed reduces sleep time by 1 hour (Drink & Drug Testing, JCSM 2013).",
      },
      {
        id: "t-screen-off",
        name: "Screens Off 1hr Before Bed",
        emoji: "📱",
        color: "#7c3aed",
        description: "Blue light suppresses melatonin — dim down an hour before sleep",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        defaultTime: "21:00",
        category: "sleep",
        tags: ["sleep", "blue light", "melatonin"],
        science: "Blue light exposure delays melatonin onset by 3 hours (Harvard Health, 2020).",
      },
      {
        id: "t-sleep-time",
        name: "In Bed by 10:30pm",
        emoji: "🛏️",
        color: "#1d4ed8",
        description: "Consistent bedtime anchors your circadian rhythm",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        defaultTime: "22:30",
        category: "sleep",
        tags: ["sleep", "circadian", "consistency"],
        science: "Irregular sleep timing is linked to 2× higher risk of metabolic disease (Cell Press, 2019).",
      },
    ],
  },
  {
    id: "deep-work",
    name: "Deep Work Protocol",
    description: "Build focused, distraction-free work sessions like the pros",
    icon: "🧠",
    color: "#059669",
    habits: [
      {
        id: "t-deep-work-block",
        name: "90-min Deep Work Block",
        emoji: "🧠",
        color: "#059669",
        description: "One uninterrupted 90-min focus session on your most important work",
        frequency: "daily",
        targetDays: [1, 2, 3, 4, 5],
        defaultTime: "09:00",
        category: "productivity",
        tags: ["focus", "deep work", "productivity"],
        science: "90-minute ultradian cycles match peak cognitive performance windows (Kleitman, 1963; Huberman Lab).",
      },
      {
        id: "t-mit",
        name: "Identify 1 MIT",
        emoji: "🎯",
        color: "#dc2626",
        description: "Before starting work, identify your single Most Important Task",
        frequency: "daily",
        targetDays: [1, 2, 3, 4, 5],
        defaultTime: "08:30",
        category: "productivity",
        tags: ["planning", "priority", "focus"],
        science: "Task prioritization reduces decision fatigue and improves task completion by 23% (APA, 2011).",
      },
      {
        id: "t-no-meetings-morning",
        name: "No Meetings Before Noon",
        emoji: "🚫",
        color: "#6b7280",
        description: "Protect peak morning brainpower for creative and analytical work",
        frequency: "weekly",
        targetDays: [1, 2, 3, 4, 5],
        category: "productivity",
        tags: ["focus", "meetings", "deep work"],
        science: "Maker schedules require 4-hour blocks; meetings fragment flow state (Paul Graham, 2009).",
      },
    ],
  },
  {
    id: "fitness-foundation",
    name: "Fitness Foundation",
    description: "Start your fitness journey with sustainable, science-backed habits",
    icon: "💪",
    color: "#ef4444",
    habits: [
      {
        id: "t-steps",
        name: "8,000 Steps",
        emoji: "👟",
        color: "#16a34a",
        description: "Walk at least 8,000 steps throughout the day",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        category: "fitness",
        tags: ["walking", "cardio", "longevity"],
        science: "8,000 steps/day reduces all-cause mortality by 51% vs 4,000 steps (JAMA, 2021).",
      },
      {
        id: "t-strength",
        name: "Strength Training",
        emoji: "🏋️",
        color: "#dc2626",
        description: "30+ minutes of resistance training",
        frequency: "weekly",
        targetDays: [1, 3, 5],
        defaultTime: "17:00",
        category: "fitness",
        tags: ["strength", "muscle", "metabolism"],
        science: "2–3x/week strength training maintains muscle mass and boosts resting metabolism (NSCA, 2020).",
      },
      {
        id: "t-protein",
        name: "Hit Protein Goal",
        emoji: "🥩",
        color: "#b45309",
        description: "Eat 1g protein per pound of bodyweight for muscle retention",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        category: "nutrition",
        tags: ["protein", "muscle", "nutrition"],
        science: "High-protein diet (1g/lb) preserves lean mass during fat loss (American Journal of Clinical Nutrition).",
      },
    ],
  },
  {
    id: "mindfulness",
    name: "Mindfulness & Mental Health",
    description: "Research-backed habits for stress resilience and emotional wellbeing",
    icon: "🧘",
    color: "#7c3aed",
    habits: [
      {
        id: "t-meditation",
        name: "10-min Meditation",
        emoji: "🧘",
        color: "#7c3aed",
        description: "Guided or silent meditation to train attention and reduce stress",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        defaultTime: "07:00",
        category: "mindfulness",
        tags: ["meditation", "stress", "focus"],
        science: "8 weeks of mindfulness meditation reduces amygdala gray matter density (Harvard Neuroscience, 2011).",
      },
      {
        id: "t-no-alcohol",
        name: "Alcohol-Free Day",
        emoji: "🚫",
        color: "#6b7280",
        description: "Track and celebrate alcohol-free days for mental clarity",
        frequency: "weekly",
        targetDays: [1, 2, 3, 4, 5],
        category: "mindfulness",
        tags: ["alcohol", "clarity", "sleep"],
        science: "Even 1 drink disrupts REM sleep by up to 24% (Alcoholism: Clinical and Experimental Research, 2015).",
      },
      {
        id: "t-nature",
        name: "Time in Nature",
        emoji: "🌿",
        color: "#10b981",
        description: "20+ minutes outdoors in natural environment",
        frequency: "daily",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        defaultTime: "12:00",
        category: "mindfulness",
        tags: ["nature", "stress", "wellbeing"],
        science: "20 min in nature lowers cortisol levels significantly more than urban walking (Frontiers in Psychology, 2019).",
      },
    ],
  },
];

export async function GET(req: NextRequest) {
  const limited = await publicRateLimit(req);
  if (limited) return limited;
  try {
    const category = req.nextUrl.searchParams.get("category");
    const packId = req.nextUrl.searchParams.get("pack");

    let packs = TEMPLATE_PACKS;
    if (packId) {
      packs = packs.filter((p) => p.id === packId);
    }
    if (category) {
      packs = packs
        .map((pack) => ({
          ...pack,
          habits: pack.habits.filter((h) => h.category === category || h.tags.includes(category)),
        }))
        .filter((p) => p.habits.length > 0);
    }

    return NextResponse.json({ data: { packs, total: packs.length } });
  } catch (err) {
    logError("habit-templates GET", err);
    return NextResponse.json({ error: "Failed to fetch templates" }, { status: 500 });
  }
}
