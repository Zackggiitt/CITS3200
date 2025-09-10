import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Plus, Edit, Trash2, Mail, Phone, Key, Users, TrendingUp, Clock, Star, Search, Filter, ChevronDown, Award, BookOpen, Calendar, Target, AlertCircle, CheckCircle, UserCheck, BarChart3, Download, Upload, Send, MessageSquare, Settings, User } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  status: 'active' | 'inactive';
  hireDate: string;
  experienceLevel: 'junior' | 'senior' | 'expert';
  totalHours: number;
  unitsWorked: number;
  performance: number; // 1-5 rating
  skills: string[];
  certifications: string[];
  lastActive: string;
  hourlyRate?: number;
  availability: {
    [key: string]: { available: boolean; startTime: string; endTime: string; };
  };
}

interface SystemStats {
  totalFacilitators: number;
  activeFacilitators: number;
  onLeaveFacilitators: number;
  newThisMonth: number;
  totalHoursWorked: number;
  averageRating: number;
  unitsActive: number;
  pendingTraining: number;
}

interface EmployeeManagementProps {
  isUnitCoordinator?: boolean;
}

export function EmployeeManagement({ isUnitCoordinator = false }: EmployeeManagementProps) {
  const [employees, setEmployees] = useState<Employee[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@university.edu',
      phone: '+61 4 1234 5678',
      position: 'Lab Facilitator',
      department: 'Engineering',
      status: 'active',
      hireDate: '2023-01-15',
      experienceLevel: 'expert',
      totalHours: 324,
      unitsWorked: 8,
      performance: 4.8,
      skills: ['Lab Management', 'Safety Protocols', 'Equipment Training', 'Student Mentoring'],
      certifications: ['Lab Safety', 'First Aid', 'Equipment Operation'],
      lastActive: '2025-01-28',
      hourlyRate: 35,
      availability: {
        monday: { available: true, startTime: '08:00', endTime: '18:00' },
        tuesday: { available: true, startTime: '08:00', endTime: '18:00' },
        wednesday: { available: false, startTime: '', endTime: '' },
        thursday: { available: true, startTime: '08:00', endTime: '18:00' },
        friday: { available: true, startTime: '08:00', endTime: '16:00' },
        saturday: { available: false, startTime: '', endTime: '' },
        sunday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: '2',
      name: 'Mike Chen',
      email: 'mike.chen@university.edu',
      phone: '+61 4 2345 6789',
      position: 'Lab Facilitator',
      department: 'Computer Science',
      status: 'active',
      hireDate: '2023-03-20',
      experienceLevel: 'senior',
      totalHours: 256,
      unitsWorked: 6,
      performance: 4.5,
      skills: ['Programming', 'Database Management', 'Technical Support', 'Code Review'],
      certifications: ['Python Certified', 'Database Admin'],
      lastActive: '2025-01-27',
      hourlyRate: 32,
      availability: {
        monday: { available: true, startTime: '14:00', endTime: '22:00' },
        tuesday: { available: true, startTime: '14:00', endTime: '22:00' },
        wednesday: { available: true, startTime: '16:00', endTime: '24:00' },
        thursday: { available: true, startTime: '14:00', endTime: '22:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '08:00', endTime: '16:00' },
        sunday: { available: true, startTime: '10:00', endTime: '18:00' }
      }
    },
    {
      id: '3',
      name: 'Emma Davis',
      email: 'emma.davis@university.edu',
      phone: '+61 4 3456 7890',
      position: 'Lab Facilitator',
      department: 'Data Science',
      status: 'active',
      hireDate: '2022-11-10',
      experienceLevel: 'expert',
      totalHours: 445,
      unitsWorked: 12,
      performance: 4.9,
      skills: ['Data Analysis', 'Statistical Methods', 'R Programming', 'Research Guidance'],
      certifications: ['Data Science Certified', 'Statistical Analysis', 'Research Ethics'],
      lastActive: '2025-01-28',
      hourlyRate: 38,
      availability: {
        monday: { available: true, startTime: '06:00', endTime: '14:00' },
        tuesday: { available: true, startTime: '06:00', endTime: '14:00' },
        wednesday: { available: true, startTime: '08:00', endTime: '16:00' },
        thursday: { available: true, startTime: '06:00', endTime: '14:00' },
        friday: { available: true, startTime: '08:00', endTime: '16:00' },
        saturday: { available: false, startTime: '', endTime: '' },
        sunday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: '4',
      name: 'Alex Rodriguez',
      email: 'alex.rodriguez@university.edu',
      phone: '+61 4 4567 8901',
      position: 'Lab Facilitator',
      department: 'Engineering',
      status: 'active',
      hireDate: '2024-02-01',
      experienceLevel: 'junior',
      totalHours: 98,
      unitsWorked: 3,
      performance: 4.2,
      skills: ['Basic Lab Support', 'Equipment Setup', 'Student Assistance'],
      certifications: ['Lab Safety'],
      lastActive: '2025-01-26',
      hourlyRate: 28,
      availability: {
        monday: { available: false, startTime: '', endTime: '' },
        tuesday: { available: true, startTime: '16:00', endTime: '24:00' },
        wednesday: { available: true, startTime: '16:00', endTime: '24:00' },
        thursday: { available: true, startTime: '16:00', endTime: '24:00' },
        friday: { available: true, startTime: '16:00', endTime: '24:00' },
        saturday: { available: true, startTime: '08:00', endTime: '16:00' },
        sunday: { available: true, startTime: '12:00', endTime: '20:00' }
      }
    },
    {
      id: '5',
      name: 'Dr. Lisa Wong',
      email: 'lisa.wong@university.edu',
      phone: '+61 4 5678 9012',
      position: 'Senior Lab Facilitator',
      department: 'Mathematics',
      status: 'active',
      hireDate: '2021-08-15',
      experienceLevel: 'expert',
      totalHours: 687,
      unitsWorked: 15,
      performance: 4.9,
      skills: ['Advanced Mathematics', 'Curriculum Development', 'Team Leadership', 'PhD Supervision'],
      certifications: ['PhD Mathematics', 'Teaching Excellence', 'Curriculum Design'],
      lastActive: '2025-01-28',
      hourlyRate: 42,
      availability: {
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: true, startTime: '09:00', endTime: '15:00' },
        saturday: { available: false, startTime: '', endTime: '' },
        sunday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: '6',
      name: 'James Taylor',
      email: 'james.taylor@university.edu',
      phone: '+61 4 6789 0123',
      position: 'Lab Facilitator',
      department: 'Computer Science',
      status: 'inactive',
      hireDate: '2023-06-01',
      experienceLevel: 'junior',
      totalHours: 156,
      unitsWorked: 4,
      performance: 3.8,
      skills: ['Basic Programming', 'Lab Setup', 'Documentation'],
      certifications: ['Lab Safety'],
      lastActive: '2024-12-15',
      hourlyRate: 25,
      availability: {
        monday: { available: false, startTime: '', endTime: '' },
        tuesday: { available: false, startTime: '', endTime: '' },
        wednesday: { available: false, startTime: '', endTime: '' },
        thursday: { available: false, startTime: '', endTime: '' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' },
        sunday: { available: false, startTime: '', endTime: '' }
      }
    }
  ]);

  const [activeTab, setActiveTab] = useState('overview');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isResetUsernameDialogOpen, setIsResetUsernameDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [resetUsernameEmployee, setResetUsernameEmployee] = useState<Employee | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isEmployeeDetailOpen, setIsEmployeeDetailOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    status: 'active' as const,
    experienceLevel: 'junior' as const,
    skills: [] as string[],
    certifications: [] as string[],
    hourlyRate: 25
  });

  // Calculate system statistics
  const systemStats: SystemStats = {
    totalFacilitators: employees.length,
    activeFacilitators: employees.filter(e => e.status === 'active').length,
    onLeaveFacilitators: employees.filter(e => e.status === 'inactive').length,
    newThisMonth: employees.filter(e => {
      const hireDate = new Date(e.hireDate);
      const now = new Date();
      return hireDate.getMonth() === now.getMonth() && hireDate.getFullYear() === now.getFullYear();
    }).length,
    totalHoursWorked: employees.reduce((sum, e) => sum + e.totalHours, 0),
    averageRating: employees.reduce((sum, e) => sum + e.performance, 0) / employees.length,
    unitsActive: [...new Set(employees.flatMap(e => Array(e.unitsWorked).fill(0)))].length,
    pendingTraining: employees.filter(e => e.certifications.length < 2).length
  };

  // Filter employees based on search and filters
  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = searchTerm === '' || 
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesDepartment = departmentFilter === 'all' || employee.department === departmentFilter;
    const matchesExperience = experienceFilter === 'all' || employee.experienceLevel === experienceFilter;
    const matchesStatus = statusFilter === 'all' || employee.status === statusFilter;
    
    return matchesSearch && matchesDepartment && matchesExperience && matchesStatus;
  });

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      position: '',
      department: '',
      status: 'active',
      experienceLevel: 'junior',
      skills: [],
      certifications: [],
      hourlyRate: 25
    });
    setIsDialogOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      position: employee.position,
      department: employee.department,
      status: employee.status,
      experienceLevel: employee.experienceLevel,
      skills: employee.skills,
      certifications: employee.certifications,
      hourlyRate: employee.hourlyRate || 25
    });
    setIsDialogOpen(true);
  };

  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEmployeeDetailOpen(true);
  };

  const toggleRowExpansion = (employeeId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(employeeId)) {
      newExpanded.delete(employeeId);
    } else {
      newExpanded.add(employeeId);
    }
    setExpandedRows(newExpanded);
  };

  const handleSaveEmployee = () => {
    if (editingEmployee) {
      setEmployees(employees.map(emp => 
        emp.id === editingEmployee.id 
          ? { 
              ...emp, 
              ...formData,
              totalHours: emp.totalHours,
              unitsWorked: emp.unitsWorked,
              performance: emp.performance,
              lastActive: emp.lastActive,
              availability: emp.availability
            }
          : emp
      ));
    } else {
      const newEmployee: Employee = {
        id: Date.now().toString(),
        ...formData,
        hireDate: new Date().toISOString().split('T')[0],
        totalHours: 0,
        unitsWorked: 0,
        performance: 0,
        lastActive: new Date().toISOString().split('T')[0],
        availability: {
          monday: { available: false, startTime: '', endTime: '' },
          tuesday: { available: false, startTime: '', endTime: '' },
          wednesday: { available: false, startTime: '', endTime: '' },
          thursday: { available: false, startTime: '', endTime: '' },
          friday: { available: false, startTime: '', endTime: '' },
          saturday: { available: false, startTime: '', endTime: '' },
          sunday: { available: false, startTime: '', endTime: '' }
        }
      };
      setEmployees([...employees, newEmployee]);
    }
    setIsDialogOpen(false);
  };

  const handleDeleteEmployee = (id: string) => {
    setEmployees(employees.filter(emp => emp.id !== id));
  };

  const handleResetUsername = (employee: Employee) => {
    setResetUsernameEmployee(employee);
    setIsResetUsernameDialogOpen(true);
  };

  const handleConfirmResetUsername = () => {
    if (resetUsernameEmployee) {
      // In a real application, this would make an API call to reset the username
      console.log(`Resetting username for ${resetUsernameEmployee.name}`);
      // For demo purposes, we'll just show a success message
      setIsResetUsernameDialogOpen(false);
      setResetUsernameEmployee(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            {isUnitCoordinator ? 'Team Management' : 'Facilitator Management'}
          </h2>
          <p className="text-muted-foreground">
            {isUnitCoordinator 
              ? 'Manage your unit team members and their information' 
              : 'Comprehensive facilitator oversight, performance tracking, and workforce management'
            }
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Dialog 
            open={isDialogOpen} 
            onOpenChange={(open) => {
              if (open) {
                handleAddEmployee();
              } else {
                setIsDialogOpen(false);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Facilitator
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>
                  {editingEmployee ? 'Edit Facilitator' : 'Add New Facilitator'}
                </DialogTitle>
                <DialogDescription>
                  {editingEmployee ? 'Update facilitator information and details.' : 'Add a new facilitator with their contact information and qualifications.'}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter email address"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      value={formData.hourlyRate}
                      onChange={(e) => setFormData({ ...formData, hourlyRate: parseInt(e.target.value) || 25 })}
                      placeholder="25"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="position">Position</Label>
                    <Select value={formData.position} onValueChange={(value) => setFormData({ ...formData, position: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Lab Facilitator">Lab Facilitator</SelectItem>
                        <SelectItem value="Senior Lab Facilitator">Senior Lab Facilitator</SelectItem>
                        <SelectItem value="Teaching Assistant">Teaching Assistant</SelectItem>
                        <SelectItem value="Graduate Assistant">Graduate Assistant</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="department">Department</Label>
                    <Select value={formData.department} onValueChange={(value) => setFormData({ ...formData, department: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Engineering">Engineering</SelectItem>
                        <SelectItem value="Computer Science">Computer Science</SelectItem>
                        <SelectItem value="Data Science">Data Science</SelectItem>
                        <SelectItem value="Mathematics">Mathematics</SelectItem>
                        <SelectItem value="Physics">Physics</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="experienceLevel">Experience Level</Label>
                    <Select 
                      value={formData.experienceLevel} 
                      onValueChange={(value: 'junior' | 'senior' | 'expert') => setFormData({ ...formData, experienceLevel: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="junior">Junior</SelectItem>
                        <SelectItem value="senior">Senior</SelectItem>
                        <SelectItem value="expert">Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(value: 'active' | 'inactive') => setFormData({ ...formData, status: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveEmployee}>
                  {editingEmployee ? 'Update' : 'Add'} Facilitator
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="directory" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Directory
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          {/* System Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{systemStats.totalFacilitators}</p>
                    <p className="text-sm text-muted-foreground">Total Facilitators</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{systemStats.activeFacilitators}</p>
                    <p className="text-sm text-muted-foreground">Active</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{systemStats.totalHoursWorked.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Hours</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <Star className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{systemStats.averageRating.toFixed(1)}</p>
                    <p className="text-sm text-muted-foreground">Avg Rating</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats and Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Workforce Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Expert Level</span>
                    <span className="text-sm font-medium">
                      {employees.filter(e => e.experienceLevel === 'expert').length}
                    </span>
                  </div>
                  <Progress 
                    value={(employees.filter(e => e.experienceLevel === 'expert').length / employees.length) * 100} 
                    className="h-2" 
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Senior Level</span>
                    <span className="text-sm font-medium">
                      {employees.filter(e => e.experienceLevel === 'senior').length}
                    </span>
                  </div>
                  <Progress 
                    value={(employees.filter(e => e.experienceLevel === 'senior').length / employees.length) * 100} 
                    className="h-2" 
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Junior Level</span>
                    <span className="text-sm font-medium">
                      {employees.filter(e => e.experienceLevel === 'junior').length}
                    </span>
                  </div>
                  <Progress 
                    value={(employees.filter(e => e.experienceLevel === 'junior').length / employees.length) * 100} 
                    className="h-2" 
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      <span>Send Bulk Notifications</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Notify all active facilitators</span>
                  </div>
                </Button>
                
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>Schedule Training Session</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Organize skill development</span>
                  </div>
                </Button>
                
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      <span>Performance Review</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Conduct quarterly assessments</span>
                  </div>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="directory" className="space-y-6 mt-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search facilitators by name, email, or skills..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">Filters:</span>
                  </div>

                  <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      <SelectItem value="Engineering">Engineering</SelectItem>
                      <SelectItem value="Computer Science">Computer Science</SelectItem>
                      <SelectItem value="Data Science">Data Science</SelectItem>
                      <SelectItem value="Mathematics">Mathematics</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={experienceFilter} onValueChange={setExperienceFilter}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Experience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="junior">Junior</SelectItem>
                      <SelectItem value="senior">Senior</SelectItem>
                      <SelectItem value="expert">Expert</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[100px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>

                  {(searchTerm || departmentFilter !== 'all' || experienceFilter !== 'all' || statusFilter !== 'all') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearchTerm('');
                        setDepartmentFilter('all');
                        setExperienceFilter('all');
                        setStatusFilter('all');
                      }}
                      className="h-8 px-2 text-xs"
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>

                <div className="text-sm text-muted-foreground">
                  Showing {filteredEmployees.length} of {employees.length} facilitators
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Compact Facilitator List */}
          <Card>
            <CardContent className="p-0">
              <div className="space-y-0">
                {filteredEmployees.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                    <p className="text-muted-foreground mb-2">No facilitators found</p>
                    <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  filteredEmployees.map((employee, index) => (
                    <div key={employee.id} className={`border-b border-border last:border-b-0 ${index === 0 ? 'rounded-t-lg' : ''} ${index === filteredEmployees.length - 1 ? 'rounded-b-lg' : ''}`}>
                      {/* Compact Row */}
                      <div className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          {/* Name and Basic Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                              <h3 className="font-semibold text-foreground truncate">{employee.name}</h3>
                              <Badge variant={employee.experienceLevel === 'expert' ? 'default' : 
                                           employee.experienceLevel === 'senior' ? 'secondary' : 'outline'}
                                     className="text-xs capitalize flex-shrink-0">
                                {employee.experienceLevel}
                              </Badge>
                              <Badge variant={employee.status === 'active' ? 'default' : 'secondary'} className="text-xs flex-shrink-0">
                                {employee.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>{employee.position}</span>
                              <span>•</span>
                              <span>{employee.department}</span>
                              <span>•</span>
                              <div className="flex items-center gap-1">
                                {Array.from({length: Math.floor(employee.performance)}).map((_, i) => (
                                  <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                ))}
                                <span className="ml-1">{employee.performance.toFixed(1)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Quick Stats */}
                          <div className="hidden md:flex items-center gap-6 text-sm">
                            <div className="text-center">
                              <div className="font-medium text-foreground">{employee.totalHours}h</div>
                              <div className="text-xs text-muted-foreground">Hours</div>
                            </div>
                            <div className="text-center">
                              <div className="font-medium text-foreground">{employee.unitsWorked}</div>
                              <div className="text-xs text-muted-foreground">Units</div>
                            </div>
                            <div className="text-center">
                              <div className="font-medium text-foreground">${employee.hourlyRate}</div>
                              <div className="text-xs text-muted-foreground">Rate</div>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 ml-4">
                          <Button size="sm" variant="outline" onClick={() => handleEditEmployee(employee)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleResetUsername(employee)}>
                            <Key className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => toggleRowExpansion(employee.id)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${
                              expandedRows.has(employee.id) ? 'rotate-180' : ''
                            }`} />
                          </Button>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {expandedRows.has(employee.id) && (
                        <div className="px-4 pb-4 pt-0 bg-muted/20 border-t border-border">
                          <div className="space-y-4">
                            {/* Contact Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium text-foreground mb-2">Contact Information</h4>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                    <span>{employee.email}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                    <span>{employee.phone}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <span>Hired: {new Date(employee.hireDate).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>

                              <div>
                                <h4 className="font-medium text-foreground mb-2">Performance Metrics</h4>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Overall Rating</span>
                                    <div className="flex items-center gap-1">
                                      {Array.from({length: Math.floor(employee.performance)}).map((_, i) => (
                                        <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                      ))}
                                      <span className="ml-1 font-medium">{employee.performance.toFixed(1)}</span>
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Total Hours</span>
                                    <span className="font-medium">{employee.totalHours}h</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Units Worked</span>
                                    <span className="font-medium">{employee.unitsWorked}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Hourly Rate</span>
                                    <span className="font-medium">${employee.hourlyRate}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Last Active</span>
                                    <span className="font-medium">{new Date(employee.lastActive).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Skills and Certifications */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium text-foreground mb-2">Skills & Expertise</h4>
                                <div className="flex flex-wrap gap-1">
                                  {employee.skills.map((skill, index) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-medium text-foreground mb-2">Certifications</h4>
                                <div className="space-y-1">
                                  {employee.certifications.length > 0 ? (
                                    employee.certifications.map((cert, index) => (
                                      <div key={index} className="flex items-center gap-2 text-sm">
                                        <Award className="h-4 w-4 text-green-600" />
                                        <span>{cert}</span>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-sm text-muted-foreground">No certifications on record</p>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Availability Summary */}
                            <div>
                              <h4 className="font-medium text-foreground mb-2">Weekly Availability</h4>
                              <div className="flex flex-wrap gap-2">
                                {Object.entries(employee.availability).map(([day, times]) => (
                                  <Badge 
                                    key={day}
                                    variant={times.available ? "default" : "secondary"}
                                    className="text-xs capitalize"
                                  >
                                    {day.slice(0, 3)}
                                    {times.available && times.startTime && times.endTime && (
                                      <span className="ml-1">
                                        {times.startTime}-{times.endTime}
                                      </span>
                                    )}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* Action Buttons in Expanded View */}
                            <div className="flex gap-2 pt-2 border-t border-border">
                              <Button size="sm" variant="outline" onClick={() => handleViewEmployee(employee)}>
                                <User className="h-4 w-4 mr-2" />
                                View Full Profile
                              </Button>
                              <Button size="sm" variant="outline">
                                <MessageSquare className="h-4 w-4 mr-2" />
                                Message
                              </Button>
                              <Button size="sm" variant="outline">
                                <Calendar className="h-4 w-4 mr-2" />
                                Schedule
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>


      </Tabs>

      {/* Employee Detail Dialog */}
      <Dialog open={isEmployeeDetailOpen} onOpenChange={setIsEmployeeDetailOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {selectedEmployee?.name}
            </DialogTitle>
            <DialogDescription>
              Detailed facilitator profile and performance history
            </DialogDescription>
          </DialogHeader>
          
          {selectedEmployee && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{selectedEmployee.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{selectedEmployee.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Hired: {new Date(selectedEmployee.hireDate).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Overall Rating</span>
                      <div className="flex items-center gap-1">
                        {Array.from({length: Math.floor(selectedEmployee.performance)}).map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        ))}
                        <span className="text-sm ml-1">{selectedEmployee.performance.toFixed(1)}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Hours</span>
                      <span className="text-sm font-medium">{selectedEmployee.totalHours}h</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Units Worked</span>
                      <span className="text-sm font-medium">{selectedEmployee.unitsWorked}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Hourly Rate</span>
                      <span className="text-sm font-medium">${selectedEmployee.hourlyRate}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Skills & Expertise</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {selectedEmployee.skills.map((skill, index) => (
                        <Badge key={index} variant="outline">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Certifications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {selectedEmployee.certifications.map((cert, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Award className="h-4 w-4 text-green-600" />
                          <span className="text-sm">{cert}</span>
                        </div>
                      ))}
                      {selectedEmployee.certifications.length === 0 && (
                        <p className="text-sm text-muted-foreground">No certifications on record</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reset Credentials Dialog */}
      <Dialog open={isResetUsernameDialogOpen} onOpenChange={setIsResetUsernameDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Reset Credentials</DialogTitle>
            <DialogDescription>
              Choose what to reset for {resetUsernameEmployee?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-3 p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <h4 className="font-medium">Reset Username</h4>
              </div>
              <p className="text-sm text-muted-foreground pl-5">
                Reset username for {resetUsernameEmployee?.name}. New login will be emailed.
              </p>
              <div className="pl-5">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleConfirmResetUsername}
                  className="w-full"
                >
                  Reset Username
                </Button>
              </div>
            </div>

            <div className="space-y-3 p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <h4 className="font-medium">Reset Password</h4>
              </div>
              <p className="text-sm text-muted-foreground pl-5">
                Reset password for {resetUsernameEmployee?.name}. A temporary password will be emailed.
              </p>
              <div className="pl-5">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    if (resetUsernameEmployee) {
                      console.log(`Resetting password for ${resetUsernameEmployee.name}`);
                      setIsResetUsernameDialogOpen(false);
                      setResetUsernameEmployee(null);
                    }
                  }}
                  className="w-full"
                >
                  Reset Password
                </Button>
              </div>
            </div>

            <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <h4 className="font-medium">Reset Both</h4>
              </div>
              <p className="text-sm text-muted-foreground pl-5">
                Reset both username and password for {resetUsernameEmployee?.name}.
              </p>
              <div className="pl-5">
                <Button 
                  size="sm"
                  onClick={() => {
                    if (resetUsernameEmployee) {
                      console.log(`Resetting both username and password for ${resetUsernameEmployee.name}`);
                      setIsResetUsernameDialogOpen(false);
                      setResetUsernameEmployee(null);
                    }
                  }}
                  className="w-full"
                >
                  Reset Both
                </Button>
              </div>
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <Button variant="outline" onClick={() => setIsResetUsernameDialogOpen(false)}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}