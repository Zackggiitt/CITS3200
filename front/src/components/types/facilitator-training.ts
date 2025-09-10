export interface TrainingInterestedFacilitator {
  id: string;
  name: string;
  email: string;
  phone: string;
  currentSpecializations: string[];
  interestedSpecializations: string[];
  availability: string[];
  interestLevel: 'high' | 'medium' | 'low';
  currentSkillLevel: number; // 1-10 scale
  estimatedTrainingTime: string;
  previousTraining: string[];
  motivationNote: string;
  currentSessions: number;
  maxSessionsPerWeek: number;
  status: 'available' | 'limited' | 'busy';
}

export interface FacilitatorTrainingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  specializationNeeded: string;
  sessionActivity?: string;
  onInitiateTraining: (facilitatorIds: string[], trainingNotes: string) => void;
}