import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Switch } from './ui/switch';
import { Checkbox } from './ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { CSVUploadCard } from './CSVUploadCard';
import { VenueList } from './VenueList';
import { VenueSelector } from './VenueSelector';
import { UnitCalendarView } from './UnitCalendarView';
import { EditSession } from './EditSession';
import { UCInformationDashboard } from './UCInformationDashboard';
import { 
  Clock, Calendar, CheckCircle, AlertCircle, User, Bell, Settings, 
  ArrowRight, Users, TrendingUp, Activity, Building2, ChevronRight,
  AlertTriangle, UserCheck, ClockIcon, CheckSquare, Plus,
  ChevronDown, BookOpen, MapPin, Timer, UserPlus, Edit, Trash2,
  CalendarDays, GraduationCap, FlaskConical, Info, ArrowLeft, X,
  FileSpreadsheet, Upload, Building, Grid3X3, List, Mail, 
  UserX, Clock3, Send, Zap, Play, RotateCcw, FileText, 
  Download, Upload as UploadIcon, Loader2, AlertOctagon,
  CheckCircle2, Target, BarChart2, PieChart, TrendingDown,
  Link, Unlink, Calendar as CalendarIcon, MessageSquare,
  Eye, ExternalLink, RefreshCw, Clock4
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface UnitCoordinatorDashboardProps {
  coordinatorName: string;
  selectedUnitId: string;
  onUnitChange: (unitId: string) => void;
}

interface SessionBlock {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

interface SessionStructure {
  type: 'block' | 'hourly';
  blocks?: SessionBlock[];
  sessionLength?: number;
  totalWeeklyHours?: number;
  maxSessionsPerDay?: number;
}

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
  invitedDate?: string;
  registeredDate?: string;
}

interface Unit {
  id: string;
  code: string;
  name: string;
  description: string;
  semester: string;
  sessionStructure: SessionStructure;
  modules: ModuleDefinition[];
  labs: Lab[];
  facilitators: Facilitator[];
  pendingApprovals: PendingApproval[];
  recentActivity: ActivityItem[];
  facilitatorsImported?: boolean;
  venuesSetup?: boolean;
  hasUnpublishedDraft?: boolean;
  lastScheduleRun?: string;
}

interface PendingApproval {
  id: string;
  type: 'session_swap' | 'time_off' | 'schedule_change' | 'lab_assignment';
  requestedBy: string;
  details: string;
  urgency: 'high' | 'medium' | 'low';
  submittedAt: string;
  unitId: string;
}

interface ActivityItem {
  action: string;
  time: string;
  type: 'availability' | 'request' | 'training' | 'schedule' | 'assignment' | 'registration' | 'optimization';
  unitId: string;
}

interface FacilitatorData {
  name: string;
  email: string;
  venue: string;
  module?: string;
  role?: string;
  status?: 'new' | 'existing' | 'error';
  errorMessage?: string;
}

interface OptimizationOptions {
  respectPreferences: boolean;
  balanceHours: boolean;
  prioritizeExperienced: boolean;
  allowOverfill: boolean;
}

interface OptimizationResult {
  fullyStaffed: number;
  needsAssignment: number;
  clashesDetected: number;
  success: boolean;
  message: string;
}

export function UnitCoordinatorDashboard({ coordinatorName, selectedUnitId, onUnitChange }: UnitCoordinatorDashboardProps) {
  const firstName = coordinatorName.split(' ')[0];
  const currentTime = new Date().getHours();
  const greeting = currentTime < 12 ? 'Good morning' : currentTime < 18 ? 'Good afternoon' : 'Good evening';

  // Comprehensive mock data for demonstration
  const [units, setUnits] = useState<Unit[]>([
    {
      id: '1',
      code: 'GENG2000',
      name: 'Engineering Design Fundamentals',
      description: 'Introduction to engineering design principles, methodologies, and hands-on prototyping',
      semester: 'Semester 1, 2025',
      facilitatorsImported: true,
      venuesSetup: true,
      hasUnpublishedDraft: false,
      lastScheduleRun: '2024-01-20T10:30:00Z',
      sessionStructure: {
        type: 'block',
        blocks: [
          { id: '1', name: 'Morning', startTime: '09:00', endTime: '12:00' },
          { id: '2', name: 'Afternoon', startTime: '13:00', endTime: '16:00' }
        ]
      },
      modules: [
        {
          id: '1',
          name: 'Design Fundamentals',
          dayOfWeek: 'Monday',
          startTime: '10:00',
          endTime: '12:00',
          venueId: '1',
          venueName: 'Engineering Lab A',
          leadFacilitatorRequired: true,
          supportFacilitatorsAllowed: false
        },
        {
          id: '2',
          name: 'CAD Workshop',
          dayOfWeek: 'Wednesday',
          startTime: '14:00',
          endTime: '16:00',
          venueId: '2',
          venueName: 'Computer Lab 1',
          leadFacilitatorRequired: true,
          supportFacilitatorsAllowed: true
        },
        {
          id: '3',
          name: 'Prototyping Session',
          dayOfWeek: 'Friday',
          startTime: '09:00',
          endTime: '11:00',
          venueId: '3',
          venueName: 'Maker Space',
          leadFacilitatorRequired: true,
          supportFacilitatorsAllowed: false
        }
      ],
      labs: [
        {
          id: 'lab1',
          name: 'Design Fundamentals - Group A',
          module: 'Module 1',
          facilitator: 'Dr. Sarah Johnson',
          timeSlot: 'Mon 10:00-12:00',
          location: 'Engineering Lab A',
          capacity: 24,
          enrolledStudents: 22,
          status: 'assigned'
        },
        {
          id: 'lab2',
          name: 'Design Fundamentals - Group B',
          module: 'Module 1',
          facilitator: 'Mike Chen',
          timeSlot: 'Mon 14:00-16:00',
          location: 'Engineering Lab A',
          capacity: 24,
          enrolledStudents: 21,
          status: 'assigned'
        },
        {
          id: 'lab3',
          name: 'CAD Workshop - Advanced',
          module: 'Module 2',
          facilitator: 'Dr. Sarah Johnson',
          timeSlot: 'Wed 14:00-16:00',
          location: 'Computer Lab 1',
          capacity: 20,
          enrolledStudents: 18,
          status: 'assigned'
        },
        {
          id: 'lab4',
          name: 'CAD Workshop - Beginner',
          module: 'Module 2',
          facilitator: 'Alex Rodriguez',
          timeSlot: 'Thu 10:00-12:00',
          location: 'Computer Lab 2',
          capacity: 20,
          enrolledStudents: 19,
          status: 'assigned'
        },
        {
          id: 'lab5',
          name: 'Prototyping Lab - Group A',
          module: 'Module 3',
          timeSlot: 'Fri 09:00-11:00',
          location: 'Maker Space',
          capacity: 16,
          enrolledStudents: 15,
          status: 'unassigned',
          notes: 'Facilitator needed with fabrication and 3D printing experience'
        },
        {
          id: 'lab6',
          name: 'Prototyping Lab - Group B',
          module: 'Module 3',
          facilitator: 'Emma Thompson',
          timeSlot: 'Fri 14:00-16:00',
          location: 'Maker Space',
          capacity: 16,
          enrolledStudents: 14,
          status: 'assigned'
        }
      ],
      facilitators: [
        {
          id: '1',
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@uni.edu',
          position: 'Senior Lab Facilitator',
          weeklyHours: 16,
          maxWeeklyHours: 20,
          status: 'active',
          registrationStatus: 'registered',
          lastActive: '30 minutes ago',
          sessionsThisWeek: 4,
          labsAssigned: ['Design Fundamentals - Group A', 'CAD Workshop - Advanced'],
          invitedDate: '2024-01-10',
          registeredDate: '2024-01-11'
        },
        {
          id: '2',
          name: 'Mike Chen',
          email: 'mike.chen@uni.edu',
          position: 'Lab Facilitator',
          weeklyHours: 12,
          maxWeeklyHours: 16,
          status: 'active',
          registrationStatus: 'registered',
          lastActive: '1 hour ago',
          sessionsThisWeek: 3,
          labsAssigned: ['Design Fundamentals - Group B'],
          invitedDate: '2024-01-12',
          registeredDate: '2024-01-13'
        },
        {
          id: '3',
          name: 'Alex Rodriguez',
          email: 'alex.rodriguez@uni.edu',
          position: 'Graduate Teaching Assistant',
          weeklyHours: 8,
          maxWeeklyHours: 12,
          status: 'active',
          registrationStatus: 'registered',
          lastActive: '2 hours ago',
          sessionsThisWeek: 2,
          labsAssigned: ['CAD Workshop - Beginner'],
          invitedDate: '2024-01-14',
          registeredDate: '2024-01-15'
        },
        {
          id: '4',
          name: 'Emma Thompson',
          email: 'emma.thompson@uni.edu',
          position: 'Technical Specialist',
          weeklyHours: 6,
          maxWeeklyHours: 18,
          status: 'active',
          registrationStatus: 'registered',
          lastActive: '45 minutes ago',
          sessionsThisWeek: 2,
          labsAssigned: ['Prototyping Lab - Group B'],
          invitedDate: '2024-01-08',
          registeredDate: '2024-01-09'
        },
        {
          id: '5',
          name: 'Jessica Wu',
          email: 'jessica.wu@uni.edu',
          position: 'Lab Facilitator',
          weeklyHours: 0,
          maxWeeklyHours: 15,
          status: 'unavailable',
          registrationStatus: 'profile_incomplete',
          lastActive: 'Never',
          sessionsThisWeek: 0,
          labsAssigned: [],
          invitedDate: '2024-01-15',
          registeredDate: '2024-01-18'
        },
        {
          id: '6',
          name: 'David Park',
          email: 'david.park@uni.edu',
          position: 'Lab Facilitator',
          weeklyHours: 0,
          maxWeeklyHours: 20,
          status: 'unavailable',
          registrationStatus: 'invited',
          lastActive: 'Never',
          sessionsThisWeek: 0,
          labsAssigned: [],
          invitedDate: '2024-01-22'
        },
        {
          id: '7',
          name: 'Linda Kim',
          email: 'linda.kim@uni.edu',
          position: 'Research Assistant',
          weeklyHours: 0,
          maxWeeklyHours: 10,
          status: 'unavailable',
          registrationStatus: 'invited',
          lastActive: 'Never',
          sessionsThisWeek: 0,
          labsAssigned: [],
          invitedDate: '2024-01-23'
        },
        {
          id: '8',
          name: 'Robert Smith',
          email: 'robert.smith@uni.edu',
          position: 'Industry Mentor',
          weeklyHours: 4,
          maxWeeklyHours: 8,
          status: 'active',
          registrationStatus: 'registered',
          lastActive: '1 day ago',
          sessionsThisWeek: 1,
          labsAssigned: [],
          invitedDate: '2024-01-05',
          registeredDate: '2024-01-06'
        }
      ],
      pendingApprovals: [
        {
          id: '1',
          type: 'lab_assignment',
          requestedBy: 'System',
          details: 'Prototyping Lab - Group A needs facilitator assignment',
          urgency: 'high',
          submittedAt: '2 hours ago',
          unitId: '1'
        },
        {
          id: '2',
          type: 'session_swap',
          requestedBy: 'Mike Chen',
          details: 'Requesting to swap Monday 2-4pm session with Alex Rodriguez',
          urgency: 'medium',
          submittedAt: '6 hours ago',
          unitId: '1'
        },
        {
          id: '3',
          type: 'time_off',
          requestedBy: 'Emma Thompson',
          details: 'Time off request for February 14-16 (3 sessions affected)',
          urgency: 'medium',
          submittedAt: '1 day ago',
          unitId: '1'
        }
      ],
      recentActivity: [
        { action: 'Dr. Sarah Johnson updated safety protocols for Engineering Lab A', time: '30 minutes ago', type: 'assignment', unitId: '1' },
        { action: 'Mike Chen submitted session swap request', time: '6 hours ago', type: 'request', unitId: '1' },
        { action: 'New facilitator Robert Smith completed training modules', time: '1 day ago', type: 'training', unitId: '1' },
        { action: 'Auto Scheduler optimized weekly schedule (98% efficiency)', time: '2 days ago', type: 'optimization', unitId: '1' },
        { action: 'Jessica Wu registered but profile is incomplete', time: '3 days ago', type: 'registration', unitId: '1' },
        { action: 'Emma Thompson submitted availability for next month', time: '4 days ago', type: 'availability', unitId: '1' },
        { action: 'Added new venue: Maker Space with 3D printing capabilities', time: '5 days ago', type: 'schedule', unitId: '1' },
        { action: 'Alex Rodriguez completed advanced CAD training certification', time: '1 week ago', type: 'training', unitId: '1' }
      ]
    },
    {
      id: '2',
      code: 'COMP2005',
      name: 'Database Systems & Data Management',
      description: 'Comprehensive course covering database design, SQL, NoSQL, and modern data management techniques',
      semester: 'Semester 1, 2025',
      facilitatorsImported: true,
      venuesSetup: true,
      hasUnpublishedDraft: true,
      lastScheduleRun: '2024-01-19T14:20:00Z',
      sessionStructure: {
        type: 'hourly',
        sessionLength: 2,
        totalWeeklyHours: 6,
        maxSessionsPerDay: 2
      },
      modules: [
        {
          id: '1',
          name: 'SQL Fundamentals',
          dayOfWeek: 'Tuesday',
          startTime: '11:00',
          endTime: '13:00',
          venueId: '4',
          venueName: 'Computer Lab 2',
          leadFacilitatorRequired: true,
          supportFacilitatorsAllowed: true
        },
        {
          id: '2',
          name: 'Database Design',
          dayOfWeek: 'Thursday',
          startTime: '14:00',
          endTime: '16:00',
          venueId: '4',
          venueName: 'Computer Lab 2',
          leadFacilitatorRequired: true,
          supportFacilitatorsAllowed: false
        }
      ],
      labs: [
        {
          id: 'lab7',
          name: 'SQL Fundamentals - Group A',
          module: 'Module 1',
          facilitator: 'Dr. Maria Garcia',
          timeSlot: 'Tue 11:00-13:00',
          location: 'Computer Lab 2',
          capacity: 25,
          enrolledStudents: 23,
          status: 'assigned'
        },
        {
          id: 'lab8',
          name: 'SQL Fundamentals - Group B',
          module: 'Module 1',
          facilitator: 'James Wilson',
          timeSlot: 'Tue 14:00-16:00',
          location: 'Computer Lab 3',
          capacity: 25,
          enrolledStudents: 24,
          status: 'assigned'
        },
        {
          id: 'lab9',
          name: 'Database Design Workshop',
          module: 'Module 2',
          facilitator: 'Dr. Maria Garcia',
          timeSlot: 'Thu 14:00-16:00',
          location: 'Computer Lab 2',
          capacity: 20,
          enrolledStudents: 18,
          status: 'assigned'
        }
      ],
      facilitators: [
        {
          id: '9',
          name: 'Dr. Maria Garcia',
          email: 'maria.garcia@uni.edu',
          position: 'Senior Database Instructor',
          weeklyHours: 14,
          maxWeeklyHours: 18,
          status: 'active',
          registrationStatus: 'registered',
          lastActive: '15 minutes ago',
          sessionsThisWeek: 4,
          labsAssigned: ['SQL Fundamentals - Group A', 'Database Design Workshop'],
          invitedDate: '2024-01-08',
          registeredDate: '2024-01-08'
        },
        {
          id: '10',
          name: 'James Wilson',
          email: 'james.wilson@uni.edu',
          position: 'Database Administrator & Tutor',
          weeklyHours: 10,
          maxWeeklyHours: 15,
          status: 'active',
          registrationStatus: 'registered',
          lastActive: '3 hours ago',
          sessionsThisWeek: 2,
          labsAssigned: ['SQL Fundamentals - Group B'],
          invitedDate: '2024-01-12',
          registeredDate: '2024-01-13'
        }
      ],
      pendingApprovals: [
        {
          id: '4',
          type: 'schedule_change',
          requestedBy: 'Dr. Maria Garcia',
          details: 'Request to move Thursday session to Friday due to server maintenance',
          urgency: 'high',
          submittedAt: '4 hours ago',
          unitId: '2'
        }
      ],
      recentActivity: [
        { action: 'Dr. Maria Garcia updated database server access credentials', time: '15 minutes ago', type: 'assignment', unitId: '2' },
        { action: 'James Wilson reported lab equipment issue - resolved', time: '3 hours ago', type: 'assignment', unitId: '2' },
        { action: 'Schedule change request submitted for server maintenance', time: '4 hours ago', type: 'request', unitId: '2' },
        { action: 'Unpublished draft schedule saved with optimizations', time: '1 day ago', type: 'schedule', unitId: '2' }
      ]
    }
  ]);

  const [viewMode, setViewMode] = useState<'overview' | 'calendar' | 'info-dashboard'>('overview');

  const selectedUnit = units.find(unit => unit.id === selectedUnitId);
  
  if (!selectedUnit) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <AlertCircle className="h-16 w-16 mx-auto text-muted-foreground opacity-50" />
          <div>
            <h2 className="text-lg font-medium mb-2">Unit not found</h2>
            <p className="text-muted-foreground">Please select a valid unit to continue.</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate dashboard metrics for selected unit
  const totalInvited = selectedUnit.facilitators.filter(f => f.registrationStatus !== 'not_invited').length;
  const fullyRegistered = selectedUnit.facilitators.filter(f => f.registrationStatus === 'registered').length;
  const pendingInvitations = selectedUnit.facilitators.filter(f => f.registrationStatus === 'invited').length;
  const incompleteProfiles = selectedUnit.facilitators.filter(f => f.registrationStatus === 'profile_incomplete').length;
  
  const registrationProgress = totalInvited > 0 ? Math.round((fullyRegistered / totalInvited) * 100) : 0;
  
  // Session assignment metrics
  const totalLabs = selectedUnit.labs.length;
  const assignedLabs = selectedUnit.labs.filter(lab => lab.status === 'assigned').length;
  const unassignedLabs = selectedUnit.labs.filter(lab => lab.status === 'unassigned').length;
  const pendingApprovalsCount = selectedUnit.pendingApprovals.length;

  // Availability completion metrics
  const totalFacilitators = selectedUnit.facilitators.length;
  const completeFacilitators = selectedUnit.facilitators.filter(f => f.registrationStatus === 'registered' && f.status === 'active').length;
  const incompleteFacilitators = totalFacilitators - completeFacilitators;

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-medium">
            {greeting}, {firstName}
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with {selectedUnit.code} today
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant={viewMode === 'overview' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('overview')}
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Overview
          </Button>
          <Button
            variant={viewMode === 'calendar' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('calendar')}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Calendar
          </Button>
          <Button
            variant={viewMode === 'info-dashboard' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('info-dashboard')}
          >
            <BarChart2 className="h-4 w-4 mr-2" />
            Info Dashboard
          </Button>
        </div>
      </div>

      {/* Unit Summary Overview */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-slate-50/80 to-gray-50/80 dark:from-slate-900/50 dark:to-gray-900/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-lg">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
              <BarChart2 className="h-5 w-5 text-white" />
            </div>
            Unit Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* High Level Status */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalLabs}</div>
              <div className="text-sm text-muted-foreground">Total Sessions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalFacilitators}</div>
              <div className="text-sm text-muted-foreground">Facilitators</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{selectedUnit.modules.length}</div>
              <div className="text-sm text-muted-foreground">Modules</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {selectedUnit.labs.reduce((sum, lab) => sum + lab.enrolledStudents, 0)}
              </div>
              <div className="text-sm text-muted-foreground">
                Students ({selectedUnit.labs.reduce((sum, lab) => sum + lab.capacity, 0)} capacity)
              </div>
            </div>
          </div>

          {/* Quick Status Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-white/50 dark:bg-gray-800/30 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${selectedUnit.facilitatorsImported ? 'bg-green-500' : 'bg-orange-500'}`} />
              <span className="text-sm font-medium">
                {selectedUnit.facilitatorsImported ? 'Facilitators Imported' : 'Facilitators Needed'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${selectedUnit.venuesSetup ? 'bg-green-500' : 'bg-orange-500'}`} />
              <span className="text-sm font-medium">
                {selectedUnit.venuesSetup ? 'Venues Configured' : 'Venues Setup Needed'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${assignedLabs === totalLabs ? 'bg-green-500' : unassignedLabs > 0 ? 'bg-red-500' : 'bg-orange-500'}`} />
              <span className="text-sm font-medium">
                {assignedLabs === totalLabs ? 'Fully Scheduled' : unassignedLabs > 0 ? 'Needs Assignment' : 'Partially Scheduled'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${selectedUnit.hasUnpublishedDraft ? 'bg-yellow-500' : 'bg-green-500'}`} />
              <span className="text-sm font-medium">
                {selectedUnit.hasUnpublishedDraft ? 'Draft Changes' : 'Schedule Published'}
              </span>
            </div>
          </div>

          {/* Progress Bars Summary */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Session Assignment Progress</span>
                <span className="text-sm text-muted-foreground">{assignedLabs}/{totalLabs}</span>
              </div>
              <Progress 
                value={(assignedLabs / Math.max(totalLabs, 1)) * 100} 
                className="h-2"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Facilitator Registration</span>
                <span className="text-sm text-muted-foreground">{fullyRegistered}/{totalInvited}</span>
              </div>
              <Progress 
                value={registrationProgress} 
                className="h-2"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Setup Completion</span>
                <span className="text-sm text-muted-foreground">{completeFacilitators}/{totalFacilitators}</span>
              </div>
              <Progress 
                value={(completeFacilitators / Math.max(totalFacilitators, 1)) * 100} 
                className="h-2"
              />
            </div>
          </div>

          {/* Next Actions Required */}
          {(pendingApprovalsCount > 0 || unassignedLabs > 0 || pendingInvitations > 0 || incompleteProfiles > 0 || selectedUnit.hasUnpublishedDraft) && (
            <div className="p-4 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-200/50 dark:border-amber-800/30 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span className="text-sm font-medium text-amber-800 dark:text-amber-200">Actions Required</span>
              </div>
              <div className="space-y-2 text-sm">
                {pendingApprovalsCount > 0 && (
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    <span>{pendingApprovalsCount} approval{pendingApprovalsCount !== 1 ? 's' : ''} waiting for your review</span>
                  </div>
                )}
                {unassignedLabs > 0 && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    <span>{unassignedLabs} session{unassignedLabs !== 1 ? 's' : ''} need facilitator assignment</span>
                  </div>
                )}
                {selectedUnit.hasUnpublishedDraft && (
                  <div className="flex items-center gap-2">
                    <FileText className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    <span>Schedule changes need to be reviewed and published</span>
                  </div>
                )}
                {pendingInvitations > 0 && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    <span>{pendingInvitations} facilitator{pendingInvitations !== 1 ? 's' : ''} haven't responded to invitations</span>
                  </div>
                )}
                {incompleteProfiles > 0 && (
                  <div className="flex items-center gap-2">
                    <User className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    <span>{incompleteProfiles} facilitator{incompleteProfiles !== 1 ? 's' : ''} need to complete their profile</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Key Dashboard Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Schedule Assignment Metrics */}
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                <CalendarDays className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <Badge variant="outline" className="text-xs">
                {Math.round((assignedLabs / Math.max(totalLabs, 1)) * 100)}%
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {assignedLabs}
                </span>
                <span className="text-sm text-muted-foreground">
                  of {totalLabs}
                </span>
              </div>
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                Sessions Assigned
              </p>
              <div className="w-full bg-blue-100 dark:bg-blue-900/20 rounded-full h-2">
                <div 
                  className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.round((assignedLabs / Math.max(totalLabs, 1)) * 100)}%` }}
                />
              </div>
              {unassignedLabs > 0 && (
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                  {unassignedLabs} session{unassignedLabs !== 1 ? 's' : ''} need assignment
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Facilitator Registration Status */}
        <Card className="border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
                <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <Badge variant="outline" className="text-xs">
                {registrationProgress}%
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-green-700 dark:text-green-300">
                  {fullyRegistered}
                </span>
                <span className="text-sm text-muted-foreground">
                  of {totalInvited}
                </span>
              </div>
              <p className="text-sm font-medium text-green-600 dark:text-green-400">
                Facilitators Registered
              </p>
              <div className="w-full bg-green-100 dark:bg-green-900/20 rounded-full h-2">
                <div 
                  className="bg-green-600 dark:bg-green-400 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${registrationProgress}%` }}
                />
              </div>
              {pendingInvitations + incompleteProfiles > 0 && (
                <div className="space-y-1">
                  {pendingInvitations > 0 && (
                    <p className="text-xs text-orange-600 dark:text-orange-400">
                      {pendingInvitations} pending invitation{pendingInvitations !== 1 ? 's' : ''}
                    </p>
                  )}
                  {incompleteProfiles > 0 && (
                    <p className="text-xs text-yellow-600 dark:text-yellow-400">
                      {incompleteProfiles} incomplete profile{incompleteProfiles !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Availability Completion */}
        <Card className="border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                <Clock3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <Badge variant="outline" className="text-xs">
                {Math.round((completeFacilitators / Math.max(totalFacilitators, 1)) * 100)}%
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                  {completeFacilitators}
                </span>
                <span className="text-sm text-muted-foreground">
                  of {totalFacilitators}
                </span>
              </div>
              <p className="text-sm font-medium text-purple-600 dark:text-purple-400">
                Availability Complete
              </p>
              <div className="w-full bg-purple-100 dark:bg-purple-900/20 rounded-full h-2">
                <div 
                  className="bg-purple-600 dark:bg-purple-400 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.round((completeFacilitators / Math.max(totalFacilitators, 1)) * 100)}%` }}
                />
              </div>
              {incompleteFacilitators > 0 && (
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                  {incompleteFacilitators} facilitator{incompleteFacilitators !== 1 ? 's' : ''} need to complete setup
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pending Actions */}
        <Card className="border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              {pendingApprovalsCount > 0 && (
                <Badge variant="destructive" className="text-xs animate-pulse">
                  Action Required
                </Badge>
              )}
            </div>
            <div className="space-y-2">
              <span className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                {pendingApprovalsCount}
              </span>
              <p className="text-sm font-medium text-orange-600 dark:text-orange-400">
                Pending Approvals
              </p>
              {pendingApprovalsCount > 0 ? (
                <div className="space-y-1">
                  {selectedUnit.pendingApprovals.map((approval, index) => (
                    <p key={approval.id} className="text-xs text-muted-foreground">
                      {approval.urgency === 'high' && '🔥 '}
                      {approval.type === 'lab_assignment' && 'Assignment needed'}
                      {approval.type === 'session_swap' && 'Session swap request'}
                      {approval.type === 'time_off' && 'Time off request'}
                      {approval.type === 'schedule_change' && 'Schedule change'}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-green-600 dark:text-green-400">
                  ✓ All caught up!
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Based on View Mode */}
      {viewMode === 'overview' ? (
        <div className="space-y-8">
          {/* First Row - Schedule & Team Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Session Schedule Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5" />
                  Session Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {selectedUnit.labs.map((lab, index) => (
                    <div key={lab.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{lab.name}</span>
                          <Badge 
                            variant={lab.status === 'assigned' ? 'default' : lab.status === 'unassigned' ? 'destructive' : 'secondary'}
                            className="text-xs"
                          >
                            {lab.status === 'assigned' ? 'Assigned' : lab.status === 'unassigned' ? 'Unassigned' : 'Needs Cover'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {lab.timeSlot}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {lab.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {lab.enrolledStudents}/{lab.capacity}
                          </span>
                        </div>
                      </div>
                      {lab.facilitator && (
                        <div className="text-right">
                          <p className="text-sm font-medium">{lab.facilitator}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {selectedUnit.labs.length === 0 && (
                  <div className="text-center py-6 text-muted-foreground">
                    <CalendarDays className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No sessions scheduled yet</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Team Status Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {selectedUnit.facilitators.map((facilitator, index) => (
                    <div key={facilitator.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{facilitator.name}</span>
                          <Badge 
                            variant={
                              facilitator.registrationStatus === 'registered' ? 'default' :
                              facilitator.registrationStatus === 'invited' ? 'secondary' :
                              facilitator.registrationStatus === 'profile_incomplete' ? 'outline' : 'destructive'
                            }
                            className="text-xs"
                          >
                            {facilitator.registrationStatus === 'registered' ? 'Active' :
                             facilitator.registrationStatus === 'invited' ? 'Invited' :
                             facilitator.registrationStatus === 'profile_incomplete' ? 'Incomplete' : 'Not Invited'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>{facilitator.position}</span>
                          <span>{facilitator.weeklyHours}/{facilitator.maxWeeklyHours} hrs</span>
                          {facilitator.lastActive !== 'Never' && (
                            <span>Active {facilitator.lastActive}</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`w-2 h-2 rounded-full ${
                          facilitator.status === 'active' ? 'bg-green-500' :
                          facilitator.status === 'unavailable' ? 'bg-red-500' : 'bg-yellow-500'
                        }`} />
                      </div>
                    </div>
                  ))}
                </div>
                {selectedUnit.facilitators.length === 0 && (
                  <div className="text-center py-6 text-muted-foreground">
                    <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No facilitators added yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Second Row - Actions & Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Auto-Assignment
                </Button>
                <Button className="w-full justify-start" variant="outline" size="sm">
                  <Send className="h-4 w-4 mr-2" />
                  Send Facilitator Reminders
                </Button>
                <Button className="w-full justify-start" variant="outline" size="sm">
                  <FileText className="h-4 w-4 mr-2" />
                  Export Schedule
                </Button>
                <Button className="w-full justify-start" variant="outline" size="sm">
                  <Users className="h-4 w-4 mr-2" />
                  Import Facilitators
                </Button>
                <Button className="w-full justify-start" variant="outline" size="sm">
                  <Building className="h-4 w-4 mr-2" />
                  Configure Venues
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {selectedUnit.recentActivity.slice(0, 6).map((activity, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`p-1 rounded-full mt-1 ${
                        activity.type === 'assignment' ? 'bg-blue-100 dark:bg-blue-900/20' :
                        activity.type === 'registration' ? 'bg-green-100 dark:bg-green-900/20' :
                        activity.type === 'optimization' ? 'bg-purple-100 dark:bg-purple-900/20' :
                        'bg-gray-100 dark:bg-gray-900/20'
                      }`}>
                        {activity.type === 'assignment' && <Calendar className="h-3 w-3 text-blue-600 dark:text-blue-400" />}
                        {activity.type === 'registration' && <Users className="h-3 w-3 text-green-600 dark:text-green-400" />}
                        {activity.type === 'optimization' && <Zap className="h-3 w-3 text-purple-600 dark:text-purple-400" />}
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm">{activity.action}</p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {selectedUnit.recentActivity.length === 0 && (
                  <div className="text-center py-6 text-muted-foreground">
                    <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No recent activity</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Deadlines & Tasks */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock4 className="h-5 w-5" />
                  Upcoming Tasks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingApprovalsCount > 0 && (
                    <div className="p-3 bg-red-50/50 dark:bg-red-900/10 border border-red-200/50 dark:border-red-800/30 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                        <span className="text-sm font-medium text-red-800 dark:text-red-200">Immediate Action</span>
                      </div>
                      <p className="text-xs text-red-700 dark:text-red-300">
                        {pendingApprovalsCount} approval{pendingApprovalsCount !== 1 ? 's' : ''} waiting
                      </p>
                    </div>
                  )}
                  
                  {unassignedLabs > 0 && (
                    <div className="p-3 bg-orange-50/50 dark:bg-orange-900/10 border border-orange-200/50 dark:border-orange-800/30 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                        <span className="text-sm font-medium text-orange-800 dark:text-orange-200">Assignment Needed</span>
                      </div>
                      <p className="text-xs text-orange-700 dark:text-orange-300">
                        {unassignedLabs} session{unassignedLabs !== 1 ? 's' : ''} need facilitators
                      </p>
                    </div>
                  )}
                  
                  {pendingInvitations > 0 && (
                    <div className="p-3 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-200/50 dark:border-blue-800/30 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Follow Up</span>
                      </div>
                      <p className="text-xs text-blue-700 dark:text-blue-300">
                        {pendingInvitations} pending invitation{pendingInvitations !== 1 ? 's' : ''}
                      </p>
                    </div>
                  )}

                  {selectedUnit.lastScheduleRun && (
                    <div className="p-3 bg-green-50/50 dark:bg-green-900/10 border border-green-200/50 dark:border-green-800/30 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-sm font-medium text-green-800 dark:text-green-200">Last Schedule Run</span>
                      </div>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        Automated scheduling completed successfully
                      </p>
                    </div>
                  )}

                  {pendingApprovalsCount === 0 && unassignedLabs === 0 && pendingInvitations === 0 && (
                    <div className="text-center py-6 text-muted-foreground">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 opacity-50 text-green-500" />
                      <p className="text-sm">All caught up!</p>
                      <p className="text-xs">No urgent tasks at the moment</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : viewMode === 'calendar' ? (
        <UnitCalendarView unitId={selectedUnitId} />
      ) : (
        <UCInformationDashboard 
          coordinatorName={coordinatorName}
          selectedUnitId={selectedUnitId}
          selectedUnit={selectedUnit}
        />
      )}
    </div>
  );
}