import { useState, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text, View, Card } from '@/components/Themed';
import { getAllExercises } from '@/lib/db/exercises';
import { getAllPlans } from '@/lib/db/plans';
import { getPlanItems } from '@/lib/db/plans';
import { createWorkoutLog } from '@/lib/db/logs';
import { format } from 'date-fns';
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

interface SetInput {
  weight: string;
  reps: string;
}

export default function LogScreen() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [exercises, setExercises] = useState(getAllExercises());
  const [plans, setPlans] = useState(getAllPlans());
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [sets, setSets] = useState<SetInput[]>([{ weight: '', reps: '' }]);

  useFocusEffect(
    useCallback(() => {
      setExercises(getAllExercises());
      setPlans(getAllPlans());
    }, [])
  );

  const addSet = () => setSets([...sets, { weight: '', reps: '' }]);
  const removeSet = (i: number) => {
    if (sets.length <= 1) return;
    setSets(sets.filter((_, idx) => idx !== i));
  };
  const updateSet = (i: number, field: 'weight' | 'reps', val: string) => {
    const next = [...sets];
    next[i] = { ...next[i], [field]: val };
    setSets(next);
  };

  const handleSave = () => {
    if (!selectedExerciseId) {
      Alert.alert('알림', '운동을 선택해주세요.');
      return;
    }
    const validSets = sets.filter((s) => s.weight !== '' && s.reps !== '');
    if (validSets.length === 0) {
      Alert.alert('알림', '세트 정보를 입력해주세요.');
      return;
    }
    createWorkoutLog(
      selectedExerciseId,
      date,
      selectedPlanId,
      validSets.map((s, i) => ({
        set_number: i + 1,
        weight: parseFloat(s.weight) || 0,
        reps: parseInt(s.reps, 10) || 0,
      }))
    );
    Alert.alert('저장 완료', '운동 기록이 저장되었습니다.');
    setSelectedExerciseId(null);
    setSets([{ weight: '', reps: '' }]);
  };

  const planExercises = selectedPlanId ? getPlanItems(selectedPlanId) : [];
  const showExercises = selectedPlanId ? planExercises : exercises;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <Text style={styles.label}>날짜</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="yyyy-MM-dd"
          />
        </Card>

        <Card>
          <Text style={styles.label}>운동 계획 (선택)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.chip, !selectedPlanId && styles.chipSelected]}
              onPress={() => {
                setSelectedPlanId(null);
                setSelectedExerciseId(null);
              }}
            >
              <Text>전체</Text>
            </TouchableOpacity>
            {plans.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[styles.chip, selectedPlanId === p.id && styles.chipSelected]}
                onPress={() => {
                  setSelectedPlanId(p.id);
                  setSelectedExerciseId(null);
                }}
              >
                <Text>{p.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card>

        <Card>
          <Text style={styles.label}>운동 선택</Text>
          <ScrollView style={styles.exerciseList} nestedScrollEnabled>
            {showExercises.map((ex) => (
              <TouchableOpacity
                key={'id' in ex ? ex.id : ex.exercise_id}
                style={[
                  styles.exerciseItem,
                  selectedExerciseId === ('id' in ex ? ex.id : ex.exercise_id) &&
                    styles.exerciseItemSelected,
                ]}
                onPress={() =>
                  setSelectedExerciseId('id' in ex ? ex.id : ex.exercise_id)
                }
              >
                <Text>{'name' in ex ? ex.name : ex.exercise_name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card>

        {selectedExerciseId && (
          <Card>
            <Text style={styles.label}>세트</Text>
            {sets.map((s, i) => (
              <View key={i} style={styles.setRow}>
                <Text style={styles.setNum}>{i + 1}세트</Text>
                <TextInput
                  style={styles.setInput}
                  placeholder="무게"
                  keyboardType="decimal-pad"
                  value={s.weight}
                  onChangeText={(v) => updateSet(i, 'weight', v)}
                />
                <TextInput
                  style={styles.setInput}
                  placeholder="횟수"
                  keyboardType="number-pad"
                  value={s.reps}
                  onChangeText={(v) => updateSet(i, 'reps', v)}
                />
                <TouchableOpacity onPress={() => removeSet(i)}>
                  <Text style={styles.removeBtn}>삭제</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.addSetBtn} onPress={addSet}>
              <Text style={styles.addSetText}>+ 세트 추가</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>저장</Text>
            </TouchableOpacity>
          </Card>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  chipSelected: { backgroundColor: '#0ea5e9', borderColor: '#0ea5e9' },
  exerciseList: { maxHeight: 160 },
  exerciseItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  exerciseItemSelected: { backgroundColor: 'rgba(14,165,233,0.2)' },
  setRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  setNum: { width: 40, fontWeight: '600' },
  setInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 8,
    marginHorizontal: 4,
  },
  removeBtn: { color: '#ef4444', marginLeft: 8 },
  addSetBtn: { marginTop: 8, padding: 12, alignItems: 'center' },
  addSetText: { color: '#0ea5e9', fontWeight: '600' },
  saveBtn: {
    marginTop: 16,
    backgroundColor: '#0ea5e9',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
