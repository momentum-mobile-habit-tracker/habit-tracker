import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { useProgressStats, useStreaks, useTopStreaks } from '../../lib/mockHooks';

export default function ProgressScreen() {
  const userId = "user123"; // Mock user ID
  const progressStats = useProgressStats(userId);
  const streaks = useStreaks(userId);
  const topStreaks = useTopStreaks(userId, 5);

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Your Progress</ThemedText>
        <ThemedText type="subtitle">Track your habit journey</ThemedText>
      </ThemedView>

      {progressStats && (
        <ThemedView style={styles.statsGrid}>
          <ThemedView style={styles.statCard}>
            <ThemedText type="defaultSemiBold" style={styles.statNumber}>
              {progressStats.totalHabits}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Total Habits</ThemedText>
          </ThemedView>
          
          <ThemedView style={styles.statCard}>
            <ThemedText type="defaultSemiBold" style={styles.statNumber}>
              {progressStats.activeHabits}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Active Habits</ThemedText>
          </ThemedView>
          
          <ThemedView style={styles.statCard}>
            <ThemedText type="defaultSemiBold" style={styles.statNumber}>
              {progressStats.currentStreaks}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Current Streaks</ThemedText>
          </ThemedView>
          
          <ThemedView style={styles.statCard}>
            <ThemedText type="defaultSemiBold" style={styles.statNumber}>
              {progressStats.longestStreak}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Longest Streak</ThemedText>
          </ThemedView>
          
          <ThemedView style={styles.statCard}>
            <ThemedText type="defaultSemiBold" style={styles.statNumber}>
              {progressStats.thirtyDaySuccessRate}%
            </ThemedText>
            <ThemedText style={styles.statLabel}>30-Day Success Rate</ThemedText>
          </ThemedView>
          
          <ThemedView style={styles.statCard}>
            <ThemedText type="defaultSemiBold" style={styles.statNumber}>
              {progressStats.completedCheckIns}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Total Check-ins</ThemedText>
          </ThemedView>
        </ThemedView>
      )}

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Top Streaks</ThemedText>
        {topStreaks?.map((streak, index) => (
          <ThemedView key={streak._id} style={styles.streakCard}>
            <ThemedView style={styles.streakRank}>
              <ThemedText style={styles.rankNumber}>#{index + 1}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.streakContent}>
              <ThemedText type="defaultSemiBold">{streak.currentStreak} days</ThemedText>
              <ThemedText style={styles.streakLabel}>Current Streak</ThemedText>
            </ThemedView>
            <ThemedView style={styles.streakContent}>
              <ThemedText type="defaultSemiBold">{streak.longestStreak} days</ThemedText>
              <ThemedText style={styles.streakLabel}>Best Streak</ThemedText>
            </ThemedView>
          </ThemedView>
        ))}
        
        {topStreaks?.length === 0 && (
          <ThemedView style={styles.emptyState}>
            <ThemedText>No streaks yet. Start building habits!</ThemedText>
          </ThemedView>
        )}
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Weekly Insights</ThemedText>
        <ThemedView style={styles.insightCard}>
          <ThemedText>💡 Keep up the great work!</ThemedText>
          <ThemedText style={styles.insightText}>
            You're building consistency with your habits. 
            Try to maintain your current streaks for even better results.
          </ThemedText>
        </ThemedView>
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    color: '#3B82F6',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  streakRank: {
    width: 40,
    alignItems: 'center',
  },
  rankNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  streakContent: {
    flex: 1,
    alignItems: 'center',
  },
  streakLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  insightCard: {
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  insightText: {
    marginTop: 8,
    color: '#0369A1',
  },
});