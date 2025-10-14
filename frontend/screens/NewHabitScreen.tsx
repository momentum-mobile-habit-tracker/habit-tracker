import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Switch } from 'react-native';
import { useMutation } from 'convex/react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../convex/_generated/api';

interface NewHabitScreenProps {
  onClose: () => void;
}

export default function NewHabitScreen({ onClose }: NewHabitScreenProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [hasGoal, setHasGoal] = useState(false);
  const [goalDate, setGoalDate] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [isLoading, setIsLoading] = useState(false);

  const createHabit = useMutation(api.habits.createHabit);
  const createReminder = useMutation(api.reminders.createReminder);

  const daysOfWeek = [
    { label: 'M', value: 1 },
    { label: 'T', value: 2 },
    { label: 'W', value: 3 },
    { label: 'T', value: 4 },
    { label: 'F', value: 5 },
    { label: 'S', value: 6 },
    { label: 'S', value: 0 }
  ];

  const toggleDay = (dayValue: number) => {
    setSelectedDays(prev => 
      prev.includes(dayValue) 
        ? prev.filter(d => d !== dayValue)
        : [...prev, dayValue]
    );
  };

  const toggleAllDays = () => {
    if (selectedDays.length === 7) {
      setSelectedDays([]);
    } else {
      setSelectedDays([1, 2, 3, 4, 5, 6, 0]);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a habit name');
      return;
    }

    if (!user) return;

    setIsLoading(true);
    try {
      const habitId = await createHabit({
        userId: user.id,
        title: title.trim(),
        description: undefined,
        category: 'wellness',
        frequency: 'daily',
        frequencyValue: selectedDays.length,
        reminderTimes: reminderEnabled ? ['09:00'] : [],
        metadata: {
          color: '#FF6B35',
          icon: '🧘',
          tags: [],
        },
      });

      if (reminderEnabled && selectedDays.length > 0) {
        await createReminder({
          userId: user.id,
          habitId,
          time: '09:00',
          daysOfWeek: selectedDays,
          quietHoursStart: '22:00',
          quietHoursEnd: '07:00',
          snoozeMinutes: 15,
        });
      }

      Alert.alert('Success', 'Habit created successfully!', [
        { text: 'OK', onPress: onClose }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create habit. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>New habit</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconCircle}>
          <Text style={styles.iconLarge}>🧘</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Name your habit</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Morning Meditations"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Set a goal</Text>
          <TouchableOpacity 
            style={styles.checkboxRow}
            onPress={() => setHasGoal(!hasGoal)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, hasGoal && styles.checkboxActive]}>
              {hasGoal && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </TouchableOpacity>
          {hasGoal && (
            <View style={styles.goalRow}>
              <View style={styles.goalButton}>
                <Text style={styles.goalButtonIcon}>📅</Text>
                <TextInput
                  style={styles.goalInput}
                  placeholder="Add date"
                  placeholderTextColor="#999"
                  value={goalDate}
                  onChangeText={setGoalDate}
                />
              </View>
              <View style={styles.goalButton}>
                <Text style={styles.goalButtonIcon}>📊</Text>
                <TextInput
                  style={styles.goalInput}
                  placeholder="Add amount"
                  placeholderTextColor="#999"
                  value={goalAmount}
                  onChangeText={setGoalAmount}
                  keyboardType="numeric"
                />
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Repeat days</Text>
          <TouchableOpacity 
            style={styles.checkboxRow}
            onPress={toggleAllDays}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, selectedDays.length === 7 && styles.checkboxActive]}>
              {selectedDays.length === 7 && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </TouchableOpacity>
          <View style={styles.daysRow}>
            {daysOfWeek.map((day, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayButton,
                  selectedDays.includes(day.value) && styles.dayButtonSelected
                ]}
                onPress={() => toggleDay(day.value)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.dayText,
                  selectedDays.includes(day.value) && styles.dayTextSelected
                ]}>
                  {day.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.reminderRow}>
            <Text style={styles.label}>Get reminders</Text>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              trackColor={{ false: '#E0E0E0', true: '#FFB380' }}
              thumbColor={reminderEnabled ? '#FF6B35' : '#f4f3f4'}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, isLoading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>
            {isLoading ? 'Creating...' : 'Save Habit'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#000' },
  closeButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', marginRight: -10 },
  closeText: { fontSize: 28, color: '#666', fontWeight: '300' },
  content: { flex: 1, paddingHorizontal: 20 },
  iconCircle: { width: 140, height: 140, borderRadius: 70, backgroundColor: '#FFDDC9', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginBottom: 32 },
  iconLarge: { fontSize: 64 },
  section: { marginBottom: 24 },
  label: { fontSize: 16, fontWeight: '600', color: '#000', marginBottom: 12 },
  input: { backgroundColor: '#FFF', borderRadius: 12, padding: 18, fontSize: 16, color: '#000', borderWidth: 1, borderColor: '#E8E8E8' },
  checkboxRow: { marginBottom: 12, paddingVertical: 4 },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#E8E8E8', backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  checkboxActive: { backgroundColor: '#FF6B35', borderColor: '#FF6B35' },
  checkmark: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  goalRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  goalButton: { flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#E8E8E8', flexDirection: 'row', alignItems: 'center', gap: 8 },
  goalButtonIcon: { fontSize: 20 },
  goalInput: { flex: 1, fontSize: 16, color: '#000', padding: 0 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  dayButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E8E8E8' },
  dayButtonSelected: { backgroundColor: '#2D2D2D', borderColor: '#2D2D2D' },
  dayText: { fontSize: 15, color: '#666', fontWeight: '600' },
  dayTextSelected: { color: '#FFF' },
  reminderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  saveButton: { backgroundColor: '#FF6B35', borderRadius: 28, padding: 20, alignItems: 'center', marginTop: 20, marginBottom: 40 },
  saveButtonDisabled: { backgroundColor: '#CCC', opacity: 0.6 },
  saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});