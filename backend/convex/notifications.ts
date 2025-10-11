"use node";

import { v } from "convex/values";
import { Expo, ExpoPushMessage } from "expo-server-sdk";
import { action } from "./_generated/server";

/**
 * Push Notification Service
 * Handles sending push notifications for habit reminders
 */

// Create a new Expo SDK client
const expo = new Expo();

/**
 * Check if a push token is valid
 */
function isValidPushToken(pushToken: string): boolean {
  return Expo.isExpoPushToken(pushToken);
}

/**
 * Check if current time is within quiet hours
 */
function isWithinQuietHours(
  currentTime: Date,
  quietHoursStart?: string,
  quietHoursEnd?: string,
  userTimezone?: string
): boolean {
  if (!quietHoursStart || !quietHoursEnd) {
    return false;
  }

  try {
    // Parse quiet hours times
    const [startHour, startMinute] = quietHoursStart.split(':').map(Number);
    const [endHour, endMinute] = quietHoursEnd.split(':').map(Number);

    // Get current time in user's timezone (simplified - in production, use proper timezone handling)
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const currentMinutes = currentHour * 60 + currentMinute;

    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    // Handle quiet hours that span midnight
    if (startMinutes > endMinutes) {
      return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
    } else {
      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    }
  } catch (error) {
    console.error("Error parsing quiet hours:", error);
    return false;
  }
}

/**
 * Send push notification to a single user
 */
export const sendNotification = action({
  args: {
    userId: v.id("users"),
    title: v.string(),
    body: v.string(),
    data: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    try {
      // Get user data including push tokens
      const user = await ctx.runQuery("users:getUser", { userId: args.userId });
      
      if (!user || !user.pushTokens || user.pushTokens.length === 0) {
        console.log(`No push tokens found for user ${args.userId}`);
        return { success: false, message: "No push tokens found" };
      }

      // Check if notifications are enabled for user
      if (user.preferences?.notifications === false) {
        console.log(`Notifications disabled for user ${args.userId}`);
        return { success: false, message: "Notifications disabled" };
      }

      // Filter valid push tokens
      const validTokens = user.pushTokens.filter(isValidPushToken);
      
      if (validTokens.length === 0) {
        console.log(`No valid push tokens found for user ${args.userId}`);
        return { success: false, message: "No valid push tokens" };
      }

      // Create push messages
      const messages: ExpoPushMessage[] = validTokens.map(token => ({
        to: token,
        sound: "default",
        title: args.title,
        body: args.body,
        data: args.data || {},
      }));

      // Send notifications in chunks
      const chunks = expo.chunkPushNotifications(messages);
      const tickets = [];

      for (const chunk of chunks) {
        try {
          const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
          tickets.push(...ticketChunk);
        } catch (error) {
          console.error("Error sending push notification chunk:", error);
        }
      }

      console.log(`Sent ${tickets.length} push notifications to user ${args.userId}`);
      return { 
        success: true, 
        message: `Sent ${tickets.length} notifications`,
        tickets 
      };

    } catch (error) {
      console.error("Error in sendNotification:", error);
      return { 
        success: false, 
        message: "Failed to send notification",
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  },
});

/**
 * Send habit reminder notification
 */
export const sendReminder = action({
  args: {
    userId: v.id("users"),
    habitId: v.id("habits"),
    reminderId: v.id("reminders"),
  },
  handler: async (ctx, args) => {
    try {
      // Get user, habit, and reminder data
      const [user, habit, reminder] = await Promise.all([
        ctx.runQuery("users:getUser", { userId: args.userId }),
        ctx.runQuery("habits:getHabit", { habitId: args.habitId }),
        ctx.runQuery("reminders:getReminder", { reminderId: args.reminderId }),
      ]);

      if (!user || !habit || !reminder) {
        console.log("Missing user, habit, or reminder data");
        return { success: false, message: "Missing data" };
      }

      // Check if reminder is enabled
      if (!reminder.isEnabled) {
        console.log(`Reminder ${args.reminderId} is disabled`);
        return { success: false, message: "Reminder disabled" };
      }

      // Check if notifications are enabled for user
      if (user.preferences?.notifications === false) {
        console.log(`Notifications disabled for user ${args.userId}`);
        return { success: false, message: "Notifications disabled" };
      }

      // Check quiet hours
      const currentTime = new Date();
      if (isWithinQuietHours(currentTime, reminder.quietHoursStart, reminder.quietHoursEnd, user.timezone)) {
        console.log(`Within quiet hours for user ${args.userId}`);
        return { success: false, message: "Within quiet hours" };
      }

      // Check if user has push tokens
      if (!user.pushTokens || user.pushTokens.length === 0) {
        console.log(`No push tokens found for user ${args.userId}`);
        return { success: false, message: "No push tokens found" };
      }

      // Check if habit is still active
      if (!habit.isActive) {
        console.log(`Habit ${args.habitId} is not active`);
        return { success: false, message: "Habit not active" };
      }

      // Create notification content
      const title = `⏰ Time for "${habit.title}"`;
      const body = `Don't forget to complete your ${habit.category.toLowerCase()} habit!`;
      const data = {
        type: "habit_reminder",
        habitId: args.habitId,
        reminderId: args.reminderId,
        userId: args.userId,
      };

      // Send the notification
      return await ctx.runAction("notifications:sendNotification", {
        userId: args.userId,
        title,
        body,
        data,
      });

    } catch (error) {
      console.error("Error in sendReminder:", error);
      return { 
        success: false, 
        message: "Failed to send reminder",
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  },
});

/**
 * Send bulk reminders for multiple users
 */
export const sendBulkReminders = action({
  args: {
    reminders: v.array(v.object({
      userId: v.id("users"),
      habitId: v.id("habits"),
      reminderId: v.id("reminders"),
    })),
  },
  handler: async (ctx, args) => {
    const results = [];
    
    for (const reminder of args.reminders) {
      try {
        const result = await ctx.runAction("notifications:sendReminder", reminder);
        results.push({ ...reminder, result });
      } catch (error) {
        console.error(`Error sending reminder ${reminder.reminderId}:`, error);
        results.push({ 
          ...reminder, 
          result: { 
            success: false, 
            message: "Failed to send reminder",
            error: error instanceof Error ? error.message : "Unknown error"
          }
        });
      }
    }

    const successCount = results.filter(r => r.result.success).length;
    const failureCount = results.length - successCount;

    console.log(`Bulk reminder results: ${successCount} successful, ${failureCount} failed`);
    
    return {
      success: true,
      message: `Processed ${results.length} reminders: ${successCount} successful, ${failureCount} failed`,
      results,
      summary: {
        total: results.length,
        successful: successCount,
        failed: failureCount,
      }
    };
  },
});

/**
 * Test push notification functionality
 */
export const testNotification = action({
  args: {
    userId: v.id("users"),
    testMessage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const message = args.testMessage || "🧪 This is a test notification from your habit tracker!";
    
    return await ctx.runAction("notifications:sendNotification", {
      userId: args.userId,
      title: "Test Notification",
      body: message,
      data: {
        type: "test",
        timestamp: Date.now(),
      },
    });
  },
});
