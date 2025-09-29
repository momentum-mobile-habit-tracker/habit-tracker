# ➕ Developer 2: Habit Management & Check-ins

## 🎯 **Your Mission:**
Build the complete habit tracking system with check-ins and streak calculations.

## 📋 **Task Breakdown:**

### **Day 1: Habit Management**
- [ ] Complete habit CRUD operations
- [ ] Add habit categories and templates
- [ ] Implement habit validation
- [ ] Test habit creation and updates

### **Day 2: Check-in System**
- [ ] Create check-in logging system
- [ ] Add check-in status tracking
- [ ] Implement check-in history
- [ ] Test check-in functionality

### **Day 3: Streak Calculations**
- [ ] Build streak calculation logic
- [ ] Add streak recovery for missed days
- [ ] Create streak milestones
- [ ] Test streak accuracy

### **Day 4: Testing & Integration**
- [ ] Write comprehensive tests
- [ ] Document all functions
- [ ] Test with real data
- [ ] Prepare for frontend integration

## 🛠️ **Files to Work On:**

### **Primary Files:**
- `convex/functions/habits.ts` - Habit management
- `convex/functions/checkIns.ts` - Check-in system
- `convex/functions/streaks.ts` - Streak calculations

### **New Files to Create:**
- `convex/functions/habitTemplates.ts` - Habit templates
- `convex/functions/habitCategories.ts` - Category management

## 📝 **Function Checklist:**

### **Habit Functions:**
- [ ] `createHabit` - Create new habit
- [ ] `getHabitsByUser` - Get user's habits
- [ ] `updateHabit` - Update habit details
- [ ] `deleteHabit` - Delete habit
- [ ] `archiveHabit` - Archive habit
- [ ] `getHabitCategories` - Get categories

### **Check-in Functions:**
- [ ] `logCheckIn` - Log daily check-in
- [ ] `getCheckInsByDate` - Get day's check-ins
- [ ] `getTodayCheckIns` - Get today's check-ins
- [ ] `getCheckInHistory` - Get check-in history

### **Streak Functions:**
- [ ] `updateStreak` - Calculate streak changes
- [ ] `getStreaksByUser` - Get user's streaks
- [ ] `getTopStreaks` - Get best streaks
- [ ] `resetStreak` - Reset streak

## 🧪 **Testing Requirements:**

### **Test Cases:**
- [ ] Habit creation with all fields
- [ ] Check-in logging works
- [ ] Streak calculation is accurate
- [ ] Habit deletion removes related data
- [ ] Error handling works correctly
- [ ] Performance with large datasets

## 📚 **Resources:**

### **Convex Documentation:**
- [Convex Functions](https://docs.convex.dev/functions)
- [Database Queries](https://docs.convex.dev/database/queries)
- [Mutations](https://docs.convex.dev/database/mutations)

### **Example Code:**
```typescript
// Example habit creation
export const createHabit = mutation({
  args: {
    userId: v.id("users"),
    title: v.string(),
    category: v.string(),
    frequency: v.string(),
  },
  handler: async (ctx, args) => {
    // Your implementation here
  },
});
```

## 🎯 **Success Criteria:**

### **Technical:**
- [ ] All functions work correctly
- [ ] Streak calculations are accurate
- [ ] Performance optimized
- [ ] Proper error handling

### **Functional:**
- [ ] Habits can be created and managed
- [ ] Check-ins are logged correctly
- [ ] Streaks are calculated accurately
- [ ] Data relationships work properly

## 📊 **Key Features to Implement:**

### **Habit Management:**
- Create habits with categories
- Set frequency and reminders
- Archive/delete habits
- Share habits between users

### **Check-in System:**
- Log daily completions
- Track completion status
- Add notes and mood
- Handle missed days

### **Streak Calculations:**
- Calculate current streaks
- Track longest streaks
- Handle streak breaks
- Create milestones

## 📞 **Support:**

### **If You Get Stuck:**
1. Check Convex documentation
2. Ask in team Slack
3. Request code review
4. Schedule pair programming

### **Daily Check-ins:**
- Morning: Progress update
- Evening: Demo what you built
- Questions: Ask immediately

---

**Ready to start? Begin with habit management functions! 🚀**
