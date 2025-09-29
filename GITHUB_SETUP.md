# 🚀 GitHub Repository Setup for Team

## 📋 **Repository Structure:**

```
MomentumApp/
├── frontend/              # React Native/Expo app
├── backend/               # Convex backend
├── PROJECT_TIMELINE.md    # 2-week project plan
├── FRONTEND_PLAN.md       # Frontend development plan
├── README.md              # Project overview
└── .gitignore            # Git ignore file
```

## 🔧 **Setup Steps:**

### **1. Create GitHub Repository:**
```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: MomentumApp project setup"

# Add remote origin (replace with your repo URL)
git remote add origin https://github.com/yourusername/MomentumApp.git

# Push to GitHub
git push -u origin main
```

### **2. Create .gitignore:**
```gitignore
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Convex
.convex/
convex/_generated/

# Expo
.expo/
dist/
web-build/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory
coverage/

# Build outputs
dist/
build/
```

## 👥 **Team Collaboration Setup:**

### **Repository Settings:**
1. **Go to Settings** → **Collaborators**
2. **Add your teammates** as collaborators
3. **Set up branch protection** (optional)
4. **Enable issues** for bug tracking

### **Branch Strategy:**
```
main                    # Production-ready code
├── frontend-dev        # Frontend development
├── backend-dev         # Backend development
└── feature/*           # Feature branches
```

## 📋 **Team Workflow:**

### **For Backend Developers:**
```bash
# Clone repository
git clone https://github.com/yourusername/MomentumApp.git
cd MomentumApp/backend

# Create feature branch
git checkout -b backend-dev

# Work on backend
# ... make changes ...

# Commit and push
git add .
git commit -m "Add authentication functions"
git push origin backend-dev
```

### **For Frontend Developer (You):**
```bash
# Clone repository
git clone https://github.com/yourusername/MomentumApp.git
cd MomentumApp/frontend

# Create feature branch
git checkout -b frontend-dev

# Work on frontend
# ... make changes ...

# Commit and push
git add .
git commit -m "Fix import issues and add screens"
git push origin frontend-dev
```

## 🎯 **Daily Workflow:**

### **Morning Setup:**
```bash
# Pull latest changes
git pull origin main

# Switch to your branch
git checkout frontend-dev  # or backend-dev

# Start development
npm run start
```

### **End of Day:**
```bash
# Commit your work
git add .
git commit -m "Daily progress: [describe what you did]"

# Push to your branch
git push origin frontend-dev
```

## 📞 **Communication:**

### **GitHub Issues:**
- Create issues for bugs
- Use labels: `frontend`, `backend`, `bug`, `feature`
- Assign to team members

### **Pull Requests:**
- Create PRs for code review
- Use descriptive titles
- Add screenshots for UI changes

### **Commit Messages:**
```
feat: add user authentication
fix: resolve import path issues
docs: update README
style: improve UI components
```

## 🚀 **Getting Started for Team:**

### **Backend Developer 1:**
1. Clone repository
2. Go to `backend/` folder
3. Read `DEVELOPER_1_TASKS.md`
4. Start with authentication setup

### **Backend Developer 2:**
1. Clone repository
2. Go to `backend/` folder
3. Read `DEVELOPER_2_TASKS.md`
4. Start with habit management

### **Frontend Developer (You):**
1. Clone repository
2. Go to `frontend/` folder
3. Read `FRONTEND_PLAN.md`
4. Fix import issues first

## 📅 **Project Timeline:**

### **Week 1:**
- **Days 1-2:** Setup and authentication
- **Days 3-4:** Core features
- **Day 5:** Integration testing

### **Week 2:**
- **Days 6-7:** Advanced features
- **Days 8-9:** Polish and testing
- **Days 10-14:** Final integration and deployment

## 🎯 **Success Criteria:**

### **Repository Ready When:**
- [ ] All files uploaded to GitHub
- [ ] Team members have access
- [ ] Branches set up correctly
- [ ] Documentation is complete
- [ ] Everyone can clone and run locally

## 📞 **Support:**

### **If Issues:**
1. Check GitHub documentation
2. Ask in team chat
3. Create GitHub issue
4. Request help from team lead

---

**Ready to set up the repository? Let's get your team started! 🚀**
