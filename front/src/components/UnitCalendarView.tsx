import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { 
  ChevronLeft, ChevronRight, Clock, MapPin, User, Users, 
  CheckCircle, AlertTriangle, AlertCircle, Edit, Plus, Eye,
  Lock, Unlock, FileEdit, Calendar, Zap, RotateCcw, X,
  UserCheck, Settings, Info
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ModuleDefinition {
  id: string;
  name: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  venueId: string;
  venueName: string;
  leadFacilitatorRequired: boolean;
  supportFacilitatorsAllowed: boolean;
}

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

interface Facilitator {
  id: string;
  name: string;
  email: string;
  position: string;
  weeklyHours: number;
  maxWeeklyHours: number;
  status: 'active' | 'unavailable' | 'on_leave';
  registrationStatus: 'invited' | 'registered' | 'profile_incomplete' | 'not_invited';
  lastActive: string;
  sessionsThisWeek: number;
  labsAssigned: string[];
  skills?: string[];
  experience?: 'junior' | 'senior' | 'lead';
}

interface Unit {
  id: string;
  code: string;
  name: string;
  description: string;
  semester: string;
  modules: ModuleDefinition[];
  labs: Lab[];
  facilitators: Facilitator[];
  hasUnpublishedDraft?: boolean;
  lastScheduleRun?: string;
}

interface CalendarSession {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  venue: string;
  dayOfWeek: string;
  facilitators: string[];
  requiredFacilitators: number;
  status: 'fully_staffed' | 'needs_assignment' | 'clash_detected';
  scheduleStatus: 'draft' | 'published';
  notes?: string;
  skillsRequired?: string[];
  leadRequired?: boolean;
  supportAllowed?: boolean;
  capacity?: number;
  enrolledStudents?: number;
  lastModified?: string;
  conflicts?: string[];
}

interface UnitCalendarViewProps {
  unit: Unit;
  onSessionEdit: (sessionId: string) => void;
  viewerRole?: 'coordinator' | 'facilitator';
}

export function UnitCalendarView({ 
  unit, 
  onSessionEdit,
  viewerRole = 'coordinator'
}: UnitCalendarViewProps) {
  const [selectedWeek, setSelectedWeek] = useState(new Date());
  const [viewMode, setViewMode] = useState<'draft' | 'published'>(
    unit.hasUnpublishedDraft ? 'draft' : 'published'
  );
  const [selectedSession, setSelectedSession] = useState<CalendarSession | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingFacilitators, setEditingFacilitators] = useState<string[]>([]);
  const [isReassigning, setIsReassigning] = useState(false);

  // Convert unit data to calendar sessions with draft/published states
  const generateCalendarSessions = (): CalendarSession[] => {
    const sessions: CalendarSession[] = [];
    
    // Add sessions from modules
    unit.modules.forEach(module => {
      const assignedFacilitators = unit.facilitators
        .filter(member => member.labsAssigned.some(lab => 
          unit.labs.find(l => l.name === lab && l.module.includes(module.name))
        ))
        .map(member => member.name);
      
      const requiredCount = module.leadFacilitatorRequired ? 1 : 0;
      let status: 'fully_staffed' | 'needs_assignment' | 'clash_detected';
      
      // Check for conflicts
      const hasTimeConflict = sessions.some(existing => 
        existing.dayOfWeek === module.dayOfWeek &&
        existing.startTime === module.startTime &&
        existing.facilitators.some(f => assignedFacilitators.includes(f))
      );
      
      if (hasTimeConflict) {
        status = 'clash_detected';
      } else if (assignedFacilitators.length >= requiredCount) {
        status = 'fully_staffed';
      } else {
        status = 'needs_assignment';
      }
      
      sessions.push({
        id: `module_${module.id}`,
        name: module.name,
        startTime: module.startTime,
        endTime: module.endTime,
        venue: module.venueName,
        dayOfWeek: module.dayOfWeek,
        facilitators: assignedFacilitators,
        requiredFacilitators: requiredCount,
        status,
        scheduleStatus: unit.hasUnpublishedDraft ? 'draft' : 'published',
        leadRequired: module.leadFacilitatorRequired,
        supportAllowed: module.supportFacilitatorsAllowed,
        lastModified: unit.lastScheduleRun || new Date().toISOString(),
        conflicts: hasTimeConflict ? ['Time conflict detected'] : []
      });
    });
    
    // Add sessions from labs that don't have corresponding modules
    unit.labs.forEach(lab => {
      const existingSession = sessions.find(s => s.name === lab.name);
      if (!existingSession) {
        const [day, timeRange] = lab.timeSlot.split(' ');
        const [startTime, endTime] = timeRange ? timeRange.split('-') : ['09:00', '10:00'];
        
        const facilitators = lab.facilitator ? [lab.facilitator] : [];
        let status: 'fully_staffed' | 'needs_assignment' | 'clash_detected';
        
        if (lab.status === 'assigned') {
          status = 'fully_staffed';
        } else if (lab.status === 'needs_cover') {
          status = 'clash_detected';
        } else {
          status = 'needs_assignment';
        }
        
        sessions.push({
          id: `lab_${lab.id}`,
          name: lab.name,
          startTime: startTime,
          endTime: endTime,
          venue: lab.location,
          dayOfWeek: getDayFromAbbreviation(day),
          facilitators,
          requiredFacilitators: 1,
          status,
          scheduleStatus: lab.status === 'assigned' ? 'published' : 'draft',
          notes: lab.notes,
          capacity: lab.capacity,
          enrolledStudents: lab.enrolledStudents,
          lastModified: new Date().toISOString()
        });
      }
    });
    
    return sessions;
  };

  const getDayFromAbbreviation = (abbr: string): string => {
    const dayMap: { [key: string]: string } = {
      'Mon': 'Monday',
      'Tue': 'Tuesday', 
      'Wed': 'Wednesday',
      'Thu': 'Thursday',
      'Fri': 'Friday',
      'Sat': 'Saturday',
      'Sun': 'Sunday'
    };
    return dayMap[abbr] || abbr;
  };

  const sessions = generateCalendarSessions();
  const filteredSessions = sessions.filter(session => 
    viewMode === 'draft' || session.scheduleStatus === 'published'
  );
  
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeSlots = generateTimeSlots();

  function generateTimeSlots(): string[] {
    const slots = [];
    for (let hour = 8; hour <= 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    return slots;
  }

  const getSessionsForDayAndTime = (day: string, time: string): CalendarSession[] => {
    return filteredSessions.filter(session => {
      if (session.dayOfWeek !== day) return false;
      
      const sessionStart = session.startTime;
      const sessionEnd = session.endTime;
      const slotTime = time;
      
      return sessionStart <= slotTime && slotTime < sessionEnd;
    });
  };

  const getSessionStatusColor = (session: CalendarSession): string => {
    const baseColor = getStatusColor(session.status);
    
    // Apply visual modifications for draft vs published
    if (session.scheduleStatus === 'draft' && viewMode === 'draft') {
      // Draft sessions: lighter, striped background
      switch (session.status) {
        case 'fully_staffed':
          return 'bg-green-50 text-green-700 border-green-300 border-dashed bg-gradient-to-r from-green-50 to-green-100';
        case 'needs_assignment':
          return 'bg-orange-50 text-orange-700 border-orange-300 border-dashed bg-gradient-to-r from-orange-50 to-orange-100';
        case 'clash_detected':
          return 'bg-red-50 text-red-700 border-red-300 border-dashed bg-gradient-to-r from-red-50 to-red-100';
        default:
          return 'bg-muted text-muted-foreground border-border border-dashed';
      }
    }
    
    return baseColor;
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'fully_staffed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'needs_assignment':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'clash_detected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'fully_staffed':
        return <CheckCircle className="h-3 w-3" />;
      case 'needs_assignment':
        return <AlertTriangle className="h-3 w-3" />;
      case 'clash_detected':
        return <AlertCircle className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedWeek);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(newDate);
  };

  const formatWeekRange = (date: Date): string => {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay() + 1);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    return `${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  const handleSessionClick = (session: CalendarSession) => {
    setSelectedSession(session);
    setEditingFacilitators([...session.facilitators]);
    setIsEditDialogOpen(true);
    setIsReassigning(false);
  };

  const handleReassignFacilitator = (facilitatorName: string) => {
    if (!selectedSession || viewerRole !== 'coordinator' || (viewMode === 'published' && selectedSession.scheduleStatus === 'published')) {
      return;
    }

    if (editingFacilitators.includes(facilitatorName)) {
      setEditingFacilitators(prev => prev.filter(f => f !== facilitatorName));
    } else {
      setEditingFacilitators(prev => [...prev, facilitatorName]);
    }
  };

  const handleMarkUnassigned = () => {
    if (!selectedSession || viewerRole !== 'coordinator') return;
    
    setEditingFacilitators([]);
    toast.success('Session marked as unassigned');
  };

  const handleSaveChanges = () => {
    if (!selectedSession) return;
    
    // Simulate saving changes
    toast.success('Session updated successfully');
    onSessionEdit(selectedSession.id);
    setIsEditDialogOpen(false);
  };

  const calculateSessionHeight = (startTime: string, endTime: string): number => {
    const start = parseInt(startTime.split(':')[0]);
    const end = parseInt(endTime.split(':')[0]);
    const duration = end - start;
    return Math.max(duration * 60, 60);
  };

  const canEditSession = (session: CalendarSession | null): boolean => {
    if (!session) return false;
    return viewerRole === 'coordinator' && 
           (viewMode === 'draft' || session.scheduleStatus === 'draft');
  };

  const getAvailableFacilitators = (): Facilitator[] => {
    return unit.facilitators.filter(f => 
      f.status === 'active' && 
      f.registrationStatus === 'registered'
    );
  };

  // Statistics
  const draftStats = {
    total: sessions.filter(s => s.scheduleStatus === 'draft').length,
    fullyStaffed: sessions.filter(s => s.scheduleStatus === 'draft' && s.status === 'fully_staffed').length,
    needsAssignment: sessions.filter(s => s.scheduleStatus === 'draft' && s.status === 'needs_assignment').length,
    conflicts: sessions.filter(s => s.scheduleStatus === 'draft' && s.status === 'clash_detected').length
  };

  const publishedStats = {
    total: sessions.filter(s => s.scheduleStatus === 'published').length,
    fullyStaffed: sessions.filter(s => s.scheduleStatus === 'published' && s.status === 'fully_staffed').length
  };

  // Facilitators only see published view
  if (viewerRole === 'facilitator') {
    return (
      <div className="space-y-6">
        {/* Facilitator Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => navigateWeek('prev')}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="text-center">
              <h2 className="text-lg font-semibold">{formatWeekRange(selectedWeek)}</h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Lock className="h-3 w-3" />
                <span>Published Schedule • {unit.code}</span>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigateWeek('next')}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-3 text-sm">
            <Badge variant="outline" className="bg-green-50 text-green-700">
              {publishedStats.fullyStaffed} Published Sessions
            </Badge>
          </div>
        </div>

        {/* Calendar Grid for Facilitators */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                <div className="grid grid-cols-8 border-b">
                  <div className="p-3 border-r font-medium text-sm text-muted-foreground bg-muted/50">
                    Time
                  </div>
                  {daysOfWeek.map(day => (
                    <div key={day} className="p-3 border-r font-medium text-center bg-muted/50">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="relative">
                  {timeSlots.map((time) => (
                    <div key={time} className="grid grid-cols-8 border-b min-h-[60px]">
                      <div className="p-3 border-r text-sm text-muted-foreground bg-muted/20">
                        {time}
                      </div>
                      {daysOfWeek.map(day => {
                        const daySessions = getSessionsForDayAndTime(day, time);
                        return (
                          <div key={`${day}-${time}`} className="border-r relative min-h-[60px]">
                            {daySessions.map(session => {
                              const isFirstSlotForSession = time === session.startTime;
                              if (!isFirstSlotForSession) return null;
                              
                              const height = calculateSessionHeight(session.startTime, session.endTime);
                              
                              return (
                                <div
                                  key={session.id}
                                  className={`absolute inset-x-1 rounded-md border-2 cursor-pointer transition-all hover:shadow-md z-10 ${getStatusColor(session.status)}`}
                                  style={{
                                    height: `${height}px`,
                                    top: '2px'
                                  }}
                                  onClick={() => handleSessionClick(session)}
                                >
                                  <div className="p-2 h-full flex flex-col justify-between">
                                    <div>
                                      <div className="flex items-center gap-1 mb-1">
                                        <Lock className="h-2 w-2" />
                                        <span className="font-medium text-xs truncate">
                                          {session.name}
                                        </span>
                                      </div>
                                      <div className="space-y-1">
                                        <div className="flex items-center gap-1 text-xs">
                                          <Clock className="h-2 w-2" />
                                          {session.startTime}-{session.endTime}
                                        </div>
                                        <div className="flex items-center gap-1 text-xs">
                                          <MapPin className="h-2 w-2" />
                                          <span className="truncate">{session.venue}</span>
                                        </div>
                                      </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-1 text-xs">
                                      {session.facilitators.length > 0 ? (
                                        <div className="flex items-center gap-1">
                                          <User className="h-2 w-2" />
                                          <span className="truncate">
                                            {session.facilitators.length > 1 
                                              ? `${session.facilitators[0]} +${session.facilitators.length - 1}`
                                              : session.facilitators[0]
                                            }
                                          </span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-1 text-muted-foreground">
                                          <Users className="h-2 w-2" />
                                          <span>Unassigned</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Read-only Session Details Dialog for Facilitators */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Session Details
              </DialogTitle>
            </DialogHeader>
            
            {selectedSession && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Session</Label>
                  <p className="font-medium">{selectedSession.name}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Time</Label>
                    <p className="text-sm">{selectedSession.startTime} - {selectedSession.endTime}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Day</Label>
                    <p className="text-sm">{selectedSession.dayOfWeek}</p>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Venue</Label>
                  <p className="text-sm">{selectedSession.venue}</p>
                </div>
                
                {selectedSession.facilitators.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Assigned Facilitators</Label>
                    <div className="space-y-1">
                      {selectedSession.facilitators.map((facilitator, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <User className="h-3 w-3" />
                          {facilitator}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {selectedSession.capacity && selectedSession.enrolledStudents && (
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Enrollment</Label>
                    <p className="text-sm">{selectedSession.enrolledStudents} / {selectedSession.capacity} students</p>
                  </div>
                )}
                
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="w-full">
                  Close
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Coordinator view with draft/published functionality
  return (
    <div className="space-y-6">
      {/* Coordinator Header with Draft/Published Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => navigateWeek('prev')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-center">
            <h2 className="text-lg font-semibold">{formatWeekRange(selectedWeek)}</h2>
            <p className="text-sm text-muted-foreground">{unit.code} - {unit.name}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigateWeek('next')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Draft/Published Toggle */}
          <div className="flex items-center gap-4 p-2 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Label htmlFor="view-toggle" className="text-sm font-medium">
                View Mode:
              </Label>
              <div className="flex items-center gap-1">
                <Button
                  variant={viewMode === 'draft' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('draft')}
                  className="flex items-center gap-2"
                >
                  <FileEdit className="h-3 w-3" />
                  Draft
                  {draftStats.total > 0 && (
                    <Badge variant="secondary" className="ml-1 text-xs">
                      {draftStats.total}
                    </Badge>
                  )}
                </Button>
                <Button
                  variant={viewMode === 'published' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('published')}
                  className="flex items-center gap-2"
                >
                  <Lock className="h-3 w-3" />
                  Published
                  {publishedStats.total > 0 && (
                    <Badge variant="secondary" className="ml-1 text-xs">
                      {publishedStats.total}
                    </Badge>
                  )}
                </Button>
              </div>
            </div>
          </div>
          
          {/* Statistics */}
          <div className="flex items-center gap-3 text-sm">
            {viewMode === 'draft' ? (
              <>
                {draftStats.fullyStaffed > 0 && (
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    ✓ {draftStats.fullyStaffed} Staffed
                  </Badge>
                )}
                {draftStats.needsAssignment > 0 && (
                  <Badge variant="outline" className="bg-orange-50 text-orange-700">
                    ⚠ {draftStats.needsAssignment} Need Assignment
                  </Badge>
                )}
                {draftStats.conflicts > 0 && (
                  <Badge variant="outline" className="bg-red-50 text-red-700">
                    🚫 {draftStats.conflicts} Conflicts
                  </Badge>
                )}
              </>
            ) : (
              <Badge variant="outline" className="bg-green-50 text-green-700">
                {publishedStats.fullyStaffed} Published Sessions
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-100 border border-green-200 rounded"></div>
            <span>Fully Staffed</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-orange-100 border border-orange-200 rounded"></div>
            <span>Needs Assignment</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-100 border border-red-200 rounded"></div>
            <span>Clash/Issue</span>
          </div>
          {viewMode === 'draft' && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-gray-100 border border-gray-300 border-dashed rounded"></div>
              <span>Draft</span>
            </div>
          )}
        </div>
        
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Session
        </Button>
      </div>

      {/* Calendar Grid */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header Row */}
              <div className="grid grid-cols-8 border-b">
                <div className="p-3 border-r font-medium text-sm text-muted-foreground bg-muted/50">
                  Time
                </div>
                {daysOfWeek.map(day => (
                  <div key={day} className="p-3 border-r font-medium text-center bg-muted/50">
                    {day}
                  </div>
                ))}
              </div>

              {/* Time Slots */}
              <div className="relative">
                {timeSlots.map((time) => (
                  <div key={time} className="grid grid-cols-8 border-b min-h-[60px]">
                    <div className="p-3 border-r text-sm text-muted-foreground bg-muted/20">
                      {time}
                    </div>
                    {daysOfWeek.map(day => {
                      const daySessions = getSessionsForDayAndTime(day, time);
                      return (
                        <div key={`${day}-${time}`} className="border-r relative min-h-[60px]">
                          {daySessions.map(session => {
                            const isFirstSlotForSession = time === session.startTime;
                            if (!isFirstSlotForSession) return null;
                            
                            const height = calculateSessionHeight(session.startTime, session.endTime);
                            const isEditable = canEditSession(session);
                            
                            return (
                              <TooltipProvider key={session.id}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div
                                      className={`absolute inset-x-1 rounded-md border-2 cursor-pointer transition-all hover:shadow-md z-10 ${getSessionStatusColor(session)}`}
                                      style={{
                                        height: `${height}px`,
                                        top: '2px'
                                      }}
                                      onClick={() => handleSessionClick(session)}
                                    >
                                      <div className="p-2 h-full flex flex-col justify-between relative">
                                        {/* Draft Badge */}
                                        {session.scheduleStatus === 'draft' && viewMode === 'draft' && (
                                          <Badge 
                                            variant="secondary" 
                                            className="absolute -top-1 -right-1 text-xs h-4 px-1"
                                          >
                                            Draft
                                          </Badge>
                                        )}
                                        
                                        {/* Published Lock */}
                                        {session.scheduleStatus === 'published' && (
                                          <Lock className="absolute -top-1 -right-1 h-3 w-3 text-muted-foreground" />
                                        )}
                                        
                                        <div>
                                          <div className="flex items-center gap-1 mb-1">
                                            {getStatusIcon(session.status)}
                                            <span className="font-medium text-xs truncate">
                                              {session.name}
                                            </span>
                                          </div>
                                          <div className="space-y-1">
                                            <div className="flex items-center gap-1 text-xs">
                                              <Clock className="h-2 w-2" />
                                              {session.startTime}-{session.endTime}
                                            </div>
                                            <div className="flex items-center gap-1 text-xs">
                                              <MapPin className="h-2 w-2" />
                                              <span className="truncate">{session.venue}</span>
                                            </div>
                                          </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-1 text-xs">
                                          {session.facilitators.length > 0 ? (
                                            <div className="flex items-center gap-1">
                                              <User className="h-2 w-2" />
                                              <span className="truncate">
                                                {session.facilitators.length > 1 
                                                  ? `${session.facilitators[0]} +${session.facilitators.length - 1}`
                                                  : session.facilitators[0]
                                                }
                                              </span>
                                            </div>
                                          ) : (
                                            <div className="flex items-center gap-1 text-red-600">
                                              <AlertTriangle className="h-2 w-2" />
                                              <span>Unassigned</span>
                                            </div>
                                          )}
                                        </div>
                                        
                                        {/* Edit indicator */}
                                        {isEditable && (
                                          <div className="absolute bottom-1 left-1">
                                            <Edit className="h-2 w-2 text-muted-foreground" />
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <div className="text-xs space-y-1">
                                      <div className="font-medium">{session.name}</div>
                                      <div>{session.startTime} - {session.endTime}</div>
                                      <div>{session.venue}</div>
                                      <div className="text-muted-foreground">
                                        {session.scheduleStatus === 'draft' ? 'Draft - Click to edit' : 'Published - Read only'}
                                      </div>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Session Edit/Details Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {canEditSession(selectedSession) ? (
                <>
                  <Edit className="h-4 w-4" />
                  Edit Session
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  Session Details
                </>
              )}
              {selectedSession?.scheduleStatus === 'draft' && (
                <Badge variant="outline" className="ml-2">Draft</Badge>
              )}
              {selectedSession?.scheduleStatus === 'published' && (
                <Badge variant="outline" className="ml-2 bg-green-50 text-green-700">Published</Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          
          {selectedSession && (
            <div className="space-y-6">
              {/* Session Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Session Name</Label>
                  <Input
                    value={selectedSession.name}
                    disabled={!canEditSession(selectedSession)}
                    className={!canEditSession(selectedSession) ? 'bg-muted' : ''}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm border ${getStatusColor(selectedSession.status)}`}>
                    {getStatusIcon(selectedSession.status)}
                    {selectedSession.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Start Time</Label>
                  <Input
                    type="time"
                    value={selectedSession.startTime}
                    disabled={!canEditSession(selectedSession)}
                    className={!canEditSession(selectedSession) ? 'bg-muted' : ''}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Time</Label>
                  <Input
                    type="time"
                    value={selectedSession.endTime}
                    disabled={!canEditSession(selectedSession)}
                    className={!canEditSession(selectedSession) ? 'bg-muted' : ''}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Day</Label>
                  <Input
                    value={selectedSession.dayOfWeek}
                    disabled={!canEditSession(selectedSession)}
                    className={!canEditSession(selectedSession) ? 'bg-muted' : ''}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Venue</Label>
                <Input
                  value={selectedSession.venue}
                  disabled={!canEditSession(selectedSession)}
                  className={!canEditSession(selectedSession) ? 'bg-muted' : ''}
                />
              </div>

              {/* Facilitator Assignment */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Assigned Facilitators ({editingFacilitators.length}/{selectedSession.requiredFacilitators} required)</Label>
                  {canEditSession(selectedSession) && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsReassigning(!isReassigning)}
                      >
                        <UserCheck className="h-3 w-3 mr-1" />
                        {isReassigning ? 'Done' : 'Reassign'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMarkUnassigned}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="h-3 w-3 mr-1" />
                        Unassign All
                      </Button>
                    </div>
                  )}
                </div>
                
                {isReassigning && canEditSession(selectedSession) ? (
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Available Facilitators</Label>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded">
                      {getAvailableFacilitators().map((facilitator) => (
                        <div
                          key={facilitator.id}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                            editingFacilitators.includes(facilitator.name)
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted hover:bg-muted/80'
                          }`}
                          onClick={() => handleReassignFacilitator(facilitator.name)}
                        >
                          <User className="h-3 w-3" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{facilitator.name}</div>
                            <div className="text-xs text-muted-foreground">{facilitator.position}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {editingFacilitators.length > 0 ? (
                      editingFacilitators.map((facilitator, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                          <div className="flex items-center gap-2">
                            <User className="h-3 w-3" />
                            <span className="text-sm font-medium">{facilitator}</span>
                          </div>
                          {canEditSession(selectedSession) && !isReassigning && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleReassignFacilitator(facilitator)}
                              className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-muted-foreground border-2 border-dashed rounded">
                        <AlertTriangle className="h-6 w-6 mx-auto mb-2" />
                        <p className="text-sm">No facilitators assigned</p>
                        {canEditSession(selectedSession) && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => setIsReassigning(true)}
                          >
                            Assign Facilitators
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Session Requirements */}
              {(selectedSession.leadRequired || selectedSession.supportAllowed || selectedSession.skillsRequired?.length) && (
                <div className="space-y-2">
                  <Label>Requirements</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedSession.leadRequired && (
                      <Badge variant="outline">Lead Required</Badge>
                    )}
                    {selectedSession.supportAllowed && (
                      <Badge variant="outline">Support Allowed</Badge>
                    )}
                    {selectedSession.skillsRequired?.map((skill, index) => (
                      <Badge key={index} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Enrollment Info */}
              {selectedSession.capacity && selectedSession.enrolledStudents !== undefined && (
                <div className="space-y-2">
                  <Label>Enrollment</Label>
                  <div className="flex items-center gap-2 text-sm">
                    <span>{selectedSession.enrolledStudents} / {selectedSession.capacity} students</span>
                    <Badge variant={selectedSession.enrolledStudents > selectedSession.capacity * 0.8 ? 'destructive' : 'secondary'}>
                      {Math.round((selectedSession.enrolledStudents / selectedSession.capacity) * 100)}% capacity
                    </Badge>
                  </div>
                </div>
              )}

              {/* Conflicts */}
              {selectedSession.conflicts?.length && (
                <div className="space-y-2">
                  <Label className="text-destructive">Conflicts Detected</Label>
                  <div className="space-y-1">
                    {selectedSession.conflicts.map((conflict, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-2 rounded">
                        <AlertCircle className="h-3 w-3" />
                        {conflict}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedSession.notes && (
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <p className="text-sm text-muted-foreground p-3 bg-muted rounded">
                    {selectedSession.notes}
                  </p>
                </div>
              )}

              {/* Last Modified */}
              {selectedSession.lastModified && (
                <div className="text-xs text-muted-foreground border-t pt-2">
                  Last modified: {new Date(selectedSession.lastModified).toLocaleString()}
                </div>
              )}
              
              {/* Actions */}
              <div className="flex gap-2 pt-4">
                {canEditSession(selectedSession) ? (
                  <>
                    <Button onClick={handleSaveChanges} className="flex-1">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="w-full">
                    Close
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}