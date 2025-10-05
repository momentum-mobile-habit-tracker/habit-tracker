# 🚀 MomentumApp - Backend API

A robust backend API for a habit tracking application. Built with Convex for real-time data synchronization and scalable architecture.

## 🎯 **Core Features**

- 🔐 **User Authentication** - Secure user management and sessions
- ➕ **Habit Management** - Complete CRUD operations for habits
- 🔥 **Daily Check-ins** - Track daily progress with real-time updates
- 📊 **Progress Analytics** - Comprehensive reporting and insights
- ⏰ **Smart Reminders** - Notification scheduling and management
- 📈 **Streak Tracking** - Advanced streak calculation and recovery

## 🛠️ **Tech Stack**

- **Backend:** Convex (real-time database and API)
- **Database:** Convex Schema with optimized indexing
- **Authentication:** Convex Auth integration
- **Real-time:** WebSocket connections for live updates
- **Language:** TypeScript for type safety

## 🚀 **Quick Start**

### **Prerequisites:**
- Node.js (v18 or higher)
- npm or yarn
- Convex CLI

### **Backend Setup:**
```bash
cd backend
npm install
npx convex dev
```

### **Development:**
```bash
# Start the development server
npm run dev

# Or from root directory
npm start
```

## 📁 **Project Structure**

```
MomentumApp/
├── backend/              # Convex backend
│   ├── convex/          # Database schema and functions
│   │   ├── functions/   # API endpoints and business logic
│   │   ├── schema.ts    # Database schema definition
│   │   └── _generated/  # Auto-generated Convex files
│   ├── package.json     # Backend dependencies
│   └── README.md        # Backend documentation
├── package.json         # Root workspace configuration
└── README.md           # Project documentation
```

## 👥 **Team Development**

### **2-Week Timeline:**
- **Week 1:** Core features and authentication
- **Week 2:** Advanced features and polish

### **Team Roles:**
- **Backend Developer 1:** Authentication and user management
- **Backend Developer 2:** Habit management and check-ins
- **API Developer:** Analytics and reporting features

## 📋 **Development Setup**

### **For Backend:**
1. Clone repository
2. `cd backend`
3. `npm install`
4. `npx convex dev`

### **For Root Development:**
1. Clone repository
2. `npm install`
3. `npm start` (starts backend development server)

## 🎯 **Key Features**

### **User Management:**
- Secure authentication
- Profile management
- Password reset
- User preferences

### **Habit Tracking:**
- Create and manage habits
- Set categories and reminders
- Track daily check-ins
- Calculate streaks

### **Analytics:**
- Weekly progress reports
- Success rate tracking
- Streak milestones
- Achievement system

## 🔧 **Development Commands**

### **Backend:**
```bash
npm run dev          # Start Convex dev server
npm run deploy       # Deploy to production
npm run test         # Run tests
```

### **Root:**
```bash
npm start            # Start backend development
npm run dev          # Start backend development
npm install          # Install all dependencies
```

## 📚 **Documentation**

- [Project Timeline](PROJECT_TIMELINE.md) - 2-week development plan
- [Backend Setup](backend/SETUP_GUIDE.md) - Backend development guide
- [Convex Tasks](backend/CONVEX_TASKS.md) - Backend task breakdown
- [API Documentation](backend/README.md) - API reference and examples

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 **Support**

- **Issues:** Create GitHub issues for bugs
- **Questions:** Ask in team chat
- **Documentation:** Check the docs folder

## 🎯 **Project Goals**

- Build a production-ready backend API for habit tracking
- Learn modern Convex development patterns
- Practice team collaboration on backend systems
- Create a scalable and maintainable API

---

**Ready to start building? Check out the project timeline and backend tasks! 🚀**