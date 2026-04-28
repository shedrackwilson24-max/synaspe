export type FitnessGoal = string;

export interface UserProfile {
  userId: string;
  name: string;
  age: number;
  fitnessGoal: FitnessGoal;
  onboardingCompleted: boolean;
  photoURL?: string;
  createdAt?: string;
}
