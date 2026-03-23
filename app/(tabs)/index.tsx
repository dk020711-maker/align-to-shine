import { ScrollView, StyleSheet } from 'react-native';
import { Text, View, Card } from '@/components/Themed';
import { getRecentLogs, getWorkoutDaysInRange } from '@/lib/db/logs';
import { format, startOfWeek, endOfWeek, subDays } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export default function HomeScreen() {
  const [recentLogs, setRecentLogs] = useState<ReturnType<typeof getRecentLogs>>([]);
  const [weekDays, setWeekDays] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setRecentLogs(getRecentLogs(5));
      const now = new Date();
      const start = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');
      const end = format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');
      setWeekDays(getWorkoutDaysInRange(start, end));
    }, [])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>이번 주 운동</Text>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{weekDays}일</Text>
          <Text style={styles.statLabel}>운동한 날</Text>
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>최근 기록</Text>
        {recentLogs.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>아직 운동 기록이 없어요.</Text>
            <Text style={styles.emptySubtext}>기록 탭에서 운동을 시작해보세요!</Text>
          </Card>
        ) : (
          recentLogs.map((log) => (
            <Card key={log.id}>
              <Text style={styles.logDate}>
                {format(new Date(log.workout_date), 'M월 d일 (EEE)', { locale: ko })}
              </Text>
              <Text style={styles.logExercise}>{log.exercise_name}</Text>
              <Text style={styles.logSets}>
                {log.sets
                  .map((s) => {
                    const unit = (log as { unit?: string }).unit || 'kg';
                    const unitStr = unit === 'sec' ? '초' : unit === 'min' ? '분' : unit;
                    return `${s.weight}${unitStr} × ${s.reps}회`;
                  })
                  .join(' / ')}
              </Text>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 24 },
  section: { marginTop: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  statCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  statValue: { fontSize: 32, fontWeight: 'bold' },
  statLabel: { fontSize: 14, opacity: 0.8, marginTop: 4 },
  emptyText: { fontSize: 16 },
  emptySubtext: { fontSize: 14, opacity: 0.7, marginTop: 4 },
  logDate: { fontSize: 12, opacity: 0.7 },
  logExercise: { fontSize: 16, fontWeight: '600', marginTop: 4 },
  logSets: { fontSize: 14, opacity: 0.8, marginTop: 4 },
});
