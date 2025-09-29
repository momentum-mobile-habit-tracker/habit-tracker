import React from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { useActiveHabits, useLogCheckIn, useProgressStats, useTodayCheckIns } from '../../lib/mockHooks';

export default function HomeScreen() {
  // Mock user ID - in real app, this would come from auth
  const userId = "user123";
  
  const habits = useActiveHabits(userId);
  const todayCheckIns = useTodayCheckIns(userId);
  const progressStats = useProgressStats(userId);
  const logCheckIn = useLogCheckIn();

  const handleCheckIn = (habitId: string) => {
    Alert.alert(
      "Check In",
      "Mark this habit as completed?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Complete", 
          onPress: () => logCheckIn({
            habitId,
            userId,
            date: new Date().toISOString().split('T')[0],
            status: "completed"
          })
        },
        { 
          text: "Skip", 
          onPress: () => logCheckIn({
            habitId,
            userId,
            date: new Date().toISOString().split('T')[0],
            status: "skipped"
          })
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Today's Habits</ThemedText>
        <ThemedText type="subtitle">
          {todayCheckIns?.length || 0} of {habits?.length || 0} completed
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.statsContainer}>
        <ThemedText type="subtitle">Your Progress</ThemedText>
        {progressStats && (
          <ThemedView style={styles.stats}>
            <ThemedView style={styles.statItem}>
              <ThemedText type="defaultSemiBold">{progressStats.currentStreaks}</ThemedText>
              <ThemedText>Current Streaks</ThemedText>
            </ThemedView>
            <ThemedView style={styles.statItem}>
              <ThemedText type="defaultSemiBold">{progressStats.longestStreak}</ThemedText>
              <ThemedText>Longest Streak</ThemedText>
            </ThemedView>
            <ThemedView style={styles.statItem}>
              <ThemedText type="defaultSemiBold">{progressStats.thirtyDaySuccessRate}%</ThemedText>
              <ThemedText>Success Rate</ThemedText>
            </ThemedView>
          </ThemedView>
        )}
      </ThemedView>

      <ThemedView style={styles.habitsContainer}>
        <ThemedText type="subtitle">Today's Habits</ThemedText>
        {habits?.map((habit) => {
          const isCompleted = todayCheckIns?.some(
            checkIn => checkIn.habitId === habit._id && checkIn.status === "completed"
          );
          
          return (
            <TouchableOpacity
              key={habit._id}
              style={[
                styles.habitCard,
                isCompleted && styles.completedHabit
              ]}
              onPress={() => handleCheckIn(habit._id)}
            >
              <ThemedView style={styles.habitContent}>
                <ThemedText type="defaultSemiBold">{habit.title}</ThemedText>
                <ThemedText>{habit.category}</ThemedText>
                {isCompleted && (
                  <ThemedText style={styles.completedText}>✓ Completed</ThemedText>
                )}
              </ThemedView>
            </TouchableOpacity>
          );
        })}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  statsContainer: {
    marginBottom: 24,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  habitsContainer: {
    gap: 12,
  },
  habitCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  completedHabit: {
    backgroundColor: '#D1FAE5',
    borderColor: '#10B981',
  },
  habitContent: {
    gap: 4,
  },
  completedText: {
    color: '#10B981',
    fontWeight: '600',
  },
});
