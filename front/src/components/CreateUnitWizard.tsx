import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Switch } from './ui/switch';
import { ScrollArea } from './ui/scroll-area';
import { 
  Plus, Calendar as CalendarIcon, Clock, MapPin, X, 
  CheckCircle, AlertTriangle, ArrowLeft, ArrowRight, Layers, 
  Save, Minus, Users, AlertOctagon, RotateCcw, Settings,
  GripVertical, Copy, Trash2, AlertCircle, Info, CalendarDays,
  Edit3, Move, RotateCw, BookOpen, Timer, User2, UserPlus,
  CheckSquare, Building, Repeat, ExternalLink, ChevronRight,
  ChevronLeft, Maximize2, Minimize2, Upload, Download, Eye,
  List, Activity, MapPinIcon, BookOpenIcon
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { BulkStaffing } from './BulkStaffing';

interface TimeBlock {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  isCustom: boolean;
}

interface StaffingRequirements {
  leadFacilitators: number;
  supportFacilitators: number;
}

interface RecurrencePattern {
  type: 'one_off' | 'weekly' | 'every_2_weeks' | 'custom';
  interval?: number;
  daysOfWeek?: number[];
  endsOn?: Date;
  endsAfter?: number;
}

interface SessionException {
  date: Date;
  action: 'skip' | 'move' | 'keep';
  newDate?: Date;
}

interface Session {
  id: string;
  name: string;
  activity?: string; // workshop, tutorial, lab, etc.
  module?: string;
  dayOfWeek: number; // 0 = Monday, 6 = Sunday
  sessionType: 'custom' | 'block';
  startTime: string;
  endTime: string;
  blockId?: string;
  venue: string;
  color: string;
  staffing: StaffingRequirements;
  recurrence: RecurrencePattern;
  exceptions?: SessionException[];
  conflicts?: boolean;
  startDate?: Date; // Actual first occurrence date
  weekNumber?: number; // Week of semester
}

interface Facilitator {
  id: string;
  email: string;
  name?: string;
}

interface Venue {
  id: string;
  name: string;
  capacity?: number;
}

interface CreateUnitWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateUnit: (unitData: any) => void;
}

interface PublicHoliday {
  date: Date;
  name: string;
}

interface DragState {
  isDragging: boolean;
  dragType: 'create' | 'move' | 'resize-top' | 'resize-bottom' | null;
  sessionId?: string;
  startPos: { x: number; y: number };
  currentPos: { x: number; y: number };
  originalSession?: Session;
  previewSession?: Session;
}

const defaultTimeBlocks: TimeBlock[] = [
  { id: 'morning', label: 'Morning Block', startTime: '09:00', endTime: '12:00', isCustom: false },
  { id: 'afternoon', label: 'Afternoon Block', startTime: '13:00', endTime: '16:00', isCustom: false },
  { id: 'full_day', label: 'Full Day', startTime: '09:00', endTime: '17:00', isCustom: false }
];

// Mock public holidays
const publicHolidays: PublicHoliday[] = [
  { date: new Date(2025, 3, 18), name: 'Good Friday' },
  { date: new Date(2025, 3, 21), name: 'Easter Monday' },
  { date: new Date(2025, 3, 25), name: 'ANZAC Day' },
  { date: new Date(2025, 5, 9), name: 'Queen\'s Birthday' },
];

// Enhanced Mini Calendar View Component with Week Navigation
const SessionsCalendarView = ({ sessions, startDate, endDate }: { sessions: Session[], startDate: Date | null, endDate: Date | null }) => {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date | null>(null);
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullDaysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  // Initialize current week to unit start date
  useEffect(() => {
    if (startDate && !currentWeekStart) {
      const weekStart = new Date(startDate);
      const dayOfWeek = weekStart.getDay();
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust for Sunday = 0
      weekStart.setDate(weekStart.getDate() + mondayOffset);
      setCurrentWeekStart(weekStart);
    }
  }, [startDate, currentWeekStart]);

  // Time utilities
  const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${period}`;
  };

  // Generate time slots from 8 AM to 8 PM
  const timeSlots = [];
  for (let hour = 8; hour <= 20; hour++) {
    timeSlots.push(`${hour.toString().padStart(2, '0')}:00`);
  }

  // Get current week dates
  const getCurrentWeekDates = () => {
    if (!currentWeekStart) return [];
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(currentWeekStart.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  // Get week number relative to unit start
  const getWeekNumber = () => {
    if (!currentWeekStart || !startDate) return 1;
    const diffTime = currentWeekStart.getTime() - startDate.getTime();
    const diffWeeks = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 7));
    return Math.max(1, diffWeeks + 1);
  };

  // Navigation functions
  const goToPreviousWeek = () => {
    if (!currentWeekStart || !startDate) return;
    const newWeekStart = new Date(currentWeekStart);
    newWeekStart.setDate(currentWeekStart.getDate() - 7);
    
    // Don't go before unit start date
    if (newWeekStart >= startDate) {
      setCurrentWeekStart(newWeekStart);
    }
  };

  const goToNextWeek = () => {
    if (!currentWeekStart || !endDate) return;
    const newWeekStart = new Date(currentWeekStart);
    newWeekStart.setDate(currentWeekStart.getDate() + 7);
    
    // Don't go past unit end date
    if (newWeekStart <= endDate) {
      setCurrentWeekStart(newWeekStart);
    }
  };

  const canGoToPreviousWeek = () => {
    if (!currentWeekStart || !startDate) return false;
    const prevWeek = new Date(currentWeekStart);
    prevWeek.setDate(currentWeekStart.getDate() - 7);
    return prevWeek >= startDate;
  };

  const canGoToNextWeek = () => {
    if (!currentWeekStart || !endDate) return false;
    const nextWeek = new Date(currentWeekStart);
    nextWeek.setDate(currentWeekStart.getDate() + 7);
    return nextWeek <= endDate;
  };

  // Generate sessions for current week
  const getSessionsForCurrentWeek = () => {
    if (!currentWeekStart) return [];
    
    const weekSessions = [];
    const weekDates = getCurrentWeekDates();
    
    sessions.forEach(session => {
      // For each session, check if it occurs in this week
      const sessionDayIndex = session.dayOfWeek; // 0 = Monday
      const sessionDate = weekDates[sessionDayIndex];
      
      if (sessionDate && startDate && endDate) {
        // Check if this session should occur on this date based on recurrence
        if (sessionDate >= startDate && sessionDate <= endDate) {
          // For weekly recurrence, check if it's the right week
          if (session.recurrence.type === 'weekly') {
            const weeksSinceStart = Math.floor((sessionDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7));
            
            // Check if this week should have the session
            if (session.recurrence.endsAfter && weeksSinceStart < session.recurrence.endsAfter) {
              weekSessions.push({
                ...session,
                actualDate: sessionDate,
                weekNumber: getWeekNumber()
              });
            }
          } else {
            // For one-off sessions, check if it matches the specific date
            weekSessions.push({
              ...session,
              actualDate: sessionDate,
              weekNumber: getWeekNumber()
            });
          }
        }
      }
    });
    
    return weekSessions;
  };

  // Calculate session position and height
  const getSessionStyle = (session: Session) => {
    const startMinutes = timeToMinutes(session.startTime);
    const endMinutes = timeToMinutes(session.endTime);
    const startHour = 8 * 60; // 8 AM in minutes
    const slotHeight = 60; // pixels per hour
    
    const top = ((startMinutes - startHour) / 60) * slotHeight;
    const height = ((endMinutes - startMinutes) / 60) * slotHeight;
    
    return {
      top: `${Math.max(0, top)}px`,
      height: `${Math.max(30, height)}px`
    };
  };

  // Get activity color based on activity type
  const getActivityColor = (activity?: string) => {
    switch (activity?.toLowerCase()) {
      case 'lab':
      case 'laboratory':
        return 'bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-200';
      case 'tutorial':
      case 'tut':
        return 'bg-green-100 border-green-300 text-green-800 dark:bg-green-900/30 dark:border-green-700 dark:text-green-200';
      case 'workshop':
        return 'bg-purple-100 border-purple-300 text-purple-800 dark:bg-purple-900/30 dark:border-purple-700 dark:text-purple-200';
      case 'lecture':
        return 'bg-orange-100 border-orange-300 text-orange-800 dark:bg-orange-900/30 dark:border-orange-700 dark:text-orange-200';
      case 'seminar':
        return 'bg-pink-100 border-pink-300 text-pink-800 dark:bg-pink-900/30 dark:border-pink-700 dark:text-pink-200';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800 dark:bg-gray-900/30 dark:border-gray-700 dark:text-gray-200';
    }
  };

  if (!startDate || !endDate || sessions.length === 0 || !currentWeekStart) {
    return (
      <div className="text-center py-8">
        <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No sessions to display</p>
      </div>
    );
  }

  const currentWeekSessions = getSessionsForCurrentWeek();
  const weekDates = getCurrentWeekDates();

  return (
    <div className="border rounded-lg bg-white dark:bg-gray-900/50 overflow-hidden">
      {/* Calendar Header with Navigation */}
      <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h4 className="font-medium text-gray-900 dark:text-gray-100">Schedule Overview</h4>
            <Badge variant="outline" className="text-xs">
              Week {getWeekNumber()} • {currentWeekSessions.length} session{currentWeekSessions.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPreviousWeek}
              disabled={!canGoToPreviousWeek()}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[120px] text-center">
              {weekDates[0]?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {weekDates[6]?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={goToNextWeek}
              disabled={!canGoToNextWeek()}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px] relative">
          {/* Day Headers */}
          <div className="grid grid-cols-8 border-b bg-gray-50 dark:bg-gray-800/30">
            <div className="p-3 text-sm font-medium text-muted-foreground border-r">
              Time
            </div>
            {daysOfWeek.map((day, index) => {
              const date = weekDates[index];
              const isToday = date && new Date().toDateString() === date.toDateString();
              
              return (
                <div key={day} className={`p-3 text-sm font-medium text-center border-r last:border-r-0 ${isToday ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                  <div className={`${isToday ? 'text-blue-700 dark:text-blue-300' : ''}`}>
                    {day}
                  </div>
                  <div className={`text-xs mt-1 ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground'}`}>
                    {date?.getDate()}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Time Grid */}
          <div className="relative">
            {/* Time Labels and Grid Lines */}
            {timeSlots.map((time, index) => (
              <div key={time} className="grid grid-cols-8 border-b border-gray-100 dark:border-gray-800" style={{ height: '60px' }}>
                <div className="border-r bg-gray-50/50 dark:bg-gray-800/20 p-2 text-xs text-muted-foreground">
                  {formatTime(time)}
                </div>
                {daysOfWeek.map((_, dayIndex) => (
                  <div key={dayIndex} className="border-r last:border-r-0 relative bg-white dark:bg-transparent" />
                ))}
              </div>
            ))}

            {/* Session Blocks */}
            {currentWeekSessions.map((session: any) => {
              const sessionStyle = getSessionStyle(session);
              const dayIndex = session.dayOfWeek;
              const activityColor = getActivityColor(session.activity);
              
              return (
                <div
                  key={`${session.id}-${session.actualDate?.getTime()}`}
                  className={`absolute border rounded-md p-2 text-xs shadow-sm hover:shadow-md transition-shadow cursor-pointer z-10 ${activityColor}`}
                  style={{
                    ...sessionStyle,
                    left: `${12.5 + (dayIndex * 12.5)}%`,
                    width: '11.5%',
                    minHeight: '30px'
                  }}
                >
                  <div className="font-medium mb-1 leading-tight">
                    {session.name}
                  </div>
                  {session.activity && (
                    <div className="flex items-center gap-1 mb-1">
                      <Activity className="h-3 w-3" />
                      <span className="capitalize text-xs">{session.activity}</span>
                    </div>
                  )}
                  <div className="leading-tight">
                    {formatTime(session.startTime)} - {formatTime(session.endTime)}
                  </div>
                  {session.venue && (
                    <div className="flex items-center gap-1 mt-1 leading-tight">
                      <MapPinIcon className="h-3 w-3" />
                      <span className="truncate">{session.venue}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1 mt-1">
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      <span>{session.staffing.leadFacilitators + session.staffing.supportFacilitators}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Week Summary */}
      {currentWeekSessions.length > 0 && (
        <div className="bg-gray-50 dark:bg-gray-800/30 px-4 py-3 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Week {getWeekNumber()} Summary: {currentWeekSessions.length} sessions, {
                currentWeekSessions.reduce((sum, s) => sum + s.staffing.leadFacilitators + s.staffing.supportFacilitators, 0)
              } staff required
            </span>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded"></div>
                <span>Lab</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-100 border border-green-300 rounded"></div>
                <span>Tutorial</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-purple-100 border border-purple-300 rounded"></div>
                <span>Workshop</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export function CreateUnitWizard({ isOpen, onClose, onCreateUnit }: CreateUnitWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [unitData, setUnitData] = useState({
    name: '',
    code: '',
    semester: 'Semester 1',
    year: '2025',
    description: '',
    startDate: null as Date | null,
    endDate: null as Date | null,
    sessions: [] as Session[]
  });

  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>(defaultTimeBlocks);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [showPublicHolidays, setShowPublicHolidays] = useState(true);
  const [isCustomRecurrenceOpen, setIsCustomRecurrenceOpen] = useState(false);
  const [editorCollapsed, setEditorCollapsed] = useState(false);
  const [facilitators, setFacilitators] = useState<Facilitator[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [csvUploadError, setCsvUploadError] = useState<string | null>(null);
  const [currentWeekStart, setCurrentWeekStart] = useState<Date | null>(null);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragType: null,
    startPos: { x: 0, y: 0 },
    currentPos: { x: 0, y: 0 }
  });

  const calendarRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const sessionColors = [
    'bg-blue-100 text-blue-800 border-blue-300',
    'bg-green-100 text-green-800 border-green-300',
    'bg-purple-100 text-purple-800 border-purple-300',
    'bg-orange-100 text-orange-800 border-orange-300',
    'bg-pink-100 text-pink-800 border-pink-300',
    'bg-indigo-100 text-indigo-800 border-indigo-300',
    'bg-teal-100 text-teal-800 border-teal-300',
    'bg-amber-100 text-amber-800 border-amber-300',
    'bg-cyan-100 text-cyan-800 border-cyan-300',
    'bg-rose-100 text-rose-800 border-rose-300'
  ];

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullDaysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const steps = [
    { title: 'Unit Information', description: 'Basic unit details' },
    { title: 'Sessions', description: 'Date range, sessions & schedule' },
    { title: 'Bulk Staffing', description: 'Set staff requirements' },
    { title: 'Review', description: 'Confirm and create' }
  ];

  // Check if data is ready for sessions
  const hasRequiredData = facilitators.length > 0 && venues.length > 0;

  // Convert sessions to format expected by BulkStaffing component
  const getBulkStaffingSessions = () => {
    return unitData.sessions.map(session => ({
      id: session.id,
      name: session.name,
      activity: session.activity || session.name,
      module: session.module || 'General',
      day: fullDaysOfWeek[session.dayOfWeek],
      startTime: session.startTime,
      endTime: session.endTime,
      week: 1, // Simplified for demo
      leadStaff: session.staffing.leadFacilitators,
      supportStaff: session.staffing.supportFacilitators,
      isLocked: false
    }));
  };

  // Convert bulk staffing sessions back to wizard format
  const handleBulkStaffingSessionsUpdate = (bulkSessions: any[]) => {
    const updatedSessions = unitData.sessions.map(session => {
      const bulkSession = bulkSessions.find(bs => bs.id === session.id);
      if (bulkSession) {
        return {
          ...session,
          staffing: {
            leadFacilitators: bulkSession.leadStaff,
            supportFacilitators: bulkSession.supportStaff
          }
        };
      }
      return session;
    });
    setUnitData(prev => ({ ...prev, sessions: updatedSessions }));
  };

  // Enhanced CSV Download Template for University Format
  const downloadCSVTemplate = useCallback(() => {
    const csvContent = `session_name,activity,day,start_time,end_time,venue,week_pattern,duration_weeks
"Database Design Lab","lab","Monday","10:00","12:00","Computer Lab A","weekly","12"
"SQL Tutorial","tutorial","Wednesday","14:00","15:00","Computer Lab B","weekly","12"
"Systems Workshop","workshop","Friday","09:00","11:00","Workshop Room 1","weekly","10"
"Advanced Database Seminar","seminar","Thursday","15:00","17:00","Seminar Room 2","weekly","8"
"Final Project Presentation","lab","Friday","13:00","16:00","Main Auditorium","one_off","1"`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'university-sessions-template.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, []);

  // Enhanced CSV Upload Handler for University Format
  const handleCSVUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csv = e.target?.result as string;
        const lines = csv.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          setCsvUploadError('CSV file must contain a header row and at least one data row');
          return;
        }

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
        
        // Required columns for university format
        const requiredColumns = ['session_name', 'activity', 'day', 'start_time', 'end_time', 'venue'];
        const missingColumns = requiredColumns.filter(col => !headers.includes(col));
        
        if (missingColumns.length > 0) {
          setCsvUploadError(`Missing required columns: ${missingColumns.join(', ')}`);
          return;
        }

        // Get column indices
        const getColumnIndex = (columnName: string) => headers.indexOf(columnName);

        const newFacilitators: Facilitator[] = [];
        const newVenues: Venue[] = [];
        const newSessions: Session[] = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
          
          const sessionName = values[getColumnIndex('session_name')];
          const activity = values[getColumnIndex('activity')];
          const day = values[getColumnIndex('day')];
          const startTime = values[getColumnIndex('start_time')];
          const endTime = values[getColumnIndex('end_time')];
          const venue = values[getColumnIndex('venue')];
          const weekPattern = values[getColumnIndex('week_pattern')] || 'weekly';
          const durationWeeks = parseInt(values[getColumnIndex('duration_weeks')] || '12');

          if (sessionName && activity && day && startTime && endTime && venue) {
            // Convert day name to day index
            const dayIndex = fullDaysOfWeek.findIndex(d => d.toLowerCase() === day.toLowerCase());
            if (dayIndex === -1) continue;

            // Add venue if not exists
            if (!newVenues.find(v => v.name === venue)) {
              newVenues.push({
                id: Date.now().toString() + '-venue-' + i,
                name: venue
              });
            }

            // Create session
            const session: Session = {
              id: Date.now().toString() + '-session-' + i,
              name: sessionName,
              activity: activity.toLowerCase(),
              module: activity.charAt(0).toUpperCase() + activity.slice(1),
              dayOfWeek: dayIndex,
              sessionType: 'custom',
              startTime: startTime,
              endTime: endTime,
              venue: venue,
              color: sessionColors[newSessions.length % sessionColors.length],
              staffing: {
                leadFacilitators: activity.toLowerCase() === 'lab' ? 1 : 1,
                supportFacilitators: activity.toLowerCase() === 'lab' ? 2 : 1
              },
              recurrence: {
                type: weekPattern === 'one_off' ? 'one_off' : 'weekly',
                endsAfter: durationWeeks
              },
              startDate: unitData.startDate || new Date(),
              weekNumber: 1
            };

            newSessions.push(session);
          }
        }

        // Add some sample facilitators based on activity types
        const activityTypes = [...new Set(newSessions.map(s => s.activity))];
        activityTypes.forEach((activity, index) => {
          if (activity) {
            newFacilitators.push({
              id: Date.now().toString() + '-facilitator-' + index,
              email: `${activity.toLowerCase()}.facilitator@university.edu`,
              name: `${activity.charAt(0).toUpperCase() + activity.slice(1)} Facilitator`
            });
          }
        });

        setFacilitators(newFacilitators);
        setVenues(newVenues);
        setUnitData(prev => ({ ...prev, sessions: newSessions }));
        setCsvUploadError(null);

        toast.success(`University CSV uploaded successfully!`, {
          description: `${newSessions.length} sessions, ${newVenues.length} venues, and ${newFacilitators.length} facilitators imported`
        });

        // Reset file input
        event.target.value = '';
      } catch (error) {
        setCsvUploadError('Failed to parse CSV file. Please check the format and ensure all required columns are present.');
      }
    };

    reader.readAsText(file);
  }, [unitData.startDate, sessionColors, fullDaysOfWeek]);

  // Navigation logic
  const canProceedToNext = () => {
    switch (currentStep) {
      case 0: // Unit Information
        return unitData.name && unitData.code;
      case 1: // Sessions (including dates)
        return unitData.startDate && unitData.endDate && unitData.sessions.length > 0 && hasRequiredData;
      case 2: // Bulk Staffing
        return true; // Can always proceed from bulk staffing
      case 3: // Review
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (canProceedToNext()) {
      setCurrentStep(prev => Math.min(steps.length - 1, prev + 1));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  const handleFinish = () => {
    onCreateUnit({
      ...unitData,
      semester: `${unitData.semester}, ${unitData.year}`,
      facilitators,
      venues
    });
    
    // Reset wizard state
    setCurrentStep(0);
    setUnitData({
      name: '',
      code: '',
      semester: 'Semester 1',
      year: '2025',
      description: '',
      startDate: null,
      endDate: null,
      sessions: []
    });
    setFacilitators([]);
    setVenues([]);
    setCsvUploadError(null);
    
    onClose();
  };

  const handleClose = () => {
    // Reset state when closing
    setCurrentStep(0);
    setUnitData({
      name: '',
      code: '',
      semester: 'Semester 1',
      year: '2025',
      description: '',
      startDate: null,
      endDate: null,
      sessions: []
    });
    setFacilitators([]);
    setVenues([]);
    setCsvUploadError(null);
    setErrors({});
    onClose();
  };

  // Add sample session for demonstration
  const addSampleSession = () => {
    const sampleSession: Session = {
      id: Date.now().toString(),
      name: 'Sample Lab Session',
      activity: 'lab',
      module: 'Introduction',
      dayOfWeek: 1, // Tuesday
      sessionType: 'custom',
      startTime: '10:00',
      endTime: '12:00',
      venue: venues[0]?.name || '',
      color: sessionColors[0],
      staffing: {
        leadFacilitators: 1,
        supportFacilitators: 1
      },
      recurrence: {
        type: 'weekly',
        endsAfter: 12
      },
      startDate: unitData.startDate || new Date()
    };

    setUnitData(prev => ({
      ...prev,
      sessions: [...prev.sessions, sampleSession]
    }));

    toast.success('Sample session added', {
      description: 'You can now proceed to bulk staffing'
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Unit Information
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unitCode">Unit Code *</Label>
                <Input
                  id="unitCode"
                  placeholder="e.g., GENG2000"
                  value={unitData.code}
                  onChange={(e) => setUnitData(prev => ({ ...prev, code: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unitName">Unit Name *</Label>
                <Input
                  id="unitName"
                  placeholder="e.g., Engineering Design"
                  value={unitData.name}
                  onChange={(e) => setUnitData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Semester</Label>
                <Select
                  value={unitData.semester}
                  onValueChange={(value) => setUnitData(prev => ({ ...prev, semester: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Semester 1">Semester 1</SelectItem>
                    <SelectItem value="Semester 2">Semester 2</SelectItem>
                    <SelectItem value="Summer">Summer</SelectItem>
                    <SelectItem value="Winter">Winter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Year</Label>
                <Select
                  value={unitData.year}
                  onValueChange={(value) => setUnitData(prev => ({ ...prev, year: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2025">2025</SelectItem>
                    <SelectItem value="2026">2026</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the unit..."
                value={unitData.description}
                onChange={(e) => setUnitData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
        );

      case 1: // Sessions (including Date Range)
        return (
          <div className="space-y-6">
            {/* Date Range Section */}
            <Card className="border-purple-200 bg-purple-50/50">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-purple-600" />
                  Unit Duration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label>Start Date *</Label>
                    <Calendar
                      mode="single"
                      selected={unitData.startDate || undefined}
                      onSelect={(date) => setUnitData(prev => ({ ...prev, startDate: date || null }))}
                      className="rounded-md border bg-white"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label>End Date *</Label>
                    <Calendar
                      mode="single"
                      selected={unitData.endDate || undefined}
                      onSelect={(date) => setUnitData(prev => ({ ...prev, endDate: date || null }))}
                      disabled={(date) => unitData.startDate ? date <= unitData.startDate : false}
                      className="rounded-md border bg-white"
                    />
                  </div>
                </div>

                {unitData.startDate && unitData.endDate && (
                  <Alert className="mt-4">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Unit duration: {Math.ceil((unitData.endDate.getTime() - unitData.startDate.getTime()) / (1000 * 60 * 60 * 24 * 7))} weeks
                      ({unitData.startDate.toLocaleDateString()} - {unitData.endDate.toLocaleDateString()})
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* CSV Upload Section */}
            <Card className="border-blue-200 bg-blue-50/50">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-blue-600" />
                  Import University Session Data
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Upload the university-provided CSV file containing session details including names, activities (lab/tutorial/workshop), venues, times, and schedules.
                </p>
                
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadCSVTemplate}
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download Template
                  </Button>
                  
                  <div className="flex-1">
                    <Input
                      type="file"
                      accept=".csv"
                      onChange={handleCSVUpload}
                      className="cursor-pointer"
                    />
                  </div>
                </div>

                {csvUploadError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{csvUploadError}</AlertDescription>
                  </Alert>
                )}

                {hasRequiredData && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      Successfully imported {facilitators.length} facilitators and {venues.length} venues.
                      {unitData.sessions.length > 0 && ` ${unitData.sessions.length} sessions created from university data.`}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Show expected CSV format */}
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 space-y-3">
                  <h4 className="font-medium text-sm">Expected CSV Format:</h4>
                  <div className="text-xs font-mono space-y-1">
                    <div className="text-muted-foreground">Required columns:</div>
                    <div>session_name, activity, day, start_time, end_time, venue</div>
                    <div className="text-muted-foreground">Optional columns:</div>
                    <div>week_pattern, duration_weeks</div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Activity types: lab, tutorial, workshop, seminar, lecture
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Calendar View Section */}
            {hasRequiredData && unitData.startDate && unitData.endDate && unitData.sessions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <CalendarDays className="h-5 w-5" />
                      Weekly Schedule View
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {unitData.sessions.length} sessions imported
                      </Badge>
                      <Button
                        onClick={addSampleSession}
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-2"
                      >
                        <Plus className="h-4 w-4" />
                        Add Session
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-sm text-muted-foreground">
                      Navigate through weeks to see when your sessions are scheduled. The calendar shows recurring sessions based on your CSV data.
                    </div>
                    <SessionsCalendarView 
                      sessions={unitData.sessions}
                      startDate={unitData.startDate}
                      endDate={unitData.endDate}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {!hasRequiredData && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Please upload a university CSV file with session data to continue.
                </AlertDescription>
              </Alert>
            )}
          </div>
        );

      case 2: // Bulk Staffing
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  Set Staff Requirements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  Use bulk staffing to quickly set lead and support staff requirements across multiple sessions.
                  This step is optional - you can adjust individual session staffing later.
                </p>
                
                {unitData.sessions.length > 0 ? (
                  <BulkStaffing
                    sessions={getBulkStaffingSessions()}
                    onSessionsUpdate={handleBulkStaffingSessionsUpdate}
                  />
                ) : (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No sessions available for bulk staffing</p>
                    <p className="text-sm text-muted-foreground">
                      Go back to create sessions first
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 3: // Review
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Unit Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Unit Code</Label>
                    <p className="font-medium">{unitData.code}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Unit Name</Label>
                    <p className="font-medium">{unitData.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Semester</Label>
                    <p className="font-medium">{unitData.semester}, {unitData.year}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Duration</Label>
                    <p className="font-medium">
                      {unitData.startDate?.toLocaleDateString()} - {unitData.endDate?.toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {unitData.description && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                    <p className="text-sm">{unitData.description}</p>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-muted-foreground">Sessions ({unitData.sessions.length})</Label>
                  <div className="space-y-2">
                    {unitData.sessions.map((session) => (
                      <div key={session.id} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                        <span className="text-sm">{session.name}</span>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {session.activity && (
                            <>
                              <span className="capitalize">{session.activity}</span>
                              <span>•</span>
                            </>
                          )}
                          <span>{fullDaysOfWeek[session.dayOfWeek]}</span>
                          <span>•</span>
                          <span>{session.startTime}-{session.endTime}</span>
                          <span>•</span>
                          <span>Lead: {session.staffing.leadFacilitators}, Support: {session.staffing.supportFacilitators}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Facilitators</Label>
                    <p className="text-sm">{facilitators.length} imported</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Venues</Label>
                    <p className="text-sm">{venues.length} imported</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Preview Calendar in Review */}
            {unitData.sessions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Final Schedule Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <SessionsCalendarView 
                    sessions={unitData.sessions}
                    startDate={unitData.startDate}
                    endDate={unitData.endDate}
                  />
                </CardContent>
              </Card>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Create New Unit
          </DialogTitle>
          <DialogDescription>
            Set up a new teaching unit with sessions, facilitators, and venues using university-provided data.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors ${
                  index <= currentStep 
                    ? 'bg-primary border-primary text-primary-foreground' 
                    : 'border-muted-foreground/30 text-muted-foreground'
                }`}>
                  {index < currentStep ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div className={`h-0.5 w-12 ml-2 transition-colors ${
                    index < currentStep ? 'bg-primary' : 'bg-muted-foreground/30'
                  }`} />
                )}
              </div>
            ))}
          </div>

          {/* Current Step Info */}
          <div className="text-center">
            <h3 className="font-medium">{steps[currentStep].title}</h3>
            <p className="text-sm text-muted-foreground">{steps[currentStep].description}</p>
          </div>

          {/* Step Content */}
          <div className="min-h-[400px]">
            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="text-sm text-muted-foreground">
              Step {currentStep + 1} of {steps.length}
            </div>

            {currentStep === steps.length - 1 ? (
              <Button
                onClick={handleFinish}
                disabled={!canProceedToNext()}
                className="flex items-center gap-2"
              >
                <CheckSquare className="h-4 w-4" />
                Create Unit
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={!canProceedToNext()}
                className="flex items-center gap-2"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}