import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useQuery } from 'convex/react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../convex/_generated/api';

interface ProgressScreenProps {
  onClose: () => void;
}

export default function ProgressScreen({ onClose }: ProgressScreenProps) {
  const { user } = useAuth();
  
  if (!user) return null;

  const progressStats = useQuery(api.analytics.getProgressStats, { userId: user.id });
  const streaks = useQuery(api.streaks.getStreaksByUser, { userId: user.id });

  // Mock data for demonstration (replace with real data when available)
  const progressData = [
    { label: 'Walking', percentage: 48, color: '#4CAF50' },
    { label: 'Running', percentage: 33, color: '#2196F3' },
    { label: 'Meditation', percentage: 27, color: '#9C27B0' },
    { label: 'Drink', percentage: 40, color: '#FF9800' },
  ];

  const pointsData = {
    total: 842,
    post: 440,
    forest: 200,
    time: '7h 30m',
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Your progress and insights</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Progress Bars */}
      <View style={styles.progressSection}>
        {progressData.map((item, index) => (
          <View key={index} style={styles.progressItem}>
            <View style={styles.progressBarContainer}>
              <View 
                style={[
                  styles.progressBar, 
                  { 
                    width: `${item.percentage}%`,
                    backgroundColor: item.color,
                  }
                ]} 
              />
            </View>
            <Text style={styles.progressLabel}>{item.percentage}% {item.label}</Text>
          </View>
        ))}
      </View>

      {/* Points Earned */}
      <View style={styles.pointsSection}>
        <Text style={styles.pointsTitle}>Points Earned</Text>
        <Text style={styles.pointsValue}>{pointsData.total} Points</Text>
        <Text style={styles.pointsSubtitle}>For this week</Text>
        
        <View style={styles.metricsContainer}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>Post {pointsData.post} lb</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>Forest area {pointsData.forest} ft²</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>Time {pointsData.time}</Text>
          </View>
        </View>
      </View>

      {/* Share Progress Button */}
      <TouchableOpacity style={styles.shareButton}>
        <Text style={styles.shareButtonText}>Share Progress</Text>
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
    marginBottom: 40,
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
    textAlign: 'center',
    flex: 1,
  },
  placeholder: {
    width: 30,
  },
  progressSection: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  progressItem: {
    marginBottom: 20,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  pointsSection: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  pointsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C2C2C',
    marginBottom: 8,
  },
  pointsValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 4,
  },
  pointsSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  shareButton: {
    backgroundColor: '#FF6B35',
    marginHorizontal: 20,
    marginBottom: 40,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
