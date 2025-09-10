import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Switch } from './ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { FacilitatorTrainingDialog } from './FacilitatorTrainingDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Users, 
  Wand2, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Eye,
  Check,
  X,
  Sparkles,
  Plus,
  AlertTriangle,
  Shield,
  BookOpen,
  Monitor,
  Beaker,
  Search,
  GripVertical,
  MoreHorizontal,
  Filter,
  Settings,
  MapPin,
  Info,
  UserX,
  Edit,
  Save,
  AlertOctagon,
  Briefcase,
  Mail,
  Phone,
  GraduationCap
} from 'lucide-react';

interface UniversitySession {
  id: string;
  name: string;
  day: string;
  time: string;
  venue: string;
  activity?: string;
  module?: string;
}

interface Session {
  id: string;
  facilitatorName: string;
  date: string;
  startTime: string;
  endTime: string;
  position: string;
  location: string;
  status: 'approved' | 'pending' | 'draft';
  type: 'committed' | 'draft';
  isDraft?: boolean;
  activity?: string;
  module?: string;
  students?: number;
}

interface WeekDay {
  date: string;
  dayName: string;
  dayNumber: number;
  isToday: boolean;
  isWeekend: boolean;
}

interface DaySession {
  id: string;
  facilitatorName?: string; // Optional - sessions start without facilitators
  dayIndex: number;
  startTime: string;
  endTime: string;
  location: string;
  status: 'unassigned' | 'pending' | 'approved'; // Clear assignment status
  isDraft?: boolean;
  activity?: string;
  module?: string;
  students?: number;
  originalCSVData?: UniversitySession; // Keep reference to original CSV data
}

interface DraftSession {
  id: string;
  facilitatorName: string;
  dayIndex: number;
  startTime: string;
  endTime: string;
  location: string;
  activity?: string;
  module?: string;
  students?: number;
}

interface Facilitator {
  id: string;
  name: string;
  email: string;
  phone: string;
  specializations: string[];
  availability: string[];
  maxSessionsPerWeek: number;
  currentSessions: number;
  status: 'available' | 'limited' | 'overloaded';
}

interface ManualAssignmentConflict {
  type: 'time_overlap' | 'specialization' | 'workload' | 'availability';
  severity: 'warning' | 'error';
  message: string;
  suggestion?: string;
}

interface ScheduleViewProps {
  unitSessions?: UniversitySession[];
  unitCode?: string;
  unitName?: string;
}

export function ScheduleView({ unitSessions = [], unitCode, unitName }: ScheduleViewProps) {
  const [currentWeek, setCurrentWeek] = useState(0);
  const [showAvailability, setShowAvailability] = useState(false);
  const [isAutoScheduling, setIsAutoScheduling] = useState(false);
  const [draftSessions, setDraftSessions] = useState<DraftSession[]>([]);
  const [isDraftMode, setIsDraftMode] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  
  // Manual assignment states
  const [selectedSession, setSelectedSession] = useState<DaySession | null>(null);
  const [showAssignmentDialog, setShowAssignmentDialog] = useState(false);
  const [selectedFacilitator, setSelectedFacilitator] = useState<string>('');
  const [assignmentNotes, setAssignmentNotes] = useState('');
  const [manualAssignmentConflicts, setManualAssignmentConflicts] = useState<ManualAssignmentConflict[]>([]);
  const [overrideConflicts, setOverrideConflicts] = useState(false);
  
  // Training dialog states
  const [showTrainingDialog, setShowTrainingDialog] = useState(false);
  const [trainingSpecialization, setTrainingSpecialization] = useState<string>('');

  // Handle training initiation
  const handleInitiateTraining = (facilitatorIds: string[], trainingNotes: string) => {
    const facilitatorNames = facilitatorIds.map(id => {
      const facilitator = mockFacilitators.find(f => f.id === id);
      return facilitator?.name;
    }).filter(Boolean);
    
    alert(`Training initiated for ${facilitatorNames.length} facilitator${facilitatorNames.length !== 1 ? 's' : ''}:\n${facilitatorNames.join(', ')}\n\nSpecialization: ${trainingSpecialization}${trainingNotes ? `\n\nNotes: ${trainingNotes}` : ''}`);
  };

  // Convert university sessions to day sessions format - ALL sessions start as unassigned
  const convertUniversitySessionsToDaySessions = (universitySessions: UniversitySession[]): DaySession[] => {
    const dayMap: { [key: string]: number } = {
      'monday': 0,
      'tuesday': 1,
      'wednesday': 2,
      'thursday': 3,
      'friday': 4,
      'saturday': 5,
      'sunday': 6
    };

    return universitySessions.map((session, index) => {
      // Parse the time range (e.g., "10:00-12:00" or "14:00-16:00")
      const timeRange = session.time.split('-');
      const startTime = timeRange[0]?.trim() || '09:00';
      const endTime = timeRange[1]?.trim() || '11:00';
      
      // Get day index
      const dayIndex = dayMap[session.day.toLowerCase()] ?? 0;
      
      // Extract student count from activity name or assign default
      const studentCount = Math.floor(Math.random() * 30) + 15; // 15-45 students
      
      // ALL SESSIONS START AS UNASSIGNED - this reflects the reality of CSV imports
      return {
        id: session.id || `session-${index}`,
        // No facilitator assigned initially
        dayIndex: dayIndex,
        startTime: startTime,
        endTime: endTime,
        location: session.venue,
        status: 'unassigned' as const, // All sessions start unassigned
        activity: session.name,
        module: session.module || extractModuleFromActivity(session.name),
        students: studentCount,
        originalCSVData: session // Keep reference to original data
      };
    });
  };

  // Helper function to extract module name from activity
  const extractModuleFromActivity = (activityName: string): string => {
    if (activityName.toLowerCase().includes('lab')) return 'Laboratory Work';
    if (activityName.toLowerCase().includes('tutorial')) return 'Tutorial';
    if (activityName.toLowerCase().includes('workshop')) return 'Workshop';
    if (activityName.toLowerCase().includes('lecture')) return 'Lecture';
    if (activityName.toLowerCase().includes('seminar')) return 'Seminar';
    return 'Core Module';
  };

  // Initial state: all sessions are unassigned
  const [committedSessions, setCommittedSessions] = useState<DaySession[]>(() => {
    const sessions = convertUniversitySessionsToDaySessions(unitSessions);
    
    // For demo purposes, randomly assign some facilitators to show different states
    // In real app, this would come from actual assignment data
    return sessions.map((session, index) => {
      const demoAssignmentChance = Math.random();
      
      if (demoAssignmentChance < 0.3) {
        // 30% chance of being assigned and approved
        const facilitators = [
          'Dr. Sarah Chen',
          'Dr. Michael Rodriguez', 
          'Prof. Emily Zhang',
          'James Wilson',
          'Dr. Lisa Thompson',
          'Alex Kumar'
        ];
        return {
          ...session,
          facilitatorName: facilitators[index % facilitators.length],
          status: 'approved' as const
        };
      } else if (demoAssignmentChance < 0.5) {
        // 20% chance of being assigned but pending approval
        const facilitators = [
          'Dr. Sarah Chen',
          'Dr. Michael Rodriguez',
          'Prof. Emily Zhang', 
          'James Wilson',
          'Dr. Lisa Thompson',
          'Alex Kumar'
        ];
        return {
          ...session,
          facilitatorName: facilitators[index % facilitators.length],
          status: 'pending' as const
        };
      }
      
      // 50% remain unassigned
      return session;
    });
  });

  const getWeekDays = (weekOffset: number): WeekDay[] => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + 1 + (weekOffset * 7));

    const days: WeekDay[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      days.push({
        date: date.toISOString().split('T')[0],
        dayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
        dayNumber: date.getDate(),
        isToday: date.toDateString() === today.toDateString(),
        isWeekend: i >= 5
      });
    }
    return days;
  };

  const weekDays = getWeekDays(currentWeek);

  const getSessionsForDay = (dayIndex: number) => {
    return committedSessions.filter(session => session.dayIndex === dayIndex);
  };

  const getDraftSessionsForDay = (dayIndex: number) => {
    return draftSessions.filter(session => session.dayIndex === dayIndex);
  };

  const getAssignedCount = (dayIndex: number) => {
    return committedSessions.filter(session => 
      session.dayIndex === dayIndex && session.status !== 'unassigned'
    ).length;
  };

  const getDraftCount = (dayIndex: number) => {
    return draftSessions.filter(session => session.dayIndex === dayIndex).length;
  };

  const getUnassignedCount = (dayIndex: number) => {
    return committedSessions.filter(session => 
      session.dayIndex === dayIndex && session.status === 'unassigned'
    ).length;
  };

  const getTotalSessionsForDay = (dayIndex: number) => {
    return committedSessions.filter(session => session.dayIndex === dayIndex).length;
  };

  const getCoverageStatus = (dayIndex: number) => {
    const total = getTotalSessionsForDay(dayIndex);
    const assigned = getAssignedCount(dayIndex);
    const unassigned = getUnassignedCount(dayIndex);
    const draft = getDraftCount(dayIndex);
    
    if (total === 0) {
      return { status: 'none', icon: Info, color: 'text-gray-400', bgColor: 'bg-gray-50' };
    } else if (unassigned === 0 && assigned >= total) {
      return { status: 'full', icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-50' };
    } else if (unassigned > 0 && draft > 0) {
      return { status: 'draft', icon: Sparkles, color: 'text-blue-600', bgColor: 'bg-blue-50' };
    } else if (unassigned > 0) {
      return { status: 'partial', icon: AlertTriangle, color: 'text-orange-600', bgColor: 'bg-orange-50' };
    } else {
      return { status: 'good', icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-50' };
    }
  };

  const getCoverageTooltip = (dayIndex: number) => {
    const total = getTotalSessionsForDay(dayIndex);
    const assigned = getAssignedCount(dayIndex);
    const unassigned = getUnassignedCount(dayIndex);
    const draft = getDraftCount(dayIndex);
    
    if (total === 0) {
      return 'No sessions scheduled for this day';
    }
    
    let message = `${assigned}/${total} sessions have facilitators assigned`;
    
    if (unassigned > 0) {
      message += ` • ${unassigned} session${unassigned !== 1 ? 's' : ''} need facilitators`;
    }
    
    if (draft > 0) {
      message += ` • ${draft} proposed assignment${draft !== 1 ? 's' : ''}`;
    }
    
    if (unassigned === 0 && assigned >= total) {
      message += ' • Fully staffed ✓';
    }
    
    return message;
  };

  // Mock facilitator data for manual assignment
  const mockFacilitators: Facilitator[] = [
    {
      id: '1',
      name: 'Dr. Sarah Chen',
      email: 'sarah.chen@university.edu',
      phone: '+61 2 9876 5432',
      specializations: ['Engineering', 'CAD', 'Design'],
      availability: ['Monday', 'Tuesday', 'Wednesday', 'Friday'],
      maxSessionsPerWeek: 6,
      currentSessions: 3,
      status: 'available'
    },
    {
      id: '2',
      name: 'Dr. Michael Rodriguez',
      email: 'michael.rodriguez@university.edu',
      phone: '+61 2 9876 5433',
      specializations: ['Database', 'Programming', 'Software'],
      availability: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
      maxSessionsPerWeek: 8,
      currentSessions: 5,
      status: 'available'
    },
    {
      id: '3',
      name: 'Prof. Emily Zhang',
      email: 'emily.zhang@university.edu',
      phone: '+61 2 9876 5434',
      specializations: ['Data Analytics', 'Statistics', 'Python'],
      availability: ['Tuesday', 'Wednesday', 'Thursday'],
      maxSessionsPerWeek: 5,
      currentSessions: 2,
      status: 'available'
    },
    {
      id: '4',
      name: 'James Wilson',
      email: 'james.wilson@university.edu',
      phone: '+61 2 9876 5435',
      specializations: ['Physics', 'Lab Work', 'Mechanics'],
      availability: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
      maxSessionsPerWeek: 7,
      currentSessions: 4,
      status: 'available'
    },
    {
      id: '5',
      name: 'Dr. Lisa Thompson',
      email: 'lisa.thompson@university.edu',
      phone: '+61 2 9876 5436',
      specializations: ['Mathematics', 'Calculus', 'Problem Solving'],
      availability: ['Tuesday', 'Wednesday', 'Friday'],
      maxSessionsPerWeek: 6,
      currentSessions: 3,
      status: 'available'
    },
    {
      id: '6',
      name: 'Alex Kumar',
      email: 'alex.kumar@university.edu',
      phone: '+61 2 9876 5437',
      specializations: ['Engineering', 'Design', 'Workshop'],
      availability: ['Monday', 'Wednesday', 'Thursday'],
      maxSessionsPerWeek: 5,
      currentSessions: 5,
      status: 'overloaded'
    }
  ];

  // Helper function to get day name from day index
  const getDayNameFromIndex = (dayIndex: number): string => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days[dayIndex] || 'Unknown';
  };

  // Check for conflicts when assigning a facilitator
  const checkAssignmentConflicts = (session: DaySession, facilitatorId: string): ManualAssignmentConflict[] => {
    const facilitator = mockFacilitators.find(f => f.id === facilitatorId);
    if (!facilitator) return [];

    const conflicts: ManualAssignmentConflict[] = [];
    const sessionDay = getDayNameFromIndex(session.dayIndex);

    // Check availability
    if (!facilitator.availability.includes(sessionDay)) {
      conflicts.push({
        type: 'availability',
        severity: 'error',
        message: `${facilitator.name} is not available on ${sessionDay}`,
        suggestion: `🔍 Find facilitators available on ${sessionDay} or 📅 reschedule to match their availability`
      });
    }

    // Check workload
    if (facilitator.currentSessions >= facilitator.maxSessionsPerWeek) {
      conflicts.push({
        type: 'workload',
        severity: 'error',
        message: `${facilitator.name} is already at maximum capacity (${facilitator.currentSessions}/${facilitator.maxSessionsPerWeek} sessions)`,
        suggestion: `🔍 Recruit additional facilitators or 🔄 redistribute sessions across the team`
      });
    } else if (facilitator.currentSessions >= facilitator.maxSessionsPerWeek - 1) {
      conflicts.push({
        type: 'workload',
        severity: 'warning',
        message: `${facilitator.name} will be near capacity (${facilitator.currentSessions + 1}/${facilitator.maxSessionsPerWeek} sessions)`,
        suggestion: `📊 Monitor workload and prepare to 🔍 find backup facilitators if needed`
      });
    }

    // Check specialization match
    const sessionType = session.activity?.toLowerCase() || '';
    const hasMatchingSpecialization = facilitator.specializations.some(spec => 
      sessionType.includes(spec.toLowerCase()) || spec.toLowerCase().includes(sessionType)
    );

    if (!hasMatchingSpecialization) {
      conflicts.push({
        type: 'specialization',
        severity: 'warning',
        message: `${facilitator.name}'s specializations may not match this session type`,
        suggestion: `🎯 Train up ${facilitator.name} for this specialization or 🔍 find a facilitator with matching expertise`
      });
    }

    // Check for time overlaps (simulated)
    const hasTimeConflict = Math.random() < 0.15; // 15% chance of conflict
    if (hasTimeConflict) {
      conflicts.push({
        type: 'time_overlap',
        severity: 'error',
        message: `${facilitator.name} has a potential scheduling conflict at this time`,
        suggestion: `⏰ Adjust session timing or 🔍 find an alternative facilitator for this time slot`
      });
    }

    return conflicts;
  };

  // Handle manual assignment dialog
  const handleSessionClick = (session: DaySession) => {
    if (session.status !== 'unassigned') return; // Only allow assignment of unassigned sessions
    
    setSelectedSession(session);
    setSelectedFacilitator('');
    setAssignmentNotes('');
    setManualAssignmentConflicts([]);
    setOverrideConflicts(false);
    setShowAssignmentDialog(true);
  };

  // Handle facilitator selection change
  const handleFacilitatorChange = (facilitatorId: string) => {
    setSelectedFacilitator(facilitatorId);
    if (selectedSession && facilitatorId) {
      const conflicts = checkAssignmentConflicts(selectedSession, facilitatorId);
      setManualAssignmentConflicts(conflicts);
    } else {
      setManualAssignmentConflicts([]);
    }
  };

  // Handle manual assignment submission
  const handleManualAssignment = () => {
    if (!selectedSession || !selectedFacilitator) return;

    const facilitator = mockFacilitators.find(f => f.id === selectedFacilitator);
    if (!facilitator) return;

    const hasErrors = manualAssignmentConflicts.some(c => c.severity === 'error');
    
    if (hasErrors && !overrideConflicts) {
      return; // Don't proceed if there are errors and no override
    }

    // Update the session with the assignment
    const updatedSessions = committedSessions.map(session => {
      if (session.id === selectedSession.id) {
        return {
          ...session,
          facilitatorName: facilitator.name,
          status: 'pending' as const // Manual assignments start as pending
        };
      }
      return session;
    });

    setCommittedSessions(updatedSessions);

    // Update facilitator's current sessions count
    const facilitatorIndex = mockFacilitators.findIndex(f => f.id === selectedFacilitator);
    if (facilitatorIndex !== -1) {
      mockFacilitators[facilitatorIndex].currentSessions++;
    }

    // Close dialog and show success message
    setShowAssignmentDialog(false);
    alert(`Successfully assigned ${facilitator.name} to ${selectedSession.activity || 'session'}${assignmentNotes ? ` with note: "${assignmentNotes}"` : ''}!`);
  };

  // Handle assignment dialog close
  const handleCloseAssignmentDialog = () => {
    setShowAssignmentDialog(false);
    setSelectedSession(null);
    setSelectedFacilitator('');
    setAssignmentNotes('');
    setManualAssignmentConflicts([]);
    setOverrideConflicts(false);
  };

  const handleAutoSchedule = async () => {
    setIsAutoScheduling(true);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Find unassigned sessions and create draft assignments
    const unassignedSessions = committedSessions.filter(session => session.status === 'unassigned');
    const availableFacilitators = [
      'Dr. Sarah Chen',
      'Dr. Michael Rodriguez',
      'Prof. Emily Zhang', 
      'James Wilson',
      'Dr. Lisa Thompson',
      'Alex Kumar'
    ];
    
    const newDraftSessions: DraftSession[] = unassignedSessions.slice(0, Math.min(3, unassignedSessions.length)).map((session, index) => ({
      id: `draft-${session.id}`,
      facilitatorName: availableFacilitators[index % availableFacilitators.length],
      dayIndex: session.dayIndex,
      startTime: session.startTime,
      endTime: session.endTime,
      location: session.location,
      activity: session.activity,
      module: session.module,
      students: session.students
    }));
    
    setDraftSessions(newDraftSessions);
    setIsDraftMode(newDraftSessions.length > 0);
    setIsAutoScheduling(false);
  };

  const handleApplyDraft = () => {
    // Apply draft sessions by updating corresponding committed sessions
    const updatedSessions = committedSessions.map(session => {
      const draftMatch = draftSessions.find(draft => draft.id === `draft-${session.id}`);
      if (draftMatch && session.status === 'unassigned') {
        return {
          ...session,
          facilitatorName: draftMatch.facilitatorName,
          status: 'pending' as const // New assignments start as pending
        };
      }
      return session;
    });
    
    setCommittedSessions(updatedSessions);
    setDraftSessions([]);
    setIsDraftMode(false);
    setCompareMode(false);
    
    // Show success message
    alert(`Applied ${draftSessions.length} facilitator assignment${draftSessions.length !== 1 ? 's' : ''} to schedule!`);
  };

  const handleDiscardDraft = () => {
    setDraftSessions([]);
    setIsDraftMode(false);
    setCompareMode(false);
  };

  const toggleCompareMode = () => {
    setCompareMode(!compareMode);
  };

  const getActivityIcon = (activity?: string) => {
    if (!activity) return BookOpen;
    const activityLower = activity.toLowerCase();
    if (activityLower.includes('lab')) return Beaker;
    if (activityLower.includes('workshop')) return Monitor;
    if (activityLower.includes('tutorial') || activityLower.includes('seminar')) return Search;
    if (activityLower.includes('lecture')) return BookOpen;
    return BookOpen;
  };

  const getActivityColor = (activity?: string) => {
    if (!activity) return 'bg-gray-100 text-gray-700 border-gray-200';
    const activityLower = activity.toLowerCase();
    if (activityLower.includes('lab')) return 'bg-purple-100 text-purple-700 border-purple-200';
    if (activityLower.includes('workshop')) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (activityLower.includes('tutorial') || activityLower.includes('seminar')) return 'bg-green-100 text-green-700 border-green-200';
    if (activityLower.includes('lecture')) return 'bg-indigo-100 text-indigo-700 border-indigo-200';
    return 'bg-gray-100 text-gray-700 border-gray-200';
  };

  // Enhanced Session Card Component with clear status states and manual assignment
  const SessionCard = ({ session, isDraft = false }: { session: DaySession | DraftSession, isDraft?: boolean }) => {
    const [{ isDragging }, drag] = useDrag({
      type: 'session',
      item: { id: session.id, dayIndex: session.dayIndex, session },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    });

    const getInitials = (name?: string) => {
      if (!name) return '?';
      return name.split(' ').map(n => n[0]).join('');
    };

    const ActivityIcon = getActivityIcon(session.activity);

    const isUnassigned = 'status' in session && session.status === 'unassigned';
    const isPending = 'status' in session && session.status === 'pending';
    const isApproved = 'status' in session && session.status === 'approved';

    // Clear visual states for each status
    const getCardStyle = () => {
      if (isDraft) {
        return 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 border-dashed hover:from-blue-100 hover:to-indigo-100';
      } else if (isUnassigned) {
        return 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300 border-dashed hover:from-gray-100 hover:to-gray-200';
      } else if (isPending) {
        return 'bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200 hover:from-orange-100 hover:to-amber-100';
      } else if (isApproved) {
        return 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 hover:from-green-100 hover:to-emerald-100';
      }
      return 'bg-white border-gray-200 hover:border-gray-300 shadow-sm';
    };

    const getTextColor = () => {
      if (isDraft) return 'text-blue-900';
      if (isUnassigned) return 'text-gray-700';
      if (isPending) return 'text-orange-900';
      if (isApproved) return 'text-green-900';
      return 'text-gray-900';
    };

    const getSubTextColor = () => {
      if (isDraft) return 'text-blue-600';
      if (isUnassigned) return 'text-gray-500';
      if (isPending) return 'text-orange-600';
      if (isApproved) return 'text-green-600';
      return 'text-gray-500';
    };

    const handleCardClick = (e: React.MouseEvent) => {
      // Don't trigger drag when clicking the assignment button
      if ((e.target as HTMLElement).closest('.assignment-button')) {
        e.stopPropagation();
        return;
      }
    };

    const handleAssignmentClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if ('status' in session && session.status === 'unassigned') {
        handleSessionClick(session as DaySession);
      }
    };

    return (
      <div
        ref={drag}
        onClick={handleCardClick}
        className={`group relative p-4 rounded-xl border-2 cursor-move transition-all duration-200 hover:shadow-md ${
          isDragging ? 'opacity-50 scale-95 shadow-xl' : ''
        } ${getCardStyle()} ${compareMode && isDraft ? 'ring-2 ring-blue-400 ring-opacity-50' : compareMode ? 'opacity-40' : ''}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className={`text-sm font-medium ${
                isDraft ? 'bg-blue-100 text-blue-700' 
                : isUnassigned ? 'bg-gray-200 text-gray-600'
                : isPending ? 'bg-orange-100 text-orange-700'
                : isApproved ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-700'
              }`}>
                {getInitials(session.facilitatorName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h4 className={`font-medium text-sm truncate ${getTextColor()}`}>
                {session.facilitatorName || 'Unassigned'}
              </h4>
              <p className={`text-xs ${getSubTextColor()}`}>
                {session.startTime} - {session.endTime}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Manual Assignment Button - Only for unassigned sessions */}
            {'status' in session && session.status === 'unassigned' && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleAssignmentClick}
                    className="assignment-button h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-blue-100 hover:text-blue-600"
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Assign Facilitator</p>
                </TooltipContent>
              </Tooltip>
            )}
            <GripVertical className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Session Details */}
        <div className="space-y-2">
          {session.activity && (
            <div className="flex items-center gap-2">
              <ActivityIcon className="h-4 w-4 text-gray-500" />
              <span className={`text-sm font-medium ${getTextColor()}`}>
                {session.activity}
              </span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span className={`text-sm ${getSubTextColor()}`}>
              {session.location}
            </span>
          </div>
          
          {session.module && (
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-gray-500" />
              <span className={`text-sm ${getSubTextColor()}`}>
                {session.module}
              </span>
            </div>
          )}
          
          {session.students && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-500" />
              <span className={`text-sm ${getSubTextColor()}`}>
                {session.students} students
              </span>
            </div>
          )}

          {/* Status Badge - Moved inside session details */}
          <div className="flex items-center gap-2 pt-1">
            <Badge 
              variant="outline"
              className={`text-xs px-2 py-1 ${
                isDraft 
                  ? 'bg-blue-50 text-blue-700 border-blue-300' 
                  : isUnassigned
                    ? 'bg-gray-50 text-gray-700 border-gray-300'
                    : isPending
                      ? 'bg-orange-50 text-orange-700 border-orange-300'
                      : isApproved
                        ? 'bg-green-50 text-green-700 border-green-300'
                        : 'bg-gray-50 text-gray-700 border-gray-300'
              }`}
            >
              {isDraft ? (
                <>
                  <Sparkles className="h-3 w-3 mr-1" />
                  Proposed
                </>
              ) : isUnassigned ? (
                <>
                  <UserX className="h-3 w-3 mr-1" />
                  Unassigned
                </>
              ) : isPending ? (
                <>
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Pending
                </>
              ) : isApproved ? (
                <>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Approved
                </>
              ) : (
                <>
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Unknown
                </>
              )}
            </Badge>
          </div>
        </div>
      </div>
    );
  };

  // Droppable Day Column Component
  const DayColumn = ({ dayIndex, day }: { dayIndex: number, day: WeekDay }) => {
    const [{ isOver }, drop] = useDrop({
      accept: 'session',
      drop: (item: { id: string; dayIndex: number; session: DaySession | DraftSession }) => {
        if (item.dayIndex !== dayIndex) {
          console.log(`Moving session ${item.id} from day ${item.dayIndex} to day ${dayIndex}`);
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
      }),
    });

    const commitedSessionsForDay = getSessionsForDay(dayIndex);
    const draftSessionsForDay = getDraftSessionsForDay(dayIndex);
    const allSessions = [...commitedSessionsForDay, ...draftSessionsForDay.map(s => ({...s, isDraft: true}))];
    
    allSessions.sort((a, b) => a.startTime.localeCompare(b.startTime));

    const coverage = getCoverageStatus(dayIndex);
    const CoverageIcon = coverage.icon;

    return (
      <div 
        ref={drop}
        className={`min-h-[400px] p-4 transition-all duration-200 ${
          isOver 
            ? 'bg-blue-50 border-2 border-blue-300 border-dashed rounded-lg' 
            : day.isWeekend 
              ? 'bg-gray-50/50' 
              : ''
        } ${day.isToday ? 'bg-blue-50/30' : ''}`}
      >
        {/* Day Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 p-3 mb-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`font-semibold ${day.isToday ? 'text-blue-600' : 'text-gray-900'}`}>
                {day.dayName}
              </h3>
              <p className={`text-sm ${day.isToday ? 'text-blue-500' : 'text-gray-500'}`}>
                {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                {day.isToday && <span className="ml-2 font-medium">Today</span>}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-md ${coverage.bgColor}`}>
                    <CoverageIcon className={`h-4 w-4 ${coverage.color}`} />
                    <span className={`text-sm font-medium ${coverage.color}`}>
                      {getAssignedCount(dayIndex)}/{getTotalSessionsForDay(dayIndex)}
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{getCoverageTooltip(dayIndex)}</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Sessions */}
        <div className="space-y-3">
          {allSessions.length > 0 ? (
            allSessions.map((session) => (
              <SessionCard 
                key={session.id}
                session={session} 
                isDraft={'isDraft' in session && session.isDraft}
              />
            ))
          ) : (
            <div className={`flex flex-col items-center justify-center py-12 text-center transition-all duration-200 ${
              isOver ? 'text-blue-600' : 'text-gray-400'
            }`}>
              <Plus className={`h-12 w-12 mb-3 opacity-50 ${isOver ? 'scale-110' : ''}`} />
              <p className="font-medium">
                {isOver ? 'Drop session here' : 'No sessions scheduled'}
              </p>
              <p className="text-sm opacity-75">
                {isOver ? '' : 'Sessions will appear when CSV is uploaded'}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <TooltipProvider>
        <div className="space-y-6">
          {/* Manual Assignment Dialog */}
          <Dialog open={showAssignmentDialog} onOpenChange={handleCloseAssignmentDialog}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Assign Facilitator
                </DialogTitle>
                <DialogDescription>
                  Manually assign a facilitator to this session. The system will check for conflicts and provide recommendations.
                </DialogDescription>
              </DialogHeader>

              {selectedSession && (
                <div className="space-y-6">
                  {/* Session Details */}
                  <Card className="border-gray-200 bg-gray-50">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-white">
                            Session Details
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <Label className="">Activity</Label>
                            <p className="">{selectedSession.activity || 'Unknown'}</p>
                          </div>
                          <div>
                            <Label className="">Time</Label>
                            <p className="">{selectedSession.startTime} - {selectedSession.endTime}</p>
                          </div>
                          <div>
                            <Label className="">Location</Label>
                            <p className="">{selectedSession.location}</p>
                          </div>
                          <div>
                            <Label className="">Day</Label>
                            <p className="">{getDayNameFromIndex(selectedSession.dayIndex)}</p>
                          </div>
                          {selectedSession.students && (
                            <div>
                              <Label className="">Students</Label>
                              <p className="">{selectedSession.students} enrolled</p>
                            </div>
                          )}
                          {selectedSession.module && (
                            <div>
                              <Label className="">Module</Label>
                              <p className="">{selectedSession.module}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Facilitator Selection */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="facilitator-select">Select Facilitator</Label>
                      <Select value={selectedFacilitator} onValueChange={handleFacilitatorChange}>
                        <SelectTrigger id="facilitator-select">
                          <SelectValue placeholder="Choose a facilitator..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockFacilitators.map((facilitator) => (
                            <SelectItem key={facilitator.id} value={facilitator.id}>
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2">
                                  <div>
                                    <div className="">{facilitator.name}</div>
                                    <div className="text-xs text-gray-500">
                                      {facilitator.currentSessions}/{facilitator.maxSessionsPerWeek} sessions • {facilitator.specializations.slice(0, 2).join(', ')}
                                    </div>
                                  </div>
                                </div>
                                <Badge 
                                  variant={facilitator.status === 'available' ? 'default' : facilitator.status === 'limited' ? 'secondary' : 'destructive'}
                                  className="text-xs ml-2"
                                >
                                  {facilitator.status}
                                </Badge>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Selected Facilitator Details */}
                    {selectedFacilitator && (
                      <Card className="border-blue-200 bg-blue-50">
                        <CardContent className="p-4">
                          {(() => {
                            const facilitator = mockFacilitators.find(f => f.id === selectedFacilitator);
                            if (!facilitator) return null;
                            
                            return (
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="bg-blue-100 text-blue-700">
                                      {facilitator.name.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <p className="">{facilitator.name}</p>
                                    <p className="text-sm text-blue-600">
                                      {facilitator.currentSessions}/{facilitator.maxSessionsPerWeek} sessions this week
                                    </p>
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <Label className="text-blue-700">Contact</Label>
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-1">
                                        <Mail className="h-3 w-3" />
                                        <span className="text-blue-600">{facilitator.email}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Phone className="h-3 w-3" />
                                        <span className="text-blue-600">{facilitator.phone}</span>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <Label className="text-blue-700">Specializations</Label>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {facilitator.specializations.map((spec) => (
                                        <Badge key={spec} variant="outline" className="text-xs bg-white text-blue-700 border-blue-300">
                                          {spec}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <Label className="text-blue-700">Availability</Label>
                                    <p className="text-blue-600">{facilitator.availability.join(', ')}</p>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Conflicts Display */}
                  {manualAssignmentConflicts.length > 0 && (
                    <div className="space-y-3">
                      <Label className="text-red-700">⚠️ Conflicts Detected</Label>
                      <div className="space-y-2">
                        {manualAssignmentConflicts.map((conflict, index) => (
                          <Alert key={index} className={`${
                            conflict.severity === 'error' 
                              ? 'border-red-200 bg-red-50' 
                              : 'border-orange-200 bg-orange-50'
                          }`}>
                            <AlertOctagon className={`h-4 w-4 ${
                              conflict.severity === 'error' ? 'text-red-600' : 'text-orange-600'
                            }`} />
                            <AlertDescription className={`${
                              conflict.severity === 'error' ? 'text-red-800' : 'text-orange-800'
                            }`}>
                              <div className="space-y-1">
                                <p className="">{conflict.message}</p>
                                {conflict.suggestion && (
                                  <p className="text-sm opacity-90">
                                    💡 {conflict.suggestion}
                                  </p>
                                )}
                              </div>
                            </AlertDescription>
                          </Alert>
                        ))}
                      </div>

                      {/* Override Conflicts Option */}
                      {manualAssignmentConflicts.some(c => c.severity === 'error') && (
                        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <Switch
                            id="override-conflicts"
                            checked={overrideConflicts}
                            onCheckedChange={setOverrideConflicts}
                          />
                          <Label htmlFor="override-conflicts" className="text-yellow-800">
                            Override conflicts and assign anyway (Emergency assignment)
                          </Label>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Assignment Notes */}
                  <div className="space-y-2">
                    <Label htmlFor="assignment-notes">Assignment Notes (Optional)</Label>
                    <Textarea
                      id="assignment-notes"
                      placeholder="Add any notes about this assignment (e.g., special instructions, temporary arrangement, etc.)"
                      value={assignmentNotes}
                      onChange={(e) => setAssignmentNotes(e.target.value)}
                      rows={3}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3 pt-4">
                    <Button
                      variant="outline"
                      onClick={handleCloseAssignmentDialog}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleManualAssignment}
                      disabled={
                        !selectedFacilitator || 
                        (manualAssignmentConflicts.some(c => c.severity === 'error') && !overrideConflicts)
                      }
                      className={`${
                        overrideConflicts && manualAssignmentConflicts.some(c => c.severity === 'error')
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-blue-600 hover:bg-blue-700'
                      } text-white`}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {overrideConflicts && manualAssignmentConflicts.some(c => c.severity === 'error')
                        ? 'Override & Assign'
                        : 'Assign Facilitator'
                      }
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* Training Dialog */}
          <FacilitatorTrainingDialog
            isOpen={showTrainingDialog}
            onClose={() => setShowTrainingDialog(false)}
            specializationNeeded={trainingSpecialization}
            sessionActivity={selectedSession?.activity}
            onInitiateTraining={handleInitiateTraining}
          />
          {/* Draft Mode Banner */}
          {isDraftMode && (
            <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Sparkles className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-blue-900">Draft Mode Active</h3>
                        <p className="text-sm text-blue-700">
                          {draftSessions.length} proposed facilitator assignment{draftSessions.length !== 1 ? 's' : ''} ready for review
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleCompareMode}
                      className={`${compareMode ? 'bg-blue-100 text-blue-700 border-blue-300' : 'border-blue-300 text-blue-700 hover:bg-blue-50'}`}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      {compareMode ? 'Hide Comparison' : 'Compare Changes'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDiscardDraft}
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Discard
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleApplyDraft}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Apply Changes
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                {unitCode ? `${unitCode} Schedule` : 'Schedule Management'}
              </h2>
              <p className="text-gray-600">
                {unitSessions.length > 0 
                  ? `Manage ${unitSessions.length} sessions from university timetable with facilitator assignments`
                  : 'Upload university CSV to populate schedule with sessions'
                }
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Auto-Schedule Button - Only show if there are unassigned sessions */}
              {committedSessions.some(session => session.status === 'unassigned') && (
                <Button
                  onClick={handleAutoSchedule}
                  disabled={isAutoScheduling || isDraftMode}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {isAutoScheduling ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                      Auto-Assigning...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4 mr-2" />
                      Auto-Assign Facilitators
                    </>
                  )}
                </Button>
              )}
              
              {/* Week Navigation */}
              <div className="flex items-center border rounded-lg bg-white">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentWeek(currentWeek - 1)}
                  className="rounded-r-none border-r"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentWeek(0)}
                  className="rounded-none border-r px-4"
                >
                  This Week
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentWeek(currentWeek + 1)}
                  className="rounded-l-none"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Status Legend */}
          <Card className="bg-gray-50/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <span className="text-sm font-medium text-gray-700">Assignment Status:</span>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Approved</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Pending</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                      <span className="text-sm text-gray-600">Unassigned</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full opacity-75"></div>
                      <span className="text-sm text-gray-600">Proposed</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600">
                  Week of {weekDays[0] ? new Date(weekDays[0].date).toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric',
                    year: 'numeric'
                  }) : ''}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Empty State for No Sessions */}
          {unitSessions.length === 0 ? (
            <Card className="border-dashed border-2 border-gray-300">
              <CardContent className="p-12 text-center">
                <div className="flex flex-col items-center gap-4">
                  <Calendar className="h-16 w-16 text-gray-400" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Sessions Found</h3>
                    <p className="text-gray-600 mb-6">
                      Upload a university CSV file in the unit wizard to populate the schedule with sessions.
                    </p>
                    <Badge variant="outline" className="text-gray-500">
                      Sessions will appear here automatically after CSV upload
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Schedule Grid */
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="grid grid-cols-7 gap-0">
                  {weekDays.map((day, dayIndex) => (
                    <div 
                      key={`day-${dayIndex}`} 
                      className={`border-r border-gray-200 last:border-r-0 ${
                        day.isWeekend ? 'bg-gray-50/50' : 'bg-white'
                      }`}
                    >
                      <DayColumn dayIndex={dayIndex} day={day} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Auto-Schedule Result */}
          {isDraftMode && !isAutoScheduling && (
            <Alert className="border-blue-200 bg-blue-50">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                Auto-assignment found {draftSessions.length} optimal facilitator match{draftSessions.length !== 1 ? 'es' : ''} 
                based on availability and workload distribution.
                {compareMode && ' Comparison mode is active - existing sessions are dimmed while proposed changes are highlighted.'}
              </AlertDescription>
            </Alert>
          )}

          {/* Summary Stats */}
          {unitSessions.length > 0 && (
            <Card className="bg-gradient-to-r from-gray-50 to-gray-100">
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{unitSessions.length}</div>
                    <div className="text-sm text-gray-600">Total Sessions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {committedSessions.filter(s => s.status === 'approved').length}
                    </div>
                    <div className="text-sm text-gray-600">Approved</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {committedSessions.filter(s => s.status === 'pending').length}
                    </div>
                    <div className="text-sm text-gray-600">Pending</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-600">
                      {committedSessions.filter(s => s.status === 'unassigned').length}
                    </div>
                    <div className="text-sm text-gray-600">Unassigned</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </TooltipProvider>
    </DndProvider>
  );
}