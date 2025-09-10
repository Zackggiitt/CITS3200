import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Switch } from './ui/switch';
import { Checkbox } from './ui/checkbox';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';
import {
  Edit,
  Clock,
  Calendar,
  MapPin,
  Users,
  ChevronRight,
  ChevronLeft,
  X,
  Info,
  AlertCircle,
  CheckCircle,
  Settings,
  Timer,
  User,
  Building,
  Repeat,
  CalendarDays
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface EditSessionProps {
  isOpen: boolean;
  onClose: () => void;
  session?: SessionData;
  onSave: (sessionData: SessionData) => void;
}

interface SessionData {
  id: string;
  name: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  duration: number;
  venue: string;
  venueId: string;
  sessionType: 'lab' | 'tutorial' | 'workshop' | 'lecture';
  capacity: number;
  leadFacilitatorRequired: boolean;
  supportFacilitatorsAllowed: boolean;
  supportFacilitatorsCount: number;
  recurrence: {
    type: 'weekly' | 'biweekly' | 'monthly' | 'custom';
    weeks: number[];
    exceptions: string[];
  };
  requirements: {
    minExperience: 'any' | 'junior' | 'senior';
    specialSkills: string[];
    equipmentNeeded: string[];
  };
  notes: string;
  status: 'active' | 'draft' | 'cancelled';
}

const defaultSession: SessionData = {
  id: '',
  name: 'New Session',
  dayOfWeek: 'Wednesday',
  startTime: '09:00',
  endTime: '15:00',
  duration: 6,
  venue: '',
  venueId: '',
  sessionType: 'lab',
  capacity: 24,
  leadFacilitatorRequired: true,
  supportFacilitatorsAllowed: false,
  supportFacilitatorsCount: 0,
  recurrence: {
    type: 'weekly',
    weeks: [],
    exceptions: []
  },
  requirements: {
    minExperience: 'any',
    specialSkills: [],
    equipmentNeeded: []
  },
  notes: '',
  status: 'draft'
};

export function EditSession({ isOpen, onClose, session, onSave }: EditSessionProps) {
  const [sessionData, setSessionData] = useState<SessionData>(session || defaultSession);
  const [currentStep, setCurrentStep] = useState(0);
  
  const steps = [
    'Basic Information',
    'Session Type & Timing', 
    'Staffing Requirements',
    'Recurrence Pattern',
    'Review & Actions'
  ];

  // Reset form when opening/closing
  useEffect(() => {
    if (isOpen) {
      setSessionData(session || defaultSession);
      setCurrentStep(0);
    }
  }, [isOpen, session]);

  const calculateDuration = (start: string, end: string) => {
    const startTime = new Date(`2000-01-01T${start}:00`);
    const endTime = new Date(`2000-01-01T${end}:00`);
    const diffMs = endTime.getTime() - startTime.getTime();
    return Math.round(diffMs / (1000 * 60 * 60 * 10)) / 10; // Round to 0.5 hour precision
  };

  const updateSessionData = (field: keyof SessionData, value: any) => {
    setSessionData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Auto-calculate duration when times change
      if (field === 'startTime' || field === 'endTime') {
        updated.duration = calculateDuration(updated.startTime, updated.endTime);
      }
      
      return updated;
    });
  };

  const updateRequirements = (field: keyof SessionData['requirements'], value: any) => {
    setSessionData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        [field]: value
      }
    }));
  };

  const updateRecurrence = (field: keyof SessionData['recurrence'], value: any) => {
    setSessionData(prev => ({
      ...prev,
      recurrence: {
        ...prev.recurrence,
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    // Validate required fields
    if (!sessionData.name.trim()) {
      toast.error('Session name is required');
      return;
    }
    
    if (!sessionData.venue) {
      toast.error('Venue selection is required');
      return;
    }

    onSave(sessionData);
    toast.success('Session saved successfully');
    onClose();
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepIndicator = () => (
    <div className="px-4 py-2 border-b bg-muted/20">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium">Step {currentStep + 1}/{steps.length}</span>
        <span className="text-xs text-muted-foreground">{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
      </div>
      <div className="flex items-center gap-2 mb-1">
        <Progress value={((currentStep + 1) / steps.length) * 100} className="flex-1 h-1" />
      </div>
      <h3 className="text-xs font-medium text-foreground">{steps[currentStep]}</h3>
    </div>
  );

  const renderSessionOverview = () => (
    <Card className="mb-3 bg-blue-50/30 border-blue-200">
      <CardHeader className="pb-2 pt-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          Session Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-1">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Name:</span>
            <span className="font-medium truncate ml-2">{sessionData.name || 'Untitled Session'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Day:</span>
            <span className="font-medium">{sessionData.dayOfWeek}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Time:</span>
            <span className="font-medium">{sessionData.startTime}–{sessionData.endTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Duration:</span>
            <span className="font-medium">{sessionData.duration}h</span>
          </div>
          {sessionData.venue && (
            <div className="col-span-2 flex justify-between">
              <span className="text-muted-foreground">Venue:</span>
              <span className="font-medium truncate ml-2">{sessionData.venue}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const renderBasicInformation = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Edit className="h-4 w-4" />
        <h3 className="font-medium">Basic Information</h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="session-name" className="text-xs">Session Name *</Label>
          <Input
            id="session-name"
            value={sessionData.name}
            onChange={(e) => updateSessionData('name', e.target.value)}
            placeholder="e.g., Engineering Lab A"
            className="h-8 text-sm"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="venue" className="text-xs">Venue *</Label>
          <Select value={sessionData.venue} onValueChange={(value) => updateSessionData('venue', value)}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="Select venue" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="engineering-lab-a">Engineering Lab A</SelectItem>
              <SelectItem value="computer-lab-1">Computer Lab 1</SelectItem>
              <SelectItem value="maker-space">Maker Space</SelectItem>
              <SelectItem value="workshop-room">Workshop Room</SelectItem>
              <SelectItem value="lecture-theatre">Lecture Theatre</SelectItem>
              <SelectItem value="seminar-room-1">Seminar Room 1</SelectItem>
              <SelectItem value="chemistry-lab">Chemistry Lab</SelectItem>
              <SelectItem value="physics-lab">Physics Lab</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="notes" className="text-xs">Additional Notes</Label>
          <Textarea
            id="notes"
            value={sessionData.notes}
            onChange={(e) => updateSessionData('notes', e.target.value)}
            placeholder="Special instructions or requirements..."
            rows={3}
            className="text-sm resize-none"
          />
        </div>
      </div>
    </div>
  );

  const renderSessionTypeTiming = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4" />
        <h3 className="font-medium">Session Type & Timing</h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <Label className="text-xs">Session Type</Label>
          <RadioGroup 
            value={sessionData.sessionType} 
            onValueChange={(value) => updateSessionData('sessionType', value)}
            className="grid grid-cols-2 gap-2"
          >
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="lab" id="lab" className="w-3 h-3" />
              <Label htmlFor="lab" className="cursor-pointer flex-1">
                <div className="font-medium">Lab</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="tutorial" id="tutorial" className="w-3 h-3" />
              <Label htmlFor="tutorial" className="cursor-pointer flex-1">
                <div className="font-medium">Tutorial</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="workshop" id="workshop" className="w-3 h-3" />
              <Label htmlFor="workshop" className="cursor-pointer flex-1">
                <div className="font-medium">Workshop</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="lecture" id="lecture" className="w-3 h-3" />
              <Label htmlFor="lecture" className="cursor-pointer flex-1">
                <div className="font-medium">Lecture</div>
              </Label>
            </div>
          </RadioGroup>
        </div>

        <Separator className="my-2" />

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="day" className="text-xs">Day of Week</Label>
            <Select value={sessionData.dayOfWeek} onValueChange={(value) => updateSessionData('dayOfWeek', value)}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Monday">Monday</SelectItem>
                <SelectItem value="Tuesday">Tuesday</SelectItem>
                <SelectItem value="Wednesday">Wednesday</SelectItem>
                <SelectItem value="Thursday">Thursday</SelectItem>
                <SelectItem value="Friday">Friday</SelectItem>
                <SelectItem value="Saturday">Saturday</SelectItem>
                <SelectItem value="Sunday">Sunday</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="capacity" className="text-xs">Capacity</Label>
            <Input
              id="capacity"
              type="number"
              value={sessionData.capacity}
              onChange={(e) => updateSessionData('capacity', parseInt(e.target.value) || 0)}
              min="1"
              max="200"
              className="h-8 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="start-time" className="text-xs">Start Time</Label>
            <Input
              id="start-time"
              type="time"
              value={sessionData.startTime}
              onChange={(e) => updateSessionData('startTime', e.target.value)}
              className="h-8 text-sm"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="end-time" className="text-xs">End Time</Label>
            <Input
              id="end-time"
              type="time"
              value={sessionData.endTime}
              onChange={(e) => updateSessionData('endTime', e.target.value)}
              className="h-8 text-sm"
            />
          </div>
        </div>

        <div className="bg-muted/20 p-2 rounded text-xs">
          <div className="flex items-center gap-2">
            <Timer className="h-3 w-3" />
            <span>Duration: <strong>{sessionData.duration}h</strong></span>
          </div>
          {sessionData.duration <= 0 && (
            <p className="text-destructive mt-1">⚠️ End time must be after start time</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderStaffing = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4" />
        <h3 className="font-medium">Staffing Requirements</h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 border rounded text-xs">
            <div className="flex-1">
              <Label className="font-medium">Lead facilitator required</Label>
            </div>
            <Switch
              checked={sessionData.leadFacilitatorRequired}
              onCheckedChange={(checked) => updateSessionData('leadFacilitatorRequired', checked)}
            />
          </div>

          <div className="flex items-center justify-between p-2 border rounded text-xs">
            <div className="flex-1">
              <Label className="font-medium">Support facilitators allowed</Label>
            </div>
            <Switch
              checked={sessionData.supportFacilitatorsAllowed}
              onCheckedChange={(checked) => updateSessionData('supportFacilitatorsAllowed', checked)}
            />
          </div>

          {sessionData.supportFacilitatorsAllowed && (
            <div className="ml-3 p-2 bg-muted/20 rounded border-l-2 border-primary">
              <div className="space-y-1">
                <Label htmlFor="support-count" className="text-xs">Number of support facilitators</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="support-count"
                    type="number"
                    value={sessionData.supportFacilitatorsCount}
                    onChange={(e) => updateSessionData('supportFacilitatorsCount', parseInt(e.target.value) || 0)}
                    min="0"
                    max="5"
                    className="w-16 h-6 text-xs"
                  />
                  <span className="text-xs text-muted-foreground">(0-5)</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <Separator className="my-2" />

        <div className="space-y-2">
          <Label className="text-xs">Minimum Experience Level</Label>
          <RadioGroup 
            value={sessionData.requirements.minExperience} 
            onValueChange={(value) => updateRequirements('minExperience', value)}
            className="space-y-1"
          >
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="any" id="any" className="w-3 h-3" />
              <Label htmlFor="any" className="cursor-pointer flex-1 font-medium">Any level</Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="junior" id="junior" className="w-3 h-3" />
              <Label htmlFor="junior" className="cursor-pointer flex-1 font-medium">Junior+</Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="senior" id="senior" className="w-3 h-3" />
              <Label htmlFor="senior" className="cursor-pointer flex-1 font-medium">Senior only</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Special Skills & Equipment</Label>
          <Textarea
            placeholder="CAD software, electronics, 3D printing..."
            value={sessionData.requirements.specialSkills.join(', ')}
            onChange={(e) => updateRequirements('specialSkills', e.target.value.split(', ').filter(s => s.trim()))}
            rows={2}
            className="text-xs resize-none"
          />
        </div>
      </div>
    </div>
  );

  const renderRecurrence = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Repeat className="h-4 w-4" />
        <h3 className="font-medium">Recurrence Pattern</h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <Label className="text-xs">How often should this session repeat?</Label>
          <RadioGroup 
            value={sessionData.recurrence.type} 
            onValueChange={(value) => updateRecurrence('type', value)}
            className="grid grid-cols-2 gap-2"
          >
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="weekly" id="weekly" className="w-3 h-3" />
              <Label htmlFor="weekly" className="cursor-pointer flex-1">
                <div className="font-medium">Weekly</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="biweekly" id="biweekly" className="w-3 h-3" />
              <Label htmlFor="biweekly" className="cursor-pointer flex-1">
                <div className="font-medium">Bi-weekly</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="monthly" id="monthly" className="w-3 h-3" />
              <Label htmlFor="monthly" className="cursor-pointer flex-1">
                <div className="font-medium">Monthly</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="custom" id="custom" className="w-3 h-3" />
              <Label htmlFor="custom" className="cursor-pointer flex-1">
                <div className="font-medium">Custom</div>
              </Label>
            </div>
          </RadioGroup>
        </div>

        {sessionData.recurrence.type === 'custom' && (
          <div className="space-y-2 p-2 border rounded bg-muted/20">
            <Label className="text-xs">Select Weeks</Label>
            <div className="grid grid-cols-6 gap-1">
              {Array.from({ length: 12 }, (_, i) => i + 1).map(week => (
                <div key={week} className="flex items-center space-x-1">
                  <Checkbox
                    id={`week-${week}`}
                    checked={sessionData.recurrence.weeks.includes(week)}
                    onCheckedChange={(checked) => {
                      const weeks = checked 
                        ? [...sessionData.recurrence.weeks, week]
                        : sessionData.recurrence.weeks.filter(w => w !== week);
                      updateRecurrence('weeks', weeks.sort((a, b) => a - b));
                    }}
                    className="w-3 h-3"
                  />
                  <Label htmlFor={`week-${week}`} className="text-xs cursor-pointer">
                    {week}
                  </Label>
                </div>
              ))}
            </div>
            {sessionData.recurrence.weeks.length > 0 && (
              <p className="text-xs text-blue-600">
                {sessionData.recurrence.weeks.length} week{sessionData.recurrence.weeks.length !== 1 ? 's' : ''} selected
              </p>
            )}
          </div>
        )}

        <div className="bg-blue-50/50 p-2 rounded border border-blue-200">
          <div className="flex items-start gap-2">
            <Info className="h-3 w-3 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-blue-700">
                Sessions will repeat {sessionData.recurrence.type} on {sessionData.dayOfWeek}s
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderActions = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Settings className="h-4 w-4" />
        <h3 className="font-medium">Review & Actions</h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <Label className="text-xs">Session Status</Label>
          <RadioGroup 
            value={sessionData.status} 
            onValueChange={(value) => updateSessionData('status', value)}
            className="grid grid-cols-3 gap-2"
          >
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="active" id="active" className="w-3 h-3" />
              <Label htmlFor="active" className="cursor-pointer flex-1 font-medium text-green-700">Active</Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="draft" id="draft" className="w-3 h-3" />
              <Label htmlFor="draft" className="cursor-pointer flex-1 font-medium text-yellow-700">Draft</Label>
            </div>
            <div className="flex items-center space-x-2 p-2 border rounded text-xs">
              <RadioGroupItem value="cancelled" id="cancelled" className="w-3 h-3" />
              <Label htmlFor="cancelled" className="cursor-pointer flex-1 font-medium text-red-700">Cancelled</Label>
            </div>
          </RadioGroup>
        </div>

        <Separator className="my-2" />

        <div className="space-y-2">
          <h4 className="text-sm font-medium">Session Summary</h4>
          <div className="bg-muted/20 p-3 rounded border text-xs">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="font-medium truncate ml-1">{sessionData.name || 'Untitled'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-medium capitalize">{sessionData.sessionType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Schedule:</span>
                  <span className="font-medium">{sessionData.dayOfWeek} {sessionData.startTime}–{sessionData.endTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="font-medium">{sessionData.duration}h</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Venue:</span>
                  <span className="font-medium truncate ml-1">{sessionData.venue || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Capacity:</span>
                  <span className="font-medium">{sessionData.capacity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Recurrence:</span>
                  <span className="font-medium capitalize">{sessionData.recurrence.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge 
                    variant={sessionData.status === 'active' ? 'default' : sessionData.status === 'draft' ? 'secondary' : 'destructive'} 
                    className="ml-1 text-xs px-1 py-0"
                  >
                    {sessionData.status}
                  </Badge>
                </div>
              </div>
            </div>
            
            <Separator className="my-2" />
            <div className="space-y-1">
              <h5 className="font-medium text-xs">Staffing</h5>
              <div className="text-xs space-y-0.5">
                {sessionData.leadFacilitatorRequired && (
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-2 w-2 text-green-600" />
                    <span>Lead facilitator required</span>
                  </div>
                )}
                {sessionData.supportFacilitatorsAllowed && (
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-2 w-2 text-green-600" />
                    <span>{sessionData.supportFacilitatorsCount} support facilitator{sessionData.supportFacilitatorsCount !== 1 ? 's' : ''}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <User className="h-2 w-2 text-blue-600" />
                  <span>Min level: {sessionData.requirements.minExperience === 'any' ? 'Any' : sessionData.requirements.minExperience}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderBasicInformation();
      case 1:
        return renderSessionTypeTiming();
      case 2:
        return renderStaffing();
      case 3:
        return renderRecurrence();
      case 4:
        return renderActions();
      default:
        return renderBasicInformation();
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-4xl w-full overflow-hidden">
        {/* Header - Fixed */}
        <SheetHeader className="border-b pb-2 pt-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Edit className="h-4 w-4" />
              <SheetTitle className="text-base">Edit Session</SheetTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-xs text-muted-foreground">
            {sessionData.dayOfWeek} • {sessionData.startTime}–{sessionData.endTime}
          </div>
        </SheetHeader>

        {/* Step Indicator - Fixed */}
        {renderStepIndicator()}

        {/* Content Area - Scrollable with native scrolling */}
        <div 
          className="flex-1 overflow-y-auto p-3 max-h-[calc(100vh-200px)]"
          style={{ scrollbarWidth: 'thin' }}
        >
          <div className="pb-4">
            {renderSessionOverview()}
            {renderCurrentStep()}
          </div>
        </div>

        {/* Footer - Fixed */}
        <div className="border-t px-3 py-2 bg-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Step {currentStep + 1}/{steps.length}
              </span>
              <span className="text-xs font-medium truncate">
                {steps[currentStep]}
              </span>
            </div>
            <div className="flex gap-2">
              {currentStep > 0 && (
                <Button variant="outline" size="sm" onClick={handlePrevious}>
                  <ChevronLeft className="h-3 w-3 mr-1" />
                  Back
                </Button>
              )}
              {currentStep < steps.length - 1 ? (
                <Button size="sm" onClick={handleNext}>
                  Next
                  <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              ) : (
                <Button size="sm" onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Save
                </Button>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}