import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  
  
  // 🔐 User Management
  users: defineTable({
    email: v.string(),
    name: v.string(),
    passwordHash: v.string(),
    avatar: v.optional(v.string()),
    timezone: v.string(),
    preferences: v.optional(v.object({
      theme: v.string(),
      notifications: v.boolean(),
      language: v.string(),
    })),
    pushTokens: v.optional(v.array(v.string())),
    createdAt: v.number(),
    updatedAt: v.number(),
    lastLoginAt: v.optional(v.number()),
  }).index("by_email", ["email"]),

  // ➕ Habits
  habits: defineTable({
    userId: v.id("users"),
    title: v.string(),
    description: v.optional(v.string()),
    category: v.string(),
    frequency: v.string(),
    frequencyValue: v.number(),
    reminderTimes: v.array(v.string()),
    isActive: v.boolean(),
    metadata: v.optional(v.object({
      color: v.string(),
      icon: v.string(),
      tags: v.array(v.string()),
      duration: v.optional(v.number()),
    })),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_user_active", ["userId", "isActive"])
    .index("by_category", ["category"]),

  // 🔥 Check-ins
  checkIns: defineTable({
    habitId: v.id("habits"),
    userId: v.id("users"),
    date: v.string(),
    status: v.string(),
    completedAt: v.optional(v.number()),
    notes: v.optional(v.string()),
    mood: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_habit", ["habitId"])
    .index("by_user_date", ["userId", "date"])
    .index("by_habit_date", ["habitId", "date"])
    .index("by_status", ["status"]),

  // 📊 Streaks
  streaks: defineTable({
    habitId: v.id("habits"),
    userId: v.id("users"),
    currentStreak: v.number(),
    longestStreak: v.number(),
    lastCheckInDate: v.optional(v.string()),
    streakStartDate: v.optional(v.string()),
    milestones: v.array(v.object({
      days: v.number(),
      achievedAt: v.number(),
      type: v.string(),
    })),
    updatedAt: v.number(),
  }).index("by_habit", ["habitId"])
    .index("by_user", ["userId"])
    .index("by_current_streak", ["currentStreak"]),

  // ⏰ Reminders
  reminders: defineTable({
    userId: v.id("users"),
    habitId: v.id("habits"),
    time: v.string(),
    daysOfWeek: v.array(v.number()),
    isEnabled: v.boolean(),
    quietHoursStart: v.optional(v.string()),
    quietHoursEnd: v.optional(v.string()),
    snoozeMinutes: v.number(),
    createdAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_habit", ["habitId"])
    .index("by_time", ["time"]),

  // 📈 Weekly Reports
  weeklyReports: defineTable({
    userId: v.id("users"),
    weekStart: v.string(),
    weekEnd: v.string(),
    totalHabits: v.number(),
    completedHabits: v.number(),
    successRate: v.number(),
    bestTimeOfDay: v.optional(v.string()),
    totalStreaks: v.number(),
    newStreaks: v.number(),
    createdAt: v.number(),
  }).index("by_user_week", ["userId", "weekStart"])
    .index("by_user", ["userId"]),

  // 📈 Analytics
  analytics: defineTable({
    userId: v.id("users"),
    type: v.string(),
    period: v.string(),
    data: v.object({
      totalHabits: v.number(),
      completedHabits: v.number(),
      successRate: v.number(),
      totalStreaks: v.number(),
      bestTimeOfDay: v.optional(v.string()),
      insights: v.array(v.string()),
      achievements: v.array(v.string()),
    }),
    createdAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_type", ["type"])
    .index("by_period", ["period"]),

  // 🏆 Achievements
  achievements: defineTable({
    userId: v.id("users"),
    type: v.string(),
    title: v.string(),
    description: v.string(),
    icon: v.string(),
    unlockedAt: v.number(),
    habitId: v.optional(v.id("habits")),
    metadata: v.optional(v.object({
      streakDays: v.number(),
      completionRate: v.number(),
      totalDays: v.number(),
    })),
  }).index("by_user", ["userId"])
    .index("by_type", ["type"])
    .index("by_habit", ["habitId"]),
});