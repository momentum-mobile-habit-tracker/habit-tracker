import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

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
    time: v.string(),
    daysOfWeek: v.array(v.number()),
    quietHoursStart: v.optional(v.string()),
    quietHoursEnd: v.optional(v.string()),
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
    time: v.string(),
    dayOfWeek: v.number(),
  },
  handler: async (ctx, args) => {
    const allReminders = await ctx.db
      .query("reminders")
      .withIndex("by_time", (q) => q.eq("time", args.time))
      .filter((q) => q.eq(q.field("isEnabled"), true))
      .collect();

    return allReminders.filter(reminder => 
      reminder.daysOfWeek.includes(args.dayOfWeek)
    );
  },
});

export const getReminder = query({
  args: { reminderId: v.id("reminders") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.reminderId);
  },
});