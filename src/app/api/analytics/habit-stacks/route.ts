import { NextRequest, NextResponse } from "next/server";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

/** Returns habit pairs that are frequently completed on the same day */
export async function GET(_req: NextRequest) {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const lookback = 60;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - lookback);

    const [habits, logs] = await Promise.all([
      prisma.habit.findMany({
        where: { userId, isArchived: false },
        select: {
          id: true,
          name: true,
          color: true,
          emoji: true,
        },
      }),
      prisma.habitLog.findMany({
        where: { userId, status: "completed", date: { gte: cutoff } },
        select: { habitId: true, date: true },
      }),
    ]);

    if (habits.length < 2) {
      return NextResponse.json({
        data: { stacks: [], message: "Add more habits to discover stacking opportunities." },
      });
    }

    // Build date → Set<habitId> map
    const dateHabits = new Map<string, Set<string>>();
    for (const log of logs) {
      const dateStr = new Date(log.date).toISOString().split("T")[0];
      if (!dateHabits.has(dateStr)) dateHabits.set(dateStr, new Set());
      dateHabits.get(dateStr)!.add(log.habitId);
    }

    const totalDays = dateHabits.size;
    if (totalDays < 7) {
      return NextResponse.json({
        data: {
          stacks: [],
          message: "Keep checking in — habit stacking insights appear after 7 days of data.",
        },
      });
    }

    // Count co-occurrences for all pairs
    const pairCounts = new Map<string, number>();
    const habitACounts = new Map<string, number>();

    for (const completedSet of dateHabits.values()) {
      const ids = [...completedSet];
      for (const id of ids) {
        habitACounts.set(id, (habitACounts.get(id) ?? 0) + 1);
      }
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const key = [ids[i], ids[j]].sort().join("|");
          pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
        }
      }
    }

    type HabitEntry = (typeof habits)[number];
    const habitMap = new Map<string, HabitEntry>(habits.map((h) => [h.id, h]));

    type StackItem = {
      habitA: { id: string; name: string; color: string; emoji: string | null };
      habitB: { id: string; name: string; color: string; emoji: string | null };
      coOccurrence: number;
      coOccurrenceRate: number;
      lift: number;
      strength: "strong" | "moderate" | "emerging";
      suggestion: string;
    };

    const stacks: StackItem[] = [];

    for (const [key, count] of pairCounts.entries()) {
      if (count < 3) continue;

      const [idA, idB] = key.split("|");
      const hA = habitMap.get(idA);
      const hB = habitMap.get(idB);
      if (!hA || !hB) continue;

      const countA = habitACounts.get(idA) ?? 1;
      const countB = habitACounts.get(idB) ?? 1;
      const pA = countA / totalDays;
      const pB = countB / totalDays;
      const pAB = count / totalDays;
      const lift = pAB / (pA * pB);
      if (lift < 1.1) continue;

      const coOccurrenceRate = Math.round(pAB * 100);
      let strength: StackItem["strength"];
      if (lift >= 2 && coOccurrenceRate >= 50) strength = "strong";
      else if (lift >= 1.5 || coOccurrenceRate >= 30) strength = "moderate";
      else strength = "emerging";

      stacks.push({
        habitA: { id: hA.id, name: hA.name, color: hA.color, emoji: hA.emoji ?? null },
        habitB: { id: hB.id, name: hB.name, color: hB.color, emoji: hB.emoji ?? null },
        coOccurrence: count,
        coOccurrenceRate,
        lift: Math.round(lift * 100) / 100,
        strength,
        suggestion: `When you do ${hA.name}, also do ${hB.name} — you complete them together ${coOccurrenceRate}% of the time.`,
      });
    }

    stacks.sort((a, b) => b.lift - a.lift);

    return NextResponse.json({
      data: { stacks: stacks.slice(0, 5), totalDaysAnalyzed: totalDays },
    });
  } catch (err) {
    logError("habit-stacks GET", err);
    return NextResponse.json({ error: "Failed to compute habit stacks" }, { status: 500 });
  }
}
