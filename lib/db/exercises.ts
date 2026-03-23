import { db } from './database';
import type { Exercise, ExerciseMethod } from '@/types';

export function getAllExercises(): Exercise[] {
  const rows = db.getAllSync<Exercise>('SELECT * FROM exercises ORDER BY category, name');
  return rows;
}

export function getExercisesByCategory(category: string): Exercise[] {
  const rows = db.getAllSync<Exercise>(
    'SELECT * FROM exercises WHERE category = ? ORDER BY name',
    [category]
  );
  return rows;
}

export function getExerciseById(id: string): Exercise | null {
  const row = db.getFirstSync<Exercise>('SELECT * FROM exercises WHERE id = ?', [id]);
  return row ?? null;
}

export function createExercise(exercise: Omit<Exercise, 'id'>): Exercise {
  const id = `ex-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  db.runSync(
    'INSERT INTO exercises (id, name, category, unit) VALUES (?, ?, ?, ?)',
    [id, exercise.name, exercise.category, exercise.unit]
  );
  return { ...exercise, id };
}

export function updateExercise(id: string, exercise: Partial<Exercise>): void {
  const updates: string[] = [];
  const values: (string | number)[] = [];

  if (exercise.name !== undefined) {
    updates.push('name = ?');
    values.push(exercise.name);
  }
  if (exercise.category !== undefined) {
    updates.push('category = ?');
    values.push(exercise.category);
  }
  if (exercise.unit !== undefined) {
    updates.push('unit = ?');
    values.push(exercise.unit);
  }
  if (updates.length === 0) return;

  values.push(id);
  db.runSync(`UPDATE exercises SET ${updates.join(', ')} WHERE id = ?`, values);
}

export function deleteExercise(id: string): void {
  db.runSync('DELETE FROM exercises WHERE id = ?', [id]);
}

export function getExerciseMethod(exerciseId: string): ExerciseMethod | null {
  const row = db.getFirstSync<ExerciseMethod>(
    'SELECT * FROM exercise_methods WHERE exercise_id = ?',
    [exerciseId]
  );
  return row ?? null;
}

export function upsertExerciseMethod(method: Omit<ExerciseMethod, 'id'>): void {
  const existing = db.getFirstSync<ExerciseMethod>(
    'SELECT id FROM exercise_methods WHERE exercise_id = ?',
    [method.exercise_id]
  );
  const id = existing?.id ?? `em-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  if (existing) {
    db.runSync(
      'UPDATE exercise_methods SET instructions = ?, notes = ? WHERE id = ?',
      [method.instructions, method.notes, id]
    );
  } else {
    db.runSync(
      'INSERT INTO exercise_methods (id, exercise_id, instructions, notes) VALUES (?, ?, ?, ?)',
      [id, method.exercise_id, method.instructions, method.notes]
    );
  }
}
