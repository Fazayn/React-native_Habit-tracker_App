 // src/storage/habitRepository.js
import { getItem, setItem } from './asyncStorageClient';

const HABITS_KEY = 'habits:list';

export async function getHabits() {
  const habits = await getItem(HABITS_KEY);
  return habits || [];
}

export async function saveHabits(habits) {
  await setItem(HABITS_KEY, habits);
}

export function createHabit(data) {
  const now = new Date().toISOString();
  return {
    id: Date.now().toString(),
    title: data.title,
    emoji: data.emoji || null,
    createdAt: now,
    frequency: data.frequency || 'daily', // 'daily' | 'weekly_days'
    daysOfWeek: data.daysOfWeek || [],   // e.g. [1,2,3,4,5]
    reminderTime: data.reminderTime || null, // "HH:MM"
    streak: 0,
    longestStreak: 0,
    lastCompletedDate: null,
    history: [],
    totalCompletions: 0,
    description: data.description || '',
  };
}

export async function updateHabit(updatedHabit) {
  const habits = await getHabits();
  const next = habits.map(h => (h.id === updatedHabit.id ? updatedHabit : h));
  await saveHabits(next);
  return next;
}

export async function deleteHabit(id) {
  const habits = await getHabits();
  const next = habits.filter(h => h.id !== id);
  await saveHabits(next);
  return next;
}
