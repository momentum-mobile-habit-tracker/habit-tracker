import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../convex/_generated/api';
import NewHabitScreen from './NewHabitScreen';
import ProgressScreen from './ProgressScreen';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const [showNewHabit, setShowNewHabit] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  
  if (!user) return null;
  
  const habits = useQuery(api.habits.getActiveHabitsByUser, { userId: user.id });
  const todayCheckIns = useQuery(api.checkIns.getTodayCheckIns, { userId: user.id });
  const logCheckIn = useMutation(api.checkIns.logCheckIn);

  const currentDate = new Date();
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const today = currentDate.getDate();
  const todayStr = currentDate.toISOString().split('T')[0];

  const handleCheckIn = async (habitId: string, status: string) => {
    try {
      await logCheckIn({
        habitId,
        userId: user.id,
        date: todayStr,
        status,
      });
    } catch (error) {
      console.error('Error logging check-in:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Morning, {user.name}</Text>
          <Text style={styles.date}>
            {currentDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long', 
              year: 'numeric' 
            })}
          </Text>
        </View>
      </View>

      {/* Week Calendar */}
      <View style={styles.calendar}>
        {weekDays.map((day, index) => (
          <View key={index} style={styles.dayContainer}>
            <Text style={styles.dayText}>{day}</Text>
            <View style={[styles.dateCircle, index === 3 && styles.dateCircleActive]}>
              <Text style={[styles.dateText, index === 3 && styles.dateTextActive]}>
                {today - 3 + index}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Reminder Card */}
      <View style={styles.reminderCard}>
        <View style={styles.reminderContent}>
          <Text style={styles.reminderTitle}>Set the reminder</Text>
          <Text style={styles.reminderSubtitle}>
            Never miss your morning routine!{'\n'}Set a reminder to stay on track.
          </Text>
          <TouchableOpacity style={styles.setButton}>
            <Text style={styles.setButtonText}>Set Now</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.calendarEmoji}>📅</Text>
      </View>

      {/* Daily Routine */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily routine</Text>
          <TouchableOpacity onPress={() => setShowProgress(true)}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {habits?.map((habit) => {
          const isCompleted = todayCheckIns?.some(ci => ci.habitId === habit._id && ci.status === 'completed');
          
          return (
            <TouchableOpacity 
              key={habit._id} 
              style={styles.habitItem}
              onPress={() => handleCheckIn(habit._id, isCompleted ? 'skipped' : 'completed')}
            >
              <View style={styles.habitLeft}>
                <View style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}>
                  {isCompleted && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <View style={styles.habitIcon}>
                  <Text style={styles.habitEmoji}>{habit.metadata?.icon || '📝'}</Text>
                </View>
                <View>
                  <Text style={styles.habitTitle}>{habit.title}</Text>
                  <Text style={styles.habitStreak}>Streak 3 days</Text>
                </View>
              </View>
              <View style={styles.habitRight}>
                <Text style={styles.timeText}>5 min</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setShowNewHabit(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* New Habit Modal */}
      <Modal
        visible={showNewHabit}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <NewHabitScreen onClose={() => setShowNewHabit(false)} />
      </Modal>

      {/* Progress Modal */}
      <Modal
        visible={showProgress}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ProgressScreen onClose={() => setShowProgress(false)} />
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  date: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  calendar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  dayContainer: {
    alignItems: 'center',
  },
  dayText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  dateCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateCircleActive: {
    backgroundColor: '#2C2C2C',
  },
  dateText: {
    fontSize: 16,
    color: '#666',
  },
  dateTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  reminderCard: {
    marginHorizontal: 20,
    backgroundColor: '#FFD4BA',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  reminderSubtitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 16,
  },
  setButton: {
    backgroundColor: '#6B4423',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  setButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  calendarEmoji: {
    fontSize: 48,
  },
  section: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAll: {
    color: '#666',
    fontSize: 14,
  },
  habitItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  habitLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FF6B35',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#FF6B35',
  },
  checkmark: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  habitIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE8DC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  habitEmoji: {
    fontSize: 20,
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  habitStreak: {
    fontSize: 12,
    color: '#666',
  },
  habitRight: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
});