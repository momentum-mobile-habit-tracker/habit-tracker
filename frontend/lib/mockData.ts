// Mock data for testing the frontend
export const mockUser = {
  _id: "user123",
  email: "test@example.com",
  name: "Test User",
  timezone: "UTC",
  createdAt: Date.now(),
};

export const mockHabits = [
  {
    _id: "habit1",
    userId: "user123",
    title: "Drink 8 glasses of water",
    description: "Stay hydrated throughout the day",
    category: "health",
    frequency: "daily",
    frequencyValue: 1,
    reminderTimes: ["09:00", "15:00"],
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    _id: "habit2",
    userId: "user123",
    title: "Read for 30 minutes",
    description: "Read books to improve knowledge",
    category: "learning",
    frequency: "daily",
    frequencyValue: 1,
    reminderTimes: ["20:00"],
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

export const mockCheckIns = [
  {
    _id: "checkin1",
    habitId: "habit1",
    userId: "user123",
    date: new Date().toISOString().split('T')[0],
    status: "completed",
    completedAt: Date.now(),
    createdAt: Date.now(),
  },
];

export const mockProgressStats = {
  totalHabits: 2,
  activeHabits: 2,
  totalCheckIns: 1,
  completedCheckIns: 1,
  currentStreaks: 5,
  longestStreak: 10,
  thirtyDaySuccessRate: 85,
};

export const mockStreaks = [
  {
    _id: "streak1",
    habitId: "habit1",
    userId: "user123",
    currentStreak: 5,
    longestStreak: 10,
    updatedAt: Date.now(),
  },
  {
    _id: "streak2",
    habitId: "habit2",
    userId: "user123",
    currentStreak: 3,
    longestStreak: 7,
    updatedAt: Date.now(),
  },
];
