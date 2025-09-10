import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Calendar as CalendarComponent } from './ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Clock, CalendarX, Settings, X, Plus, Trash2, Repeat, Calendar } from 'lucide-react';

interface EmployeeAvailabilityProps {
  employeeName: string;
  selectedUnitId?: string | null;
  selectedUnit?: any;
}

interface TimeRange {
  startTime: string;
  endTime: string;
  reason?: string;
}

interface UnavailableDate {
  date: Date;
  timeRanges: TimeRange[];
  isFullDay: boolean;
  isRecurring?: boolean;
  recurringId?: string; // To group recurring dates together
}

// Helper function to get ordinal suffix for dates
const getOrdinalSuffix = (day: number): string => {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
};

export function EmployeeAvailability({ employeeName, selectedUnitId, selectedUnit }: EmployeeAvailabilityProps) {
  // Get unit running period
  const getUnitRunningPeriod = () => {
    if (!selectedUnit?.startDate || !selectedUnit?.endDate) {
      return null;
    }
    
    const startDate = new Date(selectedUnit.startDate);
    const endDate = new Date(selectedUnit.endDate);
    
    return {
      start: startDate,
      end: endDate,
      displayText: `${startDate.toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      })} - ${endDate.toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      })}`
    };
  };
  
  const unitPeriod = getUnitRunningPeriod();

  // Unavailable dates state - now with time ranges
  const [unavailableDates, setUnavailableDates] = useState<UnavailableDate[]>([
    {
      date: new Date(2025, 6, 14), // July 14, 2025 (within GENG2000 period)
      timeRanges: [
        { startTime: '09:00', endTime: '12:00', reason: 'Doctor appointment' }
      ],
      isFullDay: false
    },
    {
      date: new Date(2025, 6, 28), // July 28, 2025 (within GENG2000 period)
      timeRanges: [],
      isFullDay: true
    }
  ]);

  // Time selection dialog state
  const [isTimeDialogOpen, setIsTimeDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [tempTimeRanges, setTempTimeRanges] = useState<TimeRange[]>([]);
  const [tempIsFullDay, setTempIsFullDay] = useState(false);
  
  // Recurring unavailability state
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringType, setRecurringType] = useState<'daily' | 'weekly' | 'fortnightly' | 'monthly' | 'custom'>('weekly');
  const [recurringEndDate, setRecurringEndDate] = useState<Date | null>(null);
  
  // Custom recurrence state
  const [customInterval, setCustomInterval] = useState(1);
  const [customUnit, setCustomUnit] = useState<'days' | 'weeks' | 'months'>('weeks');

  // Check if a date is within the unit running period
  const isDateInUnitPeriod = (date: Date) => {
    if (!unitPeriod) return true; // Allow all dates if no period defined
    
    // Set times to compare dates only (not times)
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    
    const startDate = new Date(unitPeriod.start);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(unitPeriod.end);
    endDate.setHours(0, 0, 0, 0);
    
    return checkDate.getTime() >= startDate.getTime() && checkDate.getTime() <= endDate.getTime();
  };
  
  // Disable dates outside unit period for calendar
  const getDisabledDates = () => {
    if (!unitPeriod) return [];
    
    const disabledDates: Date[] = [];
    
    // Normalize unit period dates to start of day for proper comparison
    const unitStartDate = new Date(unitPeriod.start);
    unitStartDate.setHours(0, 0, 0, 0);
    
    const unitEndDate = new Date(unitPeriod.end);
    unitEndDate.setHours(0, 0, 0, 0);
    
    // Disable dates before unit start (starting from start of year)
    const startOfYear = new Date(unitPeriod.start.getFullYear(), 0, 1);
    let currentDate = new Date(startOfYear);
    currentDate.setHours(0, 0, 0, 0);
    
    while (currentDate.getTime() < unitStartDate.getTime()) {
      disabledDates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Disable dates after unit end (until end of year)
    currentDate = new Date(unitEndDate);
    currentDate.setDate(currentDate.getDate() + 1); // Start from day after unit ends
    currentDate.setHours(0, 0, 0, 0);
    
    const endOfYear = new Date(unitPeriod.end.getFullYear(), 11, 31);
    endOfYear.setHours(0, 0, 0, 0);
    
    while (currentDate.getTime() <= endOfYear.getTime()) {
      disabledDates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return disabledDates;
  };

  // Handle date selection for time configuration
  const handleDateSelect = (date: Date) => {
    // Only allow dates within unit period
    if (!isDateInUnitPeriod(date)) {
      return;
    }
    
    const existingUnavailableDate = unavailableDates.find(d => d.date.toDateString() === date.toDateString());
    
    setSelectedDate(date);
    if (existingUnavailableDate) {
      setTempTimeRanges(existingUnavailableDate.timeRanges);
      setTempIsFullDay(existingUnavailableDate.isFullDay);
    } else {
      setTempTimeRanges([]);
      setTempIsFullDay(false);
    }
    
    // Reset recurring state
    setIsRecurring(false);
    setRecurringType('weekly');
    setRecurringEndDate(unitPeriod?.end || null);
    setCustomInterval(1);
    setCustomUnit('weeks');
    
    setIsTimeDialogOpen(true);
  };

  // Check if a date is marked as unavailable
  const isDateUnavailable = (date: Date) => {
    return unavailableDates.some(d => d.date.toDateString() === date.toDateString());
  };

  // Remove an unavailable date or entire recurring pattern
  const removeUnavailableDate = (date: Date) => {
    const targetDate = unavailableDates.find(d => d.date.toDateString() === date.toDateString());
    
    if (targetDate?.isRecurring && targetDate.recurringId) {
      // Remove entire recurring pattern
      setUnavailableDates(prev => prev.filter(d => d.recurringId !== targetDate.recurringId));
    } else {
      // Remove single date
      setUnavailableDates(prev => prev.filter(d => d.date.toDateString() !== date.toDateString()));
    }
  };

  // Add a new time range
  const addTimeRange = () => {
    setTempTimeRanges(prev => [...prev, { startTime: '09:00', endTime: '17:00', reason: '' }]);
  };

  // Remove a time range
  const removeTimeRange = (index: number) => {
    setTempTimeRanges(prev => prev.filter((_, i) => i !== index));
  };

  // Update a time range
  const updateTimeRange = (index: number, field: keyof TimeRange, value: string) => {
    setTempTimeRanges(prev => prev.map((range, i) => 
      i === index ? { ...range, [field]: value } : range
    ));
  };

  // Generate recurring dates
  const generateRecurringDates = (startDate: Date, endDate: Date, type: 'daily' | 'weekly' | 'fortnightly' | 'monthly' | 'custom'): Date[] => {
    const dates: Date[] = [];
    const current = new Date(startDate);
    
    while (current <= endDate) {
      // Only add dates within the unit period
      if (isDateInUnitPeriod(current)) {
        dates.push(new Date(current));
      }
      
      // Increment based on recurring type
      if (type === 'daily') {
        current.setDate(current.getDate() + 1);
      } else if (type === 'weekly') {
        current.setDate(current.getDate() + 7);
      } else if (type === 'fortnightly') {
        current.setDate(current.getDate() + 14);
      } else if (type === 'monthly') {
        current.setMonth(current.getMonth() + 1);
      } else if (type === 'custom') {
        // Handle custom intervals
        if (customUnit === 'days') {
          current.setDate(current.getDate() + customInterval);
        } else if (customUnit === 'weeks') {
          current.setDate(current.getDate() + (customInterval * 7));
        } else if (customUnit === 'months') {
          current.setMonth(current.getMonth() + customInterval);
        }
      }
    }
    
    return dates;
  };

  // Save time configuration
  const saveTimeConfiguration = () => {
    if (!selectedDate) return;

    if (tempIsFullDay || tempTimeRanges.length > 0) {
      if (isRecurring && recurringEndDate) {
        // Handle recurring unavailability
        const recurringDates = generateRecurringDates(selectedDate, recurringEndDate, recurringType);
        const recurringId = `recurring_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        const newUnavailableDates: UnavailableDate[] = recurringDates.map(date => ({
          date: new Date(date),
          timeRanges: tempIsFullDay ? [] : tempTimeRanges,
          isFullDay: tempIsFullDay,
          isRecurring: true,
          recurringId: recurringId
        }));

        // Remove any existing dates that conflict with the new recurring dates
        const recurringDateStrings = recurringDates.map(d => d.toDateString());
        setUnavailableDates(prev => {
          const filtered = prev.filter(d => !recurringDateStrings.includes(d.date.toDateString()));
          return [...filtered, ...newUnavailableDates];
        });
      } else {
        // Handle single date unavailability
        const dateKey = selectedDate.toDateString();
        const existingIndex = unavailableDates.findIndex(d => d.date.toDateString() === dateKey);
        
        const newUnavailableDate: UnavailableDate = {
          date: new Date(selectedDate),
          timeRanges: tempIsFullDay ? [] : tempTimeRanges,
          isFullDay: tempIsFullDay
        };

        if (existingIndex >= 0) {
          // Update existing date
          setUnavailableDates(prev => prev.map((d, i) => i === existingIndex ? newUnavailableDate : d));
        } else {
          // Add new date
          setUnavailableDates(prev => [...prev, newUnavailableDate]);
        }
      }
    } else {
      // Remove date if no time ranges and not full day
      const dateKey = selectedDate.toDateString();
      const existingIndex = unavailableDates.findIndex(d => d.date.toDateString() === dateKey);
      if (existingIndex >= 0) {
        setUnavailableDates(prev => prev.filter((_, i) => i !== existingIndex));
      }
    }

    // Reset dialog state
    setIsTimeDialogOpen(false);
    setSelectedDate(null);
    setTempTimeRanges([]);
    setTempIsFullDay(false);
    setIsRecurring(false);
    setRecurringType('weekly');
    setRecurringEndDate(null);
    setCustomInterval(1);
    setCustomUnit('weeks');
  };

  // Get selected dates for calendar (converted back to Date array)
  const getSelectedDatesForCalendar = () => {
    return unavailableDates.map(d => d.date);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">My Unavailability</h2>
          <p className="text-muted-foreground">
            Manage your unavailable dates for {selectedUnit ? selectedUnit.code : 'this unit'}
          </p>
        </div>
      </div>

      {/* Unit Duration Information */}
      {selectedUnit && unitPeriod && (
        <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                <CalendarX className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="font-medium text-blue-800 dark:text-blue-200">
                  {selectedUnit.code} is scheduled for {unitPeriod.displayText}
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  You can only set unavailability for dates within this period
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Unavailable Dates Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarX className="h-5 w-5" />
            Unavailable Dates
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Mark specific dates when you will not be available for scheduling. The system will consider you available for this unit on all other dates where you have not indicated your unavailability. Please make sure that your unavailabilities for each unit is up to date.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Calendar for selecting unavailable dates */}
            <div className="w-full">
              <CalendarComponent
                mode="multiple"
                selected={getSelectedDatesForCalendar()}
                disabled={getDisabledDates()}
                onSelect={(dates) => {
                  // Handle single date selection to open time dialog
                  if (dates) {
                    const dateArray = Array.isArray(dates) ? dates : [dates];
                    if (dateArray.length > 0) {
                      // Get the most recently selected date
                      const latestDate = dateArray[dateArray.length - 1];
                      handleDateSelect(latestDate);
                    }
                  }
                }}
                defaultMonth={unitPeriod?.start || new Date()}
                fromMonth={unitPeriod?.start}
                toMonth={unitPeriod?.end}
                className="rounded-md border w-full max-w-none [&>*]:w-full [&_table]:w-full [&_table]:table-fixed [&_thead]:w-full [&_tbody]:w-full [&_tr]:w-full [&_td]:w-[14.28%] [&_th]:w-[14.28%] [&_td]:p-2 [&_th]:p-2 [&_td]:text-center [&_th]:text-center [&_button[data-day]]:w-full [&_button[data-day]]:h-10 [&_button[data-day]]:flex [&_button[data-day]]:items-center [&_button[data-day]]:justify-center"
                modifiers={{
                  unavailable: getSelectedDatesForCalendar()
                }}
                modifiersStyles={{
                  unavailable: {
                    backgroundColor: 'hsl(var(--destructive))',
                    color: 'hsl(var(--destructive-foreground))',
                  }
                }}
              />
            </div>

            {/* List of selected unavailable dates with time details */}
            {unavailableDates.length > 0 && (
              <div className="space-y-3">
                <Label className="text-sm font-medium">Selected Unavailable Dates:</Label>
                <div className="space-y-2">
                  {/* Sort dates by date for better display */}
                  {unavailableDates
                    .sort((a, b) => a.date.getTime() - b.date.getTime())
                    .map((unavailableDate, index) => (
                    <div
                      key={index}
                      className="p-3 bg-destructive/5 border border-destructive/20 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-destructive">
                            {unavailableDate.date.toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              month: 'short', 
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                          {unavailableDate.isFullDay && (
                            <Badge variant="destructive" className="text-xs">
                              Full Day
                            </Badge>
                          )}
                          {unavailableDate.isRecurring && (
                            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                              <Repeat className="h-3 w-3 mr-1" />
                              Recurring
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                            onClick={() => handleDateSelect(unavailableDate.date)}
                            title="Edit unavailability"
                          >
                            <Settings className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/20"
                            onClick={() => removeUnavailableDate(unavailableDate.date)}
                            title={unavailableDate.isRecurring ? "Remove entire recurring pattern" : "Remove this date"}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      
                      {!unavailableDate.isFullDay && unavailableDate.timeRanges.length > 0 && (
                        <div className="space-y-1">
                          {unavailableDate.timeRanges.map((timeRange, timeIndex) => (
                            <div key={timeIndex} className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>{timeRange.startTime} - {timeRange.endTime}</span>
                              {timeRange.reason && (
                                <>
                                  <span>•</span>
                                  <span className="italic">{timeRange.reason}</span>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {unavailableDates.length === 0 && (
              <div className="text-center py-4 text-muted-foreground text-sm">
                {unitPeriod 
                  ? `Click on calendar dates within the unit period (${unitPeriod.displayText}) to set specific unavailable times`
                  : "Click on calendar dates to set specific unavailable times"
                }
              </div>
            )}

            {/* Time Selection Dialog */}
            <Dialog open={isTimeDialogOpen} onOpenChange={setIsTimeDialogOpen}>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <CalendarX className="h-5 w-5" />
                    Set Unavailable Times
                  </DialogTitle>
                  <DialogDescription>
                    {selectedDate && (
                      <>Configure your unavailable times for {selectedDate.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'long', 
                        day: 'numeric',
                        year: 'numeric'
                      })}</>
                    )}
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6">
                  {/* Full Day Toggle */}
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <Label className="font-medium">Full Day Unavailable</Label>
                      <p className="text-sm text-muted-foreground">
                        Mark this entire day as unavailable
                      </p>
                    </div>
                    <Switch
                      checked={tempIsFullDay}
                      onCheckedChange={setTempIsFullDay}
                    />
                  </div>

                  {/* Recurring Toggle */}
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <Label className="font-medium flex items-center gap-2">
                        <Repeat className="h-4 w-4" />
                        Recurring Unavailability
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Apply this unavailability pattern repeatedly
                      </p>
                    </div>
                    <Switch
                      checked={isRecurring}
                      onCheckedChange={setIsRecurring}
                    />
                  </div>

                  {/* Recurring Configuration */}
                  {isRecurring && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg space-y-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Repeat className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <Label className="font-medium text-blue-800 dark:text-blue-200">
                          Recurring Pattern
                        </Label>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-sm text-blue-700 dark:text-blue-300">Repeat Every</Label>
                            <Select value={recurringType} onValueChange={(value: 'daily' | 'weekly' | 'fortnightly' | 'monthly' | 'custom') => setRecurringType(value)}>
                              <SelectTrigger className="bg-white dark:bg-gray-800 border-blue-300 dark:border-blue-700">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="daily">Daily</SelectItem>
                                <SelectItem value="weekly">Weekly (every 7 days)</SelectItem>
                                <SelectItem value="fortnightly">Fortnightly (every 14 days)</SelectItem>
                                <SelectItem value="monthly">Monthly</SelectItem>
                                <SelectItem value="custom">Custom...</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-sm text-blue-700 dark:text-blue-300">Until Date</Label>
                            <input
                              type="date"
                              value={recurringEndDate ? recurringEndDate.toISOString().split('T')[0] : ''}
                              onChange={(e) => setRecurringEndDate(e.target.value ? new Date(e.target.value) : null)}
                              min={selectedDate ? selectedDate.toISOString().split('T')[0] : ''}
                              max={unitPeriod?.end.toISOString().split('T')[0] || ''}
                              className="w-full px-3 py-2 border border-blue-300 dark:border-blue-700 rounded-lg bg-white dark:bg-gray-800 text-sm"
                            />
                          </div>
                        </div>

                        {/* Custom Recurrence Configuration */}
                        {recurringType === 'custom' && (
                          <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg space-y-4">
                            <div className="flex items-center gap-2 mb-3">
                              <Settings className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                              <Label className="font-medium text-indigo-800 dark:text-indigo-200">
                                Custom Recurrence
                              </Label>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-2">
                                <Label className="text-sm text-indigo-700 dark:text-indigo-300">Repeat every</Label>
                                <input
                                  type="number"
                                  min="1"
                                  max="99"
                                  value={customInterval}
                                  onChange={(e) => setCustomInterval(Math.max(1, parseInt(e.target.value) || 1))}
                                  className="w-full px-3 py-2 border border-indigo-300 dark:border-indigo-700 rounded-lg bg-white dark:bg-gray-800 text-sm"
                                  placeholder="1"
                                />
                              </div>
                              
                              <div className="space-y-2">
                                <Label className="text-sm text-indigo-700 dark:text-indigo-300">Unit</Label>
                                <Select value={customUnit} onValueChange={(value: 'days' | 'weeks' | 'months') => setCustomUnit(value)}>
                                  <SelectTrigger className="bg-white dark:bg-gray-800 border-indigo-300 dark:border-indigo-700">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="days">Day{customInterval !== 1 ? 's' : ''}</SelectItem>
                                    <SelectItem value="weeks">Week{customInterval !== 1 ? 's' : ''}</SelectItem>
                                    <SelectItem value="months">Month{customInterval !== 1 ? 's' : ''}</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            
                            <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                              <p className="text-sm text-indigo-800 dark:text-indigo-200">
                                <strong>Pattern:</strong> Every {customInterval === 1 ? '' : customInterval + ' '}{customInterval === 1 ? customUnit.slice(0, -1) : customUnit}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {selectedDate && recurringEndDate && (
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                          <p className="text-sm text-blue-800 dark:text-blue-200">
                            <strong>Preview:</strong> This will create unavailability on{' '}
                            {generateRecurringDates(selectedDate, recurringEndDate, recurringType).length} dates
                            {recurringType === 'daily' && ' (every day)'}
                            {recurringType === 'weekly' && ` (every ${selectedDate.toLocaleDateString('en-US', { weekday: 'long' })})`}
                            {recurringType === 'fortnightly' && ` (every other ${selectedDate.toLocaleDateString('en-US', { weekday: 'long' })})`}
                            {recurringType === 'monthly' && ` (every month on the ${selectedDate.getDate()}${getOrdinalSuffix(selectedDate.getDate())})`}
                            {recurringType === 'custom' && ` (every ${customInterval === 1 ? '' : customInterval + ' '}${customInterval === 1 ? customUnit.slice(0, -1) : customUnit})`}
                            {' '}from {selectedDate.toLocaleDateString()} to {recurringEndDate.toLocaleDateString()}.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Time Ranges Section */}
                  {!tempIsFullDay && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className="font-medium">Specific Time Ranges</Label>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={addTimeRange}
                          className="flex items-center gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          Add Time Range
                        </Button>
                      </div>

                      {tempTimeRanges.length === 0 ? (
                        <div className="text-center py-6 text-muted-foreground border-2 border-dashed rounded-lg">
                          <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No specific time ranges set</p>
                          <p className="text-sm">Click "Add Time Range" to specify unavailable hours</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {tempTimeRanges.map((timeRange, index) => (
                            <div key={index} className="p-3 border rounded-lg space-y-3">
                              <div className="flex items-center justify-between">
                                <Label className="text-sm font-medium">Time Range {index + 1}</Label>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => removeTimeRange(index)}
                                  className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/20"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <Label className="text-xs text-muted-foreground">Start Time</Label>
                                  <input
                                    type="time"
                                    value={timeRange.startTime}
                                    onChange={(e) => updateTimeRange(index, 'startTime', e.target.value)}
                                    className="w-full px-2 py-1 border rounded text-sm"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs text-muted-foreground">End Time</Label>
                                  <input
                                    type="time"
                                    value={timeRange.endTime}
                                    onChange={(e) => updateTimeRange(index, 'endTime', e.target.value)}
                                    className="w-full px-2 py-1 border rounded text-sm"
                                  />
                                </div>
                              </div>
                              
                              <div className="space-y-1">
                                <Label className="text-xs text-muted-foreground">Reason (Optional)</Label>
                                <input
                                  type="text"
                                  placeholder="e.g., Doctor appointment, Personal commitment"
                                  value={timeRange.reason || ''}
                                  onChange={(e) => updateTimeRange(index, 'reason', e.target.value)}
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Dialog Actions */}
                  <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setIsTimeDialogOpen(false);
                        setIsRecurring(false);
                        setRecurringType('weekly');
                        setRecurringEndDate(null);
                        setCustomInterval(1);
                        setCustomUnit('weeks');
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={saveTimeConfiguration}
                      disabled={isRecurring && (!recurringEndDate || (tempTimeRanges.length === 0 && !tempIsFullDay) || (recurringType === 'custom' && customInterval < 1))}
                    >
                      {isRecurring ? 'Save Recurring Pattern' : 'Save Configuration'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}