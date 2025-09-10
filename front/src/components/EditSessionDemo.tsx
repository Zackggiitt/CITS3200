import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { EditSession } from './EditSession';
import { Edit, Calendar, MapPin, Users } from 'lucide-react';

interface Lab {
  id: string;
  name: string;
  module: string;
  facilitator?: string;
  timeSlot: string;
  location: string;
  capacity: number;
  enrolledStudents: number;
  status: 'assigned' | 'unassigned' | 'needs_cover';
  notes?: string;
}

export function EditSessionDemo() {
  const [isEditSessionOpen, setIsEditSessionOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const labs: Lab[] = [
    {
      id: 'lab1',
      name: 'Design Fundamentals',
      module: 'Module 1',
      facilitator: 'Sarah Johnson',
      timeSlot: 'Mon 10:00-12:00',
      location: 'Engineering Lab A',
      capacity: 24,
      enrolledStudents: 22,
      status: 'assigned'
    },
    {
      id: 'lab2',
      name: 'CAD Workshop',
      module: 'Module 2',
      facilitator: 'Mike Chen',
      timeSlot: 'Wed 14:00-16:00',
      location: 'Computer Lab 1',
      capacity: 20,
      enrolledStudents: 18,
      status: 'assigned'
    },
    {
      id: 'lab3',
      name: 'Prototyping Lab',
      module: 'Module 3',
      timeSlot: 'Fri 09:00-11:00',
      location: 'Maker Space',
      capacity: 16,
      enrolledStudents: 15,
      status: 'unassigned',
      notes: 'Facilitator needed with fabrication experience'
    }
  ];

  const handleEditSession = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setIsEditSessionOpen(true);
  };

  const handleSaveSession = (sessionData: any) => {
    console.log('Session saved:', sessionData);
    setIsEditSessionOpen(false);
    setSelectedSessionId(null);
  };

  const getLabStatusBadge = (status: string) => {
    switch (status) {
      case 'assigned':
        return <Badge variant="default" className="bg-green-100 text-green-800">Assigned</Badge>;
      case 'unassigned':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Unassigned</Badge>;
      case 'needs_cover':
        return <Badge variant="destructive">Needs Cover</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Session Schedule - GENG2000
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {labs.map((lab) => (
              <div key={lab.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{lab.name}</span>
                      {getLabStatusBadge(lab.status)}
                    </div>
                    {lab.facilitator && (
                      <span className="text-sm text-muted-foreground">• {lab.facilitator}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {lab.timeSlot}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {lab.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {lab.enrolledStudents}/{lab.capacity} students
                    </div>
                  </div>
                  {lab.notes && (
                    <p className="text-sm text-muted-foreground italic">{lab.notes}</p>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEditSession(lab.id)}
                  className="flex items-center gap-2"
                >
                  <Edit className="h-4 w-4" />
                  Edit Session
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <EditSession
        isOpen={isEditSessionOpen}
        onClose={() => {
          setIsEditSessionOpen(false);
          setSelectedSessionId(null);
        }}
        session={selectedSessionId ? {
          id: selectedSessionId,
          name: labs.find(l => l.id === selectedSessionId)?.name || 'Lab Session',
          dayOfWeek: 'Wednesday',
          startTime: '09:00',
          endTime: '15:00',
          duration: 6,
          venue: labs.find(l => l.id === selectedSessionId)?.location || 'Engineering Lab A',
          venueId: '1',
          sessionType: 'lab' as const,
          capacity: labs.find(l => l.id === selectedSessionId)?.capacity || 24,
          leadFacilitatorRequired: true,
          supportFacilitatorsAllowed: false,
          supportFacilitatorsCount: 0,
          recurrence: { type: 'weekly' as const, weeks: [], exceptions: [] },
          requirements: { minExperience: 'any' as const, specialSkills: [], equipmentNeeded: [] },
          notes: labs.find(l => l.id === selectedSessionId)?.notes || '',
          status: 'active' as const
        } : undefined}
        onSave={handleSaveSession}
      />
    </div>
  );
}