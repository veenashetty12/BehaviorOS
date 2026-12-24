import OpenAI from "openai";
import { AI_COACHING_ENABLED } from "@/lib/plan";

export interface WeeklyReportData {
  userName: string;
  weekOf: string;
  avgSleep: number | null;
  avgEnergy: number | null;
  dominantMood: string | null;
  overallCompletion: number; // 0-100
  bestHabit: { name: string; rate: number } | null;
  worstHabit: { name: string; rate: number; topReason?: string | null } | null;
  correlations: Array<{ factor: string; correlation: number; insight: string }>;
  failurePatterns: Array<{ reason: string; count: number }>;
}

let _client: OpenAI | null = null;
function getClient() {
  if (!_client) _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return _client;
}

export async function generateWeeklyCoachingReport(data: WeeklyReportData): Promise<string> {
  if (!AI_COACHING_ENABLED || !process.env.OPENAI_API_KEY) {
    return "";
  }
  const client = getClient();

  const contextLines: string[] = [
    `User: ${data.userName}`,
    `Week of: ${data.weekOf}`,
    `Overall habit completion: ${data.overallCompletion}%`,
  ];
  if (data.avgSleep != null) contextLines.push(`Average sleep: ${data.avgSleep.toFixed(1)} hrs`);
  if (data.avgEnergy != null) contextLines.push(`Average energy: ${data.avgEnergy.toFixed(1)}/10`);
  if (data.dominantMood) contextLines.push(`Dominant mood: ${data.dominantMood}`);
  if (data.bestHabit) contextLines.push(`Best habit: "${data.bestHabit.name}" at ${data.bestHabit.rate}%`);
  if (data.worstHabit) {
    contextLines.push(`Worst habit: "${data.worstHabit.name}" at ${data.worstHabit.rate}%`);
    if (data.worstHabit.topReason) contextLines.push(`Top failure reason: ${data.worstHabit.topReason}`);
  }
  if (data.correlations.length > 0) {
    contextLines.push("Key correlations:");
    data.correlations.slice(0, 3).forEach((c) => contextLines.push(`  - ${c.insight}`));
  }
  if (data.failurePatterns.length > 0) {
    contextLines.push("Failure patterns:");
    data.failurePatterns.slice(0, 2).forEach((p) => contextLines.push(`  - ${p.reason} (${p.count}x)`));
  }

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 400,
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content: `You are a data-driven behavioral coach. Analyze the user's weekly habit data and provide:
1. ONE root cause insight (the single most important pattern you see)
2. ONE specific experiment to try next week (concrete, measurable, small)

Rules:
- No platitudes ("great job!", "keep it up!")
- Reference specific numbers from the data
- Be direct and specific — treat the user as an intelligent adult
- Max 3 short paragraphs
- Markdown formatting allowed`,
      },
      {
        role: "user",
        content: contextLines.join("\n"),
      },
    ],
  });

  return response.choices[0]?.message?.content ?? "";
}
