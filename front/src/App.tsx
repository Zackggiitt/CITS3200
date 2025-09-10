import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { EmployeeManagement } from "./components/EmployeeManagement";
import { TeamManagement } from "./components/TeamManagement";
import { ScheduleView } from "./components/ScheduleView";
import { SessionListView } from "./components/SessionListView";
import { AdminDashboard } from "./components/AdminDashboard";
import { EmployeeDashboard } from "./components/EmployeeDashboard";
import { UnitCoordinatorDashboard } from "./components/UnitCoordinatorDashboard";
import { EmployeeScheduleView } from "./components/EmployeeScheduleView";
import { EmployeeNotifications } from "./components/EmployeeNotifications";
import { EmployeeAvailability } from "./components/EmployeeAvailability";
import { ShiftSwapRequests } from "./components/ShiftSwapRequests";
import { FacilitatorShiftSwaps } from "./components/FacilitatorShiftSwaps";
import { StaffingRequirements } from "./components/StaffingRequirements";
import { Login } from "./components/Login";
import { Register } from "./components/Register";
import { CreateUnitWizard } from "./components/CreateUnitWizard";
import { EditSessionDemo } from "./components/EditSessionDemo";
import { APITestComponent } from "./components/APITestComponent";
import {
  Users,
  Calendar,
  BarChart3,
  LogOut,
  User,
  ArrowRightLeft,
  Bell,
  Building2,
  CheckSquare,
  Plus,
  ChevronDown,
  Settings,
  Grid3X3,
  List,
  CalendarDays,
  BookOpen,
  Clock,
  ArrowLeft,
  Save,
  X,
  Upload,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  PlayCircle,
} from "lucide-react";
import { toast } from "sonner";

interface UserInfo {
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  staffNumber?: string;
  role: "admin" | "unit_coordinator" | "facilitator";
}

type UnitStatus = "upcoming" | "active" | "completed";

interface Unit {
  id: string;
  code: string;
  name: string;
  semester: string;
  status: UnitStatus;
  pendingApprovals: number;
  facilitatorsImported: boolean;
  venuesSetup: boolean;
  description?: string;
  startDate?: string;
  endDate?: string;
  sessions?: any[];
  createdAt?: string; // Add creation timestamp for sorting
}

// Helper function to determine unit status based on dates
const calculateUnitStatus = (startDate?: string, endDate?: string): UnitStatus => {
  if (!startDate || !endDate) return "upcoming";
  
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Set time to start of day for accurate comparison
  now.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  
  if (now > end) {
    return "completed";
  } else if (now >= start) {
    return "active";
  } else {
    return "upcoming";
  }
};

// Helper function to get status badge styling
const getStatusBadgeProps = (status: UnitStatus) => {
  switch (status) {
    case "completed":
      return {
        variant: "secondary" as const,
        className: "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800",
        icon: CheckCircle
      };
    case "active":
      return {
        variant: "default" as const,
        className: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800",
        icon: PlayCircle
      };
    case "upcoming":
      return {
        variant: "outline" as const,
        className: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800",
        icon: AlertCircle
      };
  }
};

// Helper function to get status display name
const getStatusDisplayName = (status: UnitStatus): string => {
  switch (status) {
    case "completed":
      return "Completed";
    case "active":
      return "Active";
    case "upcoming":
      return "Upcoming";
  }
};

// Profile Page Component
const ProfilePage = ({ 
  user, 
  isEditingProfile, 
  editProfileData, 
  onBackFromProfile, 
  onEditProfile, 
  onSaveProfile, 
  onCancelEdit, 
  onProfileInputChange, 
  onLogout,
  getRoleDisplayName,
  getRoleColor,
  units,
  pendingApprovals 
}: {
  user: UserInfo;
  isEditingProfile: boolean;
  editProfileData: Partial<UserInfo>;
  onBackFromProfile: () => void;
  onEditProfile: () => void;
  onSaveProfile: () => void;
  onCancelEdit: () => void;
  onProfileInputChange: (field: string, value: string) => void;
  onLogout: () => void;
  getRoleDisplayName: (role: string) => string;
  getRoleColor: (role: string) => string;
  units: Unit[];
  pendingApprovals: number;
}) => (
  <div className="space-y-6">
    {/* Profile Header */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBackFromProfile}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="destructive" size="sm" onClick={onLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
        <User className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">Profile</h1>
      </div>
    </div>

    <div className="space-y-6">
      {/* User Information Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Account Information</CardTitle>
            {isEditingProfile ? (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onCancelEdit}
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={onSaveProfile}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={onEditProfile}>
                <Settings className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="h-10 w-10 text-primary" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-sm font-medium text-muted-foreground">First Name</Label>
              {isEditingProfile ? (
                <Input
                  id="firstName"
                  value={editProfileData.firstName || ''}
                  onChange={(e) => onProfileInputChange('firstName', e.target.value)}
                  placeholder="Enter first name"
                />
              ) : (
                <p className="text-base">{user?.firstName || (user?.name ? user.name.split(' ')[0] : '') || 'Not provided'}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-sm font-medium text-muted-foreground">Last Name</Label>
              {isEditingProfile ? (
                <Input
                  id="lastName"
                  value={editProfileData.lastName || ''}
                  onChange={(e) => onProfileInputChange('lastName', e.target.value)}
                  placeholder="Enter last name"
                />
              ) : (
                <p className="text-base">{user?.lastName || (user?.name ? user.name.split(' ').slice(1).join(' ') : '') || 'Not provided'}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-muted-foreground">Email</Label>
              {isEditingProfile ? (
                <Input
                  id="email"
                  type="email"
                  value={editProfileData.email || ''}
                  onChange={(e) => onProfileInputChange('email', e.target.value)}
                  placeholder="Enter email address"
                />
              ) : (
                <p className="text-base">{user?.email || (user?.name ? `${user.name.toLowerCase().replace(/\s+/g, '.')}@university.edu` : 'Not provided')}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-sm font-medium text-muted-foreground">Phone Number</Label>
              {isEditingProfile ? (
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={editProfileData.phoneNumber || ''}
                  onChange={(e) => onProfileInputChange('phoneNumber', e.target.value)}
                  placeholder="Enter phone number"
                />
              ) : (
                <p className="text-base">{user?.phoneNumber || 'Not provided'}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="staffNumber" className="text-sm font-medium text-muted-foreground">Staff Number</Label>
              {isEditingProfile ? (
                <Input
                  id="staffNumber"
                  value={editProfileData.staffNumber || ''}
                  onChange={(e) => onProfileInputChange('staffNumber', e.target.value)}
                  placeholder="Enter staff number"
                />
              ) : (
                <p className="text-base">{user?.staffNumber || 'Not provided'}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Role</label>
              <div>
                <span className={`text-sm px-3 py-1 rounded-full ${getRoleColor(user?.role || 'facilitator')}`}>
                  {getRoleDisplayName(user?.role || 'facilitator')}
                </span>
                {isEditingProfile && (
                  <p className="text-xs text-muted-foreground mt-1">Role cannot be changed</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Role-specific Information */}
      {user?.role === "unit_coordinator" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Unit Coordinator Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Units Managed</label>
                <p className="text-base">{units.length} unit{units.length !== 1 ? 's' : ''}</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Pending Approvals</label>
                <p className="text-base">{pendingApprovals} approval{pendingApprovals !== 1 ? 's' : ''}</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Total Sessions</label>
                <p className="text-base">
                  {units.reduce((sum, unit) => sum + (unit.sessions?.length || 0), 0)} session{units.reduce((sum, unit) => sum + (unit.sessions?.length || 0), 0) !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {user?.role === "facilitator" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Facilitator Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Units Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-foreground">Current Units</h3>
                <Badge variant="outline" className="text-xs">
                  {units.filter(unit => unit.status === "active" || unit.status === "upcoming").length} active
                </Badge>
              </div>
              
              <div className="space-y-3">
                {units.filter(unit => unit.status === "active" || unit.status === "upcoming").length === 0 ? (
                  <div className="text-center py-6 bg-muted/30 rounded-lg">
                    <CalendarDays className="h-8 w-8 mx-auto text-muted-foreground opacity-50 mb-2" />
                    <p className="text-muted-foreground text-sm">No current units assigned</p>
                  </div>
                ) : (
                  units.filter(unit => unit.status === "active" || unit.status === "upcoming").map(unit => {
                    // Calculate facilitator's sessions and hours for this unit
                    const facilitatorSessions = unit.sessions?.filter((_, index) => (index % 3 !== 0)) || []; // Simulate 60% assignment
                    const totalSessionHours = facilitatorSessions.reduce((sum, session) => {
                      const timeRange = session.time.split('-');
                      const startTime = timeRange[0];
                      const endTime = timeRange[1];
                      const start = parseInt(startTime.split(':')[0]);
                      const end = parseInt(endTime.split(':')[0]);
                      return sum + (end - start);
                    }, 0);
                    
                    // Calculate weeks remaining based on unit dates
                    const now = new Date();
                    const unitEnd = unit.endDate ? new Date(unit.endDate) : new Date();
                    const weeksRemaining = Math.max(0, Math.ceil((unitEnd.getTime() - now.getTime()) / (7 * 24 * 60 * 60 * 1000)));
                    const hoursRemaining = weeksRemaining * totalSessionHours;
                    const hoursWorked = Math.max(0, totalSessionHours * 2); // Simulate 2 weeks already worked
                    
                    return (
                      <div key={unit.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{unit.code}</h4>
                            <Badge variant={unit.status === "active" ? "default" : "secondary"} className="text-xs">
                              {unit.status === "active" ? "Active" : "Starting Soon"}
                            </Badge>
                          </div>
                          <span className="text-sm text-muted-foreground">{unit.semester}</span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground">{unit.name}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <span className="text-muted-foreground">Sessions:</span>
                            <div className="font-medium">{facilitatorSessions.length}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Hours Worked:</span>
                            <div className="font-medium text-green-600">{hoursWorked}h</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Hours Remaining:</span>
                            <div className="font-medium text-blue-600">{hoursRemaining}h</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Weekly Load:</span>
                            <div className="font-medium">{totalSessionHours}h/week</div>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <span className="text-xs text-muted-foreground">Your Sessions:</span>
                          <div className="flex flex-wrap gap-1">
                            {facilitatorSessions.slice(0, 3).map((session, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {session.day} {session.time}
                              </Badge>
                            ))}
                            {facilitatorSessions.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{facilitatorSessions.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {unit.startDate && unit.endDate && (
                          <div className="text-xs text-muted-foreground">
                            📅 {new Date(unit.startDate).toLocaleDateString()} - {new Date(unit.endDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Past Units Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-foreground">Past Units</h3>
                <Badge variant="outline" className="text-xs">
                  {units.filter(unit => unit.status === "completed").length} completed
                </Badge>
              </div>
              
              <div className="space-y-3">
                {units.filter(unit => unit.status === "completed").length === 0 ? (
                  <div className="text-center py-6 bg-muted/30 rounded-lg">
                    <CheckCircle className="h-8 w-8 mx-auto text-muted-foreground opacity-50 mb-2" />
                    <p className="text-muted-foreground text-sm">No completed units yet</p>
                  </div>
                ) : (
                  units.filter(unit => unit.status === "completed").map(unit => {
                    // Calculate facilitator's completed sessions and total hours
                    const facilitatorSessions = unit.sessions?.filter((_, index) => (index % 3 !== 0)) || []; // Simulate 60% assignment
                    const totalHours = facilitatorSessions.reduce((sum, session) => {
                      const timeRange = session.time.split('-');
                      const startTime = timeRange[0];
                      const endTime = timeRange[1];
                      const start = parseInt(startTime.split(':')[0]);
                      const end = parseInt(endTime.split(':')[0]);
                      return sum + (end - start);
                    }, 0);
                    
                    // Simulate total hours worked over the unit duration
                    const unitDurationWeeks = 4; // Simulate 4-week units
                    const totalHoursWorked = totalHours * unitDurationWeeks;
                    
                    return (
                      <div key={unit.id} className="border rounded-lg p-4 space-y-3 bg-green-50/50 dark:bg-green-900/10">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{unit.code}</h4>
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Completed
                            </Badge>
                          </div>
                          <span className="text-sm text-muted-foreground">{unit.semester}</span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground">{unit.name}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                          <div>
                            <span className="text-muted-foreground">Sessions Completed:</span>
                            <div className="font-medium text-green-600">{facilitatorSessions.length}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Total Hours:</span>
                            <div className="font-medium text-blue-600">{totalHoursWorked}h</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Average per Week:</span>
                            <div className="font-medium">{totalHours}h/week</div>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <span className="text-xs text-muted-foreground">Session Types:</span>
                          <div className="flex flex-wrap gap-1">
                            {facilitatorSessions.slice(0, 3).map((session, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {session.name}
                              </Badge>
                            ))}
                            {facilitatorSessions.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{facilitatorSessions.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {unit.startDate && unit.endDate && (
                          <div className="text-xs text-muted-foreground">
                            📅 Completed: {new Date(unit.startDate).toLocaleDateString()} - {new Date(unit.endDate).toLocaleDateString()}
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2 text-xs">
                          <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                            <CheckCircle className="h-3 w-3" />
                            <span>All sessions attended</span>
                          </div>
                          <span>•</span>
                          <span className="text-muted-foreground">Performance: Excellent</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Overall Summary */}
            <div className="border-t pt-4">
              <h3 className="font-medium text-foreground mb-3">Career Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="text-lg font-semibold text-blue-600">{units.length}</div>
                  <div className="text-muted-foreground">Total Units</div>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="text-lg font-semibold text-green-600">
                    {units.reduce((sum, unit) => sum + (unit.sessions?.filter((_, index) => index % 3 !== 0).length || 0), 0)}
                  </div>
                  <div className="text-muted-foreground">Sessions Facilitated</div>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="text-lg font-semibold text-purple-600">
                    {units.filter(unit => unit.status === "completed").length * 80 + 
                     units.filter(unit => unit.status !== "completed").length * 40}h
                  </div>
                  <div className="text-muted-foreground">Total Hours</div>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="text-lg font-semibold text-orange-600">3.2</div>
                  <div className="text-muted-foreground">Years Experience</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {user?.role === "admin" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Administrator Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">System Access</label>
                <p className="text-base">Full Administrative Access</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Last Login</label>
                <p className="text-base">Today, 9:15 AM</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Total Users</label>
                <p className="text-base">247 active users</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">System Health</label>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-base">All Systems Operational</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  </div>
);

export default function App() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedUnitId, setSelectedUnitId] = useState<
    string | null
  >(null);
  const [notificationFilter, setNotificationFilter] = useState<
    "unit" | "all"
  >("unit");
  const [isUnitsManagementOpen, setIsUnitsManagementOpen] =
    useState(false);
  const [isCreateUnitOpen, setIsCreateUnitOpen] =
    useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [isNotificationsDialogOpen, setIsNotificationsDialogOpen] = useState(false);
  const [showProfilePage, setShowProfilePage] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState<Partial<UserInfo>>({});

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [semesterFilter, setSemesterFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");

  // Enhanced sample units with more variety for filtering demo
  const [units, setUnits] = useState<Unit[]>([]);

  // Automatic status update effect
  useEffect(() => {
    const updateUnitStatuses = () => {
      setUnits(prevUnits => {
        const updatedUnits = prevUnits.map(unit => {
          // Always use the unit's actual startDate and endDate for status calculation
          const newStatus = calculateUnitStatus(unit.startDate, unit.endDate);
          if (newStatus !== unit.status) {
            // Show toast notification when status changes to completed
            if (newStatus === "completed" && unit.status !== "completed") {
              toast.success(`Unit ${unit.code} has been marked as completed!`, {
                description: `${unit.name} has reached its end date and is now complete.`,
              });
            }
            return { ...unit, status: newStatus };
          }
          return unit;
        });
        return updatedUnits;
      });
    };

    // Update statuses immediately
    updateUnitStatuses();

    // Set up interval to check for status changes every hour
    const interval = setInterval(updateUnitStatuses, 3600000); // 1 hour

    // Also check at midnight every day
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const msUntilMidnight = tomorrow.getTime() - now.getTime();

    const midnightTimeout = setTimeout(() => {
      updateUnitStatuses();
      
      // Set up daily interval after first midnight
      const dailyInterval = setInterval(updateUnitStatuses, 86400000); // 24 hours
      
      return () => clearInterval(dailyInterval);
    }, msUntilMidnight);

    return () => {
      clearInterval(interval);
      clearTimeout(midnightTimeout);
    };
  }, []);

  const pendingSessionSwaps =
    user?.role === "admin"
      ? 3
      : user?.role === "unit_coordinator"
        ? 1
        : 0;
  const unreadNotifications =
    user?.role === "facilitator"
      ? 3
      : user?.role === "unit_coordinator"
        ? 2
        : 1;

  // Calculate pending approvals based on selected unit or all units
  const pendingApprovals =
    user?.role === "unit_coordinator"
      ? selectedUnitId
        ? units.find((u) => u.id === selectedUnitId)
            ?.pendingApprovals || 0
        : units.reduce(
            (sum, unit) => sum + unit.pendingApprovals,
            0,
          )
      : 0;

  const selectedUnit = selectedUnitId
    ? units.find((u) => u.id === selectedUnitId)
    : null;

  // Extract unique semesters and years from units
  const availableSemesters = [...new Set(units.map(unit => {
    const semesterPart = unit.semester.split(',')[0].trim();
    return semesterPart;
  }))].sort();

  const availableYears = [...new Set(units.map(unit => {
    const yearPart = unit.semester.split(',')[1]?.trim();
    return yearPart;
  }))].filter(Boolean).sort();

  // Filter units based on search term, semester, and year
  const filteredUnits = units.filter(unit => {
    const matchesSearch = searchTerm === "" || 
      unit.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSemester = semesterFilter === "all" || 
      unit.semester.includes(semesterFilter);
    
    const matchesYear = yearFilter === "all" || 
      unit.semester.includes(yearFilter);
    
    return matchesSearch && matchesSemester && matchesYear;
  });

  // Sort filtered units by creation date (newest first), then by name
  const sortedUnits = [...filteredUnits].sort((a, b) => {
    const dateA = new Date(
      a.createdAt || "2024-01-01",
    ).getTime();
    const dateB = new Date(
      b.createdAt || "2024-01-01",
    ).getTime();
    if (dateB !== dateA) {
      return dateB - dateA; // Newest first
    }
    return a.code.localeCompare(b.code); // Then by code alphabetically
  });

  const handleLogin = (userInfo: UserInfo) => {
    setUser(userInfo);
    setActiveTab("dashboard");
    setShowRegister(false); // Reset to login view
    
    // Add comprehensive sample units for Unit Coordinators and Facilitators to demonstrate all features
    if ((userInfo.role === "unit_coordinator" || userInfo.role === "facilitator") && units.length === 0) {
      const sampleUnits: Unit[] = [
        {
          id: "demo-unit-1",
          code: "GENG2000",
          name: "Engineering Design Fundamentals",
          semester: "Semester 1, 2025",
          status: calculateUnitStatus("2025-07-07", "2025-07-31"),
          pendingApprovals: 3,
          facilitatorsImported: true,
          venuesSetup: true,
          description: "Comprehensive engineering design course with hands-on prototyping and CAD training",
          startDate: "2025-07-07",
          endDate: "2025-07-31",
          sessions: [
            { id: "1", name: "Design Fundamentals - Group A", day: "Monday", time: "10:00-12:00", venue: "Engineering Lab A" },
            { id: "2", name: "Design Fundamentals - Group B", day: "Monday", time: "14:00-16:00", venue: "Engineering Lab A" },
            { id: "3", name: "CAD Workshop - Advanced", day: "Wednesday", time: "14:00-16:00", venue: "Computer Lab 1" },
            { id: "4", name: "CAD Workshop - Beginner", day: "Thursday", time: "10:00-12:00", venue: "Computer Lab 2" },
            { id: "5", name: "Prototyping Lab - Group A", day: "Friday", time: "09:00-11:00", venue: "Maker Space" },
            { id: "6", name: "Prototyping Lab - Group B", day: "Friday", time: "14:00-16:00", venue: "Maker Space" }
          ],
          createdAt: new Date().toISOString()
        },
        {
          id: "demo-unit-2",
          code: "COMP2005",
          name: "Database Systems & Data Management",
          semester: "Semester 1, 2025",
          status: calculateUnitStatus("2025-08-04", "2025-08-29"),
          pendingApprovals: 1,
          facilitatorsImported: true,
          venuesSetup: true,
          description: "Comprehensive database course covering SQL, NoSQL, and modern data management",
          startDate: "2025-08-04",
          endDate: "2025-08-29",
          sessions: [
            { id: "7", name: "SQL Fundamentals - Group A", day: "Tuesday", time: "11:00-13:00", venue: "Computer Lab 2" },
            { id: "8", name: "SQL Fundamentals - Group B", day: "Tuesday", time: "14:00-16:00", venue: "Computer Lab 3" },
            { id: "9", name: "Database Design Workshop", day: "Thursday", time: "14:00-16:00", venue: "Computer Lab 2" }
          ],
          createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
        },
        {
          id: "demo-unit-3",
          code: "DATA3002",
          name: "Data Analytics & Visualization",
          semester: "Semester 2, 2025",
          status: calculateUnitStatus("2025-09-01", "2025-09-26"),
          pendingApprovals: 0,
          facilitatorsImported: true,
          venuesSetup: false,
          description: "Advanced statistical analysis and data visualization techniques",
          startDate: "2025-09-01",
          endDate: "2025-09-26",
          sessions: [
            { id: "10", name: "Statistics Review", day: "Monday", time: "09:00-11:00", venue: "Stats Lab" },
            { id: "11", name: "Python Analytics", day: "Wednesday", time: "13:00-15:00", venue: "Computer Lab 3" },
            { id: "12", name: "R Programming", day: "Friday", time: "10:00-12:00", venue: "Stats Lab" }
          ],
          createdAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
        }
      ];
      
      setUnits(sampleUnits);
      setSelectedUnitId(sampleUnits[0].id); // Auto-select the comprehensive GENG2000 unit
    } else if ((userInfo.role === "unit_coordinator" || userInfo.role === "facilitator") && units.length > 0) {
      setSelectedUnitId(sortedUnits[0].id);
    }
  };

  const handleRegister = (userInfo: UserInfo) => {
    // Registration creates a new account and logs them in
    setUser(userInfo);
    setActiveTab("dashboard");
    setShowRegister(false); // Reset to login view
    // Auto-select first unit for Unit Coordinators and Facilitators
    if (
      (userInfo.role === "unit_coordinator" || userInfo.role === "facilitator") &&
      units.length > 0
    ) {
      setSelectedUnitId(sortedUnits[0].id);
    }

    // Show success message
    toast.success(
      `Welcome ${userInfo.name}! Your account has been created successfully.`,
      {
        description: `You are now logged in as ${getRoleDisplayName(userInfo.role)}.`,
      },
    );
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab("dashboard");
    setSelectedUnitId(null);
    setShowRegister(false); // Reset to login view
  };

  const handleShowRegister = () => {
    setShowRegister(true);
  };

  const handleBackToLogin = () => {
    setShowRegister(false);
  };

  const handleUnitChange = (unitId: string) => {
    setSelectedUnitId(unitId);
    setActiveTab("dashboard"); // Always switch to dashboard when changing units
  };

  // Effect to ensure dashboard tab is active when viewing all units
  useEffect(() => {
    if (user?.role === "facilitator" && selectedUnitId === null) {
      setActiveTab("dashboard");
    }
  }, [selectedUnitId, user?.role]);

  const handleCreateUnit = (unitData: any) => {
    // Check if unit code already exists
    const codeExists = units.some(
      (unit) =>
        unit.code.toLowerCase() === unitData.code.toLowerCase(),
    );

    if (codeExists) {
      toast.error("A unit with this code already exists");
      return;
    }

    const startDate = unitData.startDate?.toISOString().split("T")[0];
    const endDate = unitData.endDate?.toISOString().split("T")[0];

    const newUnit: Unit = {
      id: Date.now().toString(),
      code: unitData.code.toUpperCase(),
      name: unitData.name,
      semester: unitData.semester,
      status: calculateUnitStatus(startDate, endDate),
      pendingApprovals: 0,
      facilitatorsImported: false,
      venuesSetup: false,
      description: unitData.description,
      startDate: startDate,
      endDate: endDate,
      sessions: unitData.sessions || [],
      createdAt: new Date().toISOString(), // Set creation timestamp
    };

    // Add the new unit to the beginning of the array (will be sorted by createdAt anyway)
    setUnits((prev) => [newUnit, ...prev]);

    // Auto-select the new unit and switch to dashboard
    setSelectedUnitId(newUnit.id);
    setActiveTab("dashboard");

    const sessionsCount = unitData.sessions?.length || 0;
    toast.success(
      `Unit ${newUnit.code} created successfully!`,
      {
        description:
          sessionsCount > 0
            ? `${sessionsCount} session${sessionsCount !== 1 ? "s" : ""} scheduled • Status: ${getStatusDisplayName(newUnit.status)}`
            : `Ready to add sessions and configure schedule • Status: ${getStatusDisplayName(newUnit.status)}`,
      },
    );
  };

  const handleOpenCreateUnit = () => {
    setIsCreateUnitOpen(true);
  };

  const handleAddSessionsFromEmptyState = () => {
    setIsCreateUnitOpen(true);
    toast.info("Add sessions to build your unit schedule", {
      description:
        "You can modify existing sessions or create new ones",
    });
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSemesterFilter("all");
    setYearFilter("all");
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case "admin":
        return "System Admin";
      case "unit_coordinator":
        return "Unit Coordinator";
      case "facilitator":
        return "Lab Facilitator";
      default:
        return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "unit_coordinator":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "facilitator":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const handleQuickApprovals = () => {
    setActiveTab("team");
  };

  const handleNotificationsClick = () => {
    // For all users, open notifications dialog
    setIsNotificationsDialogOpen(true);
  };

  const handleProfileClick = () => {
    setShowProfilePage(true);
  };

  const handleBackFromProfile = () => {
    setShowProfilePage(false);
    setIsEditingProfile(false);
    setEditProfileData({});
  };

  const handleEditProfile = () => {
    setIsEditingProfile(true);
    setEditProfileData({
      firstName: user?.firstName || (user?.name ? user.name.split(' ')[0] : '') || '',
      lastName: user?.lastName || (user?.name ? user.name.split(' ').slice(1).join(' ') : '') || '',
      email: user?.email || (user?.name ? `${user.name.toLowerCase().replace(/\s+/g, '.')}@university.edu` : ''),
      phoneNumber: user?.phoneNumber || '',
      staffNumber: user?.staffNumber || '',
    });
  };

  const handleSaveProfile = () => {
    if (!user) return;
    
    // Update user with new data
    const firstName = editProfileData.firstName || user?.firstName || (user?.name ? user.name.split(' ')[0] : '') || '';
    const lastName = editProfileData.lastName || user?.lastName || (user?.name ? user.name.split(' ').slice(1).join(' ') : '') || '';
    
    const updatedUser: UserInfo = {
      ...user,
      firstName: firstName,
      lastName: lastName,
      email: editProfileData.email || user?.email || '',
      phoneNumber: editProfileData.phoneNumber || user?.phoneNumber || '',
      staffNumber: editProfileData.staffNumber || user?.staffNumber || '',
      name: `${firstName} ${lastName}`.trim() || user?.name || '',
    };
    
    setUser(updatedUser);
    setIsEditingProfile(false);
    setEditProfileData({});
    
    toast.success("Profile updated successfully!", {
      description: "Your account information has been saved.",
    });
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setEditProfileData({});
  };

  const handleProfileInputChange = (field: string, value: string) => {
    setEditProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!user) {
    if (showRegister) {
      return (
        <Register
          onRegister={handleRegister}
          onBackToLogin={handleBackToLogin}
        />
      );
    }
    return (
      <Login
        onLogin={handleLogin}
        onShowRegister={handleShowRegister}
      />
    );
  }

  // Minimal Top Navigation Component
  const TopNavigation = () => (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {user.role === "admin" && (
                <Calendar className="h-6 w-6 text-primary" />
              )}
              {user.role === "unit_coordinator" && (
                <Building2 className="h-6 w-6 text-primary" />
              )}
              {user.role === "facilitator" && (
                <Calendar className="h-6 w-6 text-primary" />
              )}
              <h1 className="text-2xl font-bold">
                {user.role === "admin" && "Schedule Manager"}
                {user.role === "unit_coordinator" &&
                  "Unit Coordinator Portal"}
                {user.role === "facilitator" &&
                  "Facilitator Portal"}
              </h1>
            </div>

            {/* Unit Selector for Unit Coordinators and Facilitators */}
            {(user.role === "unit_coordinator" || user.role === "facilitator") && units.length > 0 && (
              <div className="flex items-center gap-2">
                <div className="h-6 w-px bg-border"></div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className="h-10 px-3 font-medium hover:bg-muted/80 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        {selectedUnit ? (
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-primary">
                              {selectedUnit.code}
                            </span>
                            {(() => {
                              const statusProps = getStatusBadgeProps(selectedUnit.status);
                              const StatusIcon = statusProps.icon;
                              return (
                                <Badge 
                                  variant={statusProps.variant}
                                  className={`text-xs ${statusProps.className}`}
                                >
                                  <StatusIcon className="h-3 w-3 mr-1" />
                                  {getStatusDisplayName(selectedUnit.status)}
                                </Badge>
                              );
                            })()}
                            {selectedUnit.pendingApprovals > 0 && (
                              <Badge variant="destructive" className="text-xs animate-pulse">
                                {selectedUnit.pendingApprovals}
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Select Unit</span>
                        )}
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="start" 
                    className="w-80 max-h-[400px] overflow-y-auto"
                  >
                    <div className="p-2">
                      <div className="text-xs font-medium text-muted-foreground mb-3 px-2">
                        Your Units ({units.length})
                      </div>
                      
                      {/* View All Units - Moved to top */}
                      <DropdownMenuItem 
                        onClick={() => setSelectedUnitId(null)}
                        className="p-3 cursor-pointer mb-3"
                      >
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <List className="h-4 w-4" />
                          <span>View All Units</span>
                        </div>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator className="my-3" />
                      
                      {/* Active Units Section */}
                      {(() => {
                        const activeUnits = sortedUnits.filter(unit => unit.status === "active" || unit.status === "upcoming");
                        
                        if (activeUnits.length > 0) {
                          return (
                            <>
                              <div className="px-2 py-1 mb-2">
                                <div className="flex items-center gap-2">
                                  <PlayCircle className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300 uppercase tracking-wider">
                                    Active Units ({activeUnits.length})
                                  </span>
                                </div>
                              </div>
                              {activeUnits.map((unit) => {
                                const statusProps = getStatusBadgeProps(unit.status);
                                const StatusIcon = statusProps.icon;
                                const isSelected = unit.id === selectedUnitId;
                                
                                return (
                                  <DropdownMenuItem
                                    key={unit.id}
                                    onClick={() => handleUnitChange(unit.id)}
                                    className={`p-3 cursor-pointer mb-1 ${
                                      isSelected 
                                        ? 'bg-primary/5 border border-primary/20' 
                                        : 'hover:bg-muted/50'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between w-full">
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className={`font-semibold truncate ${
                                            isSelected ? 'text-primary' : 'text-foreground'
                                          }`}>
                                            {unit.code}
                                          </span>
                                          <Badge 
                                            variant={statusProps.variant}
                                            className={`text-xs ${statusProps.className}`}
                                          >
                                            <StatusIcon className="h-3 w-3 mr-1" />
                                            {getStatusDisplayName(unit.status)}
                                          </Badge>
                                          {unit.pendingApprovals > 0 && (
                                            <Badge variant="destructive" className="text-xs">
                                              {unit.pendingApprovals}
                                            </Badge>
                                          )}
                                        </div>
                                        <p className="text-sm text-muted-foreground truncate">
                                          {unit.name}
                                        </p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                          <Badge variant="outline" className="text-xs">
                                            {unit.semester}
                                          </Badge>
                                          <span>•</span>
                                          <span>{unit.sessions?.length || 0} sessions</span>
                                        </div>
                                      </div>
                                      {isSelected && (
                                        <CheckCircle className="h-4 w-4 text-primary ml-2 flex-shrink-0" />
                                      )}
                                    </div>
                                  </DropdownMenuItem>
                                );
                              })}
                            </>
                          );
                        }
                        return null;
                      })()}

                      {/* Past Units Section */}
                      {(() => {
                        const pastUnits = sortedUnits.filter(unit => unit.status === "completed");
                        const activeUnits = sortedUnits.filter(unit => unit.status === "active" || unit.status === "upcoming");
                        
                        if (pastUnits.length > 0) {
                          return (
                            <>
                              {/* Add separator if there are active units above */}
                              {activeUnits.length > 0 && (
                                <div className="my-3">
                                  <DropdownMenuSeparator />
                                </div>
                              )}
                              <div className="px-2 py-1 mb-2">
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="h-3 w-3 text-green-600 dark:text-green-400" />
                                  <span className="text-xs font-medium text-green-700 dark:text-green-300 uppercase tracking-wider">
                                    Past Units ({pastUnits.length})
                                  </span>
                                </div>
                              </div>
                              {pastUnits.map((unit) => {
                                const statusProps = getStatusBadgeProps(unit.status);
                                const StatusIcon = statusProps.icon;
                                const isSelected = unit.id === selectedUnitId;
                                
                                return (
                                  <DropdownMenuItem
                                    key={unit.id}
                                    onClick={() => handleUnitChange(unit.id)}
                                    className={`p-3 cursor-pointer mb-1 opacity-80 hover:opacity-100 transition-opacity ${
                                      isSelected 
                                        ? 'bg-primary/5 border border-primary/20' 
                                        : 'hover:bg-muted/50'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between w-full">
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className={`font-semibold truncate ${
                                            isSelected ? 'text-primary' : 'text-foreground'
                                          }`}>
                                            {unit.code}
                                          </span>
                                          <Badge 
                                            variant={statusProps.variant}
                                            className={`text-xs ${statusProps.className}`}
                                          >
                                            <StatusIcon className="h-3 w-3 mr-1" />
                                            {getStatusDisplayName(unit.status)}
                                          </Badge>
                                          {unit.pendingApprovals > 0 && (
                                            <Badge variant="destructive" className="text-xs">
                                              {unit.pendingApprovals}
                                            </Badge>
                                          )}
                                        </div>
                                        <p className="text-sm text-muted-foreground truncate">
                                          {unit.name}
                                        </p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                          <Badge variant="outline" className="text-xs">
                                            {unit.semester}
                                          </Badge>
                                          <span>•</span>
                                          <span>{unit.sessions?.length || 0} sessions</span>
                                        </div>
                                      </div>
                                      {isSelected && (
                                        <CheckCircle className="h-4 w-4 text-primary ml-2 flex-shrink-0" />
                                      )}
                                    </div>
                                  </DropdownMenuItem>
                                );
                              })}
                            </>
                          );
                        }
                        return null;
                      })()}

                      {/* Empty state if no units */}
                      {sortedUnits.length === 0 && (
                        <div className="text-center py-6 text-muted-foreground">
                          <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No units available</p>
                        </div>
                      )}

                      {user.role === "unit_coordinator" && (
                        <DropdownMenuItem 
                          onClick={handleOpenCreateUnit}
                          className="p-3 cursor-pointer"
                        >
                          <div className="flex items-center gap-2 text-primary">
                            <Plus className="h-4 w-4" />
                            <span className="font-medium">Create New Unit</span>
                          </div>
                        </DropdownMenuItem>
                      )}
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Create Unit Button - Only for Unit Coordinators */}
            {user.role === "unit_coordinator" && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenCreateUnit}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Unit
              </Button>
            )}

            {/* Notifications */}
            {unreadNotifications > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNotificationsClick}
                className="flex items-center gap-2"
              >
                <Bell className="h-4 w-4" />
                <Badge
                  variant="destructive"
                  className="text-xs"
                >
                  {unreadNotifications}
                </Badge>
              </Button>
            )}

            {/* User Profile */}
            <button
              onClick={handleProfileClick}
              className="flex items-center gap-2 hover:bg-muted/50 px-2 py-1 rounded-md transition-colors"
            >
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {user.name}
              </span>
              <span
                className={`text-xs px-2 py-1 rounded ${getRoleColor(user.role)}`}
              >
                {getRoleDisplayName(user.role)}
              </span>
            </button>

            {/* Logout */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );

  // Units Management Dialog
  const UnitsManagementDialog = () => (
    <Dialog
      open={isUnitsManagementOpen}
      onOpenChange={setIsUnitsManagementOpen}
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Units Management</DialogTitle>
          <DialogDescription>
            View and manage all your teaching units, edit unit
            settings, or select a unit to work with.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="space-y-4">
            <h4 className="font-medium">Your Units</h4>
            {units.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                <p className="text-muted-foreground mb-4">
                  No units created yet
                </p>
                <Button onClick={handleOpenCreateUnit}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Unit
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {sortedUnits.map((unit) => {
                  const statusProps = getStatusBadgeProps(unit.status);
                  const StatusIcon = statusProps.icon;
                  
                  return (
                    <div
                      key={unit.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {unit.code}
                          </span>
                          <Badge variant="outline">
                            {unit.semester}
                          </Badge>
                          <Badge 
                            variant={statusProps.variant}
                            className={`text-xs ${statusProps.className}`}
                          >
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {getStatusDisplayName(unit.status)}
                          </Badge>
                          {unit.pendingApprovals > 0 && (
                            <Badge
                              variant="destructive"
                              className="text-xs"
                            >
                              {unit.pendingApprovals} approvals
                            </Badge>
                          )}
                          {/* New unit indicator */}
                          {unit.createdAt &&
                            new Date(unit.createdAt).getTime() >
                              Date.now() - 24 * 60 * 60 * 1000 && (
                              <Badge
                                variant="secondary"
                                className="text-xs bg-purple-50 text-purple-700 border-purple-200"
                              >
                                New
                              </Badge>
                            )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {unit.name}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          {unit.facilitatorsImported
                            ? "✓ Facilitators imported"
                            : "○ Facilitators needed"}
                          <span>•</span>
                          {unit.venuesSetup
                            ? "✓ Venues configured"
                            : "○ Venues needed"}
                          <span>•</span>
                          <span>
                            {unit.sessions?.length || 0} session
                            {(unit.sessions?.length || 0) !== 1
                              ? "s"
                              : ""}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            handleUnitChange(unit.id);
                            setIsUnitsManagementOpen(false);
                          }}
                        >
                          Select
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  // New Unit Empty State Component
  const NewUnitEmptyState = ({ unit }: { unit: Unit }) => (
    <div className="flex items-center justify-center min-h-[400px]">
      <Card className="w-full max-w-2xl text-center">
        <CardHeader>
          <CalendarDays className="h-16 w-16 mx-auto text-primary mb-4" />
          <CardTitle className="text-xl">
            Your unit "{unit.code}" is ready!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <p className="text-muted-foreground text-lg">
              This unit has no sessions yet. Start by adding
              sessions to build the schedule.
            </p>

            {/* Unit Details */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="font-medium">{unit.name}</span>
                <Badge variant="outline">{unit.semester}</Badge>
                {(() => {
                  const statusProps = getStatusBadgeProps(unit.status);
                  const StatusIcon = statusProps.icon;
                  return (
                    <Badge 
                      variant={statusProps.variant}
                      className={`text-xs ${statusProps.className}`}
                    >
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {getStatusDisplayName(unit.status)}
                    </Badge>
                  );
                })()}
              </div>
              {unit.startDate && unit.endDate && (
                <p className="text-sm text-muted-foreground">
                  {new Date(
                    unit.startDate,
                  ).toLocaleDateString()}{" "}
                  -{" "}
                  {new Date(unit.endDate).toLocaleDateString()}
                </p>
              )}
              {unit.description && (
                <p className="text-sm text-muted-foreground italic">
                  {unit.description}
                </p>
              )}
            </div>

            {/* Next Steps */}
            <div className="text-left bg-blue-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-blue-900 mb-2">
                Next steps to set up your unit:
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-blue-700">
                  <div className="w-6 h-6 rounded-full bg-blue-200 flex items-center justify-center text-xs font-medium">
                    1
                  </div>
                  <span>
                    Add teaching sessions and schedule
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs">
                    2
                  </div>
                  <span>Import or invite facilitators</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs">
                    3
                  </div>
                  <span>Configure venues and resources</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <Button
              onClick={handleAddSessionsFromEmptyState}
              size="lg"
              className="flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Add Sessions
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setActiveTab("team")}
            >
              <Users className="h-4 w-4 mr-2" />
              Manage Team
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // Unit Coordinator Landing Page Component - ENHANCED WITH FILTERING
  const UnitCoordinatorLanding = () => (
    <div className="space-y-6">
      {/* Compact Hero Section */}
      <div className="text-center">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800 max-w-2xl mx-auto">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-blue-600 rounded-xl">
              <Plus className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="text-xl font-semibold text-blue-900 dark:text-blue-100 mb-3">
            Welcome to your portal
          </h2>
          <p className="text-blue-700 dark:text-blue-300 mb-6 max-w-md mx-auto">
            Create and manage teaching units with ease. Set up schedules, manage facilitators, and track everything in one place.
          </p>
          <Button
            onClick={handleOpenCreateUnit}
            size="lg"
            className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Unit
          </Button>
        </div>
      </div>

      {/* Compact Stats Overview */}
      {units.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <p className="text-2xl font-bold mb-1">{filteredUnits.length}</p>
              <p className="text-sm text-muted-foreground">
                {searchTerm || semesterFilter !== "all" || yearFilter !== "all" ? "Filtered Units" : "Active Units"}
              </p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-3">
                <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CalendarDays className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <p className="text-2xl font-bold mb-1">
                {filteredUnits.reduce((sum, unit) => sum + (unit.sessions?.length || 0), 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Sessions</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-3">
                <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <CheckSquare className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
              <p className="text-2xl font-bold mb-1">
                {filteredUnits.reduce((sum, unit) => sum + unit.pendingApprovals, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Pending Items</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-3">
                <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <p className="text-2xl font-bold mb-1">
                {filteredUnits.filter(unit => unit.status === "completed").length}
              </p>
              <p className="text-sm text-muted-foreground">Completed Units</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Enhanced Units List with Search and Filters */}
      {units.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Your Units</CardTitle>
              <Button 
                variant="outline" 
                onClick={() => setIsUnitsManagementOpen(true)}
                size="sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                Manage All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search and Filter Controls */}
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by unit code or name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Filter Controls */}
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Filters:</span>
                </div>

                <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Semester" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Semesters</SelectItem>
                    {availableSemesters.map((semester) => (
                      <SelectItem key={semester} value={semester}>
                        {semester}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={yearFilter} onValueChange={setYearFilter}>
                  <SelectTrigger className="w-[100px]">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Years</SelectItem>
                    {availableYears.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {(searchTerm || semesterFilter !== "all" || yearFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearFilters}
                    className="h-8 px-2 text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                )}
              </div>

              {/* Results Summary */}
              {(searchTerm || semesterFilter !== "all" || yearFilter !== "all") && (
                <div className="text-sm text-muted-foreground">
                  Showing {filteredUnits.length} of {units.length} units
                  {searchTerm && ` matching "${searchTerm}"`}
                </div>
              )}
            </div>

            {/* Units List */}
            <div className="space-y-3">
              {sortedUnits.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                  <p className="text-muted-foreground mb-2">No units match your filters</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearFilters}
                  >
                    Clear filters
                  </Button>
                </div>
              ) : (
                <>
                  {sortedUnits.slice(0, 5).map((unit) => {
                    const statusProps = getStatusBadgeProps(unit.status);
                    const StatusIcon = statusProps.icon;
                    
                    return (
                      <div
                        key={unit.id}
                        className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold">{unit.code}</h3>
                            <Badge variant="outline" className="text-xs">{unit.semester}</Badge>
                            <Badge 
                              variant={statusProps.variant}
                              className={`text-xs ${statusProps.className}`}
                            >
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {getStatusDisplayName(unit.status)}
                            </Badge>
                            {unit.pendingApprovals > 0 && (
                              <Badge variant="destructive" className="text-xs">
                                {unit.pendingApprovals} pending
                              </Badge>
                            )}
                          </div>
                          <p className="text-muted-foreground">{unit.name}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>{unit.sessions?.length || 0} sessions</span>
                            <span>•</span>
                            <span>
                              {unit.facilitatorsImported ? "✓ Ready to go" : "Setup needed"}
                            </span>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleUnitChange(unit.id)}
                          size="sm"
                          disabled={unit.status === "completed"}
                          variant={unit.status === "completed" ? "outline" : "default"}
                        >
                          {unit.status === "completed" ? "View Unit" : "Open Unit"}
                        </Button>
                      </div>
                    );
                  })}
                  
                  {sortedUnits.length > 5 && (
                    <div className="text-center pt-2">
                      <Button 
                        variant="ghost" 
                        onClick={() => setIsUnitsManagementOpen(true)}
                        size="sm"
                      >
                        View {sortedUnits.length - 5} more units
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // Admin Role
  if (user.role === "admin") {
    return (
      <div className="min-h-screen bg-background">
        <TopNavigation />
        <main className="container mx-auto px-4 py-6">
          {showProfilePage ? (
            <ProfilePage 
              user={user}
              isEditingProfile={isEditingProfile}
              editProfileData={editProfileData}
              onBackFromProfile={handleBackFromProfile}
              onEditProfile={handleEditProfile}
              onSaveProfile={handleSaveProfile}
              onCancelEdit={handleCancelEdit}
              onProfileInputChange={handleProfileInputChange}
              onLogout={handleLogout}
              getRoleDisplayName={getRoleDisplayName}
              getRoleColor={getRoleColor}
              units={units}
              pendingApprovals={pendingApprovals}
            />
          ) : (
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-5 mb-6">
                <TabsTrigger
                  value="dashboard"
                  className="flex items-center gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger
                  value="schedule"
                  className="flex items-center gap-2"
                >
                  <Calendar className="h-4 w-4" />
                  Schedule
                </TabsTrigger>
                <TabsTrigger
                  value="employees"
                  className="flex items-center gap-2"
                >
                  <Users className="h-4 w-4" />
                  Employees
                </TabsTrigger>
                <TabsTrigger
                  value="session-swaps"
                  className="flex items-center gap-2"
                >
                  <ArrowRightLeft className="h-4 w-4" />
                  Session Swaps
                  {pendingSessionSwaps > 0 && (
                    <Badge
                      variant="destructive"
                      className="ml-1 text-xs"
                    >
                      {pendingSessionSwaps}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger
                  value="api-test"
                  className="flex items-center gap-2"
                >
                  <Settings className="h-4 w-4" />
                  API Test
                </TabsTrigger>
              </TabsList>
              <TabsContent value="dashboard">
                <AdminDashboard adminName={user.name} />
              </TabsContent>
              <TabsContent value="schedule">
                <ScheduleView />
              </TabsContent>
              <TabsContent value="employees">
                <EmployeeManagement />
              </TabsContent>
              <TabsContent value="session-swaps">
                <ShiftSwapRequests />
              </TabsContent>
              <TabsContent value="api-test">
                <APITestComponent userRole={user.role} />
              </TabsContent>
            </Tabs>
          )}
        </main>
      </div>
    );
  }

  // Unit Coordinator Role
  if (user.role === "unit_coordinator") {
    return (
      <div className="min-h-screen bg-background">
        <TopNavigation />
        <CreateUnitWizard
          isOpen={isCreateUnitOpen}
          onClose={() => setIsCreateUnitOpen(false)}
          onCreateUnit={handleCreateUnit}
        />
        <UnitsManagementDialog />

        <main className="container mx-auto px-6 py-8">
          {showProfilePage ? (
            <ProfilePage 
              user={user}
              isEditingProfile={isEditingProfile}
              editProfileData={editProfileData}
              onBackFromProfile={handleBackFromProfile}
              onEditProfile={handleEditProfile}
              onSaveProfile={handleSaveProfile}
              onCancelEdit={handleCancelEdit}
              onProfileInputChange={handleProfileInputChange}
              onLogout={handleLogout}
              getRoleDisplayName={getRoleDisplayName}
              getRoleColor={getRoleColor}
              units={units}
              pendingApprovals={pendingApprovals}
            />
          ) : units.length === 0 ? (
            // No units exist - Show modern call-to-action
            <div className="flex items-center justify-center min-h-[500px]">
              <Card className="w-full max-w-lg text-center border-0 shadow-xl bg-gradient-to-br from-white to-gray-50/80 dark:from-gray-900 dark:to-gray-800/80 backdrop-blur-sm">
                <CardHeader className="pb-8 pt-12">
                  <div className="flex justify-center mb-8">
                    <div className="relative">
                      <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl"></div>
                      <div className="relative bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl">
                        <Building2 className="h-12 w-12 text-white" />
                      </div>
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    Create Your First Unit
                  </CardTitle>
                  <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
                    Get started by creating your first teaching unit. 
                    You'll be able to manage facilitators, schedules, 
                    and approvals all in one streamlined interface.
                  </p>
                </CardHeader>
                <CardContent className="pb-12">
                  <Button
                    onClick={handleOpenCreateUnit}
                    size="lg"
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Unit
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : !selectedUnit ? (
            // Units exist but none selected - Show landing page focused on creating units
            <UnitCoordinatorLanding />
          ) : (
            <div className="space-y-8">
              {/* Modern Clean Unit Context Header */}
              <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {selectedUnit.code}
                      </h2>
                      <Badge 
                        variant="outline" 
                        className="px-2 py-1 text-sm border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                      >
                        {selectedUnit.semester}
                      </Badge>
                      {(() => {
                        const statusProps = getStatusBadgeProps(selectedUnit.status);
                        const StatusIcon = statusProps.icon;
                        return (
                          <Badge 
                            variant={statusProps.variant}
                            className={`text-sm ${statusProps.className}`}
                          >
                            <StatusIcon className="h-4 w-4 mr-1" />
                            {getStatusDisplayName(selectedUnit.status)}
                          </Badge>
                        );
                      })()}
                    </div>
                    <p className="text-lg text-gray-600 dark:text-gray-400">
                      {selectedUnit.name}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-500">
                      <CalendarDays className="h-4 w-4" />
                      <span>
                        Your sessions in this unit
                      </span>
                      {selectedUnit.startDate && selectedUnit.endDate && (
                        <>
                          <span>•</span>
                          <span>
                            {new Date(selectedUnit.startDate).toLocaleDateString()} - {new Date(selectedUnit.endDate).toLocaleDateString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedUnitId(null)}
                      className="flex items-center gap-2 h-9 px-3"
                    >
                      <List className="h-4 w-4" />
                      All Units
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2 h-9 px-3"
                        >
                          Switch Unit
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent 
                        align="end" 
                        className="w-64"
                      >
                        {sortedUnits
                          .filter((unit) => unit.id !== selectedUnitId)
                          .map((unit) => {
                            const statusProps = getStatusBadgeProps(unit.status);
                            const StatusIcon = statusProps.icon;
                            
                            return (
                              <DropdownMenuItem
                                key={unit.id}
                                onClick={() => handleUnitChange(unit.id)}
                                className="p-3"
                              >
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-gray-900 dark:text-gray-100">
                                      {unit.code}
                                    </span>
                                    <Badge 
                                      variant={statusProps.variant}
                                      className={`text-xs ${statusProps.className}`}
                                    >
                                      <StatusIcon className="h-3 w-3 mr-1" />
                                      {getStatusDisplayName(unit.status)}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {unit.name}
                                  </p>
                                </div>
                              </DropdownMenuItem>
                            );
                          })}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>

              {/* Completed Unit Notice */}
              {selectedUnit.status === "completed" && (
                <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                      <div>
                        <p className="font-medium text-green-800 dark:text-green-200">
                          This unit has been completed
                        </p>
                        <p className="text-sm text-green-700 dark:text-green-300">
                          Unit ended on {selectedUnit.endDate ? new Date(selectedUnit.endDate).toLocaleDateString() : 'N/A'}. 
                          You can still view all data but editing is limited.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Check if unit has no sessions - show empty state */}
              {!selectedUnit.sessions || selectedUnit.sessions.length === 0 ? (
                <NewUnitEmptyState unit={selectedUnit} />
              ) : (
                <>
                  {/* Modern Tab System */}
                  <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="w-full"
                  >
                    {selectedUnitId && (
                      <TabsList className="grid w-full grid-cols-4 mb-6">
                        <TabsTrigger
                          value="dashboard"
                          className="flex items-center gap-2 h-12 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-blue-700 dark:data-[state=active]:bg-gray-700 dark:data-[state=active]:text-blue-300"
                        >
                          <BarChart3 className="h-4 w-4" />
                          Dashboard
                        </TabsTrigger>
                        <TabsTrigger
                          value="availability"
                          className="flex items-center gap-2"
                        >
                          <Clock className="h-4 w-4" />
                          Unavailability
                        </TabsTrigger>
                        <TabsTrigger
                          value="schedule"
                          className="flex items-center gap-2"
                        >
                          <Calendar className="h-4 w-4" />
                          My Schedule
                        </TabsTrigger>
                        <TabsTrigger
                          value="shift-swaps"
                          className="flex items-center gap-2"
                        >
                          <ArrowRightLeft className="h-4 w-4" />
                          Shift Swaps
                        </TabsTrigger>
                      </TabsList>
                    )}
                    <TabsContent value="dashboard">
                      {/* Unit Context Header moved here from above tabs */}
                      {selectedUnit && (
                        <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-3 flex-wrap">
                                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                                  {selectedUnit.code}
                                </h2>
                                <Badge 
                                  variant="outline" 
                                  className="px-2 py-1 text-sm border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                                >
                                  {selectedUnit.semester}
                                </Badge>
                                {(() => {
                                  const statusProps = getStatusBadgeProps(selectedUnit.status);
                                  const StatusIcon = statusProps.icon;
                                  return (
                                    <Badge 
                                      variant={statusProps.variant}
                                      className={`text-sm ${statusProps.className}`}
                                    >
                                      <StatusIcon className="h-4 w-4 mr-1" />
                                      {getStatusDisplayName(selectedUnit.status)}
                                    </Badge>
                                  );
                                })()}
                              </div>
                              <p className="text-lg text-gray-600 dark:text-gray-400">
                                {selectedUnit.name}
                              </p>
                              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-500">
                                <CalendarDays className="h-4 w-4" />
                                <span>
                                  Your sessions in this unit
                                </span>
                                {selectedUnit.startDate && selectedUnit.endDate && (
                                  <>
                                    <span>•</span>
                                    <span>
                                      {new Date(selectedUnit.startDate).toLocaleDateString()} - {new Date(selectedUnit.endDate).toLocaleDateString()}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {/* All Units button removed for facilitators */}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <EmployeeDashboard 
                        employeeName={user.name}
                        selectedUnitId={selectedUnitId}
                        selectedUnit={selectedUnit}
                        allUnits={units}
                      />
                    </TabsContent>
                    {selectedUnitId && (
                      <>
                        <TabsContent value="availability">
                          <EmployeeAvailability 
                            employeeName={user.name}
                            selectedUnitId={selectedUnitId}
                            selectedUnit={selectedUnit}
                          />
                        </TabsContent>
                        <TabsContent value="schedule">
                          <EmployeeScheduleView 
                            employeeName={user.name}
                            selectedUnitId={selectedUnitId}
                            selectedUnit={selectedUnit}
                          />
                        </TabsContent>
                        <TabsContent value="shift-swaps">
                          <FacilitatorShiftSwaps 
                            employeeName={user.name}
                            selectedUnitId={selectedUnitId}
                            selectedUnit={selectedUnit}
                          />
                        </TabsContent>
                      </>
                    )}
                  </Tabs>
                </>
              )}
            </div>
          )}
        </main>
        
        {/* Notifications Dialog */}
        <Dialog
          open={isNotificationsDialogOpen}
          onOpenChange={setIsNotificationsDialogOpen}
        >
          <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notifications
                {unreadNotifications > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {unreadNotifications}
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription>
                View all your notifications and important updates.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              {/* Notification Filter */}
              <div className="flex items-center justify-between p-6 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200/50 dark:border-gray-700/50">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Filter Notifications
                </h2>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Show:
                  </span>
                  <Select
                    value={notificationFilter}
                    onValueChange={(value: "unit" | "all") => setNotificationFilter(value)}
                  >
                    <SelectTrigger className="w-36 h-10 border-gray-200 dark:border-gray-700 shadow-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-0 shadow-xl bg-white/95 dark:bg-gray-900/95 backdrop-blur-md">
                      <SelectItem value="unit" className="font-medium">
                        This Unit
                      </SelectItem>
                      <SelectItem value="all" className="font-medium">
                        All Units
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <EmployeeNotifications
                employeeName={user.name}
                isUnitCoordinator={true}
                selectedUnitId={
                  notificationFilter === "unit" ? selectedUnitId : null
                }
                unitCode={
                  notificationFilter === "unit" && selectedUnit ? selectedUnit.code : "All Units"
                }
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Facilitator Role (Default)
  return (
    <div className="min-h-screen bg-background">
      <TopNavigation />
      
      {/* Notifications Dialog */}
      <Dialog
        open={isNotificationsDialogOpen}
        onOpenChange={setIsNotificationsDialogOpen}
      >
        <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
              {unreadNotifications > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {unreadNotifications}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              View all your notifications and important updates.
            </DialogDescription>
          </DialogHeader>
          <EmployeeNotifications employeeName={user.name} />
        </DialogContent>
      </Dialog>

      <main className="container mx-auto px-4 py-6">
        {showProfilePage ? (
          <ProfilePage 
            user={user}
            isEditingProfile={isEditingProfile}
            editProfileData={editProfileData}
            onBackFromProfile={handleBackFromProfile}
            onEditProfile={handleEditProfile}
            onSaveProfile={handleSaveProfile}
            onCancelEdit={handleCancelEdit}
            onProfileInputChange={handleProfileInputChange}
            onLogout={handleLogout}
            getRoleDisplayName={getRoleDisplayName}
            getRoleColor={getRoleColor}
            units={units}
            pendingApprovals={pendingApprovals}
          />
        ) : (
          <div className="space-y-6">
            {/* Welcome Section with Unit Context - Moved from EmployeeDashboard */}
            {(() => {
              // Extract employee data logic for welcome section
              const getEmployeeDataForWelcome = () => {
                if (!selectedUnitId || !selectedUnit?.code) {
                  // Aggregate data from all units when no specific unit is selected
                  const allSessions = units.reduce((sessions, unit) => {
                    return sessions.concat(unit.sessions || []);
                  }, [] as any[]);
                  
                  const thisWeekSessions = allSessions.length; // Simplified
                  const totalHours = allSessions.length * 2; // Simplified (2 hours per session)
                  
                  return {
                    position: 'Lab Facilitator',
                    thisWeekSessions,
                    totalHours
                  };
                }
                
                // Unit-specific data
                const unitSessions = selectedUnit.sessions || [];
                const thisWeekSessions = Math.floor(unitSessions.length * 0.3); // Simplified
                const totalHours = unitSessions.length * 2; // Simplified
                
                const positions: { [key: string]: string } = {
                  'GENG2000': 'Lab Facilitator',
                  'COMP2005': 'Database Instructor', 
                  'DATA3002': 'Analytics Instructor'
                };
                
                return {
                  position: positions[selectedUnit.code] || 'Lab Facilitator',
                  thisWeekSessions,
                  totalHours
                };
              };
              
              const employeeData = getEmployeeDataForWelcome();
              const firstName = user.name.split(' ')[0];
              const currentTime = new Date().getHours();
              const greeting = currentTime < 12 ? 'Good morning' : currentTime < 18 ? 'Good afternoon' : 'Good evening';
              const isCompletedUnit = selectedUnit && selectedUnit.status === 'completed';
              
              return (
                <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-bold">
                        {greeting}, {firstName}! 👋
                      </h1>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-primary-foreground/80">
                          {employeeData.position}
                        </p>
                        {selectedUnit && (
                          <>
                            <span className="text-primary-foreground/60">•</span>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="bg-primary-foreground/20 text-primary-foreground border-primary-foreground/20">
                                {selectedUnit.code}
                              </Badge>
                              <span className="text-primary-foreground/80 text-sm">
                                {selectedUnit.name}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                      <p className="text-primary-foreground/70 text-sm mt-2">
                        {selectedUnit ? 
                          isCompletedUnit ?
                            `You completed ${employeeData.totalHours} hours and ${selectedUnit.sessions?.length || 0} sessions in ${selectedUnit.code}.` :
                            `You have ${employeeData.thisWeekSessions} sessions this week and ${employeeData.totalHours} total hours in ${selectedUnit.code}.` :
                          `You have ${employeeData.thisWeekSessions} sessions this week and ${employeeData.totalHours} total hours across all units.`
                        }
                      </p>
                    </div>
                    <div className="flex items-center justify-center w-16 h-16 bg-primary-foreground/20 rounded-full">
                      <User className="h-8 w-8" />
                    </div>
                  </div>
                </div>
              );
            })()}

            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
            {selectedUnitId && (
              <TabsList className="grid w-full grid-cols-5 mb-6">
                <TabsTrigger
                  value="dashboard"
                  className="flex items-center gap-2 h-12 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-blue-700 dark:data-[state=active]:bg-gray-700 dark:data-[state=active]:text-blue-300"
                >
                  <BarChart3 className="h-4 w-4" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger
                  value="availability"
                  className="flex items-center gap-2"
                >
                  <Clock className="h-4 w-4" />
                  Unavailability
                </TabsTrigger>
                <TabsTrigger
                  value="schedule"
                  className="flex items-center gap-2"
                >
                  <Calendar className="h-4 w-4" />
                  My Schedule
                </TabsTrigger>
                <TabsTrigger
                  value="shift-swaps"
                  className="flex items-center gap-2"
                >
                  <ArrowRightLeft className="h-4 w-4" />
                  Shift Swaps
                </TabsTrigger>
                <TabsTrigger
                  value="api-test"
                  className="flex items-center gap-2"
                >
                  <Settings className="h-4 w-4" />
                  API Test
                </TabsTrigger>
              </TabsList>
            )}
            <TabsContent value="dashboard">
              {/* Unit Context Header moved here from above tabs */}
              {selectedUnit && (
                <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                          {selectedUnit.code}
                        </h2>
                        <Badge 
                          variant="outline" 
                          className="px-2 py-1 text-sm border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                        >
                          {selectedUnit.semester}
                        </Badge>
                        {(() => {
                          const statusProps = getStatusBadgeProps(selectedUnit.status);
                          const StatusIcon = statusProps.icon;
                          return (
                            <Badge 
                              variant={statusProps.variant}
                              className={`text-sm ${statusProps.className}`}
                            >
                              <StatusIcon className="h-4 w-4 mr-1" />
                              {getStatusDisplayName(selectedUnit.status)}
                            </Badge>
                          );
                        })()}
                      </div>
                      <p className="text-lg text-gray-600 dark:text-gray-400">
                        {selectedUnit.name}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-500">
                        <CalendarDays className="h-4 w-4" />
                        <span>
                          Your sessions in this unit
                        </span>
                        {selectedUnit.startDate && selectedUnit.endDate && (
                          <>
                            <span>•</span>
                            <span>
                              {new Date(selectedUnit.startDate).toLocaleDateString()} - {new Date(selectedUnit.endDate).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* All Units button removed for facilitators */}
                    </div>
                  </div>
                </div>
              )}
              
              <EmployeeDashboard 
                employeeName={user.name}
                selectedUnitId={selectedUnitId}
                selectedUnit={selectedUnit}
                allUnits={units}
              />
            </TabsContent>
            {selectedUnitId && (
              <>
                <TabsContent value="availability">
                  <EmployeeAvailability 
                    employeeName={user.name}
                    selectedUnitId={selectedUnitId}
                    selectedUnit={selectedUnit}
                  />
                </TabsContent>
                <TabsContent value="schedule">
                  <EmployeeScheduleView 
                    employeeName={user.name}
                    selectedUnitId={selectedUnitId}
                    selectedUnit={selectedUnit}
                  />
                </TabsContent>
                <TabsContent value="shift-swaps">
                  <FacilitatorShiftSwaps 
                    employeeName={user.name}
                    selectedUnitId={selectedUnitId}
                    selectedUnit={selectedUnit}
                  />
                </TabsContent>
                <TabsContent value="api-test">
                  <APITestComponent userRole={user.role} />
                </TabsContent>
              </>
            )}
            </Tabs>
          </div>
        )}
      </main>
    </div>
  );
}