import React from 'react';
import { Card, CardContent } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import {
  Star,
  Clock,
  Users,
  CheckCircle,
  MessageSquare,
  Award,
  Mail,
  Phone,
  Calendar
} from 'lucide-react';
import { TrainingInterestedFacilitator } from './types/facilitator-training';
import { getInterestLevelColor, getStatusColor } from './utils/training-helpers';

interface FacilitatorCardProps {
  facilitator: TrainingInterestedFacilitator;
  isSelected: boolean;
  onToggle: (facilitatorId: string) => void;
  specializationNeeded: string;
}

export function FacilitatorCard({ 
  facilitator, 
  isSelected, 
  onToggle, 
  specializationNeeded 
}: FacilitatorCardProps) {
  return (
    <Card className={`transition-all duration-200 ${
      isSelected 
        ? 'border-blue-300 bg-blue-50 shadow-md' 
        : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
    }`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <Checkbox
            id={facilitator.id}
            checked={isSelected}
            onCheckedChange={() => onToggle(facilitator.id)}
            className="mt-1"
          />
          
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-blue-100 text-blue-700">
              {facilitator.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <Label htmlFor={facilitator.id} className="text-base font-medium cursor-pointer">
                  {facilitator.name}
                </Label>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className={getInterestLevelColor(facilitator.interestLevel)}>
                    <Star className="h-3 w-3 mr-1" />
                    {facilitator.interestLevel} interest
                  </Badge>
                  <Badge variant="outline" className={getStatusColor(facilitator.status)}>
                    {facilitator.status}
                  </Badge>
                  <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300">
                    Skill Level {facilitator.currentSkillLevel}/10
                  </Badge>
                </div>
              </div>
              
              <div className="text-right text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{facilitator.estimatedTrainingTime}</span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Users className="h-3 w-3" />
                  <span>{facilitator.currentSessions}/{facilitator.maxSessionsPerWeek} sessions</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <p className="text-sm font-medium text-gray-700">Current Skills:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {facilitator.currentSpecializations.map((spec) => (
                    <Badge key={spec} variant="outline" className="text-xs bg-green-50 text-green-700 border-green-300">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-700">Interested in Learning:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {facilitator.interestedSpecializations.map((spec) => (
                    <Badge 
                      key={spec} 
                      variant="outline" 
                      className={`text-xs ${
                        spec.toLowerCase().includes(specializationNeeded.toLowerCase()) ||
                        specializationNeeded.toLowerCase().includes(spec.toLowerCase())
                          ? 'bg-blue-50 text-blue-700 border-blue-300 font-medium'
                          : 'bg-gray-50 text-gray-700 border-gray-300'
                      }`}
                    >
                      {spec}
                      {(spec.toLowerCase().includes(specializationNeeded.toLowerCase()) ||
                        specializationNeeded.toLowerCase().includes(spec.toLowerCase())) && (
                        <CheckCircle className="h-3 w-3 ml-1" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <MessageSquare className="h-4 w-4 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Motivation:</p>
                  <p className="text-sm text-gray-600 italic">"{facilitator.motivationNote}"</p>
                </div>
              </div>
            </div>

            {facilitator.previousTraining.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700">Previous Training:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {facilitator.previousTraining.map((training, index) => (
                    <Badge key={index} variant="outline" className="text-xs bg-indigo-50 text-indigo-700 border-indigo-300">
                      <Award className="h-3 w-3 mr-1" />
                      {training}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Mail className="h-3 w-3" />
                <span>{facilitator.email}</span>
              </div>
              <div className="flex items-center gap-1">
                <Phone className="h-3 w-3" />
                <span>{facilitator.phone}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>{facilitator.availability.join(', ')}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}