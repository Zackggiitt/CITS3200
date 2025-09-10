import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { 
  Users, 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Minus, 
  Eye, 
  CheckCircle, 
  RotateCcw,
  Calendar,
  Clock,
  BookOpen,
  Activity,
  Filter,
  Lock,
  MapPin,
  ListChecks,
  AlertCircle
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
  isLocked?: boolean;
}

interface BulkStaffingProps {
  sessions: Session[];
  onSessionsUpdate: (sessions: Session[]) => void;
}

interface BulkStaffingSettings {
  scope: 'activity' | 'session' | 'module';
  selectedValue: string;
  leadCount: number;
  supportCount: number;
  respectOverrides: boolean;
  filters: {
    weeks: number[];
    days: string[];
    startTime: string;
    endTime: string;
    modules: string[];
  };
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const WEEK_OPTIONS = Array.from({ length: 13 }, (_, i) => i + 1);

const getActivityColor = (activity: string) => {
  switch (activity?.toLowerCase()) {
    case 'lab':
    case 'laboratory':
      return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-700';
    case 'tutorial':
    case 'tut':
      return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-200 dark:border-green-700';
    case 'workshop':
      return 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-200 dark:border-purple-700';
    case 'seminar':
      return 'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-900/30 dark:text-pink-200 dark:border-pink-700';
    case 'lecture':
      return 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-200 dark:border-orange-700';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-200 dark:border-gray-700';
  }
};

export function BulkStaffing({ sessions, onSessionsUpdate }: BulkStaffingProps) {
  const [settings, setSettings] = useState<BulkStaffingSettings>({
    scope: 'activity',
    selectedValue: '',
    leadCount: 1,
    supportCount: 0,
    respectOverrides: true,
    filters: {
      weeks: [],
      days: [],
      startTime: '',
      endTime: '',
      modules: []
    }
  });

  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false);
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [lastUpdateCount, setLastUpdateCount] = useState<number | null>(null);
  const [showSessionPreview, setShowSessionPreview] = useState(false);

  // Extract unique values for dropdowns
  const uniqueActivities = [...new Set(sessions.map(s => s.activity))].sort();
  const uniqueSessionNames = [...new Set(sessions.map(s => s.name))].sort();
  const uniqueModules = [...new Set(sessions.map(s => s.module))].sort();
  const uniqueWeeks = [...new Set(sessions.map(s => s.week))].sort((a, b) => a - b);

  const getDropdownOptions = () => {
    switch (settings.scope) {
      case 'activity':
        return uniqueActivities;
      case 'session':
        return uniqueSessionNames;
      case 'module':
        return uniqueModules;
      default:
        return [];
    }
  };

  const getPlaceholderText = () => {
    switch (settings.scope) {
      case 'activity':
        return 'Select activity';
      case 'session':
        return 'Select session';
      case 'module':
        return 'Select module';
      default:
        return 'Select option';
    }
  };

  const getMatchingSessions = () => {
    if (!settings.selectedValue) return [];

    let matchingSessions = sessions.filter(session => {
      // Check scope match
      let scopeMatch = false;
      switch (settings.scope) {
        case 'activity':
          scopeMatch = session.activity === settings.selectedValue;
          break;
        case 'session':
          scopeMatch = session.name === settings.selectedValue;
          break;
        case 'module':
          scopeMatch = session.module === settings.selectedValue;
          break;
      }

      if (!scopeMatch) return false;

      // Apply filters
      const { filters } = settings;

      // Week filter
      if (filters.weeks.length > 0 && !filters.weeks.includes(session.week)) {
        return false;
      }

      // Day filter
      if (filters.days.length > 0 && !filters.days.includes(session.day)) {
        return false;
      }

      // Time range filter
      if (filters.startTime && session.startTime < filters.startTime) {
        return false;
      }
      if (filters.endTime && session.endTime > filters.endTime) {
        return false;
      }

      // Module filter (only applicable if scope is not module)
      if (settings.scope !== 'module' && filters.modules.length > 0 && !filters.modules.includes(session.module)) {
        return false;
      }

      return true;
    });

    return matchingSessions;
  };

  // Get locked sessions that match criteria
  const getLockedSessions = () => {
    return getMatchingSessions().filter(session => session.isLocked);
  };

  // Get sessions that will actually be updated (excluding locked if respectOverrides is true)
  const getSessionsToUpdate = () => {
    const matchingSessions = getMatchingSessions();
    if (settings.respectOverrides) {
      return matchingSessions.filter(session => !session.isLocked);
    }
    return matchingSessions;
  };

  // Auto-show preview when selection changes
  useEffect(() => {
    if (settings.selectedValue) {
      setShowSessionPreview(true);
    } else {
      setShowSessionPreview(false);
    }
  }, [settings.selectedValue, settings.scope, settings.filters]);

  const handlePreview = () => {
    const sessionsToUpdate = getSessionsToUpdate();
    setPreviewCount(sessionsToUpdate.length);
    
    if (sessionsToUpdate.length === 0) {
      toast.info("No sessions match the current criteria", {
        description: "Try adjusting your scope selection or filters."
      });
    } else {
      toast.success(`Preview: ${sessionsToUpdate.length} session(s) will be updated`, {
        description: `Lead: ${settings.leadCount}, Support: ${settings.supportCount}`
      });
    }
  };

  const handleApplyToAll = () => {
    const sessionsToUpdate = getSessionsToUpdate();
    
    if (sessionsToUpdate.length === 0) {
      toast.error("No sessions to update", {
        description: "Please select a valid scope and ensure sessions match your criteria."
      });
      return;
    }

    const updatedSessions = sessions.map(session => {
      const shouldUpdate = sessionsToUpdate.some(ms => ms.id === session.id);
      if (shouldUpdate) {
        return {
          ...session,
          leadStaff: settings.leadCount,
          supportStaff: settings.supportCount
        };
      }
      return session;
    });

    onSessionsUpdate(updatedSessions);
    setLastUpdateCount(sessionsToUpdate.length);
    setPreviewCount(null);
    
    toast.success(`Updated ${sessionsToUpdate.length} session(s)`, {
      description: `Set Lead: ${settings.leadCount}, Support: ${settings.supportCount}`
    });
  };

  const handleResetToZero = () => {
    const sessionsToUpdate = getSessionsToUpdate();
    
    if (sessionsToUpdate.length === 0) {
      toast.error("No sessions to reset", {
        description: "Please select a valid scope and ensure sessions match your criteria."
      });
      return;
    }

    const updatedSessions = sessions.map(session => {
      const shouldUpdate = sessionsToUpdate.some(ms => ms.id === session.id);
      if (shouldUpdate) {
        return {
          ...session,
          leadStaff: 0,
          supportStaff: 0
        };
      }
      return session;
    });

    onSessionsUpdate(updatedSessions);
    setLastUpdateCount(sessionsToUpdate.length);
    setPreviewCount(null);
    
    toast.success(`Reset ${sessionsToUpdate.length} session(s) to zero`, {
      description: "Lead and Support staff counts set to 0"
    });
  };

  const updateSettings = (updates: Partial<BulkStaffingSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
    setPreviewCount(null);
    setLastUpdateCount(null);
  };

  const updateFilters = (filterUpdates: Partial<BulkStaffingSettings['filters']>) => {
    setSettings(prev => ({
      ...prev,
      filters: { ...prev.filters, ...filterUpdates }
    }));
    setPreviewCount(null);
    setLastUpdateCount(null);
  };

  const toggleWeekFilter = (week: number) => {
    const newWeeks = settings.filters.weeks.includes(week)
      ? settings.filters.weeks.filter(w => w !== week)
      : [...settings.filters.weeks, week].sort((a, b) => a - b);
    updateFilters({ weeks: newWeeks });
  };

  const toggleDayFilter = (day: string) => {
    const newDays = settings.filters.days.includes(day)
      ? settings.filters.days.filter(d => d !== day)
      : [...settings.filters.days, day];
    updateFilters({ days: newDays });
  };

  const toggleModuleFilter = (module: string) => {
    const newModules = settings.filters.modules.includes(module)
      ? settings.filters.modules.filter(m => m !== module)
      : [...settings.filters.modules, module];
    updateFilters({ modules: newModules });
  };

  const NumberStepper = ({ 
    value, 
    onChange, 
    min = 0, 
    label 
  }: { 
    value: number; 
    onChange: (value: number) => void; 
    min?: number; 
    label: string;
  }) => (
    <div className="flex items-center gap-2">
      <Label className="text-sm font-medium min-w-[60px]">{label}</Label>
      <div className="flex items-center border rounded-md">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 hover:bg-muted"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(Math.max(min, parseInt(e.target.value) || min))}
          className="w-16 h-8 text-center border-0 focus:ring-0"
          min={min}
        />
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 hover:bg-muted"
          onClick={() => onChange(value + 1)}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );

  if (sessions.length === 0) {
    return null; // Don't show if no sessions exist
  }

  const matchingSessions = getMatchingSessions();
  const lockedSessions = getLockedSessions();
  const sessionsToUpdate = getSessionsToUpdate();

  return (
    <div className="space-y-6">
      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Bulk staffing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Scope Selection */}
          <div className="space-y-3">
            <RadioGroup
              value={settings.scope}
              onValueChange={(value: 'activity' | 'session' | 'module') => {
                updateSettings({ 
                  scope: value, 
                  selectedValue: '' // Reset selection when scope changes
                });
              }}
              className="flex gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="activity" id="activity" />
                <Label htmlFor="activity" className="cursor-pointer">By activity</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="session" id="session" />
                <Label htmlFor="session" className="cursor-pointer">By session name</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="module" id="module" />
                <Label htmlFor="module" className="cursor-pointer">By module</Label>
              </div>
            </RadioGroup>
            <p className="text-sm text-muted-foreground">
              Choose what you want to update in bulk.
            </p>
          </div>

          {/* Controls Row */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Dynamic Dropdown */}
            <div className="min-w-[200px]">
              <Select
                value={settings.selectedValue}
                onValueChange={(value) => updateSettings({ selectedValue: value })}
              >
                <SelectTrigger className="bg-white dark:bg-gray-800">
                  <SelectValue placeholder={getPlaceholderText()} />
                </SelectTrigger>
                <SelectContent>
                  {getDropdownOptions().map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Lead Count */}
            <NumberStepper
              value={settings.leadCount}
              onChange={(value) => updateSettings({ leadCount: value })}
              label="Lead"
            />

            {/* Support Count */}
            <NumberStepper
              value={settings.supportCount}
              onChange={(value) => updateSettings({ supportCount: value })}
              label="Support"
            />

            {/* Respect Overrides */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="respectOverrides"
                checked={settings.respectOverrides}
                onCheckedChange={(checked) => updateSettings({ respectOverrides: Boolean(checked) })}
              />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Label htmlFor="respectOverrides" className="cursor-pointer text-sm">
                      Respect overrides
                    </Label>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Locked sessions won't change.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          {/* Optional Filters */}
          <Collapsible open={isFiltersExpanded} onOpenChange={setIsFiltersExpanded}>
            <CollapsibleTrigger asChild>
              <Button 
                variant="link" 
                className="p-0 h-auto text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                <Filter className="h-4 w-4 mr-1" />
                Show filters
                {isFiltersExpanded ? (
                  <ChevronUp className="h-4 w-4 ml-1" />
                ) : (
                  <ChevronDown className="h-4 w-4 ml-1" />
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-4 border-t border-blue-200 dark:border-blue-800">
              {/* Weeks Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Weeks</Label>
                <div className="flex flex-wrap gap-2">
                  {uniqueWeeks.map((week) => (
                    <Badge
                      key={week}
                      variant={settings.filters.weeks.includes(week) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/80"
                      onClick={() => toggleWeekFilter(week)}
                    >
                      {week}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Days Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Day of week</Label>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((day) => (
                    <Badge
                      key={day}
                      variant={settings.filters.days.includes(day) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/80"
                      onClick={() => toggleDayFilter(day)}
                    >
                      {day.slice(0, 3)}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Time Range */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Start time</Label>
                  <Input
                    type="time"
                    value={settings.filters.startTime}
                    onChange={(e) => updateFilters({ startTime: e.target.value })}
                    className="bg-white dark:bg-gray-800"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">End time</Label>
                  <Input
                    type="time"
                    value={settings.filters.endTime}
                    onChange={(e) => updateFilters({ endTime: e.target.value })}
                    className="bg-white dark:bg-gray-800"
                  />
                </div>
              </div>

              {/* Modules Filter (only if scope is not module) */}
              {settings.scope !== 'module' && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Modules</Label>
                  <div className="flex flex-wrap gap-2">
                    {uniqueModules.map((module) => (
                      <Badge
                        key={module}
                        variant={settings.filters.modules.includes(module) ? "default" : "outline"}
                        className="cursor-pointer hover:bg-primary/80"
                        onClick={() => toggleModuleFilter(module)}
                      >
                        {module}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Actions Row */}
          <div className="flex items-center justify-between pt-4 border-t border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handlePreview}
                disabled={!settings.selectedValue}
                className="flex items-center gap-2"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                onClick={handleApplyToAll}
                disabled={!settings.selectedValue}
                className="flex items-center gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Apply to all
              </Button>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="destructive"
                      onClick={handleResetToZero}
                      disabled={!settings.selectedValue}
                      className="flex items-center gap-2"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset to 0
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Set Lead and Support to 0 for the selected scope and filters.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* Feedback Line */}
            <div className="text-sm text-muted-foreground">
              {previewCount !== null && (
                <span>Will update {previewCount} session(s).</span>
              )}
              {lastUpdateCount !== null && previewCount === null && (
                <span>Updated {lastUpdateCount} of {sessions.length} session(s).</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Session Preview */}
      {showSessionPreview && settings.selectedValue && (
        <Card className="border-gray-200 dark:border-gray-700">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <ListChecks className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                Selected Sessions Preview
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-sm">
                  {matchingSessions.length} total matches
                </Badge>
                <Badge variant="default" className="text-sm">
                  {sessionsToUpdate.length} will be updated
                </Badge>
                {lockedSessions.length > 0 && (
                  <Badge variant="secondary" className="text-sm">
                    <Lock className="h-3 w-3 mr-1" />
                    {lockedSessions.length} locked
                  </Badge>
                )}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Sessions that match your current selection and will be affected by bulk changes.
            </p>
          </CardHeader>
          <CardContent>
            {matchingSessions.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">No sessions match your selection</p>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your scope selection or filters
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {matchingSessions.map((session) => {
                  const willBeUpdated = sessionsToUpdate.some(s => s.id === session.id);
                  const activityColor = getActivityColor(session.activity);
                  
                  return (
                    <div
                      key={session.id}
                      className={`p-4 rounded-lg border transition-all duration-200 ${
                        willBeUpdated 
                          ? 'border-blue-200 bg-blue-50/50 dark:border-blue-700 dark:bg-blue-950/20' 
                          : 'border-gray-200 bg-gray-50/50 dark:border-gray-700 dark:bg-gray-900/20'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium text-gray-900 dark:text-gray-100">
                              {session.name}
                            </h4>
                            <Badge 
                              variant="outline" 
                              className={`text-xs capitalize ${activityColor}`}
                            >
                              <Activity className="h-3 w-3 mr-1" />
                              {session.activity}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <BookOpen className="h-3 w-3 mr-1" />
                              {session.module}
                            </Badge>
                            {session.isLocked && (
                              <Badge variant="secondary" className="text-xs">
                                <Lock className="h-3 w-3 mr-1" />
                                Locked
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{session.day}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{session.startTime} - {session.endTime}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span>Week {session.week}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-3 text-sm">
                            <div className={`flex items-center gap-1 px-2 py-1 rounded ${
                              willBeUpdated ? 'bg-blue-100 dark:bg-blue-900/40' : 'bg-gray-100 dark:bg-gray-800'
                            }`}>
                              <Users className="h-4 w-4" />
                              <span className="font-medium">
                                {session.leadStaff}L / {session.supportStaff}S
                              </span>
                            </div>
                            {willBeUpdated && (
                              <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                                <span>→</span>
                                <span className="font-medium">
                                  {settings.leadCount}L / {settings.supportCount}S
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {willBeUpdated ? (
                            <Badge variant="default" className="text-xs">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Will update
                            </Badge>
                          ) : session.isLocked ? (
                            <Badge variant="secondary" className="text-xs">
                              <Lock className="h-3 w-3 mr-1" />
                              Locked - Skip
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              No change
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Summary */}
            {matchingSessions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {matchingSessions.length}
                    </div>
                    <div className="text-muted-foreground">Total matches</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-blue-600 dark:text-blue-400">
                      {sessionsToUpdate.length}
                    </div>
                    <div className="text-muted-foreground">Will update</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-gray-600 dark:text-gray-400">
                      {lockedSessions.length}
                    </div>
                    <div className="text-muted-foreground">Locked/Skipped</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}