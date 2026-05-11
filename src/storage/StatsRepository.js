// src/storage/statsRepository.js
import { getItem, setItem } from './asyncStorageClient';
import { applyCompletionToHabit } from '../utils/gamification';

const STATS_KEY = 'user:stats';

export async function getStats() {
  const stats = await getItem(STATS_KEY);
  return (
    stats || {
      xp: 0,
      level: 1,
      totalCompleted: 0,
      longestGlobalStreak: 0,
      completedPerDay: {}, // { '2026-01-17': 3 }
    }
  );
}

export async function saveStats(stats) {
  await setItem(STATS_KEY, stats);
}

// Toggle completion for a habit and update stats + habit
export async function completeHabitWithStats(habits, habitId, dateStr) {
  const stats = await getStats();
  const { updatedHabits, updatedStats } = applyCompletionToHabit(
    habits,
    stats,
    habitId,
    dateStr,
  );
  await setItem('habits:list', updatedHabits);
  await saveStats(updatedStats);
  return { habits: updatedHabits, stats: updatedStats };
}
