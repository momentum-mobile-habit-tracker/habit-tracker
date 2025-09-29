import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

// ⏰ Reminders and Notifications

export const getRemindersByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reminders")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const getRemindersByHabit = query({
  args: { habitId: v.id("habits") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reminders")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .collect();
  },
});

export const createReminder = mutation({
  args: {
    userId: v.id("users"),
    habitId: v.id("habits"),
    time: v.string(), // "09:00"
    daysOfWeek: v.array(v.number()), // [1,2,3,4,5] for weekdays
    quietHoursStart: v.optional(v.string()), // "22:00"
    quietHoursEnd: v.optional(v.string()), // "07:00"
    snoozeMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("reminders", {
      userId: args.userId,
      habitId: args.habitId,
      time: args.time,
      daysOfWeek: args.daysOfWeek,
      isEnabled: true,
      quietHoursStart: args.quietHoursStart,
      quietHoursEnd: args.quietHoursEnd,
      snoozeMinutes: args.snoozeMinutes || 15,
      createdAt: Date.now(),
    });
  },
});

export const updateReminder = mutation({
  args: {
    reminderId: v.id("reminders"),
    time: v.optional(v.string()),
    daysOfWeek: v.optional(v.array(v.number())),
    isEnabled: v.optional(v.boolean()),
    quietHoursStart: v.optional(v.string()),
    quietHoursEnd: v.optional(v.string()),
    snoozeMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { reminderId, ...updates } = args;
    return await ctx.db.patch(reminderId, updates);
  },
});

export const deleteReminder = mutation({
  args: { reminderId: v.id("reminders") },
  handler: async (ctx, args) => {
    return await ctx.db.delete(args.reminderId);
  },
});

export const getActiveReminders = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reminders")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("isEnabled"), true))
      .collect();
  },
});

export const getRemindersForTime = query({
  args: {
    time: v.string(), // "09:00"
    dayOfWeek: v.number(), // 0-6 (Sunday-Saturday)
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reminders")
      .filter((q) => 
        q.and(
          q.eq(q.field("time"), args.time),
          q.eq(q.field("isEnabled"), true),
          q.eq(q.field("daysOfWeek"), args.dayOfWeek)
        )
      )
      .collect();
  },
});
