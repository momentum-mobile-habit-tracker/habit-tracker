import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * User Management Functions
 * Handles user CRUD operations and push token management
 */

export const getUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});

export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
  },
});

export const createUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    passwordHash: v.string(),
    timezone: v.string(),
    preferences: v.optional(v.object({
      theme: v.string(),
      notifications: v.boolean(),
      language: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      passwordHash: args.passwordHash,
      timezone: args.timezone,
      preferences: args.preferences || {
        theme: "light",
        notifications: true,
        language: "en",
      },
      pushTokens: [],
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateUser = mutation({
  args: {
    userId: v.id("users"),
    name: v.optional(v.string()),
    avatar: v.optional(v.string()),
    timezone: v.optional(v.string()),
    preferences: v.optional(v.object({
      theme: v.string(),
      notifications: v.boolean(),
      language: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    const { userId, ...updates } = args;
    return await ctx.db.patch(userId, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

export const addPushToken = mutation({
  args: {
    userId: v.id("users"),
    pushToken: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    const currentTokens = user.pushTokens || [];
    
    // Avoid duplicate tokens
    if (currentTokens.includes(args.pushToken)) {
      return user;
    }

    const updatedTokens = [...currentTokens, args.pushToken];
    
    return await ctx.db.patch(args.userId, {
      pushTokens: updatedTokens,
      updatedAt: Date.now(),
    });
  },
});

export const removePushToken = mutation({
  args: {
    userId: v.id("users"),
    pushToken: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    const currentTokens = user.pushTokens || [];
    const updatedTokens = currentTokens.filter(token => token !== args.pushToken);
    
    return await ctx.db.patch(args.userId, {
      pushTokens: updatedTokens,
      updatedAt: Date.now(),
    });
  },
});

export const updateLastLogin = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.userId, {
      lastLoginAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const deleteUser = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    // Delete related data
    const habits = await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    for (const habit of habits) {
      await ctx.db.delete(habit._id);
    }

    const checkIns = await ctx.db
      .query("checkIns")
      .withIndex("by_user_date", (q) => q.eq("userId", args.userId))
      .collect();

    for (const checkIn of checkIns) {
      await ctx.db.delete(checkIn._id);
    }

    const reminders = await ctx.db
      .query("reminders")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    for (const reminder of reminders) {
      await ctx.db.delete(reminder._id);
    }

    const streaks = await ctx.db
      .query("streaks")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    for (const streak of streaks) {
      await ctx.db.delete(streak._id);
    }

    const analytics = await ctx.db
      .query("analytics")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    for (const analyticsEntry of analytics) {
      await ctx.db.delete(analyticsEntry._id);
    }

    const achievements = await ctx.db
      .query("achievements")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    for (const achievement of achievements) {
      await ctx.db.delete(achievement._id);
    }

    const weeklyReports = await ctx.db
      .query("weeklyReports")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    for (const report of weeklyReports) {
      await ctx.db.delete(report._id);
    }

    return await ctx.db.delete(args.userId);
  },
});
