// Mock hooks for testing without backend
import { mockCheckIns, mockHabits, mockProgressStats, mockStreaks } from './mockData';

// Mock hooks that return static data
export const useActiveHabits = (userId: string) => {
  return mockHabits.filter(habit => habit.isActive);
};

export const useHabits = (userId: string) => {
  return mockHabits;
};

export const useTodayCheckIns = (userId: string) => {
  const today = new Date().toISOString().split('T')[0];
  return mockCheckIns.filter(checkIn => checkIn.date === today);
};

export const useProgressStats = (userId: string) => {
  return mockProgressStats;
};

export const useStreaks = (userId: string) => {
  return mockStreaks;
};

export const useTopStreaks = (userId: string, limit?: number) => {
  const sortedStreaks = mockStreaks.sort((a, b) => b.currentStreak - a.currentStreak);
  return limit ? sortedStreaks.slice(0, limit) : sortedStreaks;
};

// Mock mutations (they just log for now)
export const useCreateHabit = () => {
  return async (data: any) => {
    console.log('Creating habit:', data);
    alert('Habit created! (This is mock data)');
  };
};

export const useDeleteHabit = () => {
  return async (data: any) => {
    console.log('Deleting habit:', data);
    alert('Habit deleted! (This is mock data)');
  };
};

export const useLogCheckIn = () => {
  return async (data: any) => {
    console.log('Logging check-in:', data);
    alert('Check-in logged! (This is mock data)');
  };
};
