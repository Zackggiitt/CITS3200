import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

import { ChevronLeft, ChevronRight, Calendar, Clock, CheckCircle, XCircle, AlertCircle, Grid3X3, List } from 'lucide-react';
import { generateFacilitatorSessions } from './utils/session-helpers';

interface EmployeeScheduleViewProps {
  employeeName: string;
  selectedUnitId?: string | null;
  selectedUnit?: any;
}

interface UnitSession {
  id: string;
  name: string;
  day: string;
  time: string;
  venue: string;
}

interface Session {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  position: string;
  location: string;
  status: 'scheduled' | 'completed' | 'missed';
  approval: 'pending' | 'approved' | 'declined';
  assignedAt?: string;
  sessionName?: string;
  sessionType?: string;
  sessionIcon?: string;
  unitCode?: string;
  groupSize?: number;
  equipment?: string;
  notes?: string;
}

interface WeekDay {
  date: string;
  dayName: string;
  isToday: boolean;
}

export function EmployeeScheduleView({ employeeName, selectedUnitId, selectedUnit }: EmployeeScheduleViewProps) {
  const [currentWeek, setCurrentWeek] = useState(0);
  
  // View mode state
  const [viewMode, setViewMode] = useState<'weekly' | 'monthly'>('weekly');
  
  // Month navigation state
  const [currentMonth, setCurrentMonth] = useState(0); // 0 = current month, -1 = previous month, +1 = next month

  // Generate sessions using shared helper function for consistency
  const getEmployeeSessions = (): Session[] => {
    if (!selectedUnit || !selectedUnit.sessions || !selectedUnit.startDate || !selectedUnit.endDate) {
      return [];
    }

    const generatedSessions = generateFacilitatorSessions(selectedUnit.code, selectedUnit.startDate, selectedUnit.endDate);
    
    // Convert to the Session interface expected by the schedule view
    return generatedSessions.map(session => ({
      id: session.id,
      date: session.rawDate.toISOString().split('T')[0],
      startTime: session.startTime,
      endTime: session.endTime,
      position: session.position,
      location: session.location,
      status: session.rawDate <= new Date() ? 'completed' as const : 'scheduled' as const,
      approval: session.approval,
      sessionName: session.sessionName,
      sessionType: session.sessionType,
      sessionIcon: session.sessionIcon,
      unitCode: session.unitCode,
      groupSize: session.groupSize,
      equipment: session.equipment,
      notes: session.notes
    }));
  };

  // Helper function to determine required equipment based on session name
  const getRequiredEquipment = (sessionName: string): string => {
    if (sessionName.toLowerCase().includes('cad') || sessionName.toLowerCase().includes('computer')) {
      return 'Computers, CAD Software';
    } else if (sessionName.toLowerCase().includes('lab') || sessionName.toLowerCase().includes('practical')) {
      return 'Lab Equipment, Safety Gear';
    } else if (sessionName.toLowerCase().includes('design') || sessionName.toLowerCase().includes('prototyping')) {
      return '3D Printers, Workshop Tools';
    } else if (sessionName.toLowerCase().includes('database') || sessionName.toLowerCase().includes('sql')) {
      return 'Database Server Access';
    }
    return 'Standard Teaching Equipment';
  };

  // Helper function to generate session notes
  const getSessionNotes = (sessionName: string, sessionType: string): string => {
    const notes = [
      'Review safety protocols before start',
      'Ensure all students have access credentials',
      'Prepare demonstration materials',
      'Check equipment functionality',
      'Have backup activities ready',
      'Monitor student progress closely'
    ];
    return notes[Math.floor(Math.random() * notes.length)];
  };

  const sessions = getEmployeeSessions();

  const getWeekDays = (weekOffset: number): WeekDay[] => {
    let baseDate = new Date();
    
    // If we have a selected unit with start date, use that as reference for current week
    if (selectedUnit?.startDate) {
      // Use UTC date parsing to match session helpers
      const unitStart = new Date(selectedUnit.startDate + 'T00:00:00Z');
      const today = new Date();
      
      // If unit hasn't started yet, use unit start date as base
      if (today < unitStart) {
        baseDate = new Date(unitStart);
      }
    }
    
    // Use UTC calculations to match session helpers
    const monday = new Date(baseDate);
    const currentDay = baseDate.getUTCDay();
    const daysToSubtract = (currentDay + 6) % 7; // Calculate days to get to Monday
    monday.setUTCDate(baseDate.getUTCDate() - daysToSubtract + (weekOffset * 7));

    const days: WeekDay[] = [];
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setUTCDate(monday.getUTCDate() + i);
      const dateString = date.toISOString().split('T')[0];
      
      days.push({
        date: dateString,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        isToday: dateString === todayString
      });
    }
    return days;
  };

  // Get week range display for weekly view
  const getWeekRangeDisplay = (weekOffset: number): string => {
    let baseDate = new Date();
    
    // If we have a selected unit with start date, use that as reference for current week
    if (selectedUnit?.startDate) {
      // Use UTC date parsing to match session helpers
      const unitStart = new Date(selectedUnit.startDate + 'T00:00:00Z');
      const today = new Date();
      
      // If unit hasn't started yet, use unit start date as base
      if (today < unitStart) {
        baseDate = new Date(unitStart);
      }
    }
    
    // Use UTC calculations to match session helpers
    const monday = new Date(baseDate);
    const currentDay = baseDate.getUTCDay();
    const daysToSubtract = (currentDay + 6) % 7; // Calculate days to get to Monday
    monday.setUTCDate(baseDate.getUTCDate() - daysToSubtract + (weekOffset * 7));
    
    const sunday = new Date(monday);
    sunday.setUTCDate(monday.getUTCDate() + 6);
    
    // If the week spans across months, show both months
    if (monday.getUTCMonth() !== sunday.getUTCMonth()) {
      return `${monday.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })} - ${sunday.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })}`;
    } else {
      return monday.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    }
  };

  const weekDays = getWeekDays(currentWeek);

  // Get month days for monthly view
  const getMonthDays = (monthOffset: number) => {
    let baseDate = new Date();
    
    // If we have a selected unit with start date, use that as reference for current month
    if (selectedUnit?.startDate) {
      // Use UTC date parsing to match session helpers
      const unitStart = new Date(selectedUnit.startDate + 'T00:00:00Z');
      const today = new Date();
      
      // If unit hasn't started yet, use unit start date as base
      if (today < unitStart) {
        baseDate = new Date(unitStart);
      }
    }
    
    // Use UTC calculations to match session helpers
    const targetMonth = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth() + monthOffset, 1));
    
    // Get first day of month and last day of month in UTC
    const firstDay = new Date(Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth(), 1));
    const lastDay = new Date(Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth() + 1, 0));
    
    // Get the first Monday before or equal to the first day of the month
    const startDate = new Date(firstDay);
    const firstDayOfWeek = firstDay.getUTCDay();
    const daysToSubtract = (firstDayOfWeek + 6) % 7; // Calculate days to get to Monday
    startDate.setUTCDate(firstDay.getUTCDate() - daysToSubtract);
    
    // Get all days for the calendar grid (6 weeks * 7 days = 42 days)
    const days = [];
    const today = new Date();
    
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setUTCDate(startDate.getUTCDate() + i);
      
      // Use UTC date string to match session helpers exactly
      const dateString = date.toISOString().split('T')[0];
      
      days.push({
        date: dateString,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        dayNumber: date.getUTCDate(),
        isToday: dateString === today.toISOString().split('T')[0],
        isCurrentMonth: date.getUTCMonth() === targetMonth.getUTCMonth(),
        monthName: targetMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
      });
    }
    
    return {
      days,
      monthName: targetMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    };
  };

  const monthData = getMonthDays(currentMonth);

  const getSessionsForDate = (date: string) => {
    return sessions.filter(session => session.date === date);
  };

  const getApprovalColor = (approval: string) => {
    switch (approval) {
      case 'approved': return 'default';
      case 'declined': return 'destructive';
      case 'pending': return 'secondary';
      default: return 'outline';
    }
  };

  const getApprovalIcon = (approval: string) => {
    switch (approval) {
      case 'approved': return CheckCircle;
      case 'declined': return XCircle;
      case 'pending': return AlertCircle;
      default: return AlertCircle;
    }
  };

  const handleSessionResponse = (sessionId: string, response: 'approved' | 'declined') => {
    // In a real app, this would update the backend
    console.log(`Session ${sessionId} ${response}`);
  };

  // Check if we should show empty state
  const showEmptyState = !selectedUnit || !selectedUnit.sessions || selectedUnit.sessions.length === 0;
  
  // Check if unit hasn't started yet
  const unitNotStarted = selectedUnit?.startDate && new Date() < new Date(selectedUnit.startDate);
  const unitCompleted = selectedUnit?.endDate && new Date() > new Date(selectedUnit.endDate);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">My Schedule</h2>
          <p className="text-muted-foreground">
            {selectedUnit 
              ? `View and manage your schedule for ${selectedUnit.code}`
              : "Select a unit to view your schedule"
            }
          </p>
        </div>
      </div>

      {/* Empty State */}
      {showEmptyState && (
        <Card className="text-center py-12">
          <CardContent>
            <Calendar className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {!selectedUnit 
                ? "No Unit Selected" 
                : "No Sessions Available"
              }
            </h3>
            <p className="text-muted-foreground mb-4">
              {!selectedUnit 
                ? "Please select a unit to view your scheduled sessions and manage your availability." 
                : `There are no sessions scheduled for ${selectedUnit.code} yet. Contact your unit coordinator for more information.`
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* Unit Timeline Info */}
      {selectedUnit && !showEmptyState && (unitNotStarted || unitCompleted) && (
        <Card className={`${unitNotStarted ? 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20' : 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'} mb-6`}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              {unitNotStarted ? (
                <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              ) : (
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              )}
              <div>
                <p className={`font-medium ${unitNotStarted ? 'text-orange-800 dark:text-orange-200' : 'text-green-800 dark:text-green-200'}`}>
                  {unitNotStarted 
                    ? `Unit ${selectedUnit.code} starts on ${new Date(selectedUnit.startDate!).toLocaleDateString()}`
                    : `Unit ${selectedUnit.code} completed on ${new Date(selectedUnit.endDate!).toLocaleDateString()}`
                  }
                </p>
                <p className={`text-sm ${unitNotStarted ? 'text-orange-700 dark:text-orange-300' : 'text-green-700 dark:text-green-300'}`}>
                  {unitNotStarted 
                    ? `Your schedule will be available once the unit begins. Sessions run until ${selectedUnit.endDate ? new Date(selectedUnit.endDate).toLocaleDateString() : 'TBA'}.`
                    : 'All sessions for this unit have been completed. You can still view your past schedule below.'
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Show schedule only if we have sessions */}
      {!showEmptyState && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    {viewMode === 'weekly' ? 'Weekly Schedule' : 'Monthly Schedule'}
                  </CardTitle>
                  {viewMode === 'weekly' && (
                    <p className="text-sm text-muted-foreground">
                      {getWeekRangeDisplay(currentWeek)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {/* View Toggle */}
                  <Button
                    variant={viewMode === 'weekly' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('weekly')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'monthly' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('monthly')}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  
                  {/* Navigation Controls */}
                  {viewMode === 'weekly' ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentWeek(currentWeek - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentWeek(0)}
                      >
                        {unitNotStarted ? 'Unit Start' : 'Today'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentWeek(currentWeek + 1)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentMonth(currentMonth - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentMonth(0)}
                        className="min-w-[120px]"
                      >
                        {unitNotStarted ? 'Unit Start' : 'This Month'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentMonth(currentMonth + 1)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {viewMode === 'weekly' ? (
                // Weekly View
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map((day) => (
                    <div key={day.date} className="space-y-2">
                      <div className={`text-center p-2 rounded-lg ${day.isToday ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <div className="font-medium">{day.dayName}</div>
                        <div className="text-sm">{new Date(day.date).getDate()}</div>
                      </div>
                      
                      <div className="space-y-1 min-h-[200px]">
                        {getSessionsForDate(day.date).map((session) => {
                          const ApprovalIcon = getApprovalIcon(session.approval);
                          return (
                            <div
                              key={session.id}
                              className="p-3 bg-card border rounded text-xs space-y-2 hover:shadow-sm transition-shadow"
                            >
                              {/* Session Header */}
                              <div className="flex items-center gap-2">
                                {session.sessionIcon && (
                                  <span className="text-sm">{session.sessionIcon}</span>
                                )}
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <Clock className="h-3 w-3" />
                                  <span className="font-medium">{session.startTime} - {session.endTime}</span>
                                </div>
                              </div>

                              {/* Session Name & Type */}
                              <div className="space-y-1">
                                <div className="font-medium text-foreground">{session.sessionName || session.position}</div>
                                {session.sessionType && (
                                  <div className="text-xs text-muted-foreground">{session.sessionType}</div>
                                )}
                              </div>

                              {/* Location & Unit */}
                              <div className="space-y-1">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  <span>{session.location}</span>
                                </div>
                                {session.unitCode && (
                                  <div className="text-xs">
                                    <Badge variant="outline" className="text-xs h-5">
                                      {session.unitCode}
                                    </Badge>
                                  </div>
                                )}
                              </div>

                              {/* Additional Details */}
                              {session.groupSize && (
                                <div className="text-xs text-muted-foreground">
                                  👥 {session.groupSize} students expected
                                </div>
                              )}

                              {session.equipment && (
                                <div className="text-xs text-muted-foreground">
                                  🔧 {session.equipment}
                                </div>
                              )}

                              {session.notes && (
                                <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-2 rounded">
                                  💡 {session.notes}
                                </div>
                              )}

                              {/* Approval Status */}
                              <div className="flex items-center justify-between pt-1 border-t border-border/50">
                                <div className="flex items-center gap-1">
                                  <ApprovalIcon className="h-3 w-3" />
                                  <span className="text-xs capitalize">{session.approval}</span>
                                </div>
                                <Badge variant={getApprovalColor(session.approval)} className="text-xs">
                                  {session.approval}
                                </Badge>
                              </div>

                              {/* Action Buttons for Pending Sessions */}
                              {session.approval === 'pending' && (
                                <div className="flex gap-1 pt-1">
                                  <Button 
                                    size="sm" 
                                    className="flex-1 text-xs py-1 h-6"
                                    onClick={() => handleSessionResponse(session.id, 'approved')}
                                  >
                                    Accept
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="flex-1 text-xs py-1 h-6"
                                    onClick={() => handleSessionResponse(session.id, 'declined')}
                                  >
                                    Decline
                                  </Button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                        
                        {getSessionsForDate(day.date).length === 0 && (
                          <div className="p-4 text-center text-muted-foreground text-sm">
                            <div className="opacity-50">
                              <Calendar className="h-6 w-6 mx-auto mb-2" />
                              <p>No sessions</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                // Monthly View
                <div className="space-y-4">
                  {/* Month Header */}
                  <div className="text-center">
                    <h3 className="text-lg font-medium">{monthData.monthName}</h3>
                  </div>
                  
                  {/* Day Headers */}
                  <div className="grid grid-cols-7 gap-1">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                      <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                        {day}
                      </div>
                    ))}
                  </div>
                  
                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-1">
                    {monthData.days.map((day, index) => {
                      const daySession = getSessionsForDate(day.date);
                      const hasSession = daySession.length > 0;
                      
                      return (
                        <div
                          key={index}
                          className={`
                            min-h-[80px] p-1 border rounded-lg relative
                            ${day.isToday ? 'bg-primary/10 border-primary' : 'bg-background'}
                            ${!day.isCurrentMonth ? 'opacity-40' : ''}
                            ${hasSession ? 'border-blue-200' : 'border-border'}
                          `}
                        >
                          <div className={`
                            text-sm font-medium mb-1
                            ${day.isToday ? 'text-primary' : day.isCurrentMonth ? 'text-foreground' : 'text-muted-foreground'}
                          `}>
                            {day.dayNumber}
                          </div>
                          
                          {/* Sessions for this day */}
                          <div className="space-y-1">
                            {daySession.slice(0, 2).map((session) => {
                              const ApprovalIcon = getApprovalIcon(session.approval);
                              return (
                                <div
                                  key={session.id}
                                  className={`
                                    text-xs p-1 rounded border-l-2 space-y-1
                                    ${session.approval === 'approved' ? 'bg-green-50 border-green-400 text-green-800 dark:bg-green-900/30 dark:text-green-200' : 
                                      session.approval === 'declined' ? 'bg-red-50 border-red-400 text-red-800 dark:bg-red-900/30 dark:text-red-200' : 
                                      'bg-yellow-50 border-yellow-400 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'}
                                  `}
                                >
                                  <div className="flex items-center gap-1">
                                    {session.sessionIcon && (
                                      <span className="text-xs">{session.sessionIcon}</span>
                                    )}
                                    <ApprovalIcon className="h-2 w-2" />
                                    <span className="truncate font-medium">{session.startTime}</span>
                                  </div>
                                  <div className="truncate text-xs">
                                    {session.sessionName || session.position}
                                  </div>
                                  <div className="truncate text-xs opacity-75">
                                    📍 {session.location}
                                  </div>
                                  {session.groupSize && (
                                    <div className="text-xs opacity-75">
                                      👥 {session.groupSize}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                            
                            {/* Show more indicator */}
                            {daySession.length > 2 && (
                              <div className="text-xs text-muted-foreground text-center">
                                +{daySession.length - 2} more
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Monthly Legend */}
                  <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-50 border-l-2 border-green-400 rounded"></div>
                      <span>Approved</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-yellow-50 border-l-2 border-yellow-400 rounded"></div>
                      <span>Pending</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-50 border-l-2 border-red-400 rounded"></div>
                      <span>Declined</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}