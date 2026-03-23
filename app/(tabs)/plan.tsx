import { useState, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Text, View, Card } from '@/components/Themed';
import {
  getAllPlans,
  getPlanById,
  getPlanItems,
  createPlan,
  updatePlan,
  deletePlan,
  addPlanItem,
  removePlanItem,
} from '@/lib/db/plans';
import { getAllExercises } from '@/lib/db/exercises';
import type { WorkoutPlan } from '@/types';
import { useFocusEffect } from 'expo-router';

const CATEGORY_LABELS: Record<string, string> = {
  chest: '가슴',
  back: '등',
  shoulders: '어깨',
  legs: '하체',
  arms: '팔',
  core: '코어',
  cardio: '유산소',
  other: '기타',
};

export default function PlanScreen() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPlan, setEditingPlan] = useState<WorkoutPlan | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [detailPlan, setDetailPlan] = useState<WorkoutPlan | null>(null);
  const [addExerciseModal, setAddExerciseModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setPlans(getAllPlans());
    }, [])
  );

  const openAdd = () => {
    setEditingPlan(null);
    setForm({ name: '', description: '' });
    setModalVisible(true);
  };

  const openEdit = (p: WorkoutPlan) => {
    setEditingPlan(p);
    setForm({ name: p.name, description: p.description ?? '' });
    setModalVisible(true);
  };

  const handleSavePlan = () => {
    if (!form.name.trim()) {
      Alert.alert('알림', '계획 이름을 입력해주세요.');
      return;
    }
    if (editingPlan) {
      updatePlan(editingPlan.id, form);
    } else {
      createPlan(form);
    }
    setPlans(getAllPlans());
    setModalVisible(false);
    Alert.alert('저장 완료', editingPlan ? '수정되었습니다.' : '추가되었습니다.');
  };

  const handleDelete = (p: WorkoutPlan) => {
    Alert.alert('삭제', `"${p.name}"을(를) 삭제할까요?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          deletePlan(p.id);
          setPlans(getAllPlans());
          if (detailPlan?.id === p.id) setDetailPlan(null);
        },
      },
    ]);
  };

  const [planItems, setPlanItems] = useState<
    ReturnType<typeof getPlanItems>
  >([]);

  const openDetail = (p: WorkoutPlan) => {
    setDetailPlan(p);
    setPlanItems(getPlanItems(p.id));
  };
  const exercises = getAllExercises();

  const addExerciseToPlan = (exerciseId: string) => {
    if (!detailPlan) return;
    addPlanItem(detailPlan.id, exerciseId, planItems.length);
    setPlanItems(getPlanItems(detailPlan.id));
  };

  const removeExerciseFromPlan = (exerciseId: string) => {
    if (!detailPlan) return;
    removePlanItem(detailPlan.id, exerciseId);
    setPlanItems(getPlanItems(detailPlan.id));
  };

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
        <Text style={styles.addBtnText}>+ 운동 계획 만들기</Text>
      </TouchableOpacity>

      {plans.map((p) => (
        <Card key={p.id} style={styles.planCard}>
          <TouchableOpacity onPress={() => openDetail(p)} style={styles.planContent}>
            <Text style={styles.planName}>{p.name}</Text>
            {p.description ? (
              <Text style={styles.planDesc}>{p.description}</Text>
            ) : null}
          </TouchableOpacity>
          <View style={styles.planActions}>
            <TouchableOpacity onPress={() => openEdit(p)}>
              <Text style={styles.actionText}>수정</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(p)}>
              <Text style={styles.deleteText}>삭제</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ))}

      {/* 계획 추가/수정 모달 */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingPlan ? '계획 수정' : '계획 만들기'}
            </Text>
            <Text style={styles.label}>이름</Text>
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={(v) => setForm({ ...form, name: v })}
              placeholder="예: 상체 Day"
            />
            <Text style={styles.label}>설명 (선택)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={form.description}
              onChangeText={(v) => setForm({ ...form, description: v })}
              placeholder="계획 설명"
              multiline
            />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSavePlan}>
              <Text style={styles.saveBtnText}>저장</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text>취소</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 계획 상세 모달 */}
      <Modal
        visible={!!detailPlan}
        animationType="slide"
        transparent
        onRequestClose={() => setDetailPlan(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {detailPlan && (
              <>
                <Text style={styles.modalTitle}>{detailPlan.name}</Text>
                {detailPlan.description ? (
                  <Text style={styles.planDesc}>{detailPlan.description}</Text>
                ) : null}
                <Text style={styles.label}>포함 운동</Text>
                {planItems.map((item, idx) => (
                  <View key={item.id} style={styles.planItemRow}>
                    <Text style={styles.planItemNum}>{idx + 1}.</Text>
                    <Text style={styles.planItemName}>{item.exercise_name}</Text>
                    <TouchableOpacity
                      onPress={() => removeExerciseFromPlan(item.exercise_id)}
                    >
                      <Text style={styles.removeText}>삭제</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={styles.addExBtn}
                  onPress={() => setAddExerciseModal(true)}
                >
                  <Text style={styles.addExBtnText}>+ 운동 추가</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setDetailPlan(null)}
                >
                  <Text>닫기</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* 운동 선택 모달 */}
      <Modal
        visible={addExerciseModal}
        animationType="slide"
        transparent
        onRequestClose={() => setAddExerciseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '70%' }]}>
            <Text style={styles.modalTitle}>운동 추가</Text>
            <ScrollView>
              {exercises
                .filter(
                  (ex) =>
                    !planItems.some((pi) => pi.exercise_id === ex.id)
                )
                .map((ex) => (
                  <TouchableOpacity
                    key={ex.id}
                    style={styles.exerciseItem}
                    onPress={() => {
                      addExerciseToPlan(ex.id);
                      setAddExerciseModal(false);
                    }}
                  >
                    <Text>{ex.name}</Text>
                    <Text style={styles.exerciseCat}>
                      {CATEGORY_LABELS[ex.category] ?? ex.category}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setAddExerciseModal(false)}
            >
              <Text>취소</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  addBtn: {
    margin: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#0ea5e9',
    borderRadius: 12,
    alignItems: 'center',
  },
  addBtnText: { color: '#0ea5e9', fontWeight: '600', fontSize: 16 },
  planCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planContent: { flex: 1 },
  planName: { fontSize: 16, fontWeight: '600' },
  planDesc: { fontSize: 14, opacity: 0.7, marginTop: 4 },
  planActions: { flexDirection: 'row', gap: 16 },
  actionText: { color: '#0ea5e9' },
  deleteText: { color: '#ef4444' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 16, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: { minHeight: 60, textAlignVertical: 'top' },
  planItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  planItemNum: { width: 24, fontWeight: '600' },
  planItemName: { flex: 1 },
  removeText: { color: '#ef4444' },
  addExBtn: {
    marginTop: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#0ea5e9',
    borderRadius: 8,
    alignItems: 'center',
  },
  addExBtnText: { color: '#0ea5e9', fontWeight: '600' },
  exerciseItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  exerciseCat: { fontSize: 12, opacity: 0.7, marginTop: 4 },
  saveBtn: {
    marginTop: 24,
    backgroundColor: '#0ea5e9',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  cancelBtn: { marginTop: 12, padding: 16, alignItems: 'center' },
});
