import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { getHabits, saveHabits, createHabit } from '../storage/habitRepository';

export default function AddEditHabitScreen({ navigation, route }) {
  const editingId = route?.params?.habitId || null;
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('');
  const [frequency, setFrequency] = useState('daily'); // 'daily' | 'weekly_days'
  const [daysOfWeek, setDaysOfWeek] = useState([]);   // [0-6]
  const [reminderTime, setReminderTime] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (editingId) {
      (async () => {
        const habits = await getHabits();
        const habit = habits.find(h => h.id === editingId);
        if (habit) {
          setTitle(habit.title);
          setEmoji(habit.emoji || '');
          setFrequency(habit.frequency || 'daily');
          setDaysOfWeek(habit.daysOfWeek || []);
          setReminderTime(habit.reminderTime || '');
          setDescription(habit.description || '');
        }
      })();
    }
  }, [editingId]);

  const toggleDay = (dayIndex) => {
    setDaysOfWeek(prev =>
      prev.includes(dayIndex)
        ? prev.filter(d => d !== dayIndex)
        : [...prev, dayIndex],
    );
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Validation', 'Please enter a habit title');
      return;
    }
    const habits = await getHabits();

    if (editingId) {
      const updated = habits.map(h =>
        h.id === editingId
          ? {
              ...h,
              title: title.trim(),
              emoji,
              frequency,
              daysOfWeek: frequency === 'weekly_days' ? daysOfWeek : [],
              reminderTime,
              description,
            }
          : h,
      );
      await saveHabits(updated);
    } else {
      const habit = createHabit({
        title: title.trim(),
        emoji,
        frequency,
        daysOfWeek: frequency === 'weekly_days' ? daysOfWeek : [],
        reminderTime,
        description,
      });
      await saveHabits([...habits, habit]);
    }

    navigation.goBack();
  };

  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Read 10 pages"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Emoji (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="📚"
          value={emoji}
          onChangeText={setEmoji}
        />

        <Text style={styles.label}>Frequency</Text>
        <View style={styles.row}>
          <Pressable
            style={[
              styles.pill,
              frequency === 'daily' && styles.pillActive,
            ]}
            onPress={() => setFrequency('daily')}
          >
            <Text
              style={[
                styles.pillText,
                frequency === 'daily' && styles.pillTextActive,
              ]}
            >
              Daily
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.pill,
              frequency === 'weekly_days' && styles.pillActive,
            ]}
            onPress={() => setFrequency('weekly_days')}
          >
            <Text
              style={[
                styles.pillText,
                frequency === 'weekly_days' && styles.pillTextActive,
              ]}
            >
              Specific days
            </Text>
          </Pressable>
        </View>

        {frequency === 'weekly_days' && (
          <View style={styles.daysRow}>
            {dayLabels.map((label, index) => {
              const active = daysOfWeek.includes(index);
              return (
                <Pressable
                  key={index}
                  style={[
                    styles.dayCircle,
                    active && styles.dayCircleActive,
                  ]}
                  onPress={() => toggleDay(index)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      active && styles.dayTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <Text style={styles.label}>Reminder time (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 08:00"
          value={reminderTime}
          onChangeText={setReminderTime}
        />

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          multiline
          value={description}
          onChangeText={setDescription}
        />

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {editingId ? 'Save Changes' : 'Create Habit'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const PRIMARY = '#4F46E5';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  inner: { flex: 1, padding: 16 },
  label: { fontSize: 14, marginTop: 12, marginBottom: 4, color: '#111827' },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    fontSize: 15,
  },
  row: { flexDirection: 'row', marginTop: 4 },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginRight: 8,
  },
  pillActive: { backgroundColor: '#EEF2FF', borderColor: PRIMARY },
  pillText: { fontSize: 13, color: '#4B5563' },
  pillTextActive: { color: PRIMARY, fontWeight: '600' },
  daysRow: { flexDirection: 'row', marginTop: 8 },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  dayCircleActive: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },
  dayText: { fontSize: 12, color: '#4B5563' },
  dayTextActive: { color: '#FFFFFF', fontWeight: '600' },
  saveButton: {
    marginTop: 24,
    backgroundColor: PRIMARY,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});
