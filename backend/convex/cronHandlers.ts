import { v } from "convex/values";
import { internalAction } from "./_generated/server";

/**
 * Internal Cron Job Handlers
 * These functions are called by the cron scheduler
 */

/**
 * Check for reminders that should be sent now
 */
export const checkAndSendReminders = internalAction({
  args: {},
  handler: async (ctx) => {
    try {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
      const currentDayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.

      console.log(`Checking reminders at ${currentTime} on day ${currentDayOfWeek}`);

      // Get all reminders that match current time and day
      const reminders = await ctx.runQuery("reminders:getRemindersForTime", {
        time: currentTime,
        dayOfWeek: currentDayOfWeek,
      });

      if (reminders.length === 0) {
        console.log("No reminders found for current time");
        return { processed: 0, sent: 0 };
      }

      console.log(`Found ${reminders.length} reminders to process`);

      // Prepare reminders for bulk sending
      const remindersToSend = reminders.map(reminder => ({
        userId: reminder.userId,
        habitId: reminder.habitId,
        reminderId: reminder._id,
      }));

      // Send bulk reminders
      const result = await ctx.runAction("notifications:sendBulkReminders", {
        reminders: remindersToSend,
      });

      const sentCount = result.summary?.successful || 0;
      console.log(`Processed ${reminders.length} reminders, sent ${sentCount} notifications`);

      return {
        processed: reminders.length,
        sent: sentCount,
        failed: result.summary?.failed || 0,
      };

    } catch (error) {
      console.error("Error in checkAndSendReminders:", error);
      return { 
        processed: 0, 
        sent: 0, 
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  },
});

/**
 * Generate daily analytics for all users
 */
export const generateDailyAnalytics = internalAction({
  args: {},
  handler: async (ctx) => {
    try {
      console.log("Generating daily analytics...");

      // Get all active users
      const users = await ctx.runQuery("users:getAllUsers", {});

      let processedUsers = 0;
      let errors = 0;

      for (const user of users) {
        try {
          // Generate analytics for each user
          await ctx.runAction("analytics:generateDailyAnalytics", {
            userId: user._id,
          });
          processedUsers++;
        } catch (error) {
          console.error(`Error generating analytics for user ${user._id}:`, error);
          errors++;
        }
      }

      console.log(`Generated daily analytics for ${processedUsers} users, ${errors} errors`);
      return {
        processed: processedUsers,
        errors,
      };

    } catch (error) {
      console.error("Error in generateDailyAnalytics:", error);
      return { 
        processed: 0, 
        errors: 1,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  },
});

/**
 * Clean up old data to maintain database performance
 */
export const cleanupOldData = internalAction({
  args: {},
  handler: async (ctx) => {
    try {
      console.log("Starting cleanup of old data...");

      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 90); // Keep 90 days of data
      const cutoffTimestamp = cutoffDate.getTime();

      // Clean up old check-ins
      const oldCheckIns = await ctx.runQuery("checkIns:getOldCheckIns", {
        beforeTimestamp: cutoffTimestamp,
      });

      let deletedCheckIns = 0;
      for (const checkIn of oldCheckIns) {
        await ctx.runMutation("checkIns:deleteCheckIn", {
          checkInId: checkIn._id,
        });
        deletedCheckIns++;
      }

      // Clean up old analytics
      const oldAnalytics = await ctx.runQuery("analytics:getOldAnalytics", {
        beforeTimestamp: cutoffTimestamp,
      });

      let deletedAnalytics = 0;
      for (const analytics of oldAnalytics) {
        await ctx.runMutation("analytics:deleteAnalytics", {
          analyticsId: analytics._id,
        });
        deletedAnalytics++;
      }

      console.log(`Cleanup completed: ${deletedCheckIns} check-ins, ${deletedAnalytics} analytics deleted`);
      return {
        deletedCheckIns,
        deletedAnalytics,
        totalDeleted: deletedCheckIns + deletedAnalytics,
      };

    } catch (error) {
      console.error("Error in cleanupOldData:", error);
      return { 
        deletedCheckIns: 0, 
        deletedAnalytics: 0,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  },
});

/**
 * Generate weekly reports for all users
 */
export const generateWeeklyReports = internalAction({
  args: {},
  handler: async (ctx) => {
    try {
      console.log("Generating weekly reports...");

      // Get all active users
      const users = await ctx.runQuery("users:getAllUsers", {});

      let processedUsers = 0;
      let errors = 0;

      for (const user of users) {
        try {
          // Generate weekly report for each user
          await ctx.runAction("analytics:generateWeeklyReport", {
            userId: user._id,
          });
          processedUsers++;
        } catch (error) {
          console.error(`Error generating weekly report for user ${user._id}:`, error);
          errors++;
        }
      }

      console.log(`Generated weekly reports for ${processedUsers} users, ${errors} errors`);
      return {
        processed: processedUsers,
        errors,
      };

    } catch (error) {
      console.error("Error in generateWeeklyReports:", error);
      return { 
        processed: 0, 
        errors: 1,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  },
});

/**
 * Test cron functionality
 */
export const testCronJob = internalAction({
  args: { message: v.string() },
  handler: async (ctx, args) => {
    console.log(`Test cron job executed: ${args.message}`);
    return {
      success: true,
      message: args.message,
      timestamp: Date.now(),
    };
  },
});
