import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from './ui/alert';
import { 
  Calendar, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Search,
  Filter,
  MapPin,
  Info,
  UserX,
  BookOpen,
  Monitor,
  Beaker,
  MoreVertical,
  Edit,
  Eye,
  Trash2,
  ArrowUpDown,
  Zap,
  AlertTriangle,
  UserCheck,
  Brain,
  Loader2,
  X,
  User
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { toast } from 'sonner@2.0.3';

interface UniversitySession {
  id: string;
  name: string;
  day: string;
  time: string;
  venue: string;
  activity?: string;
  module?: string;
}

interface DaySession {
  id: string;
  facilitatorName?: string;
  dayIndex: number;
  startTime: string;
  endTime: string;
  location: string;
  status: 'unassigned' | 'pending' | 'approved';
  isDraft?: boolean;
  activity?: string;
  module?: string;
  students?: number;
  originalCSVData?: UniversitySession;
}

interface SessionListViewProps {
  unitSessions?: UniversitySession[];
  unitCode?: string;
  unitName?: string;
}

interface AutoScheduleResult {
  assigned: number;
  failed: number;
  conflicts: Array<{
    sessionId: string;
    sessionName: string;
    reasons: string[];
  }>;
}

interface Facilitator {
  id: string;
  name: string;
  availability: string[];
  specializations: string[];
  maxSessionsPerWeek: number;
  currentSessions: number;
}

interface ConflictInfo {
  id: string;
  sessionId: string;
  sessionName: string;
  day: string;
  time: string;
  venue: string;
  conflictType: 'availability' | 'specialization' | 'workload' | 'time_overlap' | 'venue_conflict';
  severity: 'high' | 'medium' | 'low';
  description: string;
  affectedFacilitators: string[];
  suggestions: string[];
}

export function SessionListView({ unitSessions = [], unitCode, unitName }: SessionListViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unassigned' | 'pending' | 'approved'>('all');
  const [dayFilter, setDayFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'day' | 'time' | 'activity' | 'status'>('day');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isAutoScheduling, setIsAutoScheduling] = useState(false);
  const [autoScheduleResults, setAutoScheduleResults] = useState<AutoScheduleResult | null>(null);
  const [showResultsDialog, setShowResultsDialog] = useState(false);
  const [showConflictsView, setShowConflictsView] = useState(false);
  const [conflicts, setConflicts] = useState<ConflictInfo[]>([]);

  // Mock facilitator data for auto-scheduling
  const mockFacilitators: Facilitator[] = [
    {
      id: '1',
      name: 'Dr. Sarah Chen',
      availability: ['Monday', 'Tuesday', 'Wednesday', 'Friday'],
      specializations: ['Engineering', 'CAD', 'Design'],
      maxSessionsPerWeek: 6,
      currentSessions: 3
    },
    {
      id: '2',
      name: 'Dr. Michael Rodriguez',
      availability: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
      specializations: ['Database', 'Programming', 'Software'],
      maxSessionsPerWeek: 8,
      currentSessions: 5
    },
    {
      id: '3',
      name: 'Prof. Emily Zhang',
      availability: ['Tuesday', 'Wednesday', 'Thursday'],
      specializations: ['Data Analytics', 'Statistics', 'Python'],
      maxSessionsPerWeek: 5,
      currentSessions: 2
    },
    {
      id: '4',
      name: 'James Wilson',
      availability: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
      specializations: ['Physics', 'Lab Work', 'Mechanics'],
      maxSessionsPerWeek: 7,
      currentSessions: 4
    },
    {
      id: '5',
      name: 'Dr. Lisa Thompson',
      availability: ['Tuesday', 'Wednesday', 'Friday'],
      specializations: ['Mathematics', 'Calculus', 'Problem Solving'],
      maxSessionsPerWeek: 6,
      currentSessions: 3
    },
    {
      id: '6',
      name: 'Alex Kumar',
      availability: ['Monday', 'Wednesday', 'Thursday'],
      specializations: ['Engineering', 'Design', 'Workshop'],
      maxSessionsPerWeek: 5,
      currentSessions: 5
    }
  ];

  // Conflict detection algorithm
  const detectConflicts = (): ConflictInfo[] => {
    const detectedConflicts: ConflictInfo[] = [];
    const unassignedSessions = sessions.filter(session => session.status === 'unassigned');

    unassignedSessions.forEach((session, index) => {
      const sessionDay = getDayName(session.dayIndex);
      const conflictId = `conflict-${session.id}-${index}`;

      // Check for availability conflicts
      const availableFacilitators = mockFacilitators.filter(f => f.availability.includes(sessionDay));
      if (availableFacilitators.length === 0) {
        detectedConflicts.push({
          id: `${conflictId}-availability`,
          sessionId: session.id,
          sessionName: session.activity || 'Unknown Session',
          day: sessionDay,
          time: `${session.startTime} - ${session.endTime}`,
          venue: session.location,
          conflictType: 'availability',
          severity: 'high',
          description: `No facilitators are available on ${sessionDay}`,
          affectedFacilitators: [],
          suggestions: [
            '📅 Consider moving this session to a different day with better availability',
            '🔍 Find and recruit additional facilitators with availability on this day',
            '💬 Check if existing facilitators can adjust their availability schedule',
            '🔄 Explore session swapping options with other coordinators',
            '⏰ Consider splitting into multiple smaller sessions across different days'
          ]
        });
      }

      // Check for specialization conflicts
      const sessionType = session.activity?.toLowerCase() || '';
      const qualifiedFacilitators = availableFacilitators.filter(facilitator => 
        facilitator.specializations.some(spec => 
          sessionType.includes(spec.toLowerCase()) || 
          spec.toLowerCase().includes(sessionType)
        )
      );

      if (qualifiedFacilitators.length === 0 && availableFacilitators.length > 0) {
        detectedConflicts.push({
          id: `${conflictId}-specialization`,
          sessionId: session.id,
          sessionName: session.activity || 'Unknown Session',
          day: sessionDay,
          time: `${session.startTime} - ${session.endTime}`,
          venue: session.location,
          conflictType: 'specialization',
          severity: 'medium',
          description: `No facilitators with matching specialization for ${sessionType}`,
          affectedFacilitators: availableFacilitators.map(f => f.name),
          suggestions: [
            '🎯 Train up existing facilitators with relevant skills development',
            '🔍 Find and recruit facilitators with specialized expertise',
            '👥 Consider pairing inexperienced facilitators with experts',
            '📝 Modify session requirements to match current team capabilities',
            '🏢 Partner with other departments for specialized knowledge'
          ]
        });
      }

      // Check for workload conflicts
      const overloadedFacilitators = availableFacilitators.filter(f => f.currentSessions >= f.maxSessionsPerWeek);
      if (overloadedFacilitators.length === availableFacilitators.length && availableFacilitators.length > 0) {
        detectedConflicts.push({
          id: `${conflictId}-workload`,
          sessionId: session.id,
          sessionName: session.activity || 'Unknown Session',
          day: sessionDay,
          time: `${session.startTime} - ${session.endTime}`,
          venue: session.location,
          conflictType: 'workload',
          severity: 'high',
          description: 'All available facilitators are at maximum capacity',
          affectedFacilitators: overloadedFacilitators.map(f => f.name),
          suggestions: [
            '📈 Increase maximum sessions per week for willing facilitators',
            '🔍 Recruit additional facilitators to expand your team',
            '🔄 Redistribute existing sessions more evenly across the team',
            '✂️ Consider splitting larger sessions into smaller manageable ones',
            '🤝 Explore partnerships with other units for resource sharing'
          ]
        });
      }

      // Check for potential time conflicts (simulate overlapping sessions)
      const timeConflictChance = Math.random();
      if (timeConflictChance < 0.2 && availableFacilitators.length > 0) { // 20% chance
        const conflictingFacilitator = availableFacilitators[0];
        detectedConflicts.push({
          id: `${conflictId}-time`,
          sessionId: session.id,
          sessionName: session.activity || 'Unknown Session',
          day: sessionDay,
          time: `${session.startTime} - ${session.endTime}`,
          venue: session.location,
          conflictType: 'time_overlap',
          severity: 'medium',
          description: `Potential scheduling conflict with ${conflictingFacilitator.name}'s existing sessions`,
          affectedFacilitators: [conflictingFacilitator.name],
          suggestions: [
            'Adjust session timing to avoid overlap',
            'Find alternative facilitator for this time slot',
            'Review and optimize existing session schedule'
          ]
        });
      }

      // Check for venue conflicts (simulate double-booking)
      const venueConflictChance = Math.random();
      if (venueConflictChance < 0.15) { // 15% chance
        detectedConflicts.push({
          id: `${conflictId}-venue`,
          sessionId: session.id,
          sessionName: session.activity || 'Unknown Session',
          day: sessionDay,
          time: `${session.startTime} - ${session.endTime}`,
          venue: session.location,
          conflictType: 'venue_conflict',
          severity: 'low',
          description: `Potential venue conflict at ${session.location}`,
          affectedFacilitators: [],
          suggestions: [
            'Reserve venue in advance',
            'Find alternative venue with similar facilities',
            'Coordinate with other unit coordinators',
            'Consider online/hybrid delivery if appropriate'
          ]
        });
      }
    });

    return detectedConflicts;
  };

  // Load conflicts when component mounts or sessions change
  React.useEffect(() => {
    const detectedConflicts = detectConflicts();
    setConflicts(detectedConflicts);
  }, [unitSessions]);

  // Auto-scheduling algorithm
  const performAutoSchedule = async (): Promise<AutoScheduleResult> => {
    const unassignedSessions = sessions.filter(session => session.status === 'unassigned');
    let assignedCount = 0;
    const conflicts: AutoScheduleResult['conflicts'] = [];

    for (const session of unassignedSessions) {
      const sessionDay = getDayName(session.dayIndex);
      const reasons: string[] = [];
      let assigned = false;

      // Find available facilitators for this session
      const availableFacilitators = mockFacilitators.filter(facilitator => {
        // Check day availability
        if (!facilitator.availability.includes(sessionDay)) {
          return false;
        }

        // Check workload capacity
        if (facilitator.currentSessions >= facilitator.maxSessionsPerWeek) {
          return false;
        }

        return true;
      });

      if (availableFacilitators.length === 0) {
        reasons.push(`No facilitators available on ${sessionDay}`);
      }

      // Check for specialization match
      const qualifiedFacilitators = availableFacilitators.filter(facilitator => {
        const sessionType = session.activity?.toLowerCase() || '';
        return facilitator.specializations.some(spec => 
          sessionType.includes(spec.toLowerCase()) || 
          spec.toLowerCase().includes(sessionType)
        );
      });

      if (qualifiedFacilitators.length === 0 && availableFacilitators.length > 0) {
        reasons.push('No facilitators with matching specialization available');
      }

      // Check for time conflicts (simulate existing assignments)
      const conflictFreeFacilitators = (qualifiedFacilitators.length > 0 ? qualifiedFacilitators : availableFacilitators)
        .filter(facilitator => {
          // Simulate checking for time conflicts with existing sessions
          const hasConflict = Math.random() < 0.15; // 15% chance of conflict
          return !hasConflict;
        });

      if (conflictFreeFacilitators.length === 0 && availableFacilitators.length > 0) {
        reasons.push('Time conflict with existing assignments');
      }

      // Check workload distribution
      const workloadBalancedFacilitators = conflictFreeFacilitators.filter(facilitator => {
        // Prefer facilitators with lower current workload
        return facilitator.currentSessions < facilitator.maxSessionsPerWeek - 1;
      });

      if (workloadBalancedFacilitators.length === 0 && conflictFreeFacilitators.length > 0) {
        reasons.push('Workload distribution - facilitator at capacity');
      }

      // Try to assign
      const finalCandidates = workloadBalancedFacilitators.length > 0 
        ? workloadBalancedFacilitators 
        : conflictFreeFacilitators;

      if (finalCandidates.length > 0) {
        // Successfully assign to the first available candidate
        assignedCount++;
        assigned = true;
        
        // Update facilitator's current sessions
        const assignedFacilitator = finalCandidates[0];
        assignedFacilitator.currentSessions++;
      }

      if (!assigned) {
        // Add additional context-specific reasons
        if (availableFacilitators.length === 0) {
          const availableDays = mockFacilitators
            .flatMap(f => f.availability)
            .filter((day, index, arr) => arr.indexOf(day) === index)
            .filter(day => !mockFacilitators.every(f => f.currentSessions >= f.maxSessionsPerWeek || !f.availability.includes(day)));
          
          if (availableDays.length > 0) {
            reasons.push(`Consider moving to: ${availableDays.slice(0, 2).join(', ')}`);
          } else {
            reasons.push('All facilitators at maximum capacity');
          }
        }

        conflicts.push({
          sessionId: session.id,
          sessionName: session.activity || 'Unknown Session',
          reasons
        });
      }
    }

    return {
      assigned: assignedCount,
      failed: conflicts.length,
      conflicts
    };
  };

  const handleAutoSchedule = async () => {
    setIsAutoScheduling(true);
    
    try {
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const results = await performAutoSchedule();
      setAutoScheduleResults(results);
      setShowResultsDialog(true);
      
      if (results.assigned > 0) {
        toast.success(`Auto-scheduling completed!`, {
          description: `${results.assigned} session${results.assigned !== 1 ? 's' : ''} assigned successfully`,
        });
      } else {
        toast.warning('No sessions could be automatically assigned', {
          description: 'Please review the conflicts and constraints',
        });
      }
    } catch (error) {
      toast.error('Auto-scheduling failed', {
        description: 'Please try again or contact support',
      });
    } finally {
      setIsAutoScheduling(false);
    }
  };

  // Convert university sessions to day sessions format - same logic as ScheduleView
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
      const timeRange = session.time.split('-');
      const startTime = timeRange[0]?.trim() || '09:00';
      const endTime = timeRange[1]?.trim() || '11:00';
      const dayIndex = dayMap[session.day.toLowerCase()] ?? 0;
      const studentCount = Math.floor(Math.random() * 30) + 15;
      
      // For demo purposes, randomly assign some facilitators
      const demoAssignmentChance = Math.random();
      
      if (demoAssignmentChance < 0.3) {
        const facilitators = ['Dr. Sarah Chen', 'Dr. Michael Rodriguez', 'Prof. Emily Zhang', 'James Wilson', 'Dr. Lisa Thompson', 'Alex Kumar'];
        return {
          id: session.id || `session-${index}`,
          facilitatorName: facilitators[index % facilitators.length],
          dayIndex: dayIndex,
          startTime: startTime,
          endTime: endTime,
          location: session.venue,
          status: 'approved' as const,
          activity: session.name,
          module: session.module || extractModuleFromActivity(session.name),
          students: studentCount,
          originalCSVData: session
        };
      } else if (demoAssignmentChance < 0.5) {
        const facilitators = ['Dr. Sarah Chen', 'Dr. Michael Rodriguez', 'Prof. Emily Zhang', 'James Wilson', 'Dr. Lisa Thompson', 'Alex Kumar'];
        return {
          id: session.id || `session-${index}`,
          facilitatorName: facilitators[index % facilitators.length],
          dayIndex: dayIndex,
          startTime: startTime,
          endTime: endTime,
          location: session.venue,
          status: 'pending' as const,
          activity: session.name,
          module: session.module || extractModuleFromActivity(session.name),
          students: studentCount,
          originalCSVData: session
        };
      }
      
      return {
        id: session.id || `session-${index}`,
        dayIndex: dayIndex,
        startTime: startTime,
        endTime: endTime,
        location: session.venue,
        status: 'unassigned' as const,
        activity: session.name,
        module: session.module || extractModuleFromActivity(session.name),
        students: studentCount,
        originalCSVData: session
      };
    });
  };

  const extractModuleFromActivity = (activityName: string): string => {
    if (activityName.toLowerCase().includes('lab')) return 'Laboratory Work';
    if (activityName.toLowerCase().includes('tutorial')) return 'Tutorial';
    if (activityName.toLowerCase().includes('workshop')) return 'Workshop';
    if (activityName.toLowerCase().includes('lecture')) return 'Lecture';
    if (activityName.toLowerCase().includes('seminar')) return 'Seminar';
    return 'Core Module';
  };

  const sessions: DaySession[] = convertUniversitySessionsToDaySessions(unitSessions);

  const getDayName = (dayIndex: number): string => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days[dayIndex] || 'Unknown';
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

  const getStatusBadgeProps = (status: string) => {
    switch (status) {
      case 'approved':
        return {
          variant: 'default' as const,
          className: 'bg-green-50 text-green-700 border-green-300',
          icon: CheckCircle
        };
      case 'pending':
        return {
          variant: 'secondary' as const,
          className: 'bg-orange-50 text-orange-700 border-orange-300',
          icon: AlertCircle
        };
      case 'unassigned':
        return {
          variant: 'outline' as const,
          className: 'bg-gray-50 text-gray-700 border-gray-300',
          icon: UserX
        };
      default:
        return {
          variant: 'outline' as const,
          className: 'bg-gray-50 text-gray-700 border-gray-300',
          icon: Info
        };
    }
  };

  // Filter sessions
  const filteredSessions = sessions.filter(session => {
    const matchesSearch = searchTerm === '' || 
      session.activity?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.facilitatorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.module?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || session.status === statusFilter;
    const matchesDay = dayFilter === 'all' || getDayName(session.dayIndex).toLowerCase() === dayFilter.toLowerCase();
    
    return matchesSearch && matchesStatus && matchesDay;
  });

  // Sort sessions
  const sortedSessions = [...filteredSessions].sort((a, b) => {
    let aValue: string | number = '';
    let bValue: string | number = '';
    
    switch (sortBy) {
      case 'day':
        aValue = a.dayIndex;
        bValue = b.dayIndex;
        break;
      case 'time':
        aValue = a.startTime;
        bValue = b.startTime;
        break;
      case 'activity':
        aValue = a.activity || '';
        bValue = b.activity || '';
        break;
      case 'status':
        aValue = a.status;
        bValue = b.status;
        break;
    }
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
    } else {
      return sortOrder === 'asc' ? (aValue as number) - (bValue as number) : (bValue as number) - (aValue as number);
    }
  });

  const handleSort = (newSortBy: 'day' | 'time' | 'activity' | 'status') => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDayFilter('all');
  };

  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('');
  };

  const getConflictTypeIcon = (type: ConflictInfo['conflictType']) => {
    switch (type) {
      case 'availability':
        return Users;
      case 'specialization':
        return BookOpen;
      case 'workload':
        return Clock;
      case 'time_overlap':
        return AlertTriangle;
      case 'venue_conflict':
        return MapPin;
      default:
        return AlertCircle;
    }
  };

  const getConflictSeverityProps = (severity: ConflictInfo['severity']) => {
    switch (severity) {
      case 'high':
        return {
          className: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200',
          badgeClassName: 'bg-red-100 text-red-700 border-red-300',
          icon: AlertCircle
        };
      case 'medium':
        return {
          className: 'bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-200',
          badgeClassName: 'bg-orange-100 text-orange-700 border-orange-300',
          icon: AlertTriangle
        };
      case 'low':
        return {
          className: 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-200',
          badgeClassName: 'bg-yellow-100 text-yellow-700 border-yellow-300',
          icon: Info
        };
    }
  };

  const getConflictTypeLabel = (type: ConflictInfo['conflictType']) => {
    switch (type) {
      case 'availability':
        return 'Availability Conflict';
      case 'specialization':
        return 'Specialization Mismatch';
      case 'workload':
        return 'Workload Overload';
      case 'time_overlap':
        return 'Time Overlap';
      case 'venue_conflict':
        return 'Venue Conflict';
      default:
        return 'Unknown Conflict';
    }
  };

  // Calculate summary stats
  const totalSessions = sessions.length;
  const approvedSessions = sessions.filter(s => s.status === 'approved').length;
  const pendingSessions = sessions.filter(s => s.status === 'pending').length;
  const unassignedSessions = sessions.filter(s => s.status === 'unassigned').length;

  // Get unique days for filter
  const availableDays = [...new Set(sessions.map(s => getDayName(s.dayIndex)))].sort();

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{totalSessions}</div>
              <div className="text-sm text-gray-600">Total Sessions</div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{approvedSessions}</div>
              <div className="text-sm text-gray-600">Approved</div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{pendingSessions}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-600">{unassignedSessions}</div>
              <div className="text-sm text-gray-600">Unassigned</div>
            </CardContent>
          </Card>
        </div>

        {/* Conflicts Overview Card */}
        {conflicts.length > 0 && (
          <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-orange-900 dark:text-orange-100">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Scheduling Conflicts Detected
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowConflictsView(!showConflictsView)}
                  className="border-orange-300 text-orange-700 hover:bg-orange-100"
                >
                  {showConflictsView ? 'Hide' : 'View'} Conflicts
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="flex-1">
                  <p className="text-orange-800 dark:text-orange-200 mb-3">
                    <strong>{conflicts.length}</strong> potential scheduling conflict{conflicts.length !== 1 ? 's' : ''} detected. 
                    Review these issues before running auto-scheduling for better results.
                  </p>
                  
                  {/* Conflict Summary */}
                  <div className="flex items-center gap-4 text-sm">
                    {conflicts.filter(c => c.severity === 'high').length > 0 && (
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="text-orange-700 dark:text-orange-300">
                          {conflicts.filter(c => c.severity === 'high').length} High Priority
                        </span>
                      </div>
                    )}
                    {conflicts.filter(c => c.severity === 'medium').length > 0 && (
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                        <span className="text-orange-700 dark:text-orange-300">
                          {conflicts.filter(c => c.severity === 'medium').length} Medium Priority
                        </span>
                      </div>
                    )}
                    {conflicts.filter(c => c.severity === 'low').length > 0 && (
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <span className="text-orange-700 dark:text-orange-300">
                          {conflicts.filter(c => c.severity === 'low').length} Low Priority
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Auto-scheduling Card */}
        {unassignedSessions > 0 && (
          <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
                <Brain className="h-5 w-5" />
                Auto-Schedule Assistant
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                  <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <p className="text-blue-800 dark:text-blue-200 mb-3">
                    You have <strong>{unassignedSessions}</strong> unassigned session{unassignedSessions !== 1 ? 's' : ''}. 
                    Our auto-scheduler can help assign facilitators based on availability, expertise, and workload balance.
                  </p>
                  
                  {conflicts.length > 0 && (
                    <div className="mb-3 p-3 bg-blue-100/50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300 mb-2">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="font-medium">Note:</span>
                      </div>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        {conflicts.length} conflict{conflicts.length !== 1 ? 's' : ''} detected. 
                        Some sessions may not be assigned automatically. Review conflicts above for better results.
                      </p>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <Button
                      onClick={handleAutoSchedule}
                      disabled={isAutoScheduling}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {isAutoScheduling ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Scheduling...
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4 mr-2" />
                          Auto-Schedule Now
                        </>
                      )}
                    </Button>
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      <span className="font-medium">Algorithm considers:</span> availability, expertise, workload, conflicts
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Detailed Conflicts View */}
        {showConflictsView && conflicts.length > 0 && (
          <Card className="border-orange-200 bg-orange-50/30 dark:border-orange-800 dark:bg-orange-900/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-900 dark:text-orange-100">
                <AlertTriangle className="h-5 w-5" />
                Conflict Details & Resolution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {conflicts.map((conflict) => {
                const severityProps = getConflictSeverityProps(conflict.severity);
                const SeverityIcon = severityProps.icon;
                const ConflictIcon = getConflictTypeIcon(conflict.conflictType);

                return (
                  <Card key={conflict.id} className={`border ${severityProps.className}`}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* Conflict Header */}
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <ConflictIcon className="h-4 w-4" />
                              <h4 className="font-semibold">{conflict.sessionName}</h4>
                              <Badge className={`text-xs ${severityProps.badgeClassName}`}>
                                <SeverityIcon className="h-3 w-3 mr-1" />
                                {conflict.severity.toUpperCase()} PRIORITY
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {getConflictTypeLabel(conflict.conflictType)}
                              </Badge>
                            </div>
                            <div className="text-sm opacity-90">
                              <span>{conflict.day} • {conflict.time} • {conflict.venue}</span>
                            </div>
                          </div>
                        </div>

                        {/* Conflict Description */}
                        <div className="space-y-2">
                          <p className="text-sm font-medium">Issue:</p>
                          <p className="text-sm opacity-90">{conflict.description}</p>
                        </div>

                        {/* Affected Facilitators */}
                        {conflict.affectedFacilitators.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Affected Facilitators:</p>
                            <div className="flex items-center gap-2 flex-wrap">
                              {conflict.affectedFacilitators.map((name) => (
                                <Badge key={name} variant="outline" className="text-xs">
                                  <User className="h-3 w-3 mr-1" />
                                  {name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Suggestions */}
                        <div className="space-y-2">
                          <p className="text-sm font-medium flex items-center gap-2">
                            <CheckCircle className="h-4 w-4" />
                            Suggested Solutions:
                          </p>
                          <ul className="space-y-1">
                            {conflict.suggestions.map((suggestion, index) => (
                              <li key={index} className="text-sm opacity-90 flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-current rounded-full mt-2 flex-shrink-0"></div>
                                <span>{suggestion}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 pt-2 flex-wrap">
                          <Button variant="outline" size="sm" className="text-xs">
                            <Edit className="h-3 w-3 mr-1" />
                            Edit Session
                          </Button>
                          
                          {/* Show specific actions based on conflict type */}
                          {conflict.conflictType === 'availability' && (
                            <>
                              <Button variant="outline" size="sm" className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-300">
                                <Users className="h-3 w-3 mr-1" />
                                Find More Facilitators
                              </Button>
                              <Button variant="outline" size="sm" className="text-xs">
                                <Calendar className="h-3 w-3 mr-1" />
                                Reschedule Session
                              </Button>
                            </>
                          )}
                          
                          {conflict.conflictType === 'specialization' && (
                            <>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-xs bg-green-50 hover:bg-green-100 text-green-700 border-green-300"
                                onClick={() => {
                                  // This would open the training dialog
                                  console.log('Train facilitator for:', conflict.sessionName);
                                }}
                              >
                                <BookOpen className="h-3 w-3 mr-1" />
                                Train Up Facilitator
                              </Button>
                              <Button variant="outline" size="sm" className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-300">
                                <Users className="h-3 w-3 mr-1" />
                                Find Specialist
                              </Button>
                            </>
                          )}
                          
                          {conflict.conflictType === 'workload' && (
                            <>
                              <Button variant="outline" size="sm" className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-300">
                                <Users className="h-3 w-3 mr-1" />
                                Recruit More Staff
                              </Button>
                              <Button variant="outline" size="sm" className="text-xs">
                                <ArrowUpDown className="h-3 w-3 mr-1" />
                                Redistribute Load
                              </Button>
                            </>
                          )}
                          
                          {/* Always show these general options */}
                          <Button variant="outline" size="sm" className="text-xs">
                            <MapPin className="h-3 w-3 mr-1" />
                            Change Venue
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {/* Summary Actions */}
              <div className="mt-6 p-4 bg-white/50 dark:bg-gray-900/50 rounded-lg border">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-orange-900 dark:text-orange-100 mb-1">
                      Bulk Actions
                    </h4>
                    <p className="text-sm text-orange-700 dark:text-orange-300">
                      Resolve multiple conflicts at once
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button variant="outline" size="sm">
                      <Calendar className="h-4 w-4 mr-2" />
                      Reschedule All
                    </Button>
                    <Button variant="outline" size="sm" className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-300">
                      <Users className="h-4 w-4 mr-2" />
                      Find More Facilitators
                    </Button>
                    <Button variant="outline" size="sm" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-300">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Train Up Facilitators
                    </Button>
                    <Button variant="outline" size="sm">
                      <X className="h-4 w-4 mr-2" />
                      Dismiss Low Priority
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search by activity, location, facilitator, or module..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Controls */}
            <div className="flex items-center gap-4 flex-wrap">
              <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dayFilter} onValueChange={setDayFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Day" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Days</SelectItem>
                  {availableDays.map((day) => (
                    <SelectItem key={day} value={day.toLowerCase()}>
                      {day}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Day</SelectItem>
                  <SelectItem value="time">Time</SelectItem>
                  <SelectItem value="activity">Activity</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="flex items-center gap-2"
              >
                <ArrowUpDown className="h-4 w-4" />
                {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
              </Button>

              {(searchTerm || statusFilter !== 'all' || dayFilter !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="flex items-center gap-2"
                >
                  Clear Filters
                </Button>
              )}
            </div>

            {/* Results Summary */}
            <div className="text-sm text-gray-600">
              Showing {sortedSessions.length} of {totalSessions} sessions
              {(searchTerm || statusFilter !== 'all' || dayFilter !== 'all') && ' (filtered)'}
            </div>
          </CardContent>
        </Card>

        {/* Auto-Schedule Results Dialog */}
        <Dialog open={showResultsDialog} onOpenChange={setShowResultsDialog}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Auto-Schedule Results
              </DialogTitle>
              <DialogDescription>
                Results from the automated facilitator assignment process.
              </DialogDescription>
            </DialogHeader>
            
            {autoScheduleResults && (
              <div className="space-y-6">
                {/* Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                        {autoScheduleResults.assigned}
                      </div>
                      <div className="text-sm text-green-600 dark:text-green-400">Successfully Assigned</div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                        {autoScheduleResults.failed}
                      </div>
                      <div className="text-sm text-orange-600 dark:text-orange-400">Couldn't Assign</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Success message */}
                {autoScheduleResults.assigned > 0 && (
                  <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <AlertTitle className="text-green-800 dark:text-green-200">Assignments Completed</AlertTitle>
                    <AlertDescription className="text-green-700 dark:text-green-300">
                      {autoScheduleResults.assigned} session{autoScheduleResults.assigned !== 1 ? 's have' : ' has'} been 
                      successfully assigned to available facilitators. These assignments are now pending approval.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Conflicts */}
                {autoScheduleResults.conflicts.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-orange-800 dark:text-orange-200 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" />
                      Sessions That Couldn't Be Assigned
                    </h3>
                    
                    <div className="space-y-3">
                      {autoScheduleResults.conflicts.map((conflict, index) => (
                        <Card key={index} className="border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-900/10">
                          <CardContent className="p-4">
                            <div className="space-y-2">
                              <h4 className="font-medium text-orange-900 dark:text-orange-100">
                                {conflict.sessionName}
                              </h4>
                              <div className="space-y-1">
                                {conflict.reasons.map((reason, reasonIndex) => (
                                  <div key={reasonIndex} className="flex items-start gap-2 text-sm">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                                    <span className="text-orange-700 dark:text-orange-300">{reason}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
                      <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <AlertTitle className="text-blue-800 dark:text-blue-200">Recommendations</AlertTitle>
                      <AlertDescription className="text-blue-700 dark:text-blue-300">
                        <ul className="list-disc list-inside space-y-1 mt-2">
                          <li>Review facilitator availability and consider adjusting schedules</li>
                          <li>Check if additional facilitators can be recruited for high-demand areas</li>
                          <li>Consider redistributing sessions across different time slots</li>
                          <li>Manually assign experienced facilitators to critical sessions</li>
                        </ul>
                      </AlertDescription>
                    </Alert>
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowResultsDialog(false)}>
                    Close
                  </Button>
                  {autoScheduleResults.assigned > 0 && (
                    <Button onClick={() => {
                      setShowResultsDialog(false);
                      // Here you would typically refresh the session list or update the state
                      toast.success('Refreshing session assignments...');
                    }}>
                      <UserCheck className="h-4 w-4 mr-2" />
                      Review Assignments
                    </Button>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Sessions List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Sessions List
              <Badge variant="outline" className="ml-2">{sortedSessions.length} sessions</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sortedSessions.length === 0 ? (
              <div className="text-center py-12">
                {unitSessions.length === 0 ? (
                  <>
                    <Calendar className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Sessions Found</h3>
                    <p className="text-gray-600">
                      Upload a university CSV file to populate sessions.
                    </p>
                  </>
                ) : (
                  <>
                    <Search className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Matching Sessions</h3>
                    <p className="text-gray-600 mb-4">
                      No sessions match your current filters.
                    </p>
                    <Button variant="outline" onClick={clearFilters}>
                      Clear Filters
                    </Button>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {sortedSessions.map((session) => {
                  const statusProps = getStatusBadgeProps(session.status);
                  const StatusIcon = statusProps.icon;
                  const ActivityIcon = getActivityIcon(session.activity);

                  return (
                    <div
                      key={session.id}
                      className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-3">
                          {/* Header */}
                          <div className="flex items-center gap-3 flex-wrap">
                            <div className="flex items-center gap-2">
                              <ActivityIcon className="h-5 w-5 text-gray-500" />
                              <h3 className="font-semibold text-gray-900">{session.activity}</h3>
                            </div>
                            <Badge 
                              variant={statusProps.variant}
                              className={`text-xs ${statusProps.className}`}
                            >
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                            </Badge>
                          </div>

                          {/* Details Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Calendar className="h-4 w-4" />
                                <span className="font-medium">Schedule</span>
                              </div>
                              <div className="text-gray-900">
                                <div>{getDayName(session.dayIndex)}</div>
                                <div className="text-gray-600">{session.startTime} - {session.endTime}</div>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-gray-600">
                                <MapPin className="h-4 w-4" />
                                <span className="font-medium">Location</span>
                              </div>
                              <div className="text-gray-900">{session.location}</div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Users className="h-4 w-4" />
                                <span className="font-medium">Facilitator</span>
                              </div>
                              {session.facilitatorName ? (
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarFallback className="text-xs bg-gray-100">
                                      {getInitials(session.facilitatorName)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-gray-900">{session.facilitatorName}</span>
                                </div>
                              ) : (
                                <span className="text-gray-500 italic">Unassigned</span>
                              )}
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-gray-600">
                                <BookOpen className="h-4 w-4" />
                                <span className="font-medium">Details</span>
                              </div>
                              <div className="space-y-1">
                                <div className="text-gray-900">{session.module}</div>
                                {session.students && (
                                  <div className="text-gray-600">{session.students} students</div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 ml-4">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>View Details</p>
                            </TooltipContent>
                          </Tooltip>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit Session
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Users className="h-4 w-4 mr-2" />
                                Assign Facilitator
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Remove Session
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}