import { db } from './database';
import type { WorkoutLog, SetRecord } from '@/types';

export interface WorkoutLogWithSets extends WorkoutLog {
  sets: SetRecord[];
  exercise_name?: string;
}

export function getLogsByDate(date: string): WorkoutLogWithSets[] {
  const logs = db.getAllSync<WorkoutLog & { exercise_name: string }>(
    `SELECT wl.*, e.name as exercise_name 
     FROM workout_logs wl 
     JOIN exercises e ON wl.exercise_id = e.id 
     WHERE wl.workout_date = ? 
     ORDER BY wl.id`,
    [date]
  );

  return logs.map((log) => {
    const sets = db.getAllSync<SetRecord>(
      'SELECT * FROM set_records WHERE log_id = ? ORDER BY set_number',
      [log.id]
    );
    return { ...log, sets };
  });
}

export function getLogsByDateRange(startDate: string, endDate: string): string[] {
  const rows = db.getAllSync<{ workout_date: string }>(
    'SELECT DISTINCT workout_date FROM workout_logs WHERE workout_date BETWEEN ? AND ?',
    [startDate, endDate]
  );
  return rows.map((r) => r.workout_date);
}

export function createWorkoutLog(
  exerciseId: string,
  workoutDate: string,
  planId: string | null,
  sets: Omit<SetRecord, 'id' | 'log_id'>[]
): WorkoutLog {
  const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  db.runSync(
    'INSERT INTO workout_logs (id, exercise_id, workout_date, plan_id) VALUES (?, ?, ?, ?)',
    [id, exerciseId, workoutDate, planId ?? null]
  );

  const insertSet = db.prepareSync(
    'INSERT INTO set_records (id, log_id, set_number, weight, reps) VALUES (?, ?, ?, ?, ?)'
  );
  for (const s of sets) {
    const setId = `set-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    insertSet.run(setId, id, s.set_number, s.weight, s.reps);
  }

  const row = db.getFirstSync<WorkoutLog>('SELECT * FROM workout_logs WHERE id = ?', [id])!;
  return row;
}

export function updateWorkoutLogSets(logId: string, sets: Omit<SetRecord, 'id' | 'log_id'>[]): void {
  db.runSync('DELETE FROM set_records WHERE log_id = ?', [logId]);
  const insertSet = db.prepareSync(
    'INSERT INTO set_records (id, log_id, set_number, weight, reps) VALUES (?, ?, ?, ?, ?)'
  );
  for (const s of sets) {
    const setId = `set-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    insertSet.run(setId, logId, s.set_number, s.weight, s.reps);
  }
}

export function deleteWorkoutLog(id: string): void {
  db.runSync('DELETE FROM workout_logs WHERE id = ?', [id]);
}

export function getRecentLogs(limit: number = 10): (WorkoutLogWithSets & { unit?: string })[] {
  const logs = db.getAllSync<WorkoutLog & { exercise_name: string; unit: string }>(
    `SELECT wl.*, e.name as exercise_name, e.unit 
     FROM workout_logs wl 
     JOIN exercises e ON wl.exercise_id = e.id 
     ORDER BY wl.workout_date DESC, wl.id DESC 
     LIMIT ?`,
    [limit]
  );

  return logs.map((log) => {
    const sets = db.getAllSync<SetRecord>(
      'SELECT * FROM set_records WHERE log_id = ? ORDER BY set_number',
      [log.id]
    );
    return { ...log, sets };
  });
}

export function getWorkoutDaysInRange(startDate: string, endDate: string): number {
  const row = db.getFirstSync<{ count: number }>(
    'SELECT COUNT(DISTINCT workout_date) as count FROM workout_logs WHERE workout_date BETWEEN ? AND ?',
    [startDate, endDate]
  );
  return row?.count ?? 0;
}

export function getExerciseProgress(exerciseId: string, limit: number = 20): {
  date: string;
  maxWeight: number;
  totalVolume: number;
}[] {
  const rows = db.getAllSync<{ workout_date: string; max_weight: number; total_volume: number }>(
    `SELECT wl.workout_date, 
            MAX(sr.weight) as max_weight, 
            SUM(sr.weight * sr.reps) as total_volume
     FROM workout_logs wl
     JOIN set_records sr ON wl.id = sr.log_id
     WHERE wl.exercise_id = ?
     GROUP BY wl.workout_date
     ORDER BY wl.workout_date DESC
     LIMIT ?`,
    [exerciseId, limit]
  );
  return rows.map((r) => ({
    date: r.workout_date,
    maxWeight: r.max_weight,
    totalVolume: r.total_volume,
  }));
}
