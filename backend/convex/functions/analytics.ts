import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

// 📊 Progress Analytics Functions

export const getWeeklyReport = query({
  args: {
    userId: v.id("users"),
    weekStart: v.string(), // YYYY-MM-DD
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("weeklyReports")
      .withIndex("by_user_week", (q) => 
        q.eq("userId", args.userId).eq("weekStart", args.weekStart)
      )
      .first();
  },
});

export const generateWeeklyReport = mutation({
  args: {
    userId: v.id("users"),
    weekStart: v.string(),
    weekEnd: v.string(),
  },
  handler: async (ctx, args) => {
    // Get all active habits for the user
    const habits = await ctx.db
      .query("habits")
      .withIndex("by_user_active", (q) => 
        q.eq("userId", args.userId).eq("isActive", true)
      )
      .collect();

    // Get all check-ins for the week
    const checkIns = await ctx.db
      .query("checkIns")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .collect();

    const weekCheckIns = checkIns.filter(checkIn => 
      checkIn.date >= args.weekStart && checkIn.date <= args.weekEnd
    );

    // Calculate metrics
    const totalHabits = habits.length;
    const completedHabits = weekCheckIns.filter(ci => ci.status === "completed").length;
    const successRate = totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0;

    // Find best time of day (most common completion time)
    const completionTimes = weekCheckIns
      .filter(ci => ci.status === "completed" && ci.completedAt)
      .map(ci => new Date(ci.completedAt!).getHours())
      .reduce((acc, hour) => {
        acc[hour] = (acc[hour] || 0) + 1;
        return acc;
      }, {} as Record<number, number>);

    const bestTimeOfDay = Object.keys(completionTimes).length > 0 
      ? Object.keys(completionTimes).reduce((a, b) => 
          completionTimes[parseInt(a)] > completionTimes[parseInt(b)] ? a : b
        )
      : undefined;

    // Get streak data
    const streaks = await ctx.db
      .query("streaks")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const totalStreaks = streaks.reduce((sum, streak) => sum + streak.currentStreak, 0);
    const newStreaks = streaks.filter(streak => 
      streak.streakStartDate && streak.streakStartDate >= args.weekStart
    ).length;

    // Create or update weekly report
    const existingReport = await ctx.db
      .query("weeklyReports")
      .withIndex("by_user_week", (q) => 
        q.eq("userId", args.userId).eq("weekStart", args.weekStart)
      )
      .first();

    const reportData = {
      userId: args.userId,
      weekStart: args.weekStart,
      weekEnd: args.weekEnd,
      totalHabits,
      completedHabits,
      successRate: Math.round(successRate * 100) / 100,
      bestTimeOfDay: bestTimeOfDay ? `${bestTimeOfDay}:00` : undefined,
      totalStreaks,
      newStreaks,
      createdAt: Date.now(),
    };

    if (existingReport) {
      return await ctx.db.patch(existingReport._id, reportData);
    } else {
      return await ctx.db.insert("weeklyReports", reportData);
    }
  },
});

export const getProgressStats = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const habits = await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const checkIns = await ctx.db
      .query("checkIns")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .collect();

    const streaks = await ctx.db
      .query("streaks")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Calculate 30-day stats
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

    const recentCheckIns = checkIns.filter(ci => ci.date >= thirtyDaysAgoStr);
    const completedCount = recentCheckIns.filter(ci => ci.status === "completed").length;
    const totalPossible = habits.filter(h => h.isActive).length * 30; // Assuming daily habits
    const successRate = totalPossible > 0 ? (completedCount / totalPossible) * 100 : 0;

    return {
      totalHabits: habits.length,
      activeHabits: habits.filter(h => h.isActive).length,
      totalCheckIns: checkIns.length,
      completedCheckIns: checkIns.filter(ci => ci.status === "completed").length,
      currentStreaks: streaks.reduce((sum, s) => sum + s.currentStreak, 0),
      longestStreak: Math.max(...streaks.map(s => s.longestStreak), 0),
      thirtyDaySuccessRate: Math.round(successRate * 100) / 100,
    };
  },
});
