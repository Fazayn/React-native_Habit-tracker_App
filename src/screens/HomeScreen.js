import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { getHabits } from '../storage/habitRepository';
import { getStats, completeHabitWithStats } from '../storage/StatsRepository';

export default function HomeScreen({ navigation }) {
  const [habits, setHabits] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('today'); // today | all
  const isFocused = useIsFocused();

  const todayStr = new Date().toISOString().split('T')[0];

  function isHabitScheduledToday(habit) {//yai check karti ka kai weekday runs daily or weekly
    if (habit.frequency === 'daily' || !habit.daysOfWeek?.length) return true;
    const day = new Date().getDay(); // 0-6
    return habit.daysOfWeek.includes(day);
  }

  const filteredHabits = //show that habits based on view mode
    viewMode === 'today'
      ? habits.filter(isHabitScheduledToday)
      : habits;

  async function loadData() {
    setLoading(true);
    const [h, s] = await Promise.all([getHabits(), getStats()]);
    setHabits(h);
    setStats(s);
    setLoading(false);
  }

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused]);

  const handleToggleComplete = async (id) => {
    const { habits: updatedHabits, stats: updatedStats } =
      await completeHabitWithStats(habits, id, todayStr);
    setHabits(updatedHabits);
    setStats(updatedStats);
  };

  const renderHabit = ({ item }) => {
    const completedToday = item.lastCompletedDate === todayStr;

    return (
      <Pressable
        style={styles.habitRow}
        onPress={() =>
          navigation.navigate('HabitDetail', { habitId: item.id })
        }
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.habitTitle}>
            {item.emoji ? `${item.emoji} ` : ''}
            {item.title}
          </Text>
          <Text style={styles.habitSub}>
            Streak: {item.streak || 0} days
          </Text>
        </View>
        <Pressable
          onPress={() => handleToggleComplete(item.id)}
          style={[
            styles.completeButton,
            completedToday && styles.completeButtonDone,
          ]}
        >
          <Text
            style={[
              styles.completeButtonText,
              completedToday && styles.completeButtonTextDone,
            ]}
          >
            {completedToday ? 'Done' : 'Mark Done'}
          </Text>
        </Pressable>
      </Pressable>
    );
  };

  if (loading || !stats) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  const completedTodayCount = habits.filter(
    h => h.lastCompletedDate === todayStr,
  ).length;
  const totalToday = filteredHabits.length || 1;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Today&apos;s Habits</Text>
          <Text style={styles.headerStats}>
            Level {stats.level} · {stats.xp} XP
          </Text>
        </View>
        <View style={styles.progressBubble}>
          <Text style={styles.progressText}>
            {completedTodayCount}/{totalToday}
          </Text>
          <Text style={styles.progressSub}>done</Text>
        </View>
      </View>

      <View style={styles.toggleRow}>
        <Pressable
          style={[
            styles.toggleButton,
            viewMode === 'today' && styles.toggleButtonActive,
          ]}
          onPress={() => setViewMode('today')}
        >
          <Text
            style={[
              styles.toggleText,
              viewMode === 'today' && styles.toggleTextActive,
            ]}
          >
            Today
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.toggleButton,
            viewMode === 'all' && styles.toggleButtonActive,
          ]}
          onPress={() => setViewMode('all')}
        >
          <Text
            style={[
              styles.toggleText,
              viewMode === 'all' && styles.toggleTextActive,
            ]}
          >
            All
          </Text>
        </Pressable>
      </View>

      {filteredHabits.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>
            No habits yet.{'\n'}Tap + to add your first habit.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredHabits}
          keyExtractor={item => item.id}
          renderItem={renderHabit}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate('AddEditHabit')}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const PRIMARY = '#4F46E5';

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#111827' },
  headerStats: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  progressBubble: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    alignItems: 'center',
  },
  progressText: { fontSize: 16, fontWeight: '700', color: PRIMARY },
  progressSub: { fontSize: 10, color: '#6B7280' },
  toggleRow: {
    flexDirection: 'row',
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
    padding: 4,
    marginBottom: 12,
  },
  toggleButton: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 6,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  toggleText: {
    fontSize: 13,
    color: '#6B7280',
  },
  toggleTextActive: {
    color: '#111827',
    fontWeight: '600',
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  habitTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  habitSub: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  completeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: PRIMARY,
  },
  completeButtonDone: {
    backgroundColor: PRIMARY,
  },
  completeButtonText: {
    color: PRIMARY,
    fontWeight: '600',
    fontSize: 12,
  },
  completeButtonTextDone: {
    color: '#FFFFFF',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  fabText: { color: '#FFFFFF', fontSize: 28, marginTop: -2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { textAlign: 'center', color: '#6B7280' },
});
