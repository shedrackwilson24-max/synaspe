import { 
  collection, 
  doc, 
  addDoc, 
  serverTimestamp, 
  onSnapshot, 
  query, 
  orderBy, 
  limit, 
  where,
  Timestamp,
  setDoc
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface Workout {
  id?: string;
  workoutName: string;
  startTime: string;
  status: 'active' | 'completed';
  type: 'Strength' | 'Cardio' | 'HIIT' | 'Neural' | 'Mobility';
  duration?: number;
  calories?: number;
  timestamp: number;
}

export interface HealthMetric {
  value: number;
  label: string;
  updatedAt: string;
}

export const WorkoutService = {
  async startWorkout(workoutName: string, type: Workout['type'] = 'Neural') {
    if (!auth.currentUser) return;
    const path = `users/${auth.currentUser.uid}/workouts`;
    try {
      const workoutData = {
        workoutName,
        type,
        startTime: new Date().toISOString(),
        status: 'active',
        timestamp: Date.now(),
        calories: 0,
        duration: 0
      };
      await addDoc(collection(db, path), workoutData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async addManualWorkout(data: { name: string; duration: number; calories: number; type?: Workout['type'] }) {
    if (!auth.currentUser) return;
    const path = `users/${auth.currentUser.uid}/workouts`;
    try {
      const workoutData = {
        workoutName: data.name,
        type: data.type || 'Strength',
        duration: data.duration,
        calories: data.calories,
        startTime: new Date().toISOString(),
        status: 'completed',
        timestamp: Date.now()
      };
      await addDoc(collection(db, path), workoutData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  subscribeToWorkouts(callback: (workouts: Workout[]) => void) {
    if (!auth.currentUser) return () => {};
    const path = `users/${auth.currentUser.uid}/workouts`;
    const q = query(
      collection(db, path),
      orderBy('timestamp', 'desc'),
      limit(10)
    );

    return onSnapshot(q, (snapshot) => {
      const workouts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Workout[];
      callback(workouts);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  subscribeToHealthMetric(metricId: string, callback: (metric: HealthMetric | null) => void) {
    if (!auth.currentUser) return () => {};
    const path = `users/${auth.currentUser.uid}/health/${metricId}`;
    
    return onSnapshot(doc(db, path), (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as HealthMetric);
      } else {
        callback(null);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  },

  async updateHealthMetric(metricId: string, value: number, label: string) {
    if (!auth.currentUser) return;
    const path = `users/${auth.currentUser.uid}/health/${metricId}`;
    try {
      await setDoc(doc(db, path), {
        value,
        label,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async updateWorkout(workoutId: string, data: Partial<Workout>) {
    if (!auth.currentUser) return;
    const path = `users/${auth.currentUser.uid}/workouts/${workoutId}`;
    try {
      await setDoc(doc(db, path), {
        ...data,
        timestamp: Date.now() // Update timestamp on edit to maintain order if desired, or omit if immutable
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteWorkout(workoutId: string) {
    if (!auth.currentUser) return;
    const path = `users/${auth.currentUser.uid}/workouts/${workoutId}`;
    try {
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
};
