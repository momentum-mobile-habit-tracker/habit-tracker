# 🚀 How to Run MomentumApp

## 📋 Prerequisites
- Node.js installed
- Expo Go app on your phone (optional)

## 🔧 Setup (First Time Only)

### 1. Install Dependencies
```bash
# In root directory
cd C:\Users\sahra\OneDrive\Documents\gabischoolhomework\MomentumApp

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## ▶️ Running the App

### Step 1: Start Convex Backend
Open **Terminal 1**:
```bash
cd C:\Users\sahra\OneDrive\Documents\gabischoolhomework\MomentumApp\backend
npx convex dev
```
Wait until you see: "Convex functions ready" (about 30 seconds)

### Step 2: Start Expo Frontend
Open **Terminal 2**:
```bash
cd C:\Users\sahra\OneDrive\Documents\gabischoolhomework\MomentumApp\frontend
npx expo start
```

### Step 3: Open the App
Once both are running:
- **On Phone**: Scan QR code with Expo Go app
- **On Web**: Press `w` in Terminal 2
- **On Android Emulator**: Press `a` in Terminal 2
- **On iOS Simulator**: Press `i` in Terminal 2

## 🎯 What You Should See

1. **Create Account / Login Screen** - First screen
2. **Home Screen** - After login with your habits
3. **New Habit** - Tap the + button
4. **Progress** - Tap "See all" to view analytics

## ✅ Features Working

- ✅ User registration and login
- ✅ Create habits with goals and reminders
- ✅ Daily check-ins (tap checkbox to complete)
- ✅ Progress tracking and analytics
- ✅ Real-time updates across devices

## 🐛 Troubleshooting

### Error: "Could not find public function"
- Make sure `npx convex dev` is running in backend folder
- Wait for "Convex functions ready" message

### Error: "Unable to resolve module"
- Make sure you're in the `frontend` folder when running Expo
- Run from: `C:\Users\sahra\OneDrive\Documents\gabischoolhomework\MomentumApp\frontend`

### Port Already in Use
- Add `--port 8084` to the expo start command:
  ```bash
  npx expo start --port 8084
  ```

## 📁 Project Structure
```
MomentumApp/
├── backend/          # Convex backend
│   ├── convex/       # Database functions
│   └── package.json
├── frontend/         # React Native app
│   ├── screens/      # App screens
│   ├── contexts/     # Auth context
│   ├── App.tsx       # Main app
│   └── package.json
└── .env.local        # Environment variables
```

## 🎉 Ready to Use!

Your MomentumApp is fully functional with:
- Authentication system
- Habit tracking
- Daily check-ins
- Progress analytics
- Reminder system

Happy habit tracking! 🌟





