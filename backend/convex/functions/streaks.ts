import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

/**
 * Streak Management with Convex patterns
 * Real-time streak updates and calculations
 */

export const getStreaksByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("streaks")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const getStreakByHabit = query({
  args: { habitId: v.id("habits") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("streaks")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .first();
  },
});

export const updateStreak = mutation({
  args: {
    habitId: v.id("habits"),
    userId: v.id("users"),
    status: v.string(),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    let streak = await ctx.db
      .query("streaks")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .first();

    if (!streak) {
      // Create new streak record
      streak = await ctx.db.insert("streaks", {
        habitId: args.habitId,
        userId: args.userId,
        currentStreak: 0,
        longestStreak: 0,
        milestones: [],
        updatedAt: Date.now(),
      });
    }

    const today = new Date(args.date);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newCurrentStreak = streak.currentStreak;
    let newLongestStreak = streak.longestStreak;
    let newMilestones = [...streak.milestones];

    if (args.status === "completed") {
      // Check if this continues the streak
      if (streak.lastCheckInDate === yesterdayStr || streak.lastCheckInDate === args.date) {
        newCurrentStreak = streak.currentStreak + 1;
      } else {
        newCurrentStreak = 1; // Start new streak
      }
      
      newLongestStreak = Math.max(newLongestStreak, newCurrentStreak);

      // Check for milestones
      const milestoneDays = [7, 14, 30, 60, 90, 180, 365];
      for (const days of milestoneDays) {
        if (newCurrentStreak === days && !newMilestones.some(m => m.days === days)) {
          newMilestones.push({
            days,
            achievedAt: Date.now(),
            type: days <= 30 ? "week" : days <= 90 ? "month" : "custom",
          });
        }
      }
    } else if (args.status === "skipped" || args.status === "late") {
      // Streak is broken
      newCurrentStreak = 0;
    }

    return await ctx.db.patch(streak._id, {
      currentStreak: newCurrentStreak,
      longestStreak: newLongestStreak,
      lastCheckInDate: args.date,
      streakStartDate: newCurrentStreak === 1 ? args.date : streak.streakStartDate,
      milestones: newMilestones,
      updatedAt: Date.now(),
    });
  },
});

export const getTopStreaks = query({
  args: { 
    userId: v.id("users"),
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 5;
    const streaks = await ctx.db
      .query("streaks")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    return streaks
      .sort((a, b) => b.currentStreak - a.currentStreak)
      .slice(0, limit);
  },
});

export const getStreakMilestones = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const streaks = await ctx.db
      .query("streaks")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const allMilestones = streaks.flatMap(streak => 
      streak.milestones.map(milestone => ({
        ...milestone,
        habitId: streak.habitId,
      }))
    );

    return allMilestones.sort((a, b) => b.achievedAt - a.achievedAt);
  },
});

export const resetStreak = mutation({
  args: { habitId: v.id("habits") },
  handler: async (ctx, args) => {
    const streak = await ctx.db
      .query("streaks")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .first();

    if (streak) {
      return await ctx.db.patch(streak._id, {
        currentStreak: 0,
        lastCheckInDate: undefined,
        streakStartDate: undefined,
        updatedAt: Date.now(),
      });
    }
  },
});