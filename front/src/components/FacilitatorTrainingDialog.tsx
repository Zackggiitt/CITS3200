import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  BookOpen,
  Send,
  GraduationCap
} from 'lucide-react';
import { FacilitatorTrainingDialogProps } from './types/facilitator-training';
import { mockInterestedFacilitators } from './constants/training-facilitators';
import { filterAndSortFacilitators } from './utils/training-helpers';
import { FacilitatorCard } from './FacilitatorCard';

export function FacilitatorTrainingDialog({
  isOpen,
  onClose,
  specializationNeeded,
  sessionActivity,
  onInitiateTraining
}: FacilitatorTrainingDialogProps) {
  const [selectedFacilitators, setSelectedFacilitators] = useState<string[]>([]);
  const [trainingNotes, setTrainingNotes] = useState('');

  // Filter facilitators based on specialization needed
  const relevantFacilitators = filterAndSortFacilitators(mockInterestedFacilitators, specializationNeeded);

  const handleFacilitatorToggle = (facilitatorId: string) => {
    setSelectedFacilitators(prev =>
      prev.includes(facilitatorId)
        ? prev.filter(id => id !== facilitatorId)
        : [...prev, facilitatorId]
    );
  };

  const handleInitiateTraining = () => {
    if (selectedFacilitators.length === 0) return;
    
    onInitiateTraining(selectedFacilitators, trainingNotes);
    
    // Reset state
    setSelectedFacilitators([]);
    setTrainingNotes('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Train Up Facilitators
          </DialogTitle>
          <DialogDescription>
            Select facilitators who have expressed interest in training for "{specializationNeeded}" 
            {sessionActivity && ` for ${sessionActivity} sessions`}. These facilitators completed our questionnaire 
            indicating their willingness to learn new specializations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Summary Stats */}
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-blue-900">{relevantFacilitators.length}</p>
                  <p className="text-sm text-blue-700">Interested Facilitators</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-900">
                    {relevantFacilitators.filter(f => f.interestLevel === 'high').length}
                  </p>
                  <p className="text-sm text-green-700">High Interest</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-900">
                    {relevantFacilitators.filter(f => f.status === 'available').length}
                  </p>
                  <p className="text-sm text-orange-700">Currently Available</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Facilitator List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Available for Training ({relevantFacilitators.length})</h4>
              {selectedFacilitators.length > 0 && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                  {selectedFacilitators.length} selected
                </Badge>
              )}
            </div>

            {relevantFacilitators.length === 0 ? (
              <Card className="border-gray-200 bg-gray-50">
                <CardContent className="p-8 text-center">
                  <BookOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-2">No facilitators have expressed interest in "{specializationNeeded}" training</p>
                  <p className="text-sm text-gray-500">
                    Consider broadening the search criteria or sending out a new interest survey to facilitators.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {relevantFacilitators.map((facilitator) => (
                  <FacilitatorCard
                    key={facilitator.id}
                    facilitator={facilitator}
                    isSelected={selectedFacilitators.includes(facilitator.id)}
                    onToggle={handleFacilitatorToggle}
                    specializationNeeded={specializationNeeded}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Training Notes */}
          {selectedFacilitators.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="training-notes">Training Plan & Notes (Optional)</Label>
              <Textarea
                id="training-notes"
                placeholder="Add notes about the training plan, timeline, resources needed, or specific requirements..."
                value={trainingNotes}
                onChange={(e) => setTrainingNotes(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleInitiateTraining}
            disabled={selectedFacilitators.length === 0}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Send className="h-4 w-4 mr-2" />
            Initiate Training ({selectedFacilitators.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}