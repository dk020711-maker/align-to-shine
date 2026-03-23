import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('aligntoshine.db');

export function initDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      unit TEXT NOT NULL DEFAULT 'kg'
    );

    CREATE TABLE IF NOT EXISTS exercise_methods (
      id TEXT PRIMARY KEY NOT NULL,
      exercise_id TEXT NOT NULL,
      instructions TEXT,
      notes TEXT,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workout_plans (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS plan_items (
      id TEXT PRIMARY KEY NOT NULL,
      plan_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      \`order\` INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (plan_id) REFERENCES workout_plans(id) ON DELETE CASCADE,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id)
    );

    CREATE TABLE IF NOT EXISTS workout_logs (
      id TEXT PRIMARY KEY NOT NULL,
      exercise_id TEXT NOT NULL,
      workout_date TEXT NOT NULL,
      plan_id TEXT,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id),
      FOREIGN KEY (plan_id) REFERENCES workout_plans(id)
    );

    CREATE TABLE IF NOT EXISTS set_records (
      id TEXT PRIMARY KEY NOT NULL,
      log_id TEXT NOT NULL,
      set_number INTEGER NOT NULL,
      weight REAL NOT NULL DEFAULT 0,
      reps INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (log_id) REFERENCES workout_logs(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_workout_logs_date ON workout_logs(workout_date);
    CREATE INDEX IF NOT EXISTS idx_workout_logs_exercise ON workout_logs(exercise_id);
    CREATE INDEX IF NOT EXISTS idx_set_records_log ON set_records(log_id);
    CREATE INDEX IF NOT EXISTS idx_exercise_methods_exercise ON exercise_methods(exercise_id);
    CREATE INDEX IF NOT EXISTS idx_plan_items_plan ON plan_items(plan_id);
  `);
  seedDefaultExercises();
}

function seedDefaultExercises() {
  const count = db.getFirstSync<{ count: number }>('SELECT COUNT(*) as count FROM exercises');
  if (count.count > 0) return;

  const defaultExercises = [
    { id: 'ex-1', name: '스쿼트', category: 'legs', unit: 'kg' },
    { id: 'ex-2', name: '벤치프레스', category: 'chest', unit: 'kg' },
    { id: 'ex-3', name: '데드리프트', category: 'back', unit: 'kg' },
    { id: 'ex-4', name: '오버헤드 프레스', category: 'shoulders', unit: 'kg' },
    { id: 'ex-5', name: '바벨 로우', category: 'back', unit: 'kg' },
    { id: 'ex-6', name: '덤벨 컬', category: 'arms', unit: 'kg' },
    { id: 'ex-7', name: '레그 프레스', category: 'legs', unit: 'kg' },
    { id: 'ex-8', name: '플랭크', category: 'core', unit: 'sec' },
  ];

  const insert = db.prepareSync(
    'INSERT INTO exercises (id, name, category, unit) VALUES (?, ?, ?, ?)'
  );

  for (const ex of defaultExercises) {
    insert.run(ex.id, ex.name, ex.category, ex.unit);
  }
}

export { db };
