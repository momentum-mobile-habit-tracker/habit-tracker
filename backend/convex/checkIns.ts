import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";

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
    date: v.string()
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
    status: v.string(),
    notes: v.optional(v.string()),
    mood: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingCheckIn = await ctx.db
      .query("checkIns")
      .withIndex("by_habit_date", (q) => 
        q.eq("habitId", args.habitId).eq("date", args.date)
      )
      .first();

    let checkInId;
    if (existingCheckIn) {
      await ctx.db.patch(existingCheckIn._id, {
        status: args.status,
        completedAt: args.status === "completed" ? Date.now() : undefined,
        notes: args.notes,
        mood: args.mood,
      });
      checkInId = existingCheckIn._id;
    } else {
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

    await ctx.scheduler.runAfter(0, internal.streaks.updateStreak, {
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