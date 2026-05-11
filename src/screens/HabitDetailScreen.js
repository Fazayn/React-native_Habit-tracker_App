import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { getHabits } from '../storage/habitRepository';
import { completeHabitWithStats } from '../storage/StatsRepository';

export default function HabitDetailScreen({ route, navigation }) {
  const { habitId } = route.params;
  const [habit, setHabit] = useState(null);
  const [allHabits, setAllHabits] = useState([]);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    (async () => {
      const habits = await getHabits();
      const h = habits.find(x => x.id === habitId);
      setAllHabits(habits);
      setHabit(h || null);
    })();
  }, [habitId]);

  const handleToggleToday = async () => {
    const { habits } = await completeHabitWithStats(allHabits, habitId, todayStr);
    setAllHabits(habits);
    const h = habits.find(x => x.id === habitId);
    setHabit(h || null);
  };

  if (!habit) {
    return (
      <View style={styles.center}>
        <Text>Habit not found.</Text>
      </View>
    );
  }

  const completedToday = habit.lastCompletedDate === todayStr;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>
        {habit.emoji ? `${habit.emoji} ` : ''}
        {habit.title}
      </Text>
      <Text style={styles.description}>{habit.description}</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Stats</Text>
        <Text>Current streak: {habit.streak || 0} days</Text>
        <Text>Longest streak: {habit.longestStreak || 0} days</Text>
        <Text>Total completions: {habit.totalCompletions || 0}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent history</Text>
        {habit.history && habit.history.length > 0 ? (
          habit.history
            .slice(-10)
            .reverse()
            .map(d => (
              <Text key={d} style={styles.historyItem}>
                {d}
              </Text>
            ))
        ) : (
          <Text>No completions yet.</Text>
        )}
      </View>

      <Pressable
        style={[
          styles.button,
          completedToday && styles.buttonDone,
        ]}
        onPress={handleToggleToday}
      >
        <Text
          style={[
            styles.buttonText,
            completedToday && styles.buttonTextDone,
          ]}
        >
          {completedToday ? 'Marked as done today' : 'Mark done for today'}
        </Text>
      </Pressable>

      <Pressable
        style={[styles.button, styles.editButton]}
        onPress={() =>
          navigation.navigate('AddEditHabit', { habitId: habit.id })
        }
      >
        <Text style={[styles.buttonText, styles.editButtonText]}>
          Edit habit
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const PRIMARY = '#4F46E5';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  description: { marginTop: 4, color: '#4B5563' },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  historyItem: { fontSize: 13, color: '#4B5563' },
  button: {
    marginTop: 24,
    backgroundColor: PRIMARY,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  buttonDone: { backgroundColor: '#10B981' },
  buttonText: { color: '#FFFFFF', fontWeight: '600' },
  buttonTextDone: { color: '#FFFFFF' },
  editButton: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: PRIMARY,
  },
  editButtonText: { color: PRIMARY },
});
