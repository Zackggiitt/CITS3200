import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Input } from './ui/input';
import { Clock, Calendar, CheckCircle, AlertCircle, User, Bell, Settings, ArrowRight, AlertTriangle, Users, TrendingUp, Activity, Zap, RefreshCw, ChevronRight, BarChart3, Download, Database, Search, Filter, Phone, Mail, Trash2, History, UserCheck, Star, BookOpen, MessageCircle } from 'lucide-react';

interface AdminDashboardProps {
  adminName: string;
}

interface Employee {
  id: string;
  name: string;
  position: string;
  department: string;
  skills: string[];
  availability: {
    [key: string]: { available: boolean; startTime: string; endTime: string; };
  };
  weeklyHours: number;
  maxWeeklyHours: number;
  status: 'active' | 'unavailable' | 'on_leave';
  experienceLevel: 'junior' | 'senior' | 'expert';
}

interface PreviousFacilitator {
  id: string;
  name: string;
  email: string;
  phone: string;
  experienceLevel: 'junior' | 'senior' | 'expert';
  totalUnitsWorked: number;
  totalHoursWorked: number;
  lastActive: string;
  preferredSubjects: string[];
  pastUnits: {
    unitCode: string;
    unitName: string;
    semester: string;
    hoursWorked: number;
    performance: 'excellent' | 'good' | 'satisfactory';
    completed: boolean;
  }[];
  skills: string[];
  notes: string;
  isAvailableForContact: boolean;
  rating: number; // 1-5 stars
}

interface UnitFacilitator {
  id: string;
  name: string;
  email: string;
  unitCode: string;
  unitName: string;
  assignedSessions: number;
  hoursPerWeek: number;
  status: 'active' | 'inactive' | 'pending';
  joinedDate: string;
  performance: 'excellent' | 'good' | 'satisfactory' | 'needs_improvement';
}

interface Session {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  position: string;
  location: string;
  requiredSkills: string[];
  assignedTo?: string;
  status: 'open' | 'assigned' | 'completed';
  priority: 'low' | 'medium' | 'high';
}

export function AdminDashboard({ adminName }: AdminDashboardProps) {
  const [isAutoScheduleDialogOpen, setIsAutoScheduleDialogOpen] = useState(false);
  const [autoScheduleWeek, setAutoScheduleWeek] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleResults, setScheduleResults] = useState<any>(null);
  
  // Facilitator management states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<string>('all');
  const [experienceFilter, setExperienceFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');

  const firstName = adminName.split(' ')[0];
  const currentTime = new Date().getHours();
  const greeting = currentTime < 12 ? 'Good morning' : currentTime < 18 ? 'Good afternoon' : 'Good evening';

  // Mock employee data with skills and availability
  const employees: Employee[] = [
    {
      id: '1',
      name: 'Sarah Johnson',
      position: 'Lab Facilitator',
      department: 'Research',
      skills: ['Lab Management', 'Equipment Maintenance', 'Safety Protocols', 'Training'],
      availability: {
        monday: { available: true, startTime: '08:00', endTime: '18:00' },
        tuesday: { available: true, startTime: '08:00', endTime: '18:00' },
        wednesday: { available: false, startTime: '', endTime: '' },
        thursday: { available: true, startTime: '08:00', endTime: '18:00' },
        friday: { available: true, startTime: '08:00', endTime: '16:00' },
        saturday: { available: false, startTime: '', endTime: '' },
        sunday: { available: false, startTime: '', endTime: '' }
      },
      weeklyHours: 32,
      maxWeeklyHours: 40,
      status: 'active',
      experienceLevel: 'expert'
    },
    {
      id: '2',
      name: 'Mike Chen',
      position: 'Lab Facilitator',
      department: 'Customer Service',
      skills: ['Customer Service', 'Data Entry', 'Basic Lab Support'],
      availability: {
        monday: { available: true, startTime: '14:00', endTime: '22:00' },
        tuesday: { available: true, startTime: '14:00', endTime: '22:00' },
        wednesday: { available: true, startTime: '16:00', endTime: '24:00' },
        thursday: { available: true, startTime: '14:00', endTime: '22:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '08:00', endTime: '16:00' },
        sunday: { available: true, startTime: '10:00', endTime: '18:00' }
      },
      weeklyHours: 28,
      maxWeeklyHours: 35,
      status: 'active',
      experienceLevel: 'junior'
    },
    {
      id: '3',
      name: 'Emma Davis',
      position: 'Lab Facilitator',
      department: 'Operations',
      skills: ['Team Leadership', 'Quality Control', 'Lab Management', 'Training'],
      availability: {
        monday: { available: true, startTime: '06:00', endTime: '14:00' },
        tuesday: { available: true, startTime: '06:00', endTime: '14:00' },
        wednesday: { available: true, startTime: '08:00', endTime: '16:00' },
        thursday: { available: true, startTime: '06:00', endTime: '14:00' },
        friday: { available: true, startTime: '08:00', endTime: '16:00' },
        saturday: { available: false, startTime: '', endTime: '' },
        sunday: { available: false, startTime: '', endTime: '' }
      },
      weeklyHours: 40,
      maxWeeklyHours: 40,
      status: 'active',
      experienceLevel: 'senior'
    },
    {
      id: '4',
      name: 'Alex Rodriguez',
      position: 'Lab Facilitator',
      department: 'Customer Service',
      skills: ['Customer Service', 'Basic Lab Support', 'Equipment Setup'],
      availability: {
        monday: { available: false, startTime: '', endTime: '' },
        tuesday: { available: true, startTime: '16:00', endTime: '24:00' },
        wednesday: { available: true, startTime: '16:00', endTime: '24:00' },
        thursday: { available: true, startTime: '16:00', endTime: '24:00' },
        friday: { available: true, startTime: '16:00', endTime: '24:00' },
        saturday: { available: true, startTime: '08:00', endTime: '16:00' },
        sunday: { available: true, startTime: '12:00', endTime: '20:00' }
      },
      weeklyHours: 24,
      maxWeeklyHours: 32,
      status: 'active',
      experienceLevel: 'junior'
    }
  ];

  // Mock sessions that need scheduling
  const openSessions: Session[] = [
    {
      id: '1',
      date: '2025-01-29',
      startTime: '08:00',
      endTime: '16:00',
      position: 'Lab Facilitator',
      location: 'Main Lab',
      requiredSkills: ['Lab Management', 'Safety Protocols'],
      status: 'open',
      priority: 'high'
    },
    {
      id: '2',
      date: '2025-01-30',
      startTime: '14:00',
      endTime: '22:00',
      position: 'Lab Facilitator',
      location: 'Customer Service',
      requiredSkills: ['Customer Service'],
      status: 'open',
      priority: 'medium'
    },
    {
      id: '3',
      date: '2025-01-31',
      startTime: '06:00',
      endTime: '14:00',
      position: 'Lab Facilitator',
      location: 'Operations',
      requiredSkills: ['Team Leadership', 'Quality Control'],
      status: 'open',
      priority: 'high'
    }
  ];

  // Enhanced system usage statistics
  const activeEmployees = employees.filter(emp => emp.status === 'active').length;
  const totalOpenSessions = openSessions.length;
  const pendingSwapRequests = 2; // Mock data
  const systemAlerts = 1; // Mock data

  // Mock system-wide data (in real app, this would come from database/API)
  const systemStats = {
    totalUnits: 47, // Total units across all coordinators
    unitCoordinators: 12, // Number of unit coordinators
    facilitators: activeEmployees + 123, // Total facilitators (active + from other units)
    activeSessions: 324, // Total active sessions across all units
    completedSessions: 1847, // Total completed sessions this semester
    pendingApprovals: 18, // System-wide pending approvals
    userLogins: {
      today: 89,
      thisWeek: 487,
      thisMonth: 1653
    },
    unitsByStatus: {
      active: 28,
      upcoming: 12,
      completed: 7
    },
    avgSessionsPerUnit: 8.3,
    totalHoursScheduled: 2847,
    systemUptime: 99.7,
    dataGrowth: '+12.3%', // Month over month
    activeUnitsGrowth: '+8.1%',
    userGrowth: '+15.4%'
  };

  const stats = [
    {
      title: 'Total Units',
      value: systemStats.totalUnits.toString(),
      icon: Calendar,
      change: `${systemStats.unitsByStatus.active} active, ${systemStats.unitsByStatus.upcoming} upcoming`,
      color: 'text-blue-600',
      trend: systemStats.activeUnitsGrowth
    },
    {
      title: 'Unit Coordinators',
      value: systemStats.unitCoordinators.toString(),
      icon: Users,
      change: 'Managing academic programs',
      color: 'text-green-600',
      trend: '+2 this month'
    },
    {
      title: 'Lab Facilitators',
      value: systemStats.facilitators.toString(),
      icon: User,
      change: `${activeEmployees} active in your view`,
      color: 'text-purple-600',
      trend: systemStats.userGrowth
    },
    {
      title: 'Active Sessions',
      value: systemStats.activeSessions.toString(),
      icon: Activity,
      change: `${systemStats.totalHoursScheduled} total hours`,
      color: 'text-orange-600',
      trend: '+23 this week'
    }
  ];

  const usageStats = [
    {
      title: '# of UC',
      value: systemStats.unitCoordinators.toString(),
      subtitle: 'unit coordinators',
      change: 'Managing academic programs',
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: '# of Facilitators',
      value: systemStats.facilitators.toString(),
      subtitle: 'total facilitators',
      change: `${activeEmployees} active in system`,
      icon: User,
      color: 'text-green-600'
    },
    {
      title: 'System Uptime',
      value: `${systemStats.systemUptime}%`,
      subtitle: 'availability',
      change: 'Excellent reliability',
      icon: CheckCircle,
      color: 'text-emerald-600'
    },
    {
      title: 'Pending Actions',
      value: systemStats.pendingApprovals.toString(),
      subtitle: 'across all units',
      change: 'Requires attention',
      icon: AlertTriangle,
      color: systemStats.pendingApprovals > 15 ? 'text-red-600' : 'text-orange-600'
    }
  ];

  // Auto-scheduling algorithm
  const runAutoSchedule = async () => {
    setIsScheduling(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const results = {
      scheduledSessions: 0,
      unscheduledSessions: 0,
      assignments: [] as any[]
    };

    openSessions.forEach(session => {
      // Find employees who can work this session
      const availableEmployees = employees.filter(employee => {
        // Check if employee is active
        if (employee.status !== 'active') return false;
        
        // Check availability for the session day
        const dayName = new Date(session.date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
        const dayAvailability = employee.availability[dayName];
        
        if (!dayAvailability?.available) return false;
        
        // Check if employee has required skills
        const hasRequiredSkills = session.requiredSkills.every(skill => 
          employee.skills.includes(skill)
        );
        
        if (!hasRequiredSkills) return false;
        
        // Check if session time fits within availability
        const sessionStart = parseInt(session.startTime.replace(':', ''));
        const sessionEnd = parseInt(session.endTime.replace(':', ''));
        const availStart = parseInt(dayAvailability.startTime.replace(':', ''));
        const availEnd = parseInt(dayAvailability.endTime.replace(':', ''));
        
        return sessionStart >= availStart && sessionEnd <= availEnd;
      });

      // Score employees based on various factors
      const scoredEmployees = availableEmployees.map(employee => {
        let score = 0;
        
        // Experience level bonus
        switch (employee.experienceLevel) {
          case 'expert': score += 30; break;
          case 'senior': score += 20; break;
          case 'junior': score += 10; break;
        }
        
        // Workload balancing (prefer employees with fewer hours)
        const hoursRatio = employee.weeklyHours / employee.maxWeeklyHours;
        score += (1 - hoursRatio) * 20;
        
        // Skill match bonus
        const skillMatchRatio = session.requiredSkills.filter(skill => 
          employee.skills.includes(skill)
        ).length / session.requiredSkills.length;
        score += skillMatchRatio * 25;
        
        // Priority session bonus
        if (session.priority === 'high') score += 15;
        if (session.priority === 'medium') score += 10;
        
        return { employee, score };
      });

      // Sort by score and assign best match
      scoredEmployees.sort((a, b) => b.score - a.score);
      
      if (scoredEmployees.length > 0) {
        const bestMatch = scoredEmployees[0];
        results.scheduledSessions++;
        results.assignments.push({
          sessionId: session.id,
          employeeName: bestMatch.employee.name,
          date: session.date,
          time: `${session.startTime} - ${session.endTime}`,
          position: session.position,
          location: session.location,
          score: Math.round(bestMatch.score)
        });
      } else {
        results.unscheduledSessions++;
      }
    });

    setScheduleResults(results);
    setIsScheduling(false);
  };

  const recentActivity = [
    { action: 'Auto-schedule completed', time: '1 hour ago', type: 'system' },
    { action: 'New employee added: Lisa Wang', time: '3 hours ago', type: 'employee' },
    { action: 'Session swap approved', time: '5 hours ago', type: 'approval' },
    { action: 'Schedule published for next week', time: '1 day ago', type: 'schedule' }
  ];

  const weekOptions = [
    'Week of January 27, 2025',
    'Week of February 3, 2025',
    'Week of February 10, 2025',
    'Week of February 17, 2025'
  ];

  // Mock previous facilitators data
  const previousFacilitators: PreviousFacilitator[] = [
    {
      id: 'prev1',
      name: 'Dr. Jennifer Walsh',
      email: 'j.walsh@university.edu',
      phone: '+61 4 1234 5678',
      experienceLevel: 'expert',
      totalUnitsWorked: 8,
      totalHoursWorked: 320,
      lastActive: '2024-12-15',
      preferredSubjects: ['Engineering Design', 'CAD Systems', 'Project Management'],
      pastUnits: [
        { unitCode: 'GENG2000', unitName: 'Engineering Design Fundamentals', semester: 'Semester 2, 2024', hoursWorked: 48, performance: 'excellent', completed: true },
        { unitCode: 'GENG3001', unitName: 'Advanced CAD', semester: 'Semester 1, 2024', hoursWorked: 36, performance: 'excellent', completed: true },
        { unitCode: 'PROJ2000', unitName: 'Project Management', semester: 'Semester 2, 2023', hoursWorked: 42, performance: 'good', completed: true }
      ],
      skills: ['CAD Design', 'Project Management', 'Team Leadership', 'Technical Writing'],
      notes: 'Excellent facilitator with strong technical background. Prefers morning sessions. Available for advanced units.',
      isAvailableForContact: true,
      rating: 5
    },
    {
      id: 'prev2',
      name: 'Mark Thompson',
      email: 'm.thompson@gmail.com',
      phone: '+61 4 8765 4321',
      experienceLevel: 'senior',
      totalUnitsWorked: 5,
      totalHoursWorked: 180,
      lastActive: '2024-11-30',
      preferredSubjects: ['Database Systems', 'Data Analytics', 'Programming'],
      pastUnits: [
        { unitCode: 'COMP2005', unitName: 'Database Systems', semester: 'Semester 1, 2024', hoursWorked: 40, performance: 'excellent', completed: true },
        { unitCode: 'DATA3002', unitName: 'Data Analytics', semester: 'Semester 2, 2024', hoursWorked: 36, performance: 'good', completed: true }
      ],
      skills: ['SQL', 'Python', 'Data Analysis', 'Database Design'],
      notes: 'Strong in database technologies. Good with beginners. Prefers online sessions.',
      isAvailableForContact: true,
      rating: 4
    },
    {
      id: 'prev3',
      name: 'Lisa Chen',
      email: 'lisa.chen@university.edu',
      phone: '+61 4 5555 1234',
      experienceLevel: 'senior',
      totalUnitsWorked: 6,
      totalHoursWorked: 240,
      lastActive: '2024-10-20',
      preferredSubjects: ['Statistics', 'Research Methods', 'Data Visualization'],
      pastUnits: [
        { unitCode: 'STAT2001', unitName: 'Statistical Analysis', semester: 'Semester 1, 2024', hoursWorked: 44, performance: 'excellent', completed: true },
        { unitCode: 'DATA3002', unitName: 'Data Analytics', semester: 'Semester 1, 2023', hoursWorked: 38, performance: 'good', completed: true }
      ],
      skills: ['Statistics', 'R Programming', 'SPSS', 'Research Design'],
      notes: 'PhD in Statistics. Excellent with research methodology. Currently on sabbatical but may be available part-time.',
      isAvailableForContact: false,
      rating: 5
    },
    {
      id: 'prev4',
      name: 'David Kim',
      email: 'd.kim@outlook.com',
      phone: '+61 4 9999 8888',
      experienceLevel: 'junior',
      totalUnitsWorked: 3,
      totalHoursWorked: 90,
      lastActive: '2024-09-15',
      preferredSubjects: ['Basic Programming', 'Computer Fundamentals'],
      pastUnits: [
        { unitCode: 'COMP1001', unitName: 'Introduction to Computing', semester: 'Semester 2, 2024', hoursWorked: 32, performance: 'good', completed: true },
        { unitCode: 'PROG1000', unitName: 'Programming Basics', semester: 'Semester 1, 2024', hoursWorked: 30, performance: 'satisfactory', completed: true }
      ],
      skills: ['Java', 'Basic Programming', 'Technical Support'],
      notes: 'Recent graduate. Good with entry-level courses. Looking for more experience.',
      isAvailableForContact: true,
      rating: 3
    }
  ];

  // Mock unit facilitators data
  const unitFacilitators: UnitFacilitator[] = [
    { id: 'uf1', name: 'Sarah Johnson', email: 's.johnson@university.edu', unitCode: 'GENG2000', unitName: 'Engineering Design Fundamentals', assignedSessions: 6, hoursPerWeek: 12, status: 'active', joinedDate: '2025-01-15', performance: 'excellent' },
    { id: 'uf2', name: 'Mike Chen', email: 'm.chen@university.edu', unitCode: 'GENG2000', unitName: 'Engineering Design Fundamentals', assignedSessions: 4, hoursPerWeek: 8, status: 'active', joinedDate: '2025-01-20', performance: 'good' },
    { id: 'uf3', name: 'Emma Davis', email: 'e.davis@university.edu', unitCode: 'COMP2005', unitName: 'Database Systems', assignedSessions: 3, hoursPerWeek: 6, status: 'active', joinedDate: '2025-01-10', performance: 'excellent' },
    { id: 'uf4', name: 'Alex Rodriguez', email: 'a.rodriguez@university.edu', unitCode: 'COMP2005', unitName: 'Database Systems', assignedSessions: 2, hoursPerWeek: 4, status: 'inactive', joinedDate: '2025-01-05', performance: 'satisfactory' },
    { id: 'uf5', name: 'Rachel Green', email: 'r.green@university.edu', unitCode: 'DATA3002', unitName: 'Data Analytics', assignedSessions: 3, hoursPerWeek: 6, status: 'active', joinedDate: '2025-01-12', performance: 'good' },
  ];

  // Available units for filtering
  const availableUnits = [
    { code: 'GENG2000', name: 'Engineering Design Fundamentals' },
    { code: 'COMP2005', name: 'Database Systems' },
    { code: 'DATA3002', name: 'Data Analytics' },
    { code: 'STAT2001', name: 'Statistical Analysis' },
    { code: 'PROJ2000', name: 'Project Management' }
  ];

  // Filter previous facilitators
  const filteredPreviousFacilitators = previousFacilitators.filter(facilitator => {
    const matchesSearch = facilitator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         facilitator.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         facilitator.preferredSubjects.some(subject => subject.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesExperience = experienceFilter === 'all' || facilitator.experienceLevel === experienceFilter;
    
    const matchesAvailability = availabilityFilter === 'all' || 
                               (availabilityFilter === 'available' && facilitator.isAvailableForContact) ||
                               (availabilityFilter === 'unavailable' && !facilitator.isAvailableForContact);
    
    return matchesSearch && matchesExperience && matchesAvailability;
  });

  // Filter unit facilitators
  const filteredUnitFacilitators = unitFacilitators.filter(facilitator => {
    const matchesSearch = facilitator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         facilitator.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUnit = selectedUnit === 'all' || facilitator.unitCode === selectedUnit;
    
    return matchesSearch && matchesUnit;
  });

  // Handle functions
  const handleContactFacilitator = (facilitator: PreviousFacilitator) => {
    // In a real app, this would open email client or messaging system
    window.open(`mailto:${facilitator.email}?subject=Re-engagement Opportunity - Lab Facilitator Position&body=Dear ${facilitator.name},%0D%0A%0D%0AHi! We hope you're doing well. We have new facilitator opportunities that match your expertise in ${facilitator.preferredSubjects.join(', ')}. Would you be interested in discussing these opportunities?%0D%0A%0D%0ABest regards,%0D%0A${adminName}`);
  };

  const handleDeleteFacilitator = (facilitatorId: string, unitCode: string) => {
    // In a real app, this would make an API call
    console.log(`Removing facilitator ${facilitatorId} from unit ${unitCode}`);
    // Here you would update the state to remove the facilitator from the unit
    alert('Facilitator removed from unit successfully!');
  };

  const handleViewFacilitatorHistory = (facilitator: PreviousFacilitator) => {
    // In a real app, this would open a detailed history modal
    alert(`Viewing full history for ${facilitator.name}:\n\nTotal Units: ${facilitator.totalUnitsWorked}\nTotal Hours: ${facilitator.totalHoursWorked}\nLast Active: ${facilitator.lastActive}\nRating: ${facilitator.rating}/5 stars`);
  };

  // Database download function
  const handleDatabaseDownload = () => {
    // Create mock database export data
    const databaseData = {
      exportInfo: {
        timestamp: new Date().toISOString(),
        version: "1.0",
        exportedBy: adminName,
        totalRecords: 1247
      },
      users: [
        { id: 1, name: "Sarah Johnson", role: "facilitator", department: "Research", status: "active" },
        { id: 2, name: "Mike Chen", role: "facilitator", department: "Customer Service", status: "active" },
        { id: 3, name: "Emma Davis", role: "facilitator", department: "Operations", status: "active" },
        { id: 4, name: "Alex Rodriguez", role: "facilitator", department: "Customer Service", status: "active" }
      ],
      sessions: openSessions,
      employees: employees,
      previousFacilitators: previousFacilitators,
      unitFacilitators: unitFacilitators,
      systemLogs: [
        { timestamp: new Date().toISOString(), action: "Database export initiated", user: adminName },
        { timestamp: new Date(Date.now() - 3600000).toISOString(), action: "Auto-schedule completed", user: "System" },
        { timestamp: new Date(Date.now() - 7200000).toISOString(), action: "New employee added", user: adminName }
      ],
      settings: {
        autoSchedulingEnabled: true,
        notificationSettings: { email: true, sms: false },
        systemMaintenanceWindow: "02:00-04:00 UTC"
      }
    };

    // Convert to JSON and create downloadable file
    const jsonString = JSON.stringify(databaseData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schedule_manager_database_export_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              {greeting}, {firstName}! 👋
            </h1>
            <p className="text-primary-foreground/80 mt-1">
              System Administrator • Schedule Manager
            </p>
            <p className="text-primary-foreground/70 text-sm mt-2">
              System-wide: {systemStats.totalUnits} units, {systemStats.unitCoordinators} coordinators, {systemStats.facilitators} facilitators across all programs.
            </p>
          </div>
          <div className="flex items-center justify-center w-16 h-16 bg-primary-foreground/20 rounded-full">
            <Settings className="h-8 w-8" />
          </div>
        </div>
      </div>

      {/* Auto-Schedule Alert */}
      {totalOpenSessions > 0 && (
        <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
          <Zap className="h-4 w-4 text-blue-600" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <div>
                <strong className="text-blue-800 dark:text-blue-200">Auto-Scheduling Available!</strong>
                <p className="text-blue-700 dark:text-blue-300 text-sm mt-1">
                  You have {totalOpenSessions} open sessions that can be automatically assigned based on employee availability and skills.
                </p>
              </div>
              <Dialog open={isAutoScheduleDialogOpen} onOpenChange={setIsAutoScheduleDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="ml-4 bg-blue-600 hover:bg-blue-700 text-white">
                    <Zap className="h-4 w-4 mr-2" />
                    Auto-Schedule
                  </Button>
                </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Auto-Schedule Sessions</DialogTitle>
                  <DialogDescription>
                    Automatically assign sessions to employees based on availability, skills, and preferences.
                  </DialogDescription>
                </DialogHeader>
                
                {!scheduleResults ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Select Week to Schedule</label>
                      <Select value={autoScheduleWeek} onValueChange={setAutoScheduleWeek}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a week" />
                        </SelectTrigger>
                        <SelectContent>
                          {weekOptions.map((week, index) => (
                            <SelectItem key={index} value={week}>
                              {week}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Auto-Scheduling Algorithm:</strong>
                        <ul className="text-sm mt-2 space-y-1">
                          <li>• Matches employee skills with session requirements</li>
                          <li>• Considers availability and preferred hours</li>
                          <li>• Balances workload across team members</li>
                          <li>• Prioritizes high-priority sessions</li>
                          <li>• Factors in experience levels</li>
                        </ul>
                      </AlertDescription>
                    </Alert>

                    <div className="bg-muted/50 rounded-lg p-4">
                      <h4 className="font-medium mb-2">Sessions to be Scheduled:</h4>
                      <div className="space-y-2">
                        {openSessions.map((session) => (
                          <div key={session.id} className="flex items-center justify-between text-sm">
                            <div>
                              <span className="font-medium">{session.position}</span>
                              <span className="text-muted-foreground ml-2">
                                {new Date(session.date).toLocaleDateString()} • {session.startTime} - {session.endTime}
                              </span>
                            </div>
                            <Badge variant={session.priority === 'high' ? 'destructive' : session.priority === 'medium' ? 'secondary' : 'outline'}>
                              {session.priority}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button onClick={runAutoSchedule} disabled={!autoScheduleWeek || isScheduling} className="flex-1">
                        {isScheduling ? (
                          <>
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Scheduling...
                          </>
                        ) : (
                          <>
                            <Zap className="h-4 w-4 mr-2" />
                            Run Auto-Schedule
                          </>
                        )}
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={() => setIsAutoScheduleDialogOpen(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold">Auto-Scheduling Complete!</h3>
                      <p className="text-sm text-muted-foreground">
                        {scheduleResults.scheduledSessions} sessions scheduled, {scheduleResults.unscheduledSessions} remain unassigned
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium">Assignment Results:</h4>
                      {scheduleResults.assignments.map((assignment: any, index: number) => (
                        <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{assignment.employeeName}</p>
                              <p className="text-sm text-muted-foreground">
                                {assignment.position} • {new Date(assignment.date).toLocaleDateString()} • {assignment.time}
                              </p>
                              <p className="text-xs text-muted-foreground">{assignment.location}</p>
                            </div>
                            <div className="text-right">
                              <Badge variant="default">Match Score: {assignment.score}</Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <Button className="flex-1">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve Schedule
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={() => setScheduleResults(null)}>
                        Run Again
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Enhanced System Overview Stats */}
      <div className="space-y-6">
        {/* Primary System Stats */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">System Overview</h2>
            <div className="flex items-center gap-3">
              <Button
                onClick={handleDatabaseDownload}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export Database
              </Button>
              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                <Activity className="h-3 w-3 mr-1" />
                System Operational
              </Badge>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <Card key={index} className="relative overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                    </div>
                    {stat.trend && (
                      <div className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                        {stat.trend}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Usage & Activity Stats */}
        <div>
          <h3 className="text-lg font-semibold mb-4">System Usage & Activity</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {usageStats.map((stat, index) => (
              <Card key={index} className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <stat.icon className={`h-4 w-4 ${stat.color}`} />
                      <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold">{stat.value}</span>
                      <span className="text-xs text-muted-foreground">{stat.subtitle}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{stat.change}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Unit Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Unit Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-blue-600">{systemStats.unitsByStatus.active}</div>
                  <div className="text-sm text-muted-foreground">Active Units</div>
                  <div className="w-full bg-blue-100 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                      style={{width: `${(systemStats.unitsByStatus.active / systemStats.totalUnits) * 100}%`}}
                    ></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-orange-600">{systemStats.unitsByStatus.upcoming}</div>
                  <div className="text-sm text-muted-foreground">Upcoming Units</div>
                  <div className="w-full bg-orange-100 rounded-full h-2">
                    <div 
                      className="bg-orange-600 h-2 rounded-full transition-all duration-500" 
                      style={{width: `${(systemStats.unitsByStatus.upcoming / systemStats.totalUnits) * 100}%`}}
                    ></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-green-600">{systemStats.unitsByStatus.completed}</div>
                  <div className="text-sm text-muted-foreground">Completed Units</div>
                  <div className="w-full bg-green-100 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full transition-all duration-500" 
                      style={{width: `${(systemStats.unitsByStatus.completed / systemStats.totalUnits) * 100}%`}}
                    ></div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="text-center">
                  <div className="text-lg font-semibold text-purple-600">{systemStats.avgSessionsPerUnit}</div>
                  <div className="text-sm text-muted-foreground">Average Sessions per Unit</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-indigo-600">{systemStats.completedSessions.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Total Sessions Completed</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Facilitator Overview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Facilitator Management Overview
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              {employees.length} total facilitators
            </Badge>
            <Button variant="outline" size="sm">
              View All Facilitators
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{employees.filter(emp => emp.status === 'active').length}</div>
                <div className="text-sm text-muted-foreground">Active</div>
              </div>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{employees.filter(emp => emp.experienceLevel === 'expert').length}</div>
                <div className="text-sm text-muted-foreground">Expert Level</div>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {Math.round(employees.reduce((sum, emp) => sum + emp.weeklyHours, 0) / employees.length)}h
                </div>
                <div className="text-sm text-muted-foreground">Avg Hours/Week</div>
              </div>
              <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {Math.round((employees.reduce((sum, emp) => sum + emp.weeklyHours, 0) / employees.reduce((sum, emp) => sum + emp.maxWeeklyHours, 0)) * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Utilization</div>
              </div>
            </div>

            {/* Detailed Facilitator List */}
            <div className="space-y-4">
              <h4 className="font-medium text-foreground">Current Facilitators</h4>
              <div className="grid gap-4 md:grid-cols-2">
                {employees.map((employee) => (
                  <div key={employee.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="space-y-3">
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h5 className="font-medium">{employee.name}</h5>
                          <Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
                            {employee.status}
                          </Badge>
                        </div>
                        <Badge 
                          variant={employee.experienceLevel === 'expert' ? 'default' : 
                                  employee.experienceLevel === 'senior' ? 'secondary' : 'outline'}
                          className="text-xs capitalize"
                        >
                          {employee.experienceLevel}
                        </Badge>
                      </div>

                      {/* Position and Department */}
                      <div className="text-sm text-muted-foreground">
                        {employee.position} • {employee.department}
                      </div>

                      {/* Hours and Workload */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Weekly Hours</span>
                          <span className="font-medium">{employee.weeklyHours}/{employee.maxWeeklyHours}h</span>
                        </div>
                        <Progress value={(employee.weeklyHours / employee.maxWeeklyHours) * 100} className="h-2" />
                        <div className="text-xs text-muted-foreground">
                          {Math.round((employee.weeklyHours / employee.maxWeeklyHours) * 100)}% capacity
                        </div>
                      </div>

                      {/* Skills */}
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Skills ({employee.skills.length})</div>
                        <div className="flex flex-wrap gap-1">
                          {employee.skills.slice(0, 3).map((skill, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {employee.skills.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{employee.skills.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Availability Summary */}
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Availability</div>
                        <div className="flex gap-1">
                          {Object.entries(employee.availability).map(([day, avail]) => (
                            <div
                              key={day}
                              className={`w-6 h-6 rounded text-xs flex items-center justify-center ${
                                avail.available 
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' 
                                  : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                              }`}
                              title={`${day.charAt(0).toUpperCase() + day.slice(1)}: ${avail.available ? `${avail.startTime}-${avail.endTime}` : 'Unavailable'}`}
                            >
                              {day.charAt(0).toUpperCase()}
                            </div>
                          ))}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Available {Object.values(employee.availability).filter(a => a.available).length}/7 days
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" variant="outline" className="flex-1">
                          <User className="h-4 w-4 mr-1" />
                          View Profile
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1">
                          <Calendar className="h-4 w-4 mr-1" />
                          Schedule
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 border-t">
              <h4 className="font-medium text-foreground mb-3">Quick Actions</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button variant="outline" size="sm" className="justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Add Facilitator
                </Button>
                <Button variant="outline" size="sm" className="justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  Bulk Schedule
                </Button>
                <Button variant="outline" size="sm" className="justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </Button>
                <Button variant="outline" size="sm" className="justify-start">
                  <Settings className="h-4 w-4 mr-2" />
                  Manage Skills
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Status */}
      <Tabs defaultValue="sessions" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="sessions">Open Sessions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="previous-facilitators">Previous Facilitators</TabsTrigger>
          <TabsTrigger value="unit-management">Unit Management</TabsTrigger>
        </TabsList>


        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Open Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Position</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Required Skills</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {openSessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell className="font-medium">{session.position}</TableCell>
                      <TableCell>
                        {new Date(session.date).toLocaleDateString()}
                        <br />
                        <span className="text-sm text-muted-foreground">
                          {session.startTime} - {session.endTime}
                        </span>
                      </TableCell>
                      <TableCell>{session.location}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            session.priority === 'high' ? 'destructive' : 
                            session.priority === 'medium' ? 'secondary' : 
                            'outline'
                          }
                        >
                          {session.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {session.requiredSkills.map((skill, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          Assign
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Usage Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Daily Active Users</span>
                      <span className="font-medium">{systemStats.userLogins.today}</span>
                    </div>
                    <Progress value={75} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Session Completion Rate</span>
                      <span className="font-medium">94%</span>
                    </div>
                    <Progress value={94} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>System Utilization</span>
                      <span className="font-medium">87%</span>
                    </div>
                    <Progress value={87} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">99.7%</div>
                    <div className="text-sm text-muted-foreground">System Uptime</div>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">189ms</div>
                    <div className="text-sm text-muted-foreground">Avg Response Time</div>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">4.7/5</div>
                    <div className="text-sm text-muted-foreground">User Satisfaction</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="previous-facilitators" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5 text-blue-600" />
                  Previous Facilitators Database
                </CardTitle>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  {filteredPreviousFacilitators.length} facilitators
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {/* Search and Filter Controls */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="relative flex-1 min-w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, email, or subject expertise..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  
                  <Select value={experienceFilter} onValueChange={setExperienceFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Experience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="junior">Junior</SelectItem>
                      <SelectItem value="senior">Senior</SelectItem>
                      <SelectItem value="expert">Expert</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Availability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="unavailable">Unavailable</SelectItem>
                    </SelectContent>
                  </Select>

                  {(searchTerm || experienceFilter !== 'all' || availabilityFilter !== 'all') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearchTerm('');
                        setExperienceFilter('all');
                        setAvailabilityFilter('all');
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </div>

              {/* Previous Facilitators List */}
              <div className="space-y-4">
                {filteredPreviousFacilitators.length === 0 ? (
                  <div className="text-center py-8">
                    <UserCheck className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                    <p className="text-muted-foreground mb-2">No facilitators match your filters</p>
                    <Button variant="ghost" size="sm" onClick={() => {
                      setSearchTerm('');
                      setExperienceFilter('all');
                      setAvailabilityFilter('all');
                    }}>
                      Clear filters
                    </Button>
                  </div>
                ) : (
                  filteredPreviousFacilitators.map((facilitator) => (
                    <Card key={facilitator.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 space-y-4">
                            {/* Header */}
                            <div className="flex items-start justify-between">
                              <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                  <h3 className="font-semibold text-lg">{facilitator.name}</h3>
                                  <Badge 
                                    variant={facilitator.experienceLevel === 'expert' ? 'default' : 
                                            facilitator.experienceLevel === 'senior' ? 'secondary' : 'outline'}
                                    className="capitalize"
                                  >
                                    {facilitator.experienceLevel}
                                  </Badge>
                                  <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                      <Star 
                                        key={i} 
                                        className={`h-4 w-4 ${i < facilitator.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} 
                                      />
                                    ))}
                                    <span className="text-sm text-muted-foreground ml-1">({facilitator.rating}/5)</span>
                                  </div>
                                  {facilitator.isAvailableForContact ? (
                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                      Available
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                                      Unavailable
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Mail className="h-4 w-4" />
                                    <span>{facilitator.email}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Phone className="h-4 w-4" />
                                    <span>{facilitator.phone}</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Experience Summary */}
                            <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                              <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">{facilitator.totalUnitsWorked}</div>
                                <div className="text-sm text-muted-foreground">Units Worked</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">{facilitator.totalHoursWorked}h</div>
                                <div className="text-sm text-muted-foreground">Total Hours</div>
                              </div>
                              <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600">
                                  {new Date(facilitator.lastActive).toLocaleDateString()}
                                </div>
                                <div className="text-sm text-muted-foreground">Last Active</div>
                              </div>
                            </div>

                            {/* Preferred Subjects */}
                            <div className="space-y-2">
                              <h4 className="font-medium">Preferred Subjects</h4>
                              <div className="flex flex-wrap gap-2">
                                {facilitator.preferredSubjects.map((subject, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {subject}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* Skills */}
                            <div className="space-y-2">
                              <h4 className="font-medium">Skills</h4>
                              <div className="flex flex-wrap gap-2">
                                {facilitator.skills.map((skill, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* Recent Units */}
                            <div className="space-y-2">
                              <h4 className="font-medium">Recent Units</h4>
                              <div className="space-y-2">
                                {facilitator.pastUnits.slice(0, 2).map((unit, index) => (
                                  <div key={index} className="flex items-center justify-between text-sm p-2 bg-muted/20 rounded">
                                    <div>
                                      <span className="font-medium">{unit.unitCode}</span>
                                      <span className="text-muted-foreground ml-2">• {unit.semester}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-muted-foreground">{unit.hoursWorked}h</span>
                                      <Badge 
                                        variant={unit.performance === 'excellent' ? 'default' : 
                                                unit.performance === 'good' ? 'secondary' : 'outline'}
                                        className="text-xs capitalize"
                                      >
                                        {unit.performance}
                                      </Badge>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Notes */}
                            {facilitator.notes && (
                              <div className="space-y-2">
                                <h4 className="font-medium">Notes</h4>
                                <p className="text-sm text-muted-foreground italic bg-muted/20 p-3 rounded">
                                  "{facilitator.notes}"
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col gap-2 ml-6">
                            <Button
                              size="sm"
                              onClick={() => handleContactFacilitator(facilitator)}
                              disabled={!facilitator.isAvailableForContact}
                              className="flex items-center gap-2"
                            >
                              <MessageCircle className="h-4 w-4" />
                              Contact
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewFacilitatorHistory(facilitator)}
                              className="flex items-center gap-2"
                            >
                              <History className="h-4 w-4" />
                              History
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="unit-management" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-600" />
                  Unit Facilitator Management
                </CardTitle>
                <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                  {filteredUnitFacilitators.length} assignments
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {/* Search and Filter Controls */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="relative flex-1 min-w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search facilitators..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  
                  <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                    <SelectTrigger className="w-60">
                      <SelectValue placeholder="Select Unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Units</SelectItem>
                      {availableUnits.map((unit) => (
                        <SelectItem key={unit.code} value={unit.code}>
                          {unit.code} - {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {(searchTerm || selectedUnit !== 'all') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedUnit('all');
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </div>

              {/* Unit Facilitators Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Facilitator</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Sessions</TableHead>
                      <TableHead>Hours/Week</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Performance</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUnitFacilitators.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <Users className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                          <p className="text-muted-foreground">No facilitators match your filters</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUnitFacilitators.map((facilitator) => (
                        <TableRow key={facilitator.id}>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{facilitator.name}</div>
                              <div className="text-sm text-muted-foreground">{facilitator.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{facilitator.unitCode}</div>
                              <div className="text-sm text-muted-foreground">{facilitator.unitName}</div>
                            </div>
                          </TableCell>
                          <TableCell>{facilitator.assignedSessions}</TableCell>
                          <TableCell>{facilitator.hoursPerWeek}h</TableCell>
                          <TableCell>
                            <Badge 
                              variant={facilitator.status === 'active' ? 'default' : 
                                      facilitator.status === 'inactive' ? 'secondary' : 'outline'}
                              className="capitalize"
                            >
                              {facilitator.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={facilitator.performance === 'excellent' ? 'default' : 
                                      facilitator.performance === 'good' ? 'secondary' : 
                                      facilitator.performance === 'satisfactory' ? 'outline' : 'destructive'}
                              className="capitalize"
                            >
                              {facilitator.performance}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(facilitator.joinedDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewFacilitatorHistory({ 
                                  id: facilitator.id, 
                                  name: facilitator.name, 
                                  email: facilitator.email,
                                  phone: '+61 4 0000 0000', // Mock data
                                  experienceLevel: 'senior',
                                  totalUnitsWorked: 3,
                                  totalHoursWorked: 120,
                                  lastActive: facilitator.joinedDate,
                                  preferredSubjects: ['General'],
                                  pastUnits: [],
                                  skills: [],
                                  notes: '',
                                  isAvailableForContact: true,
                                  rating: 4
                                })}
                              >
                                <BookOpen className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteFacilitator(facilitator.id, facilitator.unitCode)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Summary Stats */}
              {filteredUnitFacilitators.length > 0 && (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="border-0 bg-blue-50 dark:bg-blue-900/20">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {filteredUnitFacilitators.filter(f => f.status === 'active').length}
                      </div>
                      <div className="text-sm text-muted-foreground">Active Facilitators</div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-0 bg-green-50 dark:bg-green-900/20">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {filteredUnitFacilitators.reduce((sum, f) => sum + f.assignedSessions, 0)}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Sessions</div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-0 bg-purple-50 dark:bg-purple-900/20">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {filteredUnitFacilitators.reduce((sum, f) => sum + f.hoursPerWeek, 0)}h
                      </div>
                      <div className="text-sm text-muted-foreground">Total Hours/Week</div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-0 bg-orange-50 dark:bg-orange-900/20">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-orange-600">
                        {Math.round(filteredUnitFacilitators.filter(f => f.performance === 'excellent' || f.performance === 'good').length / filteredUnitFacilitators.length * 100)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Good+ Performance</div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}