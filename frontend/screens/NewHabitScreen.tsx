import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useMutation } from 'convex/react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../convex/_generated/api';

interface NewHabitScreenProps {
  onClose: () => void;
}

export default function NewHabitScreen({ onClose }: NewHabitScreenProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('Morning Meditations');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Wellness');
  const [frequency, setFrequency] = useState('daily');
  const [frequencyValue, setFrequencyValue] = useState(1);
  const [reminderTimes, setReminderTimes] = useState<string[]>([]);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]); // Mon-Fri
  const [isLoading, setIsLoading] = useState(false);

  const createHabit = useMutation(api.habits.createHabit);
  const createReminder = useMutation(api.reminders.createReminder);

  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const toggleDay = (dayIndex: number) => {
    setSelectedDays(prev => 
      prev.includes(dayIndex) 
        ? prev.filter(d => d !== dayIndex)
        : [...prev, dayIndex]
    );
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
        description: description.trim() || undefined,
        category,
        frequency,
        frequencyValue,
        reminderTimes: reminderEnabled ? ['09:00'] : [],
        metadata: {
          color: '#FF6B35',
          icon: '🧘',
          tags: [],
        },
      });

      // Create reminder if enabled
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
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>New habit</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Illustration */}
      <View style={styles.illustrationContainer}>
        <Text style={styles.illustration}>🌱</Text>
      </View>

      {/* Form */}
      <View style={styles.form}>
        {/* Name your habit */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Name your habit</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter habit name"
          />
        </View>

        {/* Set a goal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Set a goal</Text>
          <View style={styles.goalRow}>
            <View style={styles.checkbox}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
            <TextInput
              style={[styles.input, styles.goalInput]}
              placeholder="Add date"
            />
            <TextInput
              style={[styles.input, styles.goalInput]}
              placeholder="Add amount"
            />
          </View>
        </View>

        {/* Repeat days */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Repeat days</Text>
          <View style={styles.daysRow}>
            <View style={styles.checkbox}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
            <View style={styles.daysContainer}>
              {daysOfWeek.map((day, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayButton,
                    selectedDays.includes(index) && styles.dayButtonSelected
                  ]}
                  onPress={() => toggleDay(index)}
                >
                  <Text style={[
                    styles.dayText,
                    selectedDays.includes(index) && styles.dayTextSelected
                  ]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Get reminders */}
        <View style={styles.section}>
          <View style={styles.reminderRow}>
            <Text style={styles.sectionTitle}>Get reminders</Text>
            <TouchableOpacity
              style={[styles.toggle, reminderEnabled && styles.toggleActive]}
              onPress={() => setReminderEnabled(!reminderEnabled)}
            >
              <View style={[styles.toggleThumb, reminderEnabled && styles.toggleThumbActive]} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveButton, isLoading && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={isLoading}
      >
        <Text style={styles.saveButtonText}>
          {isLoading ? 'Creating...' : 'Save Habit'}
        </Text>
      </TouchableOpacity>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  closeButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 18,
    color: '#666',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C2C2C',
  },
  placeholder: {
    width: 30,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  illustration: {
    fontSize: 80,
  },
  form: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C2C2C',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  goalInput: {
    flex: 1,
  },
  daysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  daysContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayButtonSelected: {
    backgroundColor: '#FF6B35',
  },
  dayText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  dayTextSelected: {
    color: '#FFF',
  },
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: '#FF6B35',
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFF',
    alignSelf: 'flex-start',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  saveButton: {
    backgroundColor: '#FF6B35',
    marginHorizontal: 20,
    marginBottom: 40,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#CCC',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
