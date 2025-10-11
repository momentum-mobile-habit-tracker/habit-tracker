# Push Notification Service

## Essential Files

### Core Files (Keep These)
- `notifications.ts` - Main notification service with Node.js runtime
- `crons.ts` - Scheduled job definitions  
- `cronHandlers.ts` - Internal cron job handlers
- `users.ts` - User management with push token support
- `reminders.ts` - Reminder management (already existed)
- `schema.ts` - Updated with pushTokens field

## Key Features

✅ **Send Push Notifications** - Send notifications to users  
✅ **Quiet Hours** - Respect user's do-not-disturb preferences  
✅ **Scheduled Reminders** - Automatic reminder checking every minute  
✅ **Push Token Management** - Add/remove device tokens  
✅ **Bulk Notifications** - Efficiently send to multiple users  

## Quick Start

1. **Install dependency**: `npm install expo-server-sdk` ✅
2. **Start dev server**: `npm run dev`
3. **Set Expo token** in Convex dashboard
4. **Add push tokens** to users
5. **Create reminders** with quiet hours
6. **Test notifications** using the functions

## Usage Examples

```typescript
// Add push token to user
await ctx.runMutation("users:addPushToken", {
  userId: "user123",
  pushToken: "ExponentPushToken[xxx]"
});

// Send notification
await ctx.runAction("notifications:sendNotification", {
  userId: "user123",
  title: "Test",
  body: "Hello!"
});

// Create reminder with quiet hours
await ctx.runMutation("reminders:createReminder", {
  userId: "user123",
  habitId: "habit456", 
  time: "09:00",
  daysOfWeek: [1,2,3,4,5],
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00"
});
```

## Scheduled Jobs

- **Every minute**: Check and send reminders
- **Daily 2 AM**: Generate analytics  
- **Weekly Sunday 3 AM**: Cleanup old data
- **Weekly Monday 6 AM**: Generate reports

The system is ready to use! 🚀
