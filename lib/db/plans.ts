import { db } from './database';
import type { WorkoutPlan, PlanItem } from '@/types';

export function getAllPlans(): WorkoutPlan[] {
  const rows = db.getAllSync<WorkoutPlan>(
    'SELECT * FROM workout_plans ORDER BY created_at DESC'
  );
  return rows;
}

export function getPlanById(id: string): WorkoutPlan | null {
  const row = db.getFirstSync<WorkoutPlan>('SELECT * FROM workout_plans WHERE id = ?', [id]);
  return row ?? null;
}

export function createPlan(plan: Omit<WorkoutPlan, 'id' | 'created_at'>): WorkoutPlan {
  const id = `plan-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  db.runSync(
    'INSERT INTO workout_plans (id, name, description, created_at) VALUES (?, ?, ?, datetime(\'now\'))',
    [id, plan.name, plan.description ?? '']
  );
  return { ...plan, id, created_at: new Date().toISOString() };
}

export function updatePlan(id: string, plan: Partial<WorkoutPlan>): void {
  const updates: string[] = [];
  const values: (string | number)[] = [];

  if (plan.name !== undefined) {
    updates.push('name = ?');
    values.push(plan.name);
  }
  if (plan.description !== undefined) {
    updates.push('description = ?');
    values.push(plan.description);
  }
  if (updates.length === 0) return;

  values.push(id);
  db.runSync(`UPDATE workout_plans SET ${updates.join(', ')} WHERE id = ?`, values);
}

export function deletePlan(id: string): void {
  db.runSync('DELETE FROM workout_plans WHERE id = ?', [id]);
}

export function getPlanItems(planId: string): (PlanItem & { exercise_name: string })[] {
  const rows = db.getAllSync<PlanItem & { exercise_name: string }>(
    `SELECT pi.*, e.name as exercise_name 
     FROM plan_items pi 
     JOIN exercises e ON pi.exercise_id = e.id 
     WHERE pi.plan_id = ? 
     ORDER BY pi.order, pi.id`,
    [planId]
  );
  return rows;
}

export function addPlanItem(planId: string, exerciseId: string, order: number): void {
  const id = `pi-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  db.runSync(
    'INSERT INTO plan_items (id, plan_id, exercise_id, "order") VALUES (?, ?, ?, ?)',
    [id, planId, exerciseId, order]
  );
}

export function removePlanItem(planId: string, exerciseId: string): void {
  db.runSync('DELETE FROM plan_items WHERE plan_id = ? AND exercise_id = ?', [
    planId,
    exerciseId,
  ]);
}

export function reorderPlanItems(planId: string, items: { id: string; order: number }[]): void {
  const stmt = db.prepareSync('UPDATE plan_items SET "order" = ? WHERE id = ? AND plan_id = ?');
  for (const item of items) {
    stmt.run(item.order, item.id, planId);
  }
}
