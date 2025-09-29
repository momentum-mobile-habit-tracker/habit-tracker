import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { useCreateHabit, useDeleteHabit, useHabits } from '../../lib/mockHooks';

export default function HabitsScreen() {
  const userId = "user123"; // Mock user ID
  const habits = useHabits(userId);
  const createHabit = useCreateHabit();
  const deleteHabit = useDeleteHabit();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabit, setNewHabit] = useState({
    title: '',
    description: '',
    category: 'health',
  });

  const handleCreateHabit = async () => {
    if (!newHabit.title.trim()) {
      Alert.alert('Error', 'Please enter a habit title');
      return;
    }

    try {
      await createHabit({
        userId,
        title: newHabit.title,
        description: newHabit.description,
        category: newHabit.category,
        frequency: 'daily',
        frequencyValue: 1,
        reminderTimes: ['09:00'],
      });
      
      setNewHabit({ title: '', description: '', category: 'health' });
      setShowAddForm(false);
      Alert.alert('Success', 'Habit created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create habit');
    }
  };

  const handleDeleteHabit = (habitId: string, title: string) => {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteHabit({ habitId })
        },
      ]
    );
  };

  const categories = ['health', 'productivity', 'learning', 'fitness', 'mindfulness'];

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">My Habits</ThemedText>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddForm(!showAddForm)}
        >
          <ThemedText style={styles.addButtonText}>
            {showAddForm ? 'Cancel' : '+ Add Habit'}
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {showAddForm && (
        <ThemedView style={styles.addForm}>
          <ThemedText type="subtitle">Create New Habit</ThemedText>
          
          <TextInput
            style={styles.input}
            placeholder="Habit title (e.g., Drink 8 glasses of water)"
            value={newHabit.title}
            onChangeText={(text) => setNewHabit(prev => ({ ...prev, title: text }))}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Description (optional)"
            value={newHabit.description}
            onChangeText={(text) => setNewHabit(prev => ({ ...prev, description: text }))}
            multiline
          />
          
          <ThemedText>Category:</ThemedText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  newHabit.category === category && styles.selectedCategory
                ]}
                onPress={() => setNewHabit(prev => ({ ...prev, category }))}
              >
                <ThemedText style={[
                  styles.categoryText,
                  newHabit.category === category && styles.selectedCategoryText
                ]}>
                  {category}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <TouchableOpacity style={styles.createButton} onPress={handleCreateHabit}>
            <ThemedText style={styles.createButtonText}>Create Habit</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      )}

      <ThemedView style={styles.habitsList}>
        {habits?.map((habit) => (
          <ThemedView key={habit._id} style={styles.habitCard}>
            <ThemedView style={styles.habitContent}>
              <ThemedText type="defaultSemiBold">{habit.title}</ThemedText>
              {habit.description && (
                <ThemedText style={styles.habitDescription}>{habit.description}</ThemedText>
              )}
              <ThemedView style={styles.habitMeta}>
                <ThemedText style={styles.categoryTag}>{habit.category}</ThemedText>
                <ThemedText style={styles.frequencyTag}>{habit.frequency}</ThemedText>
              </ThemedView>
            </ThemedView>
            
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteHabit(habit._id, habit.title)}
            >
              <ThemedText style={styles.deleteButtonText}>Delete</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        ))}
        
        {habits?.length === 0 && (
          <ThemedView style={styles.emptyState}>
            <ThemedText>No habits yet. Create your first habit!</ThemedText>
          </ThemedView>
        )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  addForm: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    backgroundColor: 'white',
  },
  categoryContainer: {
    marginTop: 8,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    marginRight: 8,
  },
  selectedCategory: {
    backgroundColor: '#3B82F6',
  },
  categoryText: {
    fontSize: 14,
    color: '#6B7280',
  },
  selectedCategoryText: {
    color: 'white',
  },
  createButton: {
    backgroundColor: '#10B981',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  createButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  habitsList: {
    gap: 12,
  },
  habitCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  habitContent: {
    flex: 1,
    gap: 4,
  },
  habitDescription: {
    color: '#6B7280',
    fontSize: 14,
  },
  habitMeta: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  categoryTag: {
    backgroundColor: '#DBEAFE',
    color: '#1E40AF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
  },
  frequencyTag: {
    backgroundColor: '#F3F4F6',
    color: '#374151',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
});
