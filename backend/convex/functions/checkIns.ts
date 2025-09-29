import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

/**
 * Check-ins and Streak Management
 * Following Convex patterns with Week 22 learnings
 */

export const getCheckInsByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("checkIns")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const getCheckInsByDate = query({
  args: { 
    userId: v.id("users"),
    date: v.string() // YYYY-MM-DD format
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("checkIns")
      .withIndex("by_user_date", (q) => 
        q.eq("userId", args.userId).eq("date", args.date)
      )
      .collect();
  },
});

export const getTodayCheckIns = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const today = new Date().toISOString().split('T')[0];
    return await ctx.db
      .query("checkIns")
      .withIndex("by_user_date", (q) => 
        q.eq("userId", args.userId).eq("date", today)
      )
      .collect();
  },
});

export const logCheckIn = mutation({
  args: {
    habitId: v.id("habits"),
    userId: v.id("users"),
    date: v.string(),
    status: v.string(), // "completed", "skipped", "late"
    notes: v.optional(v.string()),
    mood: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if check-in already exists
    const existingCheckIn = await ctx.db
      .query("checkIns")
      .withIndex("by_habit_date", (q) => 
        q.eq("habitId", args.habitId).eq("date", args.date)
      )
      .first();

    let checkInId;
    if (existingCheckIn) {
      // Update existing check-in
      checkInId = await ctx.db.patch(existingCheckIn._id, {
        status: args.status,
        completedAt: args.status === "completed" ? Date.now() : undefined,
        notes: args.notes,
        mood: args.mood,
      });
    } else {
      // Create new check-in
      checkInId = await ctx.db.insert("checkIns", {
        habitId: args.habitId,
        userId: args.userId,
        date: args.date,
        status: args.status,
        completedAt: args.status === "completed" ? Date.now() : undefined,
        notes: args.notes,
        mood: args.mood,
        createdAt: Date.now(),
      });
    }

    // Update streak after check-in
    await ctx.runMutation("streaks:updateStreak", {
      habitId: args.habitId,
      userId: args.userId,
      status: args.status,
      date: args.date,
    });

    return checkInId;
  },
});

export const getCheckInHistory = query({
  args: {
    habitId: v.id("habits"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 30;
    return await ctx.db
      .query("checkIns")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .order("desc")
      .take(limit);
  },
});

export const getCheckInsByStatus = query({
  args: {
    userId: v.id("users"),
    status: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;
    return await ctx.db
      .query("checkIns")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .order("desc")
      .take(limit);
  },
});