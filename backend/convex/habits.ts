import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Habit Management Functions
 * Following Week 22 Task Management patterns
 */

export const getHabitsByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const getActiveHabitsByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("habits")
      .withIndex("by_user_active", (q) => 
        q.eq("userId", args.userId).eq("isActive", true)
      )
      .order("desc")
      .collect();
  },
});

export const getHabitsByCategory = query({
  args: { 
    userId: v.id("users"),
    category: v.string()
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("habits")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .collect();
  },
});

export const createHabit = mutation({
  args: {
    userId: v.id("users"),
    title: v.string(),
    description: v.optional(v.string()),
    category: v.string(),
    frequency: v.string(),
    frequencyValue: v.number(),
    reminderTimes: v.array(v.string()),
    metadata: v.optional(v.object({
      color: v.string(),
      icon: v.string(),
      tags: v.array(v.string()),
      duration: v.optional(v.number()), // ✅ Added duration field
    })),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("habits", {
      userId: args.userId,
      title: args.title,
      description: args.description,
      category: args.category,
      frequency: args.frequency,
      frequencyValue: args.frequencyValue,
      reminderTimes: args.reminderTimes,
      isActive: true,
      metadata: args.metadata || {
        color: "#3B82F6",
        icon: "📝",
        tags: [],
      },
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateHabit = mutation({
  args: {
    habitId: v.id("habits"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    frequency: v.optional(v.string()),
    frequencyValue: v.optional(v.number()),
    reminderTimes: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
    metadata: v.optional(v.object({
      color: v.string(),
      icon: v.string(),
      tags: v.array(v.string()),
      duration: v.optional(v.number()), // ✅ Added duration field
    })),
  },
  handler: async (ctx, args) => {
    const { habitId, ...updates } = args;
    return await ctx.db.patch(habitId, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

export const archiveHabit = mutation({
  args: { habitId: v.id("habits") },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.habitId, {
      isActive: false,
      updatedAt: Date.now(),
    });
  },
});

export const deleteHabit = mutation({
  args: { habitId: v.id("habits") },
  handler: async (ctx, args) => {
    // Delete related data
    const checkIns = await ctx.db
      .query("checkIns")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .collect();

    for (const checkIn of checkIns) {
      await ctx.db.delete(checkIn._id);
    }

    const streaks = await ctx.db
      .query("streaks")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .collect();

    for (const streak of streaks) {
      await ctx.db.delete(streak._id);
    }

    const reminders = await ctx.db
      .query("reminders")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .collect();

    for (const reminder of reminders) {
      await ctx.db.delete(reminder._id);
    }

    return await ctx.db.delete(args.habitId);
  },
});

export const getHabit = query({
  args: { habitId: v.id("habits") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.habitId);
  },
});

export const getHabitCategories = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const habits = await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const categories = [...new Set(habits.map(h => h.category))];
    return categories;
  },
});