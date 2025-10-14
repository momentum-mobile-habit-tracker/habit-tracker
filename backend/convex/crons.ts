import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Check for reminders every 15 minutes
crons.interval(
  "check-reminders",
  { minutes: 15 },
  internal.cronHandlers.checkAndSendReminders
);

// Generate daily analytics at 2 AM UTC
crons.daily(
  "generate-daily-analytics",
  { hourUTC: 2, minuteUTC: 0 },
  internal.cronHandlers.generateDailyAnalytics
);

// Clean up old check-ins weekly (Sunday at 3 AM UTC)
crons.weekly(
  "cleanup-old-data",
  { 
    dayOfWeek: "sunday",
    hourUTC: 3, 
    minuteUTC: 0 
  },
  internal.cronHandlers.cleanupOldData
);

// Generate weekly reports on Monday at 6 AM UTC
crons.weekly(
  "generate-weekly-reports",
  { 
    dayOfWeek: "monday",
    hourUTC: 6, 
    minuteUTC: 0 
  },
  internal.cronHandlers.generateWeeklyReports
);

export default crons;