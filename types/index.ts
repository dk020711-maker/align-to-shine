export interface Exercise {
  id: string;
  name: string;
  category: string;
  unit: string;
}

export interface ExerciseMethod {
  id: string;
  exercise_id: string;
  instructions: string;
  notes: string;
}

export interface WorkoutLog {
  id: string;
  exercise_id: string;
  workout_date: string;
  plan_id: string | null;
  exercise_name?: string;
}

export interface SetRecord {
  id: string;
  log_id: string;
  set_number: number;
  weight: number;
  reps: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface PlanItem {
  id: string;
  plan_id: string;
  exercise_id: string;
  order: number;
  exercise_name?: string;
}

export type ExerciseCategory = 'chest' | 'back' | 'shoulders' | 'legs' | 'arms' | 'core' | 'cardio' | 'other';
export type ExerciseUnit = 'kg' | 'lbs' | 'reps' | 'sec' | 'min';
