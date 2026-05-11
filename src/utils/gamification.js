// src/utils/gamification.js
function levelFromXp(xp) {
  return Math.floor(xp / 100) + 1;
}

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function isYesterday(prevDateStr, todayStr) {
  const prev = new Date(prevDateStr);
  const today = new Date(todayStr);
  const diffMs = today - prev;
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays === 1;
}

export function applyCompletionToHabit(habits, stats, habitId, dateStr) {
  const today = dateStr || getTodayString();
  let longestGlobalStreak = stats.longestGlobalStreak || 0;

  const updatedHabits = habits.map(habit => {
    if (habit.id !== habitId) return habit;

    // Already completed today -> uncomplete (simple)
    if (habit.lastCompletedDate === today) {
      return {
        ...habit,
        lastCompletedDate: null,
        // not rolling back streak to keep logic simple
      };
    }

    let streak = 1;
    if (habit.lastCompletedDate && isYesterday(habit.lastCompletedDate, today)) {
      streak = (habit.streak || 0) + 1;
    }

    const longestStreak = Math.max(habit.longestStreak || 0, streak);
    longestGlobalStreak = Math.max(longestGlobalStreak, longestStreak);

    const history = Array.isArray(habit.history) ? [...habit.history] : [];
    if (!history.includes(today)) {
      history.push(today);
    }

    return {
      ...habit,
      lastCompletedDate: today,
      streak,
      longestStreak,
      history,
      totalCompletions: (habit.totalCompletions || 0) + 1,
    };
  });

  const xpGain = 10;
  const newXp = stats.xp + xpGain;
  const newLevel = levelFromXp(newXp);

  const completedPerDay = { ...(stats.completedPerDay || {}) };
  completedPerDay[today] = (completedPerDay[today] || 0) + 1;

  const updatedStats = {
    xp: newXp,
    level: newLevel,
    totalCompleted: (stats.totalCompleted || 0) + 1,
    longestGlobalStreak,
    completedPerDay,
  };

  return { updatedHabits, updatedStats };
}
