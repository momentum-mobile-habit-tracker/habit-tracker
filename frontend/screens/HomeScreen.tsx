import { useMutation, useQuery } from 'convex/react';
import * as ImagePicker from 'expo-image-picker';
import React, { useMemo, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api } from '../convex/_generated/api';
import { Id } from '../convex/_generated/dataModel';

export default function HomeScreen({ 
  userId, 
  userName,
  onLogout 
}: { 
  userId: Id<"users">; 
  userName?: string;
  onLogout: () => void;
}) {
  const [showNewHabit, setShowNewHabit] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<any>(null);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState('🧘');
  const [hasGoal, setHasGoal] = useState(false);
  const [goalDate, setGoalDate] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 0]);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [habitDuration, setHabitDuration] = useState('5');
  
  const habits = useQuery(api.habits.getActiveHabitsByUser, { userId });
  const todayCheckIns = useQuery(api.checkIns.getTodayCheckIns, { userId });
  const allCheckIns = useQuery(api.checkIns.getCheckInsByUser, { userId });
  const streaks = useQuery(api.streaks.getStreaksByUser, { userId });
  const user = useQuery(api.users.getUser, { userId });
  const logCheckIn = useMutation(api.checkIns.logCheckIn);
  const createHabit = useMutation(api.habits.createHabit);
  const createReminder = useMutation(api.reminders.createReminder);
  const updateUser = useMutation(api.users.updateUser);

  const currentDate = new Date();
  const todayStr = currentDate.toISOString().split('T')[0];
  const dayOfWeek = currentDate.getDay();

  const weekDates = useMemo(() => {
    const dates = [];
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentDate);
      date.setDate(currentDate.getDate() + mondayOffset + i);
      dates.push({
        day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        date: date.getDate(),
        isToday: date.toISOString().split('T')[0] === todayStr
      });
    }
    return dates;
  }, [currentDate, todayStr, dayOfWeek]);

  const getStreak = (habitId: Id<"habits">) => {
    const streak = streaks?.find(s => s.habitId === habitId);
    return streak?.currentStreak || 0;
  };

  const progressStats = useMemo(() => {
    if (!habits || !allCheckIns) return null;

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    });

    const habitStats = habits.slice(0, 4).map((habit, idx) => {
      const completedInWeek = allCheckIns.filter(
        ci => ci.habitId === habit._id && 
        ci.status === 'completed' && 
        last7Days.includes(ci.date)
      ).length;

      return {
        title: habit.title,
        percentage: Math.round((completedInWeek / 7) * 100),
        color: ['#5D4037', '#BF360C', '#689F38', '#E91E63'][idx % 4]
      };
    });

    const completedCheckIns = allCheckIns.filter(
      ci => ci.status === 'completed' && last7Days.includes(ci.date)
    );

    const totalPoints = completedCheckIns.length * 10;
    
    // Calculate total time using actual habit durations
    const totalMinutes = completedCheckIns.reduce((total, checkIn) => {
      const habit = habits.find(h => h._id === checkIn.habitId);
      const duration = habit?.metadata?.duration || 5;
      return total + duration;
    }, 0);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const timeSpent = `${hours}h ${minutes}m`;
    
    // Calculate forest area (10 ft² per completed habit)
    const forestArea = completedCheckIns.length * 10;
    
    // Calculate "past" metric (total completed habits)
    const totalCompleted = completedCheckIns.length;

    return { 
      habitStats, 
      totalPoints,
      timeSpent,
      forestArea,
      totalCompleted
    };
  }, [habits, allCheckIns]);

  const handleCheckIn = async (status: 'completed' | 'skipped' | 'late') => {
    if (!selectedHabit) return;
    
    try {
      await logCheckIn({
        habitId: selectedHabit._id,
        userId,
        date: todayStr,
        status,
      });
      setShowCheckInModal(false);
    } catch (error) {
      console.error('Error logging check-in:', error);
    }
  };

  const handleCreateHabit = async () => {
    if (!newHabitTitle.trim()) return;

    try {
      const duration = parseInt(habitDuration) || 5;
      
      await createHabit({
        userId,
        title: newHabitTitle,
        description: undefined,
        category: 'health',
        frequency: 'daily',
        frequencyValue: selectedDays.length,
        reminderTimes: reminderEnabled ? ['09:00'] : [],
        metadata: {
          color: '#FF6B35',
          icon: newHabitIcon,
          tags: [],
          duration: duration
        }
      });

      setNewHabitTitle('');
      setNewHabitIcon('🧘');
      setHabitDuration('5');
      setHasGoal(false);
      setGoalDate('');
      setGoalAmount('');
      setSelectedDays([1, 2, 3, 4, 5, 6, 0]);
      setReminderEnabled(false);
      setShowNewHabit(false);
    } catch (error) {
      console.error('Error creating habit:', error);
    }
  };

  const toggleDay = (dayIndex: number) => {
    setSelectedDays(prev => 
      prev.includes(dayIndex) ? prev.filter(d => d !== dayIndex) : [...prev, dayIndex]
    );
  };

  const toggleAllDays = () => {
    if (selectedDays.length === 7) {
      setSelectedDays([]);
    } else {
      setSelectedDays([1, 2, 3, 4, 5, 6, 0]);
    }
  };

  const greeting = () => {
    const hour = currentDate.getHours();
    if (hour < 12) return 'Morning';
    if (hour < 18) return 'Afternoon';
    return 'Evening';
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photos to change your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      setProfileImage(imageUri);
      
      try {
        // Update user profile with new avatar
        await updateUser({
          userId,
          avatar: imageUri,
        });
        Alert.alert('Success', 'Profile picture updated!');
        setShowProfileModal(false);
      } catch (error) {
        console.error('Error updating profile picture:', error);
        Alert.alert('Error', 'Failed to update profile picture');
      }
    }
  };

  return (
    <>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{greeting()}, {userName || 'User'}</Text>
            <Text style={styles.date}>
              {currentDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.avatar}
            onPress={() => setShowProfileModal(true)}
          >
            {user?.avatar || profileImage ? (
              <Image 
                source={{ uri: profileImage || user?.avatar }} 
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarText}>
                {(userName || 'U').charAt(0).toUpperCase()}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.calendar}>
          {weekDates.map((item, index) => (
            <View key={index} style={styles.dayContainer}>
              <Text style={styles.dayText}>{item.day}</Text>
              <View style={[styles.dateCircle, item.isToday && styles.dateCircleActive]}>
                <Text style={[styles.dateText, item.isToday && styles.dateTextActive]}>
                  {item.date}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.reminderCard}>
          <View style={styles.reminderContent}>
            <Text style={styles.reminderTitle}>Set the reminder</Text>
            <Text style={styles.reminderSubtitle}>
              Never miss your morning routine!{'\n'}Set a reminder to stay on track.
            </Text>
            <TouchableOpacity 
              style={styles.setButton}
              onPress={() => setShowReminderModal(true)}
            >
              <Text style={styles.setButtonText}>Set Now</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.calendarIconContainer}>
            <Text style={styles.calendarEmoji}>📅</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily routine</Text>
            <TouchableOpacity onPress={() => setShowProgress(true)}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {habits?.map((habit, index) => {
            const checkIn = todayCheckIns?.find(ci => ci.habitId === habit._id);
            const isCompleted = checkIn?.status === 'completed';
            const streak = getStreak(habit._id);
            
            // Cycle through colors for habit icons
            const iconColors = ['#FFEAA7', '#FFC4C4', '#A8E6CF', '#DDA0DD', '#FFB6A3'];
            const iconBgColor = habit.metadata?.color || iconColors[index % iconColors.length];
            
            // Get duration from metadata, default to 5 if not set
            const duration = habit.metadata?.duration || 5;
            
            return (
              <TouchableOpacity 
                key={habit._id} 
                style={styles.habitItem}
                onPress={() => {
                  setSelectedHabit(habit);
                  setShowCheckInModal(true);
                }}
              >
                <View style={styles.habitLeft}>
                  <View style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}>
                    {isCompleted && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <View style={[styles.habitIconWrapper, { backgroundColor: iconBgColor }]}>
                    <Text style={styles.habitEmoji}>{habit.metadata?.icon || '📝'}</Text>
                  </View>
                  <View style={styles.habitInfo}>
                    <Text style={styles.habitTitle}>{habit.title}</Text>
                    <Text style={styles.habitStreak}>
                      Streak {streak} {streak === 1 ? 'day' : 'days'}
                    </Text>
                  </View>
                </View>
                <View style={styles.habitRight}>
                  <View style={styles.timeCircle}>
                    <Text style={styles.timeIcon}>⏱</Text>
                  </View>
                  <Text style={styles.timeText}>{duration} min</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setShowNewHabit(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={showCheckInModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCheckInModal(false)}
      >
        <View style={styles.checkInOverlay}>
          <View style={styles.checkInModal}>
            <Text style={styles.checkInTitle}>Track your habit</Text>
            <Text style={styles.checkInSubtitle}>{selectedHabit?.title}</Text>

            <View style={styles.checkInOptions}>
              <TouchableOpacity
                style={[styles.checkInOption, styles.completeOption]}
                onPress={() => handleCheckIn('completed')}
              >
                <Text style={styles.checkInEmoji}>✅</Text>
                <Text style={styles.checkInOptionTitle}>Complete</Text>
                <Text style={styles.checkInOptionDesc}>I did it!</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.checkInOption, styles.lateOption]}
                onPress={() => handleCheckIn('late')}
              >
                <Text style={styles.checkInEmoji}>⏰</Text>
                <Text style={styles.checkInOptionTitle}>Late</Text>
                <Text style={styles.checkInOptionDesc}>Did it later</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.checkInOption, styles.skipOption]}
                onPress={() => handleCheckIn('skipped')}
              >
                <Text style={styles.checkInEmoji}>⏭️</Text>
                <Text style={styles.checkInOptionTitle}>Skip</Text>
                <Text style={styles.checkInOptionDesc}>Not today</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.checkInCancel}
              onPress={() => setShowCheckInModal(false)}
            >
              <Text style={styles.checkInCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showNewHabit}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New habit</Text>
            <TouchableOpacity onPress={() => setShowNewHabit(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.iconCircle}>
              <Text style={styles.iconLarge}>{newHabitIcon}</Text>
            </View>

            <Text style={styles.label}>Choose an icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiPicker}>
              {['🧘', '🥛', '🏃', '🏋️', '💧', '📖', '🛌', '🚶', '🍎', '☕', '💪', '🧠', '🎯', '✍️', '🎨'].map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={[
                    styles.emojiOption,
                    newHabitIcon === emoji && styles.emojiOptionSelected
                  ]}
                  onPress={() => setNewHabitIcon(emoji)}
                >
                  <Text style={styles.emojiOptionText}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Name your habit</Text>
            <TextInput
              style={styles.input}
              placeholder="Morning Meditations"
              placeholderTextColor="#999"
              value={newHabitTitle}
              onChangeText={setNewHabitTitle}
            />

            <Text style={styles.label}>Duration (minutes)</Text>
            <TextInput
              style={styles.input}
              placeholder="5"
              placeholderTextColor="#999"
              value={habitDuration}
              onChangeText={setHabitDuration}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Set a goal</Text>
            <TouchableOpacity 
              style={styles.checkboxRow}
              onPress={() => setHasGoal(!hasGoal)}
            >
              <View style={[styles.checkboxSmall, hasGoal && styles.checkboxSmallActive]}>
                {hasGoal && <Text style={styles.checkmarkSmall}>✓</Text>}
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
                  />
                </View>
              </View>
            )}

            <Text style={styles.label}>Repeat days</Text>
            <TouchableOpacity 
              style={styles.checkboxRow}
              onPress={toggleAllDays}
            >
              <View style={[styles.checkboxSmall, selectedDays.length === 7 && styles.checkboxSmallActive]}>
                {selectedDays.length === 7 && <Text style={styles.checkmarkSmall}>✓</Text>}
              </View>
            </TouchableOpacity>
            <View style={styles.daysRow}>
              {[
                { label: 'M', value: 1 },
                { label: 'T', value: 2 },
                { label: 'W', value: 3 },
                { label: 'T', value: 4 },
                { label: 'F', value: 5 },
                { label: 'S', value: 6 },
                { label: 'S', value: 0 }
              ].map((day, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.dayButton,
                    selectedDays.includes(day.value) && styles.dayButtonActive
                  ]}
                  onPress={() => toggleDay(day.value)}
                >
                  <Text style={[
                    styles.dayButtonText,
                    selectedDays.includes(day.value) && styles.dayButtonTextActive
                  ]}>
                    {day.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.reminderRow}>
              <Text style={styles.label}>Get reminders</Text>
              <Switch
                value={reminderEnabled}
                onValueChange={setReminderEnabled}
                trackColor={{ false: '#E0E0E0', true: '#FFB380' }}
                thumbColor={reminderEnabled ? '#FF6B35' : '#f4f3f4'}
              />
            </View>

            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleCreateHabit}
            >
              <Text style={styles.saveButtonText}>Save Habit</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={showProgress}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Your progress{'\n'}and insights</Text>
            <TouchableOpacity onPress={() => setShowProgress(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={styles.progressSection}>
              <View style={styles.progressBarsContainer}>
                {progressStats?.habitStats.map((stat, idx) => (
                  <View key={idx} style={styles.progressBarWrapper}>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill,
                          { 
                            height: `${stat.percentage}%`,
                            backgroundColor: stat.color
                          }
                        ]}
                      />
                    </View>
                    <Text style={styles.progressPercent}>{stat.percentage}%</Text>
                    <Text style={styles.progressLabel} numberOfLines={1}>
                      {stat.title.split(' ')[0]}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.pointsCard}>
              <View style={styles.pointsHeader}>
                <Text style={styles.pointsTitle}>Points Earned</Text>
                <Text style={styles.pointsValue}>
                  {progressStats?.totalPoints || 0} Points
                </Text>
              </View>
              <Text style={styles.pointsSubtitle}>For this week</Text>
              
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Completed</Text>
                  <Text style={styles.statValue}>{progressStats?.totalCompleted || 0}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Forest area</Text>
                  <Text style={styles.statValue}>{progressStats?.forestArea || 0} ft²</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Time</Text>
                  <Text style={styles.statValue}>{progressStats?.timeSpent || '0h 0m'}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.shareButton}>
              <Text style={styles.shareButtonText}>Share Progress</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.logoutButton}
              onPress={() => {
                setShowProgress(false);
                onLogout();
              }}
            >
              <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={showReminderModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowReminderModal(false)}
      >
        <View style={styles.checkInOverlay}>
          <View style={styles.checkInModal}>
            <Text style={styles.checkInTitle}>Set Reminder</Text>
            <Text style={styles.checkInSubtitle}>Choose a time for your daily reminder</Text>

            <View style={{ marginBottom: 20 }}>
              <Text style={styles.label}>Reminder Time</Text>
              <TextInput
                style={styles.input}
                value={reminderTime}
                onChangeText={setReminderTime}
                placeholder="09:00"
                placeholderTextColor="#999"
              />
            </View>

            <Text style={styles.label}>Reminder Days</Text>
            <View style={styles.daysRow}>
              {[
                { label: 'M', value: 1 },
                { label: 'T', value: 2 },
                { label: 'W', value: 3 },
                { label: 'T', value: 4 },
                { label: 'F', value: 5 },
                { label: 'S', value: 6 },
                { label: 'S', value: 0 }
              ].map((day, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.dayButton,
                    selectedDays.includes(day.value) && styles.dayButtonActive
                  ]}
                  onPress={() => toggleDay(day.value)}
                >
                  <Text style={[
                    styles.dayButtonText,
                    selectedDays.includes(day.value) && styles.dayButtonTextActive
                  ]}>
                    {day.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.saveButton, { marginTop: 24 }]}
              onPress={async () => {
                if (!habits || habits.length === 0) {
                  alert('Please create a habit first!');
                  return;
                }

                try {
                  // Create reminders for all active habits
                  for (const habit of habits) {
                    await createReminder({
                      userId,
                      habitId: habit._id,
                      time: reminderTime,
                      daysOfWeek: selectedDays,
                    });
                  }
                  
                  setShowReminderModal(false);
                  alert('Reminders set successfully!');
                } catch (error) {
                  console.error('Error setting reminders:', error);
                  alert('Failed to set reminders');
                }
              }}
            >
              <Text style={styles.saveButtonText}>Set Reminder</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.checkInCancel}
              onPress={() => setShowReminderModal(false)}
            >
              <Text style={styles.checkInCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showProfileModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowProfileModal(false)}
      >
        <View style={styles.checkInOverlay}>
          <View style={styles.checkInModal}>
            <Text style={styles.checkInTitle}>Profile Settings</Text>
            
            <View style={{ alignItems: 'center', marginVertical: 20 }}>
              {user?.avatar || profileImage ? (
                <Image 
                  source={{ uri: profileImage || user?.avatar }} 
                  style={styles.profileImageLarge}
                />
              ) : (
                <View style={styles.profileImageLarge}>
                  <Text style={styles.profileInitialLarge}>
                    {(userName || 'U').charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <Text style={{ fontSize: 20, fontWeight: 'bold', marginTop: 16, color: '#000' }}>
                {userName || 'User'}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.saveButton, { marginBottom: 12 }]}
              onPress={pickImage}
            >
              <Text style={styles.saveButtonText}>Change Profile Picture</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: '#4CAF50', marginBottom: 12 }]}
              onPress={() => {
                setShowProfileModal(false);
                setShowProgress(true);
              }}
            >
              <Text style={styles.saveButtonText}>View Progress</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.checkInCancel}
              onPress={() => setShowProfileModal(false)}
            >
              <Text style={styles.checkInCancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { padding: 20, paddingTop: 60, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerLeft: { flex: 1 },
  greeting: { fontSize: 32, fontWeight: 'bold', color: '#000' },
  date: { fontSize: 14, color: '#666', marginTop: 4 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFB4A8', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImage: { width: 56, height: 56, borderRadius: 28 },
  avatarText: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  profileImageLarge: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#FFB4A8', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  profileInitialLarge: { fontSize: 48, fontWeight: 'bold', color: '#FFF' },
  calendar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 24, marginBottom: 24 },
  dayContainer: { alignItems: 'center' },
  dayText: { fontSize: 13, color: '#666', marginBottom: 10, fontWeight: '500' },
  dateCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center' },
  dateCircleActive: { backgroundColor: '#2D2D2D' },
  dateText: { fontSize: 16, color: '#000', fontWeight: '500' },
  dateTextActive: { color: '#FFF', fontWeight: 'bold' },
  reminderCard: { marginHorizontal: 20, padding: 20, backgroundColor: '#FFDDC9', borderRadius: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  reminderContent: { flex: 1, paddingRight: 16 },
  reminderTitle: { fontSize: 18, fontWeight: 'bold', color: '#000', marginBottom: 8 },
  reminderSubtitle: { fontSize: 13, color: '#666', marginBottom: 16, lineHeight: 18 },
  setButton: { backgroundColor: '#5D3A29', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20, alignSelf: 'flex-start' },
  setButtonText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  calendarIconContainer: { width: 80, height: 80, justifyContent: 'center', alignItems: 'center' },
  calendarEmoji: { fontSize: 60 },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#000' },
  seeAll: { fontSize: 14, color: '#666' },
  habitItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', paddingVertical: 20, paddingHorizontal: 16, borderRadius: 16, marginBottom: 12 },
  habitLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#FF6B35', marginRight: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent' },
  checkboxCompleted: { backgroundColor: '#FF6B35', borderColor: '#FF6B35' },
  checkmark: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  habitIconWrapper: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  habitEmoji: { fontSize: 28 },
  habitInfo: { flex: 1 },
  habitTitle: { fontSize: 16, fontWeight: '600', color: '#000', marginBottom: 4 },
  habitStreak: { fontSize: 13, color: '#999' },
  habitRight: { alignItems: 'center' },
  timeCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  timeIcon: { fontSize: 16 },
  timeText: { fontSize: 12, color: '#666' },
  fab: { position: 'absolute', right: 20, bottom: 32, width: 64, height: 64, borderRadius: 32, backgroundColor: '#5D3A29', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  fabText: { color: '#FFF', fontSize: 32, fontWeight: '300' },
  checkInOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  checkInModal: { backgroundColor: '#FFF', borderRadius: 24, padding: 24, width: '100%', maxWidth: 400 },
  checkInTitle: { fontSize: 24, fontWeight: 'bold', color: '#000', textAlign: 'center', marginBottom: 8 },
  checkInSubtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 24 },
  checkInOptions: { gap: 12, marginBottom: 20 },
  checkInOption: { borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 2 },
  completeOption: { backgroundColor: '#E8F5E9', borderColor: '#4CAF50' },
  lateOption: { backgroundColor: '#FFF8E1', borderColor: '#FFC107' },
  skipOption: { backgroundColor: '#FFEBEE', borderColor: '#F44336' },
  checkInEmoji: { fontSize: 32, marginBottom: 8 },
  checkInOptionTitle: { fontSize: 18, fontWeight: 'bold', color: '#000', marginBottom: 4 },
  checkInOptionDesc: { fontSize: 14, color: '#666' },
  checkInCancel: { padding: 16, alignItems: 'center' },
  checkInCancelText: { fontSize: 16, color: '#666', fontWeight: '600' },
  modalContainer: { flex: 1, backgroundColor: '#F5F5F5' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 20, paddingTop: 60 },
  modalTitle: { fontSize: 32, fontWeight: 'bold', color: '#000', flex: 1, lineHeight: 38 },
  closeButton: { fontSize: 28, color: '#666', fontWeight: '300' },
  modalContent: { flex: 1, paddingHorizontal: 20 },
  iconCircle: { width: 140, height: 140, borderRadius: 70, backgroundColor: '#FFDDC9', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginBottom: 32 },
  iconLarge: { fontSize: 64 },
  emojiPicker: { marginBottom: 10, maxHeight: 70 },
  emojiOption: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center', marginRight: 12, borderWidth: 2, borderColor: 'transparent' },
  emojiOptionSelected: { borderColor: '#FF6B35', backgroundColor: '#FFE5D9' },
  emojiOptionText: { fontSize: 28 },
  label: { fontSize: 16, fontWeight: '600', color: '#000', marginBottom: 12, marginTop: 20 },
  input: { backgroundColor: '#FFF', borderRadius: 12, padding: 18, fontSize: 16, color: '#000', borderWidth: 1, borderColor: '#E8E8E8' },
  checkboxRow: { marginBottom: 12, paddingVertical: 4 },
  checkboxSmall: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#E8E8E8', backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  checkboxSmallActive: { backgroundColor: '#FF6B35', borderColor: '#FF6B35' },
  checkmarkSmall: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  goalRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  goalButton: { flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#E8E8E8', flexDirection: 'row', alignItems: 'center', gap: 8 },
  goalButtonIcon: { fontSize: 20 },
  goalInput: { flex: 1, fontSize: 16, color: '#000', padding: 0 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  dayButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E8E8E8' },
  dayButtonActive: { backgroundColor: '#2D2D2D', borderColor: '#2D2D2D' },
  dayButtonText: { fontSize: 15, color: '#666', fontWeight: '600' },
  dayButtonTextActive: { color: '#FFF' },
  reminderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 32 },
  saveButton: { backgroundColor: '#FF6B35', borderRadius: 28, padding: 20, alignItems: 'center', marginBottom: 40 },
  saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  progressSection: { backgroundColor: '#FFF', borderRadius: 20, padding: 24, marginBottom: 20 },
  progressBarsContainer: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 240, gap: 12 },
  progressBarWrapper: { alignItems: 'center', flex: 1 },
  progressBar: { width: '100%', height: 180, backgroundColor: '#F5F5F5', borderRadius: 24, justifyContent: 'flex-end', overflow: 'hidden', marginBottom: 12 },
  progressFill: { width: '100%', borderRadius: 24 },
  progressPercent: { fontSize: 16, fontWeight: 'bold', color: '#000', marginBottom: 4 },
  progressLabel: { fontSize: 12, color: '#666' },
  pointsCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 24, marginBottom: 20 },
  pointsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  pointsTitle: { fontSize: 16, fontWeight: '600', color: '#000' },
  pointsValue: { fontSize: 22, fontWeight: 'bold', color: '#FF6B35' },
  pointsSubtitle: { fontSize: 14, color: '#999', marginBottom: 24 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  statItem: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 12, color: '#999', marginBottom: 8 },
  statValue: { fontSize: 15, fontWeight: '600', color: '#000' },
  shareButton: { backgroundColor: '#FF6B35', borderRadius: 28, padding: 20, alignItems: 'center', marginBottom: 16 },
  shareButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  logoutButton: { backgroundColor: '#F5F5F5', borderRadius: 28, padding: 20, alignItems: 'center', marginBottom: 40, borderWidth: 1, borderColor: '#E0E0E0' },
  logoutButtonText: { color: '#666', fontSize: 16, fontWeight: '600' },
});