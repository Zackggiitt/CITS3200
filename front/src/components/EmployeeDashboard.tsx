import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Clock, Calendar, CheckCircle, AlertCircle, User, Bell, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { generateFacilitatorSessions, generateAllUnitsSessions } from './utils/session-helpers';

interface EmployeeDashboardProps {
  employeeName: string;
  selectedUnitId?: string | null;
  selectedUnit?: any;
  allUnits?: any[];
}

export function EmployeeDashboard({ employeeName, selectedUnitId, selectedUnit, allUnits = [] }: EmployeeDashboardProps) {
  const [isAllSessionsDialogOpen, setIsAllSessionsDialogOpen] = useState(false);
  
  // Helper function to calculate session duration in hours
  const getSessionDurationHours = (startTime: string, endTime: string): number => {
    const parseTime = (timeStr: string): number => {
      const [time, period] = timeStr.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      let hour24 = hours;
      
      if (period?.toLowerCase() === 'pm' && hours !== 12) {
        hour24 += 12;
      } else if (period?.toLowerCase() === 'am' && hours === 12) {
        hour24 = 0;
      }
      
      return hour24 + (minutes || 0) / 60;
    };

    const start = parseTime(startTime);
    const end = parseTime(endTime);
    
    return end - start;
  };

  // Helper function to check if a date is in the current week
  const isInCurrentWeek = (date: Date): boolean => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // Saturday
    endOfWeek.setHours(23, 59, 59, 999);
    
    return date >= startOfWeek && date <= endOfWeek;
  };

  // Helper function to check if a date is in the current month
  const isInCurrentMonth = (date: Date): boolean => {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);
    
    return date >= startOfMonth && date <= endOfMonth;
  };

  // Helper function to check if a date is in the past (already worked)
  const isInPast = (date: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return date < today;
  };

  // Helper function to check if a date is in the future (remaining work)
  const isInFuture = (date: Date): boolean => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    return date > today;
  };

  // Get sessions using shared helper functions for consistency
  const getUnitSpecificData = (unitId: string | null | undefined, unitCode?: string) => {
    if (!unitId || !unitCode) {
      // Aggregate data from all units when no specific unit is selected
      const allSessions = generateAllUnitsSessions(allUnits);
      
      // Calculate real hours from session durations
      const thisWeekSessions = allSessions.filter(session => isInCurrentWeek(session.rawDate));
      const pastSessions = allSessions.filter(session => isInPast(session.rawDate));
      const futureSessions = allSessions.filter(session => isInFuture(session.rawDate));
      
      const weeklyHours = thisWeekSessions.reduce((total, session) => {
        return total + getSessionDurationHours(session.startTime, session.endTime);
      }, 0);
      
      // Total hours = all sessions for all units
      const totalHours = allSessions.reduce((total, session) => {
        return total + getSessionDurationHours(session.startTime, session.endTime);
      }, 0);

      // Hours worked = sessions in the past
      const hoursWorked = pastSessions.reduce((total, session) => {
        return total + getSessionDurationHours(session.startTime, session.endTime);
      }, 0);

      // Remaining hours = total hours - this week hours
      const remainingHours = Math.max(0, totalHours - weeklyHours);

      // Calculate unit breakdown for this week sessions and hours
      const thisWeekByUnit = thisWeekSessions.reduce((acc, session) => {
        const unitCode = session.unitCode || 'Unknown';
        if (!acc[unitCode]) {
          acc[unitCode] = { sessions: 0, hours: 0 };
        }
        acc[unitCode].sessions += 1;
        acc[unitCode].hours += getSessionDurationHours(session.startTime, session.endTime);
        return acc;
      }, {} as Record<string, { sessions: number, hours: number }>);

      // Calculate unit breakdown for total sessions and hours
      const totalByUnit = allSessions.reduce((acc, session) => {
        const unitCode = session.unitCode || 'Unknown';
        if (!acc[unitCode]) {
          acc[unitCode] = { sessions: 0, hours: 0 };
        }
        acc[unitCode].sessions += 1;
        acc[unitCode].hours += getSessionDurationHours(session.startTime, session.endTime);
        return acc;
      }, {} as Record<string, { sessions: number, hours: number }>);

      // Separate sessions by unit completion status
      const sessionsFromCompletedUnits = allSessions.filter(session => {
        const sessionUnit = allUnits.find(unit => unit.code === session.unitCode);
        return sessionUnit && sessionUnit.status === 'completed';
      });

      const sessionsFromCurrentUnits = allSessions.filter(session => {
        const sessionUnit = allUnits.find(unit => unit.code === session.unitCode);
        return sessionUnit && (sessionUnit.status === 'active' || sessionUnit.status === 'upcoming');
      });

      return {
        position: 'Lab Facilitator',
        unitCode: 'All Units',
        upcomingSessions: allSessions,
        weeklyHours: Math.round(weeklyHours),
        thisWeekSessions: thisWeekSessions.length,
        remainingHours: Math.round(remainingHours),
        totalHours: Math.round(totalHours),
        thisWeekByUnit,
        totalByUnit,
        sessionsFromCompletedUnits,
        sessionsFromCurrentUnits
      };
    }

    // Unit-specific data
    const currentUnit = allUnits.find(u => u.code === unitCode);
    const unitSessions = generateFacilitatorSessions(unitCode, currentUnit?.startDate, currentUnit?.endDate);
    
    // Calculate real hours from session durations
    const thisWeekSessions = unitSessions.filter(session => isInCurrentWeek(session.rawDate));
    const pastSessions = unitSessions.filter(session => isInPast(session.rawDate));
    const futureSessions = unitSessions.filter(session => isInFuture(session.rawDate));
    
    const weeklyHours = thisWeekSessions.reduce((total, session) => {
      return total + getSessionDurationHours(session.startTime, session.endTime);
    }, 0);
    
    // Total hours = all sessions for this unit
    const totalHours = unitSessions.reduce((total, session) => {
      return total + getSessionDurationHours(session.startTime, session.endTime);
    }, 0);

    // Hours worked = sessions in the past
    const hoursWorked = pastSessions.reduce((total, session) => {
      return total + getSessionDurationHours(session.startTime, session.endTime);
    }, 0);

    // Remaining hours = total hours - this week hours
    const remainingHours = Math.max(0, totalHours - weeklyHours);

    // Get position based on unit
    const positions: { [key: string]: string } = {
      'GENG2000': 'Lab Facilitator',
      'COMP2005': 'Database Instructor', 
      'DATA3002': 'Analytics Instructor'
    };

    return {
      position: positions[unitCode] || 'Lab Facilitator',
      unitCode: unitCode,
      upcomingSessions: unitSessions,
      weeklyHours: Math.round(weeklyHours),
      thisWeekSessions: thisWeekSessions.length,
      remainingHours: Math.round(remainingHours),
      totalHours: Math.round(totalHours),
      thisWeekByUnit: { [unitCode]: { sessions: thisWeekSessions.length, hours: Math.round(weeklyHours) } },
      totalByUnit: { [unitCode]: { sessions: unitSessions.length, hours: Math.round(totalHours) } },
      sessionsFromCompletedUnits: currentUnit && currentUnit.status === 'completed' ? unitSessions : [],
      sessionsFromCurrentUnits: currentUnit && (currentUnit.status === 'active' || currentUnit.status === 'upcoming') ? unitSessions : []
    };
  };

  const employeeData = getUnitSpecificData(selectedUnitId, selectedUnit?.code);
  const firstName = employeeName.split(' ')[0];
  const currentTime = new Date().getHours();
  const greeting = currentTime < 12 ? 'Good morning' : currentTime < 18 ? 'Good afternoon' : 'Good evening';

  // Helper function to generate unit breakdown text
  const getUnitBreakdownText = (unitBreakdown: Record<string, { sessions: number, hours: number }>, type: 'hours' | 'sessions') => {
    const units = Object.keys(unitBreakdown);
    if (units.length === 0) return '';
    if (units.length === 1) return selectedUnit ? '' : `from ${units[0]}`;
    
    const sortedUnits = units.sort((a, b) => {
      const aValue = type === 'hours' ? unitBreakdown[a].hours : unitBreakdown[a].sessions;
      const bValue = type === 'hours' ? unitBreakdown[b].hours : unitBreakdown[b].sessions;
      return bValue - aValue;
    });
    
    if (sortedUnits.length === 2) {
      const values = sortedUnits.map(unit => {
        const value = type === 'hours' ? unitBreakdown[unit].hours : unitBreakdown[unit].sessions;
        return `${unit} (${value})`;
      });
      return `${values[0]}, ${values[1]}`;
    } else {
      const primaryUnit = sortedUnits[0];
      const primaryValue = type === 'hours' ? unitBreakdown[primaryUnit].hours : unitBreakdown[primaryUnit].sessions;
      const remainingCount = sortedUnits.length - 1;
      return `${primaryUnit} (${primaryValue}), +${remainingCount} more`;
    }
  };

  // Check if the selected unit is completed
  const isCompletedUnit = selectedUnit && selectedUnit.status === 'completed';
  
  const stats = isCompletedUnit ? [
    // For completed units: only show Total Hours and Total Sessions
    {
      title: 'Total Hours',
      value: employeeData.totalHours.toString(),
      icon: CheckCircle,
      change: 'For this unit',
      color: 'text-green-600'
    },
    {
      title: 'Total Sessions',
      value: employeeData.upcomingSessions.length.toString(),
      icon: CheckCircle,
      change: 'Completed',
      color: 'text-green-600'
    }
  ] : [
    // For active/upcoming units: show enhanced stats with "Remaining Hours" between "This Week Hours" and "Total Hours"
    {
      title: 'This Week Hours',
      value: employeeData.weeklyHours.toString(),
      icon: Clock,
      change: employeeData.thisWeekByUnit ? getUnitBreakdownText(employeeData.thisWeekByUnit, 'hours') || `${employeeData.thisWeekSessions} sessions` : `${employeeData.thisWeekSessions} sessions`,
      color: 'text-blue-600'
    },
    // Only show Remaining Hours for active units (not upcoming units or all units view)
    ...(selectedUnit && selectedUnit.status === 'active' ? [{
      title: 'Remaining Hours',
      value: employeeData.remainingHours?.toString() || '0',
      icon: AlertCircle,
      change: 'Total hours - this week hours',
      color: 'text-orange-600'
    }] : []),
    {
      title: 'Total Hours',
      value: employeeData.totalHours.toString(),
      icon: CheckCircle,
      change: selectedUnit ? 'For this unit' : 'Across all units',
      color: 'text-green-600'
    },
    {
      title: 'Active Sessions',
      value: employeeData.thisWeekSessions.toString(),
      icon: CheckCircle,
      change: employeeData.thisWeekByUnit ? getUnitBreakdownText(employeeData.thisWeekByUnit, 'sessions') || 'This week' : 'This week',
      color: 'text-green-600'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'approved': return 'default';
      case 'pending': return 'secondary';
      case 'declined': return 'destructive';
      default: return 'outline';
    }
  };

  // Helper function to group sessions by unit
  const groupSessionsByUnit = (sessions: any[]) => {
    const grouped = sessions.reduce((acc, session) => {
      const unitCode = session.unitCode || 'Unknown';
      if (!acc[unitCode]) {
        acc[unitCode] = [];
      }
      acc[unitCode].push(session);
      return acc;
    }, {} as Record<string, any[]>);

    // Sort units alphabetically and sessions within each unit by date
    const sortedGrouped: Record<string, any[]> = {};
    Object.keys(grouped).sort().forEach(unitCode => {
      sortedGrouped[unitCode] = grouped[unitCode].sort((a, b) => {
        return new Date(a.rawDate).getTime() - new Date(b.rawDate).getTime();
      });
    });

    return sortedGrouped;
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className={`grid gap-4 ${
        isCompletedUnit 
          ? 'md:grid-cols-2' 
          : selectedUnit && selectedUnit.status === 'active' 
            ? 'md:grid-cols-4' 
            : 'md:grid-cols-3'
      }`}>
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                {stat.showInfo && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-sm">
                          Formula = Total Hours - This Week Hours
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sessions Organized by Unit Status */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>
            {selectedUnit ? `${selectedUnit.code} Sessions` : 'Your Sessions'}
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsAllSessionsDialogOpen(true)}
          >
            View All
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Show organized sections only when viewing all units */}
            {!selectedUnit ? (
              <>
                {/* Current & Upcoming Sessions Section */}
                {employeeData.sessionsFromCurrentUnits && employeeData.sessionsFromCurrentUnits.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-600" />
                        <h3 className="font-semibold text-blue-900 dark:text-blue-100">Current & Upcoming Sessions</h3>
                      </div>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800">
                        {employeeData.sessionsFromCurrentUnits.length}
                      </Badge>
                    </div>
                    
                    <div className="space-y-4">
                      {Object.entries(groupSessionsByUnit(employeeData.sessionsFromCurrentUnits)).map(([unitCode, sessions]) => (
                        <div key={unitCode} className="space-y-3">
                          <div className="flex items-center gap-2 pl-4">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <h4 className="font-medium text-gray-900 dark:text-gray-100">{unitCode}</h4>
                            <Badge variant="secondary" className="text-xs">
                              {sessions.length} session{sessions.length !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                          
                          <div className="space-y-2 pl-6">
                            {sessions.slice(0, 3).map((session, index) => (
                              <div key={index} className="flex items-center justify-between p-3 border rounded-lg bg-blue-50/30 dark:bg-blue-900/10">
                                <div className="flex flex-col space-y-1">
                                  <div className="flex items-center gap-2">
                                    <div className="flex flex-col">
                                      <p className="font-medium text-sm">{session.date}</p>
                                      {session.fullDate && session.date !== session.dayOfWeek && (
                                        <p className="text-xs text-muted-foreground">{session.fullDate}</p>
                                      )}
                                    </div>
                                    <Badge variant={getStatusColor(session.approval)} className="text-xs">
                                      {session.approval}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{session.time}</p>
                                  <p className="text-xs text-muted-foreground">{session.location}</p>
                                  {session.sessionName && (
                                    <p className="text-xs font-medium text-primary">{session.sessionName}</p>
                                  )}
                                </div>
                                {session.approval === 'pending' && (
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline" className="h-8 text-xs">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Accept
                                    </Button>
                                    <Button size="sm" variant="outline" className="h-8 text-xs">
                                      Decline
                                    </Button>
                                  </div>
                                )}
                              </div>
                            ))}
                            
                            {sessions.length > 3 && (
                              <div className="text-center py-2 text-xs text-muted-foreground">
                                +{sessions.length - 3} more session{sessions.length - 3 !== 1 ? 's' : ''} in {unitCode}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Past Sessions Section */}
                {employeeData.sessionsFromCompletedUnits && employeeData.sessionsFromCompletedUnits.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <h3 className="font-semibold text-green-900 dark:text-green-100">Past Sessions</h3>
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800">
                        {employeeData.sessionsFromCompletedUnits.length}
                      </Badge>
                    </div>
                    
                    <div className="space-y-4">
                      {Object.entries(groupSessionsByUnit(employeeData.sessionsFromCompletedUnits)).map(([unitCode, sessions]) => (
                        <div key={unitCode} className="space-y-3">
                          <div className="flex items-center gap-2 pl-4">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <h4 className="font-medium text-gray-900 dark:text-gray-100">{unitCode}</h4>
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                              {sessions.length} session{sessions.length !== 1 ? 's' : ''} completed
                            </Badge>
                          </div>
                          
                          <div className="space-y-2 pl-6">
                            {sessions.slice(0, 2).map((session, index) => (
                              <div key={index} className="flex items-center justify-between p-3 border rounded-lg bg-green-50/30 dark:bg-green-900/10 opacity-75">
                                <div className="flex flex-col space-y-1">
                                  <div className="flex items-center gap-2">
                                    <div className="flex flex-col">
                                      <p className="font-medium">{session.date}</p>
                                      {session.fullDate && session.date !== session.dayOfWeek && (
                                        <p className="text-xs text-muted-foreground">{session.fullDate}</p>
                                      )}
                                    </div>
                                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Completed
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{session.time}</p>
                                  <p className="text-xs text-muted-foreground">{session.location}</p>
                                  {session.sessionName && (
                                    <p className="text-xs font-medium text-muted-foreground">{session.sessionName}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                            
                            {sessions.length > 2 && (
                              <div className="text-center py-2 text-xs text-muted-foreground">
                                +{sessions.length - 2} more completed session{sessions.length - 2 !== 1 ? 's' : ''} in {unitCode}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state when no sessions */}
                {(!employeeData.sessionsFromCurrentUnits || employeeData.sessionsFromCurrentUnits.length === 0) && 
                 (!employeeData.sessionsFromCompletedUnits || employeeData.sessionsFromCompletedUnits.length === 0) && (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                    <p className="text-muted-foreground">No sessions found</p>
                  </div>
                )}
              </>
            ) : (
              /* Single unit view - show sessions normally */
              <div className="space-y-4">
                {employeeData.upcomingSessions.slice(0, 5).map((session, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col">
                          <p className="font-medium">{session.date}</p>
                          {session.fullDate && session.date !== session.dayOfWeek && (
                            <p className="text-xs text-muted-foreground">{session.fullDate}</p>
                          )}
                        </div>
                        <Badge variant={getStatusColor(session.approval)}>
                          {session.approval}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{session.time}</p>
                      <p className="text-xs text-muted-foreground">{session.location}</p>
                      {session.sessionName && (
                        <p className="text-xs font-medium text-primary">{session.sessionName}</p>
                      )}
                    </div>
                    {session.approval === 'pending' && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Accept
                        </Button>
                        <Button size="sm" variant="outline">
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
                
                {/* More sessions indicator for single unit */}
                {employeeData.upcomingSessions.length > 5 && (
                  <div className="text-center py-3 text-sm text-muted-foreground bg-muted/30 rounded-lg border border-dashed border-muted-foreground/30">
                    <p>
                      {employeeData.upcomingSessions.length - 5} more session{employeeData.upcomingSessions.length - 5 !== 1 ? 's' : ''} available.{' '}
                      <span className="font-medium text-primary">Click "View All" to see all sessions.</span>
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}

      {/* All Sessions Dialog */}
      <Dialog open={isAllSessionsDialogOpen} onOpenChange={setIsAllSessionsDialogOpen}>
        <DialogContent className="sm:max-w-5xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle>
              {selectedUnit ? `All ${selectedUnit.code} Sessions` : 'All Your Sessions'}
            </DialogTitle>
            <DialogDescription>
              {selectedUnit 
                ? `View all your sessions for ${selectedUnit.code}. You can accept or decline pending session assignments.`
                : 'View all your sessions across all units organized by status and unit. You can accept or decline pending session assignments.'
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 max-h-[65vh] overflow-y-auto">
            {/* Show organized sections only when viewing all units */}
            {!selectedUnit ? (
              <>
                {/* Current & Upcoming Sessions Section */}
                {employeeData.sessionsFromCurrentUnits && employeeData.sessionsFromCurrentUnits.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">Current & Upcoming Sessions</h3>
                      </div>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800">
                        {employeeData.sessionsFromCurrentUnits.length} session{employeeData.sessionsFromCurrentUnits.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    
                    <div className="space-y-6">
                      {Object.entries(groupSessionsByUnit(employeeData.sessionsFromCurrentUnits)).map(([unitCode, sessions]) => (
                        <div key={unitCode} className="space-y-4">
                          <div className="flex items-center gap-3 bg-blue-50/50 dark:bg-blue-900/10 p-3 rounded-lg">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-base">{unitCode}</h4>
                            <Badge variant="secondary" className="text-sm">
                              {sessions.length} session{sessions.length !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                          
                          <div className="space-y-3 pl-4">
                            {sessions.map((session, index) => (
                              <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-blue-50/20 dark:bg-blue-900/5 hover:bg-blue-50/40 dark:hover:bg-blue-900/10 transition-colors">
                                <div className="flex flex-col space-y-2">
                                  <div className="flex items-center gap-2">
                                    <div className="flex flex-col">
                                      <p className="font-medium">{session.date}</p>
                                      {session.fullDate && session.date !== session.dayOfWeek && (
                                        <p className="text-xs text-muted-foreground">{session.fullDate}</p>
                                      )}
                                    </div>
                                    <Badge variant={getStatusColor(session.approval)}>
                                      {session.approval}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{session.time}</p>
                                  <p className="text-xs text-muted-foreground">{session.location}</p>
                                  {session.sessionName && (
                                    <p className="text-xs font-medium text-primary">{session.sessionName}</p>
                                  )}
                                </div>
                                {session.approval === 'pending' && (
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Accept
                                    </Button>
                                    <Button size="sm" variant="outline">
                                      Decline
                                    </Button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Past Sessions Section */}
                {employeeData.sessionsFromCompletedUnits && employeeData.sessionsFromCompletedUnits.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">Past Sessions</h3>
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800">
                        {employeeData.sessionsFromCompletedUnits.length} session{employeeData.sessionsFromCompletedUnits.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    
                    <div className="space-y-6">
                      {Object.entries(groupSessionsByUnit(employeeData.sessionsFromCompletedUnits)).map(([unitCode, sessions]) => (
                        <div key={unitCode} className="space-y-4">
                          <div className="flex items-center gap-3 bg-green-50/50 dark:bg-green-900/10 p-3 rounded-lg opacity-90">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-base">{unitCode}</h4>
                            <Badge variant="secondary" className="text-sm bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                              {sessions.length} session{sessions.length !== 1 ? 's' : ''} completed
                            </Badge>
                          </div>
                          
                          <div className="space-y-3 pl-4">
                            {sessions.map((session, index) => (
                              <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-green-50/20 dark:bg-green-900/5 opacity-80 hover:opacity-100 transition-opacity">
                                <div className="flex flex-col space-y-2">
                                  <div className="flex items-center gap-2">
                                    <div className="flex flex-col">
                                      <p className="font-medium">{session.date}</p>
                                      {session.fullDate && session.date !== session.dayOfWeek && (
                                        <p className="text-xs text-muted-foreground">{session.fullDate}</p>
                                      )}
                                    </div>
                                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Completed
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{session.time}</p>
                                  <p className="text-xs text-muted-foreground">{session.location}</p>
                                  {session.sessionName && (
                                    <p className="text-xs font-medium text-muted-foreground">{session.sessionName}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state when no sessions */}
                {(!employeeData.sessionsFromCurrentUnits || employeeData.sessionsFromCurrentUnits.length === 0) && 
                 (!employeeData.sessionsFromCompletedUnits || employeeData.sessionsFromCompletedUnits.length === 0) && (
                  <div className="text-center py-12">
                    <Calendar className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">No sessions found</h3>
                    <p className="text-sm text-muted-foreground">You don't have any sessions assigned yet.</p>
                  </div>
                )}
              </>
            ) : (
              /* Single unit view - show sessions normally with enhanced layout */
              <>
                {employeeData.upcomingSessions.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">No sessions in {selectedUnit.code}</h3>
                    <p className="text-sm text-muted-foreground">This unit doesn't have any sessions assigned to you yet.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between pb-4 border-b">
                      <div className="text-sm text-muted-foreground">
                        Showing {employeeData.upcomingSessions.length} session{employeeData.upcomingSessions.length !== 1 ? 's' : ''} for {selectedUnit.code}
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {employeeData.upcomingSessions.map((session, index) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-muted/20 transition-colors">
                          <div className="flex flex-col space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="flex flex-col">
                                <p className="font-medium">{session.date}</p>
                                {session.fullDate && session.date !== session.dayOfWeek && (
                                  <p className="text-xs text-muted-foreground">{session.fullDate}</p>
                                )}
                              </div>
                              <Badge variant={getStatusColor(session.approval)}>
                                {session.approval}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{session.time}</p>
                            <p className="text-xs text-muted-foreground">{session.location}</p>
                            {session.sessionName && (
                              <p className="text-xs font-medium text-primary">{session.sessionName}</p>
                            )}
                          </div>
                          {session.approval === 'pending' && (
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Accept
                              </Button>
                              <Button size="sm" variant="outline">
                                Decline
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}