import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getStats } from '../storage/StatsRepository';

export default function StatsScreen() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const s = await getStats();
      setStats(s);
    })();
  }, []);

  if (!stats) {
    return (
      <View style={styles.center}>
        <Text>Loading stats...</Text>
      </View>
    );
  }

  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split('T')[0];
    days.push({
      label: `${d.getDate()}`,
      count: stats.completedPerDay?.[key] || 0,
    });
  }

  const maxCount = Math.max(1, ...days.map(d => d.count));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Stats</Text>
      <Text style={styles.text}>Level {stats.level}</Text>
      <Text style={styles.text}>XP: {stats.xp}</Text>
      <Text style={styles.text}>
        Total completions: {stats.totalCompleted}
      </Text>
      <Text style={styles.text}>
        Longest streak: {stats.longestGlobalStreak} days
      </Text>

      <Text style={[styles.title, { marginTop: 24 }]}>
        Last 7 days
      </Text>
      <View style={styles.chartRow}>
        {days.map((d, idx) => {
          const height = (d.count / maxCount) * 80;
          return (
            <View key={idx} style={styles.chartItem}>
              <View style={[styles.bar, { height }]} />
              <Text style={styles.chartLabel}>{d.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  text: { fontSize: 14, color: '#4B5563' },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 120,
    marginTop: 12,
  },
  chartItem: {
    flex: 1,
    alignItems: 'center',
  },
  bar: {
    width: 16,
    backgroundColor: '#4F46E5',
    borderRadius: 8,
  },
  chartLabel: {
    marginTop: 4,
    fontSize: 10,
    color: '#6B7280',
  },
});
