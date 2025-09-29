# 🚀 MomentumApp Backend Setup Guide

## 📁 Convex Project Structure
```
backend/
├── convex/
│   ├── _generated/          # Auto-generated files (don't edit)
│   ├── functions/           # Convex functions (not REST API)
│   │   ├── auth.ts         # User authentication
│   │   ├── habits.ts       # Habit management
│   │   ├── checkIns.ts     # Daily check-ins
│   │   ├── streaks.ts      # Streak tracking
│   │   ├── analytics.ts    # Progress analytics
│   │   └── reminders.ts    # Notifications
│   ├── schema.ts           # Database schema
│   └── tsconfig.json       # TypeScript config
├── package.json            # Dependencies
├── README.md              # Project overview
└── SETUP_GUIDE.md         # This file
```

## 🔄 Convex vs Traditional Backend

**Convex Advantages:**
- ✅ **Real-time by default** - No WebSocket setup needed
- ✅ **Serverless functions** - Auto-scaling
- ✅ **Built-in reactivity** - Frontend updates automatically
- ✅ **No REST API** - Direct function calls
- ✅ **Type-safe** - End-to-end TypeScript
- ✅ **Real-time subscriptions** - Live data updates

## 🛠️ Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Set Up Convex
```bash
# Install Convex CLI globally (if not already installed)
npm install -g convex

# Initialize Convex (if not already done)
npx convex dev
```

### 3. Start Development
```bash
npm run dev
```

## 📚 Understanding the Schema

### Users Table
- Stores user authentication and profile data
- Indexed by email for quick lookups
- Tracks login times and timezone

### Habits Table
- User's habit definitions
- Includes frequency, reminders, and categories
- Indexed by user and active status

### Check-ins Table
- Daily habit completions
- Tracks status (completed/skipped/late)
- Indexed by habit, user, and date

### Streaks Table
- Calculated streak data for each habit
- Tracks current and longest streaks
- Auto-updated on check-ins

### Reminders Table
- Notification scheduling
- Includes quiet hours and snooze settings
- Indexed by user and habit

### Weekly Reports Table
- Generated analytics data
- Success rates and insights
- Indexed by user and week

## 🔧 Development Workflow

### 1. Choose a Task
- Check `TEAM_TASKS.md` for available tasks
- Assign yourself in team chat
- Create a feature branch

### 2. Implement Function
```typescript
// Example: Adding a new function
export const myNewFunction = mutation({
  args: {
    userId: v.id("users"),
    data: v.string(),
  },
  handler: async (ctx, args) => {
    // Your implementation here
    return await ctx.db.insert("myTable", {
      userId: args.userId,
      data: args.data,
      createdAt: Date.now(),
    });
  },
});
```

### 3. Test Your Function
```bash
# Start development server
npm run dev

# Test in Convex dashboard
# Go to http://localhost:3000
```

### 4. Add Error Handling
```typescript
export const safeFunction = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    try {
      const user = await ctx.db.get(args.userId);
      if (!user) {
        throw new Error("User not found");
      }
      // Your logic here
    } catch (error) {
      console.error("Function error:", error);
      throw error;
    }
  },
});
```

## 📊 Available Functions

### User Management
- `getUserByEmail` - Find user by email
- `createUser` - Register new user
- `updateUser` - Update user profile
- `updateLastLogin` - Track login times

### Habit Management
- `getHabitsByUser` - Get user's habits
- `createHabit` - Create new habit
- `updateHabit` - Modify habit
- `deleteHabit` - Remove habit

### Check-ins
- `logCheckIn` - Record daily completion
- `getCheckInsByDate` - Get day's check-ins
- `getTodayCheckIns` - Get today's progress

### Streaks
- `updateStreak` - Calculate streak changes
- `getStreaksByUser` - Get user's streaks
- `getTopStreaks` - Get best performing habits

### Analytics
- `generateWeeklyReport` - Create progress report
- `getProgressStats` - Get user statistics
- `getWeeklyReport` - Retrieve saved reports

### Reminders
- `createReminder` - Set up notifications
- `getActiveReminders` - Get user's reminders
- `updateReminder` - Modify reminder settings

## 🧪 Testing Your Functions

### 1. Local Testing
```bash
# Start development server
npm run dev

# Open Convex dashboard
# Test functions in the dashboard interface
```

### 2. Function Testing
```typescript
// Example test data
const testUser = {
  email: "test@example.com",
  name: "Test User",
  timezone: "UTC"
};

// Test user creation
const userId = await createUser(testUser);

// Test habit creation
const habitId = await createHabit({
  userId,
  title: "Drink Water",
  category: "health",
  frequency: "daily",
  frequencyValue: 1,
  reminderTimes: ["09:00", "15:00"]
});
```

### 3. Data Validation
- Always validate input parameters
- Check for required fields
- Handle edge cases
- Test with invalid data

## 🚀 Deployment

### Development
```bash
npm run dev  # Auto-deploys to dev environment
```

### Production
```bash
npm run deploy  # Deploy to production
```

## 📝 Best Practices

### 1. Function Design
- Keep functions focused and single-purpose
- Use descriptive names
- Add proper TypeScript types
- Include JSDoc comments

### 2. Error Handling
- Always handle errors gracefully
- Provide meaningful error messages
- Log errors for debugging
- Validate inputs

### 3. Performance
- Use indexes for queries
- Limit result sets when possible
- Avoid N+1 query problems
- Cache frequently accessed data

### 4. Security
- Validate all inputs
- Check user permissions
- Sanitize data before storage
- Use proper authentication

## 🆘 Getting Help

### Resources
- [Convex Documentation](https://docs.convex.dev/)
- [Convex TypeScript Guide](https://docs.convex.dev/typescript)
- [Convex Functions](https://docs.convex.dev/functions)

### Team Support
- Ask questions in team chat
- Request code reviews
- Share progress updates
- Report blockers immediately

## 📋 Checklist for New Functions

- [ ] Function is properly typed
- [ ] Input validation is implemented
- [ ] Error handling is included
- [ ] Function is tested locally
- [ ] JSDoc comments are added
- [ ] Performance is considered
- [ ] Security is reviewed
- [ ] Code is reviewed by team

---

**Ready to start coding? Pick a task from `TEAM_TASKS.md` and get started! 🚀**
