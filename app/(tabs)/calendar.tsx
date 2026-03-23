import { useState, useCallback } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Text, View, Card } from '@/components/Themed';
import { getLogsByDate, getLogsByDateRange } from '@/lib/db/logs';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

export default function CalendarScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];
  const [selected, setSelected] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'));

  const workoutDates = getLogsByDateRange(
    format(startOfMonth(new Date(month)), 'yyyy-MM-dd'),
    format(endOfMonth(new Date(month)), 'yyyy-MM-dd')
  );
  const markedDates: Record<string, { selected?: boolean; marked?: boolean }> = {};
  workoutDates.forEach((d) => {
    markedDates[d] = { marked: true };
  });
  if (selected) {
    markedDates[selected] = { ...markedDates[selected], selected: true };
  }

  const dayLogs = getLogsByDate(selected);

  return (
    <ScrollView style={styles.container}>
      <Calendar
        current={month}
        onDayPress={(day) => setSelected(day.dateString)}
        onMonthChange={(m) => setMonth(m.dateString)}
        markedDates={markedDates}
        theme={{
          backgroundColor: colors.card,
          calendarBackground: colors.card,
          textSectionTitleColor: colors.text,
          selectedDayBackgroundColor: colors.primary,
          selectedDayTextColor: '#fff',
          todayTextColor: colors.primary,
          dayTextColor: colors.text,
          textDisabledColor: colors.textSecondary,
          dotColor: colors.primary,
          selectedDotColor: '#fff',
          arrowColor: colors.primary,
          monthTextColor: colors.text,
        }}
      />
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {format(new Date(selected), 'M월 d일 (EEE)', { locale: ko })} 기록
        </Text>
        {dayLogs.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>이 날 운동 기록이 없어요.</Text>
          </Card>
        ) : (
          dayLogs.map((log) => (
            <Card key={log.id}>
              <Text style={styles.logExercise}>{log.exercise_name}</Text>
              <Text style={styles.logSets}>
                {log.sets.map((s) => `${s.weight}kg × ${s.reps}회`).join(' / ')}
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
  section: { marginTop: 16, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  emptyText: { fontSize: 16 },
  logExercise: { fontSize: 16, fontWeight: '600' },
  logSets: { fontSize: 14, opacity: 0.8, marginTop: 4 },
});
