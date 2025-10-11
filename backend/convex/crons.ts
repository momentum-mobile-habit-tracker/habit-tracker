import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

/**
 * Scheduled Jobs for Habit Tracker
 * Handles recurring tasks like reminder checks and analytics
 */

const crons = cronJobs();

// Check for reminders every minute
crons.interval(
  "check reminders",
  { minutes: 1 },
  internal.cronHandlers.checkAndSendReminders
);

// Generate daily analytics at 2 AM
crons.daily(
  "generate daily analytics",
  { hourUTC: 2, minuteUTC: 0 },
  internal.cronHandlers.generateDailyAnalytics
);

// Clean up old check-ins weekly (Sunday at 3 AM)
crons.weekly(
  "cleanup old data",
  { dayOfWeek: 0, hourUTC: 3, minuteUTC: 0 },
  internal.cronHandlers.cleanupOldData
);

// Generate weekly reports on Monday at 6 AM
crons.weekly(
  "generate weekly reports",
  { dayOfWeek: 1, hourUTC: 6, minuteUTC: 0 },
  internal.cronHandlers.generateWeeklyReports
);

export default crons;
