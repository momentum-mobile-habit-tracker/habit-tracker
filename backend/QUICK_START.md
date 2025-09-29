# 🚀 Quick Start Guide for Backend Team

## 📋 **Prerequisites:**
- Node.js (v18 or higher)
- npm or yarn
- Convex CLI
- Git

## 🛠️ **Setup (5 minutes):**

### 1. **Clone and Install:**
```bash
git clone [your-repo-url]
cd MomentumApp/backend
npm install
```

### 2. **Set up Convex:**
```bash
npx convex dev
# Follow the prompts to create a new project
```

### 3. **Start Development:**
```bash
npm run dev
```

## 📁 **Project Structure:**
```
backend/
├── convex/
│   ├── functions/          # Your API functions
│   │   ├── auth.ts        # Authentication
│   │   ├── habits.ts      # Habit management
│   │   ├── checkIns.ts    # Check-ins
│   │   └── streaks.ts     # Streak tracking
│   └── schema.ts          # Database schema
├── TEAM_ASSIGNMENTS.md    # Your specific tasks
└── package.json          # Dependencies
```

## 🎯 **Your Tasks:**

### **Developer 1:** Authentication & User Management
- Set up Convex Auth
- User registration/login
- Profile management
- Password reset

### **Developer 2:** Habits & Check-ins
- Habit CRUD operations
- Check-in system
- Streak calculations
- Habit categories

## 🔧 **Development Workflow:**

### **1. Choose Your Task:**
- Read `TEAM_ASSIGNMENTS.md`
- Pick your assignment
- Create a feature branch

### **2. Implement:**
- Write your functions
- Test locally
- Document your code

### **3. Test:**
```bash
# Test your functions
npx convex dev

# Check the dashboard
# Go to http://localhost:3000
```

### **4. Deploy:**
```bash
npm run deploy
```

## 📚 **Key Convex Concepts:**

### **Functions:**
- `query` - Read data (real-time)
- `mutation` - Write data
- `action` - External API calls

### **Example Function:**
```typescript
export const createHabit = mutation({
  args: {
    userId: v.id("users"),
    title: v.string(),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("habits", {
      userId: args.userId,
      title: args.title,
      category: args.category,
      createdAt: Date.now(),
    });
  },
});
```

## 🚨 **Common Issues:**

### **Import Errors:**
- Use relative imports: `../functions/auth`
- Check file paths

### **Type Errors:**
- Use proper Convex types
- Check schema definitions

### **Testing:**
- Use Convex dashboard
- Test with real data
- Check console logs

## 📞 **Need Help?**

1. **Check Documentation:** [Convex Docs](https://docs.convex.dev/)
2. **Ask Team:** Use Slack channel
3. **Code Review:** Request review for complex functions
4. **Pair Programming:** Schedule with team lead

## 🎯 **Success Checklist:**

- [ ] Convex project set up
- [ ] Functions are working
- [ ] Tests are passing
- [ ] Documentation is complete
- [ ] Code is reviewed
- [ ] Ready for frontend integration

---

**You're ready to start! Pick your assignment and begin coding! 🚀**
