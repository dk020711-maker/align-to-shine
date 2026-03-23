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
  getAllExercises,
  getExerciseById,
  getExerciseMethod,
  createExercise,
  updateExercise,
  deleteExercise,
  upsertExerciseMethod,
} from '@/lib/db/exercises';
import type { Exercise, ExerciseMethod } from '@/types';
import { useFocusEffect } from 'expo-router';

const CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: 'chest', label: '가슴' },
  { value: 'back', label: '등' },
  { value: 'shoulders', label: '어깨' },
  { value: 'legs', label: '하체' },
  { value: 'arms', label: '팔' },
  { value: 'core', label: '코어' },
  { value: 'cardio', label: '유산소' },
  { value: 'other', label: '기타' },
];

const UNIT_OPTIONS = [
  { value: 'kg', label: 'kg' },
  { value: 'lbs', label: 'lbs' },
  { value: 'reps', label: '횟수' },
  { value: 'sec', label: '초' },
  { value: 'min', label: '분' },
];

export default function LibraryScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [form, setForm] = useState({ name: '', category: 'other', unit: 'kg' });
  const [methodForm, setMethodForm] = useState({ instructions: '', notes: '' });

  useFocusEffect(
    useCallback(() => {
      setExercises(getAllExercises());
    }, [])
  );

  const filtered = exercises.filter((ex) => {
    const matchSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCategory || ex.category === filterCategory;
    return matchSearch && matchCat;
  });

  const openAdd = () => {
    setEditingExercise(null);
    setForm({ name: '', category: 'other', unit: 'kg' });
    setMethodForm({ instructions: '', notes: '' });
    setModalVisible(true);
  };

  const openEdit = (ex: Exercise) => {
    setEditingExercise(ex);
    setForm({ name: ex.name, category: ex.category, unit: ex.unit });
    const method = getExerciseMethod(ex.id);
    setMethodForm({
      instructions: method?.instructions ?? '',
      notes: method?.notes ?? '',
    });
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      Alert.alert('알림', '운동 이름을 입력해주세요.');
      return;
    }
    if (editingExercise) {
      updateExercise(editingExercise.id, form);
      upsertExerciseMethod({
        exercise_id: editingExercise.id,
        instructions: methodForm.instructions,
        notes: methodForm.notes,
      });
    } else {
      createExercise(form);
    }
    setExercises(getAllExercises());
    setModalVisible(false);
    Alert.alert('저장 완료', editingExercise ? '수정되었습니다.' : '추가되었습니다.');
  };

  const handleDelete = (ex: Exercise) => {
    Alert.alert('삭제', `"${ex.name}"을(를) 삭제할까요?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          deleteExercise(ex.id);
          setExercises(getAllExercises());
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Card>
        <TextInput
          style={styles.search}
          placeholder="운동 검색"
          value={search}
          onChangeText={setSearch}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          <TouchableOpacity
            style={[styles.chip, !filterCategory && styles.chipSelected]}
            onPress={() => setFilterCategory(null)}
          >
            <Text>전체</Text>
          </TouchableOpacity>
          {CATEGORY_OPTIONS.map((c) => (
            <TouchableOpacity
              key={c.value}
              style={[styles.chip, filterCategory === c.value && styles.chipSelected]}
              onPress={() => setFilterCategory(c.value)}
            >
              <Text>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Card>

      <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
        <Text style={styles.addBtnText}>+ 운동 추가</Text>
      </TouchableOpacity>

      {filtered.map((ex) => (
        <Card key={ex.id} style={styles.exerciseCard}>
          <TouchableOpacity onPress={() => openEdit(ex)} style={styles.exerciseContent}>
            <View>
              <Text style={styles.exerciseName}>{ex.name}</Text>
              <Text style={styles.exerciseMeta}>
                {CATEGORY_OPTIONS.find((c) => c.value === ex.category)?.label ?? ex.category} ·{' '}
                {ex.unit}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(ex)}>
            <Text style={styles.deleteText}>삭제</Text>
          </TouchableOpacity>
        </Card>
      ))}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editingExercise ? '운동 수정' : '운동 추가'}
              </Text>
              <Text style={styles.label}>이름</Text>
              <TextInput
                style={styles.input}
                value={form.name}
                onChangeText={(v) => setForm({ ...form, name: v })}
                placeholder="운동 이름"
              />
              <Text style={styles.label}>카테고리</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {CATEGORY_OPTIONS.map((c) => (
                  <TouchableOpacity
                    key={c.value}
                    style={[
                      styles.chip,
                      form.category === c.value && styles.chipSelected,
                    ]}
                    onPress={() => setForm({ ...form, category: c.value })}
                  >
                    <Text>{c.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.label}>단위</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {UNIT_OPTIONS.map((u) => (
                  <TouchableOpacity
                    key={u.value}
                    style={[
                      styles.chip,
                      form.unit === u.value && styles.chipSelected,
                    ]}
                    onPress={() => setForm({ ...form, unit: u.value })}
                  >
                    <Text>{u.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.label}>운동 방법</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={methodForm.instructions}
                onChangeText={(v) =>
                  setMethodForm({ ...methodForm, instructions: v })
                }
                placeholder="자세, 동작 방법 등을 적어주세요"
                multiline
              />
              <Text style={styles.label}>메모</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={methodForm.notes}
                onChangeText={(v) => setMethodForm({ ...methodForm, notes: v })}
                placeholder="추가 메모"
                multiline
              />
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>저장</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text>취소</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  search: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  filters: { marginBottom: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  chipSelected: { backgroundColor: '#0ea5e9', borderColor: '#0ea5e9' },
  addBtn: {
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#0ea5e9',
    borderRadius: 12,
    alignItems: 'center',
  },
  addBtnText: { color: '#0ea5e9', fontWeight: '600', fontSize: 16 },
  exerciseCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exerciseContent: { flex: 1 },
  exerciseName: { fontSize: 16, fontWeight: '600' },
  exerciseMeta: { fontSize: 14, opacity: 0.7, marginTop: 4 },
  deleteText: { color: '#ef4444', marginLeft: 12 },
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
    maxHeight: '90%',
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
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
