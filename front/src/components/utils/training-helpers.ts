import { TrainingInterestedFacilitator } from '../types/facilitator-training';

export const getInterestLevelColor = (level: string) => {
  switch (level) {
    case 'high':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'low':
      return 'bg-gray-100 text-gray-800 border-gray-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'available':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'limited':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'busy':
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

export const filterAndSortFacilitators = (
  facilitators: TrainingInterestedFacilitator[],
  specializationNeeded: string
): TrainingInterestedFacilitator[] => {
  return facilitators
    .filter(facilitator =>
      facilitator.interestedSpecializations.some(spec =>
        spec.toLowerCase().includes(specializationNeeded.toLowerCase()) ||
        specializationNeeded.toLowerCase().includes(spec.toLowerCase())
      )
    )
    .sort((a, b) => {
      // Sort by interest level (high first), then by current skill level
      const interestOrder = { high: 3, medium: 2, low: 1 };
      if (interestOrder[a.interestLevel] !== interestOrder[b.interestLevel]) {
        return interestOrder[b.interestLevel] - interestOrder[a.interestLevel];
      }
      return b.currentSkillLevel - a.currentSkillLevel;
    });
};