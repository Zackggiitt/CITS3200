import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Progress } from './ui/progress';
import { 
  Users, 
  Calendar, 
  Clock, 
  MapPin, 
  Lock, 
  Edit,
  AlertTriangle,
  CheckCircle,
  Plus,
  Minus,
  UserCheck,
  UserX,
  Settings,
  Mail,
  Phone,
  Shield,
  AlertCircle,
  Eye,
  Filter,
  Search
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface Session {
  id: string;
  name: string;
  activity: string;
  module: string;
  day: string;
  startTime: string;
  endTime: string;
  week: number;
  leadStaff: number;
  supportStaff: number;
  venue: string;
  isLocked?: boolean;
  capacity?: number;
  enrolled?: number;
}

interface Facilitator {
  id: string;
  name?: string; // Only available after account setup
  email: string;
  phone?: string; // Only available after account setup
  specialization?: string; // Only available after account setup
  experience?: string; // Only available after account setup
  accountSetup: boolean;
  availabilitySetup: boolean;
  lastLogin?: string; // Only available after account setup
  upcomingSessions: number;
  totalHours: number;
  status: 'active' | 'pending' | 'inactive';
}

interface StaffingRequirementsProps {
  unitCode: string;
  unitName: string;
}

// Sample data for demonstration
const SAMPLE_SESSIONS: Session[] = [
  {
    id: '1',
    name: 'Design Fundamentals Lab',
    activity: 'Lab',
    module: 'Design Theory',
    day: 'Monday',
    startTime: '09:00',
    endTime: '12:00',
    week: 1,
    leadStaff: 1,
    supportStaff: 1,
    venue: 'Engineering Lab A',
    capacity: 24,
    enrolled: 22
  },
  {
    id: '2',
    name: 'CAD Workshop',
    activity: 'Workshop',
    module: 'Digital Design',
    day: 'Monday',
    startTime: '14:00',
    endTime: '17:00',
    week: 1,
    leadStaff: 1,
    supportStaff: 0,
    venue: 'Computer Lab 1',
    capacity: 20,
    enrolled: 18
  },
  {
    id: '3',
    name: 'Prototyping Session',
    activity: 'Lab',
    module: 'Prototyping',
    day: 'Wednesday',
    startTime: '10:00',
    endTime: '13:00',
    week: 1,
    leadStaff: 2,
    supportStaff: 1,
    venue: 'Maker Space',
    capacity: 16,
    enrolled: 15,
    isLocked: true
  },
  {
    id: '4',
    name: 'Design Review',
    activity: 'Tutorial',
    module: 'Design Theory',
    day: 'Friday',
    startTime: '11:00',
    endTime: '12:00',
    week: 1,
    leadStaff: 1,
    supportStaff: 0,
    venue: 'Tutorial Room 3',
    capacity: 30,
    enrolled: 28
  },
  {
    id: '5',
    name: 'Advanced CAD',
    activity: 'Workshop',
    module: 'Digital Design',
    day: 'Wednesday',
    startTime: '14:00',
    endTime: '16:00',
    week: 2,
    leadStaff: 1,
    supportStaff: 1,
    venue: 'Computer Lab 2',
    capacity: 20,
    enrolled: 19
  },
  {
    id: '6',
    name: 'Materials Testing',
    activity: 'Lab',
    module: 'Materials',
    day: 'Thursday',
    startTime: '09:00',
    endTime: '12:00',
    week: 2,
    leadStaff: 0,
    supportStaff: 0,
    venue: 'Materials Lab',
    capacity: 18,
    enrolled: 16
  }
];

// Updated sample facilitator data - only emails for those without account setup
const SAMPLE_FACILITATORS: Facilitator[] = [
  {
    id: '1',
    name: 'Dr. Sarah Chen',
    email: 'sarah.chen@university.edu',
    phone: '+61 2 1234 5678',
    specialization: 'Mechanical Engineering',
    experience: '5+ years',
    accountSetup: true,
    availabilitySetup: true,
    lastLogin: '2025-01-08',
    upcomingSessions: 8,
    totalHours: 24,
    status: 'active'
  },
  {
    id: '2',
    name: 'James Wilson',
    email: 'james.wilson@university.edu',
    phone: '+61 2 1234 5679',
    specialization: 'Computer Science',
    experience: '3+ years',
    accountSetup: true,
    availabilitySetup: false,
    lastLogin: '2025-01-07',
    upcomingSessions: 6,
    totalHours: 18,
    status: 'pending'
  },
  {
    id: '3',
    // No name, phone, specialization, etc. - only email available
    email: 'maria.rodriguez@university.edu',
    accountSetup: false,
    availabilitySetup: false,
    upcomingSessions: 0,
    totalHours: 0,
    status: 'inactive'
  },
  {
    id: '4',
    name: 'Alex Thompson',
    email: 'alex.thompson@university.edu',
    phone: '+61 2 1234 5681',
    specialization: 'Design Engineering',
    experience: '2+ years',
    accountSetup: true,
    availabilitySetup: true,
    lastLogin: '2025-01-08',
    upcomingSessions: 4,
    totalHours: 12,
    status: 'active'
  },
  {
    id: '5',
    name: 'Emily Zhang',
    email: 'emily.zhang@university.edu',
    specialization: 'Software Engineering',
    experience: '4+ years',
    accountSetup: true,
    availabilitySetup: false,
    lastLogin: '2025-01-06',
    upcomingSessions: 3,
    totalHours: 9,
    status: 'pending'
  },
  {
    id: '6',
    // No name, phone, specialization, etc. - only email available
    email: 'michael.brown@university.edu',
    accountSetup: false,
    availabilitySetup: false,
    upcomingSessions: 0,
    totalHours: 0,
    status: 'inactive'
  },
  {
    id: '7',
    // Another email-only facilitator
    email: 'j.smith@university.edu',
    accountSetup: false,
    availabilitySetup: false,
    upcomingSessions: 0,
    totalHours: 0,
    status: 'inactive'
  },
  {
    id: '8',
    // Recently invited but hasn't set up yet
    email: 'lisa.patel@university.edu',
    accountSetup: false,
    availabilitySetup: false,
    upcomingSessions: 0,
    totalHours: 0,
    status: 'inactive'
  }
];

export function StaffingRequirements({ unitCode, unitName }: StaffingRequirementsProps) {
  const [sessions] = useState<Session[]>(SAMPLE_SESSIONS);
  const [facilitators] = useState<Facilitator[]>(SAMPLE_FACILITATORS);
  const [facilitatorFilter, setFacilitatorFilter] = useState<'all' | 'active' | 'pending' | 'inactive'>('all');
  const [facilitatorSearch, setFacilitatorSearch] = useState('');

  // Calculate summary statistics
  const totalSessions = sessions.length;
  const unstaffedSessions = sessions.filter(s => s.leadStaff === 0 && s.supportStaff === 0).length;
  const needsLeadSessions = sessions.filter(s => s.leadStaff === 0 && s.supportStaff > 0).length;
  const fullyStaffedSessions = sessions.filter(s => s.leadStaff > 0).length;

  // Facilitator statistics
  const totalFacilitators = facilitators.length;
  const accountSetupComplete = facilitators.filter(f => f.accountSetup).length;
  const availabilitySetupComplete = facilitators.filter(f => f.availabilitySetup).length;
  const fullyReadyFacilitators = facilitators.filter(f => f.accountSetup && f.availabilitySetup).length;
  const activeFacilitators = facilitators.filter(f => f.status === 'active').length;

  // Filter facilitators
  const filteredFacilitators = facilitators.filter(facilitator => {
    const matchesFilter = facilitatorFilter === 'all' || facilitator.status === facilitatorFilter;
    const matchesSearch = facilitatorSearch === '' || 
      (facilitator.name && facilitator.name.toLowerCase().includes(facilitatorSearch.toLowerCase())) ||
      facilitator.email.toLowerCase().includes(facilitatorSearch.toLowerCase()) ||
      (facilitator.specialization && facilitator.specialization.toLowerCase().includes(facilitatorSearch.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  const getStatusBadgeProps = (status: string) => {
    switch (status) {
      case 'active':
        return { variant: 'default' as const, className: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200' };
      case 'pending':
        return { variant: 'secondary' as const, className: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200' };
      case 'inactive':
        return { variant: 'outline' as const, className: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-200' };
      default:
        return { variant: 'outline' as const, className: '' };
    }
  };

  const sendReminderEmail = (facilitator: Facilitator) => {
    const displayName = facilitator.name || facilitator.email;
    toast.success(`Reminder sent to ${displayName}`, {
      description: `Email sent to ${facilitator.email} with setup instructions.`
    });
  };

  const resendInvitation = (facilitator: Facilitator) => {
    const displayName = facilitator.name || facilitator.email;
    toast.success(`Invitation resent to ${displayName}`, {
      description: `New account setup link sent to ${facilitator.email}.`
    });
  };

  // Helper function to get display name
  const getFacilitatorDisplayName = (facilitator: Facilitator) => {
    return facilitator.name || facilitator.email;
  };

  // Helper function to get fallback name from email
  const getFallbackNameFromEmail = (email: string) => {
    const localPart = email.split('@')[0];
    return localPart.replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalSessions}</div>
            <div className="text-sm text-muted-foreground">Total Sessions</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{fullyStaffedSessions}</div>
            <div className="text-sm text-muted-foreground">Fully Staffed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{needsLeadSessions}</div>
            <div className="text-sm text-muted-foreground">Needs Lead</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">{unstaffedSessions}</div>
            <div className="text-sm text-muted-foreground">Unstaffed</div>
          </CardContent>
        </Card>
      </div>

      {/* Facilitator Setup Tracking */}
      <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <UserCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Facilitator Setup Progress
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Track how many facilitators have completed their account setup and availability configuration.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                {totalFacilitators}
              </div>
              <div className="text-sm text-muted-foreground">Total Facilitators</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                {accountSetupComplete}
              </div>
              <div className="text-sm text-muted-foreground">Account Setup</div>
              <Progress 
                value={(accountSetupComplete / totalFacilitators) * 100} 
                className="mt-2 h-2"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {Math.round((accountSetupComplete / totalFacilitators) * 100)}% complete
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                {availabilitySetupComplete}
              </div>
              <div className="text-sm text-muted-foreground">Availability Set</div>
              <Progress 
                value={(availabilitySetupComplete / totalFacilitators) * 100} 
                className="mt-2 h-2"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {Math.round((availabilitySetupComplete / totalFacilitators) * 100)}% complete
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                {fullyReadyFacilitators}
              </div>
              <div className="text-sm text-muted-foreground">Fully Ready</div>
              <Progress 
                value={(fullyReadyFacilitators / totalFacilitators) * 100} 
                className="mt-2 h-2"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {Math.round((fullyReadyFacilitators / totalFacilitators) * 100)}% complete
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-blue-200 dark:border-blue-800">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                const pendingFacilitators = facilitators.filter(f => !f.accountSetup);
                if (pendingFacilitators.length > 0) {
                  toast.success(`Reminders sent to ${pendingFacilitators.length} facilitators`, {
                    description: `Account setup reminders sent to pending facilitators.`
                  });
                }
              }}
              className="flex items-center gap-2"
            >
              <Mail className="h-4 w-4" />
              Send Setup Reminders ({totalFacilitators - accountSetupComplete})
            </Button>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                const needsAvailability = facilitators.filter(f => f.accountSetup && !f.availabilitySetup);
                if (needsAvailability.length > 0) {
                  toast.success(`Reminders sent to ${needsAvailability.length} facilitators`, {
                    description: `Availability setup reminders sent.`
                  });
                }
              }}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              Remind Availability Setup ({accountSetupComplete - availabilitySetupComplete})
            </Button>
            
            <Button 
              variant="outline" 
              size="sm"
              className="flex items-center gap-2"
            >
              <Eye className="h-4 w-4" />
              View Detailed Report
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Facilitator Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Facilitator Details
              <Badge variant="outline" className="ml-2">{filteredFacilitators.length} of {totalFacilitators}</Badge>
            </CardTitle>
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search facilitators..."
                  value={facilitatorSearch}
                  onChange={(e) => setFacilitatorSearch(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              
              {/* Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={facilitatorFilter}
                  onChange={(e) => setFacilitatorFilter(e.target.value as any)}
                  className="text-sm border rounded-md px-3 py-1 bg-background"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredFacilitators.length === 0 ? (
              <div className="text-center py-8">
                <UserX className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No facilitators match your search criteria</p>
              </div>
            ) : (
              filteredFacilitators.map((facilitator) => {
                const statusProps = getStatusBadgeProps(facilitator.status);
                const displayName = getFacilitatorDisplayName(facilitator);
                const showingEmailOnly = !facilitator.name;
                
                return (
                  <div
                    key={facilitator.id}
                    className="p-4 rounded-lg border bg-card transition-colors hover:bg-muted/30"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-3">
                        {/* Facilitator Header */}
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex flex-col">
                            {facilitator.name ? (
                              <>
                                <h3 className="font-medium text-lg">{facilitator.name}</h3>
                                <p className="text-sm text-muted-foreground">{facilitator.email}</p>
                              </>
                            ) : (
                              <>
                                <h3 className="font-medium text-lg">{facilitator.email}</h3>
                                <p className="text-sm text-muted-foreground">
                                  Account not set up • Suggested name: {getFallbackNameFromEmail(facilitator.email)}
                                </p>
                              </>
                            )}
                          </div>
                          
                          <Badge 
                            variant={statusProps.variant}
                            className={`text-xs capitalize ${statusProps.className}`}
                          >
                            {facilitator.status}
                          </Badge>
                          
                          {facilitator.accountSetup && facilitator.availabilitySetup && (
                            <Badge variant="default" className="text-xs bg-green-100 text-green-800 border-green-200">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Ready
                            </Badge>
                          )}
                          
                          {facilitator.accountSetup && !facilitator.availabilitySetup && (
                            <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-800 border-orange-200">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Needs Availability
                            </Badge>
                          )}
                          
                          {!facilitator.accountSetup && (
                            <Badge variant="outline" className="text-xs bg-red-100 text-red-800 border-red-200">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Setup Required
                            </Badge>
                          )}
                        </div>

                        {/* Contact & Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span>{facilitator.email}</span>
                            </div>
                            {facilitator.phone ? (
                              <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                <span>{facilitator.phone}</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Phone className="h-4 w-4" />
                                <span className="italic">Not provided</span>
                              </div>
                            )}
                            {facilitator.specialization ? (
                              <div className="flex items-center gap-2">
                                <Shield className="h-4 w-4 text-muted-foreground" />
                                <span>{facilitator.specialization}</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Shield className="h-4 w-4" />
                                <span className="italic">Not provided</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Experience:</span>
                              <span className="font-medium">{facilitator.experience || 'Not provided'}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Upcoming Sessions:</span>
                              <span className="font-medium">{facilitator.upcomingSessions}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Total Hours:</span>
                              <span className="font-medium">{facilitator.totalHours}h</span>
                            </div>
                            {facilitator.lastLogin ? (
                              <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Last Login:</span>
                                <span className="font-medium">
                                  {new Date(facilitator.lastLogin).toLocaleDateString()}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Last Login:</span>
                                <span className="font-medium italic text-muted-foreground">Never</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Setup Status */}
                        <div className="flex items-center gap-6 pt-2 border-t">
                          <div className="flex items-center gap-2">
                            {facilitator.accountSetup ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                            )}
                            <span className="text-sm font-medium">Account Setup</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {facilitator.availabilitySetup ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-orange-600" />
                            )}
                            <span className="text-sm font-medium">Availability Set</span>
                          </div>

                          {showingEmailOnly && (
                            <div className="flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium text-blue-600">Email Only</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 ml-6">
                        {!facilitator.accountSetup && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => resendInvitation(facilitator)}
                            className="flex items-center gap-2 whitespace-nowrap"
                          >
                            <Mail className="h-4 w-4" />
                            Resend Invite
                          </Button>
                        )}
                        
                        {facilitator.accountSetup && !facilitator.availabilitySetup && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => sendReminderEmail(facilitator)}
                            className="flex items-center gap-2 whitespace-nowrap"
                          >
                            <Calendar className="h-4 w-4" />
                            Remind Setup
                          </Button>
                        )}
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex items-center gap-2 whitespace-nowrap"
                          disabled={!facilitator.accountSetup}
                        >
                          <Eye className="h-4 w-4" />
                          {facilitator.accountSetup ? 'View Profile' : 'No Profile'}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}