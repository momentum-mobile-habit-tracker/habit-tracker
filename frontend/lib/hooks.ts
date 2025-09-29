import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";

// 🔐 Auth Hooks
export const useUser = (userId: string) => {
  return useQuery(api.auth.getUser, { userId });
};

export const useCreateUser = () => {
  return useMutation(api.auth.createUser);
};

export const useUpdateUser = () => {
  return useMutation(api.auth.updateUser);
};

// ➕ Habit Hooks
export const useHabits = (userId: string) => {
  return useQuery(api.habits.getHabitsByUser, { userId });
};

export const useActiveHabits = (userId: string) => {
  return useQuery(api.habits.getActiveHabitsByUser, { userId });
};

export const useCreateHabit = () => {
  return useMutation(api.habits.createHabit);
};

export const useUpdateHabit = () => {
  return useMutation(api.habits.updateHabit);
};

export const useDeleteHabit = () => {
  return useMutation(api.habits.deleteHabit);
};

// 🔥 Check-in Hooks
export const useTodayCheckIns = (userId: string) => {
  return useQuery(api.checkIns.getTodayCheckIns, { userId });
};

export const useLogCheckIn = () => {
  return useMutation(api.checkIns.logCheckIn);
};

export const useCheckInsByDate = (userId: string, date: string) => {
  return useQuery(api.checkIns.getCheckInsByDate, { userId, date });
};

// 🔥 Streak Hooks
export const useStreaks = (userId: string) => {
  return useQuery(api.streaks.getStreaksByUser, { userId });
};

export const useTopStreaks = (userId: string, limit?: number) => {
  return useQuery(api.streaks.getTopStreaks, { userId, limit });
};

// 📊 Analytics Hooks
export const useProgressStats = (userId: string) => {
  return useQuery(api.analytics.getProgressStats, { userId });
};

export const useWeeklyReport = (userId: string, weekStart: string) => {
  return useQuery(api.analytics.getWeeklyReport, { userId, weekStart });
};

// ⏰ Reminder Hooks
export const useReminders = (userId: string) => {
  return useQuery(api.reminders.getRemindersByUser, { userId });
};

export const useCreateReminder = () => {
  return useMutation(api.reminders.createReminder);
};

export const useUpdateReminder = () => {
  return useMutation(api.reminders.updateReminder);
};
