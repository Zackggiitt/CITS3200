import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { 
  BarChart3, Users, Calendar, CheckCircle, AlertTriangle, Clock, 
  TrendingUp, Target, Activity, Bell, FileText, MapPin, GraduationCap,
  UserCheck, ClockIcon, BookOpen, Settings, RefreshCw, Eye,
  CalendarDays, Building2, CheckSquare, Mail, User, Zap, 
  PieChart, TrendingDown, ArrowRight, Plus, Edit, Send,
  FlaskConical, Timer, UserPlus, AlertCircle, ExternalLink,
  MessageSquare, Globe, Wifi, Database, Clock3, Filter,
  Search, SortAsc, Download, Upload, Archive
} from 'lucide-react';

interface UCInformationDashboardProps {
  coordinatorName: string;
  selectedUnitId: string;
  selectedUnit: any;
}

interface SystemAlert {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: string;
  actionRequired: boolean;
  unit?: string;
}

interface KPIMetric {
  id: string;
  label: string;
  value: number | string;
  target?: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: string;
  category: 'performance' | 'efficiency' | 'satisfaction' | 'compliance';
  status: 'good' | 'warning' | 'critical';
}

interface ResourceUsage {
  id: string;
  name: string;
  type: 'venue' | 'equipment' | 'facilitator' | 'system';
  utilization: number;
  capacity: number;
  status: 'available' | 'busy' | 'maintenance' | 'offline';
  nextAvailable?: string;
}

export function UCInformationDashboard({ coordinatorName, selectedUnitId, selectedUnit }: UCInformationDashboardProps) {
  const [activeView, setActiveView] = useState<'overview' | 'alerts' | 'metrics' | 'resources'>('overview');
  const [refreshing, setRefreshing] = useState(false);

  // Use the passed selectedUnit directly instead of finding it
  
  // Generate alerts based on selected unit data
  const systemAlerts: SystemAlert[] = [];
  
  if (selectedUnit) {
    // Add alerts for unassigned sessions
    const unassignedSessions = selectedUnit.labs?.filter((lab: any) => lab.status === 'unassigned') || [];
    if (unassignedSessions.length > 0) {
      systemAlerts.push({
        id: 'unassigned-sessions',
        type: 'critical',
        title: 'Sessions Need Assignment',
        message: `${selectedUnit.code} has ${unassignedSessions.length} unassigned session${unassignedSessions.length !== 1 ? 's' : ''} for next week`,
        timestamp: '5 minutes ago',
        actionRequired: true,
        unit: selectedUnit.code
      });
    }

    // Add alerts for pending approvals
    const pendingApprovals = selectedUnit.pendingApprovals || [];
    if (pendingApprovals.length > 0) {
      const highPriorityApprovals = pendingApprovals.filter((approval: any) => approval.urgency === 'high');
      if (highPriorityApprovals.length > 0) {
        systemAlerts.push({
          id: 'pending-approvals',
          type: 'warning',
          title: 'Urgent Approvals Needed',
          message: `${highPriorityApprovals.length} high-priority approval${highPriorityApprovals.length !== 1 ? 's' : ''} waiting for your review`,
          timestamp: '10 minutes ago',
          actionRequired: true,
          unit: selectedUnit.code
        });
      }
    }

    // Add alerts for incomplete facilitator profiles
    const incompleteFacilitators = selectedUnit.facilitators?.filter((f: any) => f.registrationStatus === 'profile_incomplete') || [];
    if (incompleteFacilitators.length > 0) {
      systemAlerts.push({
        id: 'incomplete-profiles',
        type: 'warning',
        title: 'Profiles Need Completion',
        message: `${incompleteFacilitators.length} facilitator${incompleteFacilitators.length !== 1 ? 's' : ''} need to complete their profile`,
        timestamp: '30 minutes ago',
        actionRequired: true,
        unit: selectedUnit.code
      });
    }

    // Add success alert for recent optimizations
    if (selectedUnit.lastScheduleRun) {
      systemAlerts.push({
        id: 'schedule-optimization',
        type: 'success',
        title: 'Auto-Scheduling Complete',
        message: `${selectedUnit.code} schedule successfully optimized with high efficiency`,
        timestamp: '2 hours ago',
        actionRequired: false,
        unit: selectedUnit.code
      });
    }
  }

  // Add system-wide alerts
  systemAlerts.push({
    id: 'system-maintenance',
    type: 'info',
    title: 'System Maintenance',
    message: 'Scheduled maintenance window tomorrow 2-4 AM',
    timestamp: '1 hour ago',
    actionRequired: false
  });

  // Calculate KPI metrics based on selected unit
  const kpiMetrics: KPIMetric[] = [];
  
  if (selectedUnit) {
    const totalSessions = selectedUnit.labs?.length || 0;
    const assignedSessions = selectedUnit.labs?.filter((lab: any) => lab.status === 'assigned').length || 0;
    const scheduleCompletion = totalSessions > 0 ? Math.round((assignedSessions / totalSessions) * 100) : 0;
    
    const totalFacilitators = selectedUnit.facilitators?.length || 0;
    const activeFacilitators = selectedUnit.facilitators?.filter((f: any) => f.status === 'active').length || 0;
    const totalHours = selectedUnit.facilitators?.reduce((sum: number, f: any) => sum + f.weeklyHours, 0) || 0;
    const maxHours = selectedUnit.facilitators?.reduce((sum: number, f: any) => sum + f.maxWeeklyHours, 0) || 1;
    const utilization = Math.round((totalHours / maxHours) * 100);
    
    const registeredFacilitators = selectedUnit.facilitators?.filter((f: any) => f.registrationStatus === 'registered').length || 0;
    const trainingCompletion = totalFacilitators > 0 ? Math.round((registeredFacilitators / totalFacilitators) * 100) : 0;

    kpiMetrics.push(
      {
        id: '1',
        label: 'Schedule Completion',
        value: scheduleCompletion,
        target: 95,
        trend: scheduleCompletion >= 90 ? 'up' : scheduleCompletion >= 70 ? 'stable' : 'down',
        trendValue: scheduleCompletion >= 90 ? '+5%' : scheduleCompletion >= 70 ? '0%' : '-8%',
        category: 'performance',
        status: scheduleCompletion >= 90 ? 'good' : scheduleCompletion >= 70 ? 'warning' : 'critical'
      },
      {
        id: '2',
        label: 'Facilitator Utilization',
        value: utilization,
        target: 85,
        trend: utilization >= 80 ? 'up' : utilization >= 60 ? 'stable' : 'down',
        trendValue: utilization >= 80 ? '+3%' : utilization >= 60 ? '0%' : '-5%',
        category: 'efficiency',
        status: utilization >= 75 ? 'good' : utilization >= 50 ? 'warning' : 'critical'
      },
      {
        id: '3',
        label: 'Team Satisfaction',
        value: 4.6,
        target: 4.5,
        trend: 'up',
        trendValue: '+0.2',
        category: 'satisfaction',
        status: 'good'
      },
      {
        id: '4',
        label: 'Registration Rate',
        value: trainingCompletion,
        target: 100,
        trend: trainingCompletion >= 85 ? 'up' : trainingCompletion >= 70 ? 'stable' : 'down',
        trendValue: trainingCompletion >= 85 ? '+12%' : trainingCompletion >= 70 ? '+5%' : '-3%',
        category: 'compliance',
        status: trainingCompletion >= 85 ? 'good' : trainingCompletion >= 70 ? 'warning' : 'critical'
      },
      {
        id: '5',
        label: 'Active Facilitators',
        value: activeFacilitators,
        trend: activeFacilitators >= totalFacilitators * 0.8 ? 'up' : 'stable',
        trendValue: activeFacilitators >= totalFacilitators * 0.8 ? '+2' : '0',
        category: 'efficiency',
        status: activeFacilitators >= totalFacilitators * 0.8 ? 'good' : 'warning'
      },
      {
        id: '6',
        label: 'Weekly Hours',
        value: totalHours,
        trend: 'stable',
        trendValue: '0h',
        category: 'performance',
        status: 'good'
      }
    );
  }

  // Calculate resource usage based on selected unit
  const resources: ResourceUsage[] = [];
  
  if (selectedUnit) {
    // Add venue resources based on unit's labs
    const venues = [...new Set(selectedUnit.labs?.map((lab: any) => lab.location) || [])];
    venues.forEach((venue, index) => {
      const venueLabs = selectedUnit.labs.filter((lab: any) => lab.location === venue);
      const totalCapacity = venueLabs.reduce((sum: number, lab: any) => sum + lab.capacity, 0);
      const totalEnrolled = venueLabs.reduce((sum: number, lab: any) => sum + lab.enrolledStudents, 0);
      const utilization = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;
      
      resources.push({
        id: `venue-${index}`,
        name: venue,
        type: 'venue',
        utilization: totalEnrolled,
        capacity: totalCapacity,
        status: utilization > 90 ? 'busy' : utilization > 70 ? 'busy' : 'available',
        nextAvailable: utilization > 90 ? '2:00 PM' : undefined
      });
    });

    // Add facilitator resource
    const activeFacilitators = selectedUnit.facilitators?.filter((f: any) => f.status === 'active').length || 0;
    const totalFacilitators = selectedUnit.facilitators?.length || 0;
    resources.push({
      id: 'facilitators',
      name: 'Active Facilitators',
      type: 'facilitator',
      utilization: activeFacilitators,
      capacity: totalFacilitators,
      status: activeFacilitators >= totalFacilitators * 0.8 ? 'available' : 'busy'
    });

    // Add system resources
    resources.push(
      {
        id: 'scheduling',
        name: 'Scheduling System',
        type: 'system',
        utilization: 95,
        capacity: 100,
        status: 'available'
      },
      {
        id: 'equipment',
        name: 'Lab Equipment',
        type: 'equipment',
        utilization: 80,
        capacity: 100,
        status: 'available'
      }
    );
  }

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRefreshing(false);
  };

  const getAlertColor = (type: SystemAlert['type']) => {
    switch (type) {
      case 'critical': return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20';
      case 'warning': return 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20';
      case 'info': return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20';
      case 'success': return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20';
      default: return 'border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950/20';
    }
  };

  const getStatusColor = (status: KPIMetric['status']) => {
    switch (status) {
      case 'good': return 'text-green-700 dark:text-green-300';
      case 'warning': return 'text-orange-700 dark:text-orange-300';
      case 'critical': return 'text-red-700 dark:text-red-300';
      default: return 'text-gray-700 dark:text-gray-300';
    }
  };

  const getTrendIcon = (trend: KPIMetric['trend']) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'stable': return <div className="w-4 h-0.5 bg-gray-400 rounded" />;
    }
  };

  const getResourceStatusColor = (status: ResourceUsage['status']) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'busy': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'offline': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Information Dashboard
          </h1>
          <p className="text-muted-foreground">
            Real-time insights and metrics for {selectedUnit?.code || 'selected unit'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="h-9"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <div className="text-sm text-muted-foreground">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs value={activeView} onValueChange={(value) => setActiveView(value as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-12 p-1 bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-sm rounded-xl">
          <TabsTrigger
            value="overview"
            className="flex items-center gap-2 h-10 rounded-lg font-medium transition-all duration-200"
          >
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="alerts"
            className="flex items-center gap-2 h-10 rounded-lg font-medium transition-all duration-200"
          >
            <Bell className="h-4 w-4" />
            Alerts
            {systemAlerts.filter(alert => alert.actionRequired).length > 0 && (
              <Badge variant="destructive" className="text-xs h-5 px-1.5">
                {systemAlerts.filter(alert => alert.actionRequired).length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="metrics"
            className="flex items-center gap-2 h-10 rounded-lg font-medium transition-all duration-200"
          >
            <Target className="h-4 w-4" />
            KPIs
          </TabsTrigger>
          <TabsTrigger
            value="resources"
            className="flex items-center gap-2 h-10 rounded-lg font-medium transition-all duration-200"
          >
            <Building2 className="h-4 w-4" />
            Resources
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6 space-y-6">
          {/* Critical Alerts Summary */}
          <Card className="border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-950/20">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-200">
                <AlertTriangle className="h-5 w-5" />
                Action Required
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {systemAlerts.filter(alert => alert.actionRequired).map((alert) => (
                  <div key={alert.id} className="flex items-start justify-between p-3 bg-white/50 dark:bg-gray-900/20 rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-red-900 dark:text-red-100">{alert.title}</span>
                        {alert.unit && (
                          <Badge variant="outline" className="text-xs">
                            {alert.unit}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-red-700 dark:text-red-300">{alert.message}</p>
                      <p className="text-xs text-red-600 dark:text-red-400">{alert.timestamp}</p>
                    </div>
                    <Button size="sm" variant="outline" className="shrink-0">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Schedule Status */}
            <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                    <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    87%
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Schedule Completion</span>
                      <span className="text-xs text-muted-foreground">Target: 95%</span>
                    </div>
                    <Progress value={87} className="h-2" />
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-green-600 dark:text-green-400">+5% this week</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Team Performance */}
            <Card className="border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
                    <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    4.6/5
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Team Satisfaction</span>
                      <span className="text-xs text-muted-foreground">Target: 4.5</span>
                    </div>
                    <Progress value={92} className="h-2" />
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-green-600 dark:text-green-400">+0.2 improvement</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Health */}
            <Card className="border-purple-200 bg-purple-50/50 dark:border-purple-800 dark:bg-purple-950/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                    <Wifi className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    98.5%
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">System Uptime</span>
                      <span className="text-xs text-muted-foreground">Last 30 days</span>
                    </div>
                    <Progress value={98.5} className="h-2" />
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-green-600 dark:text-green-400">All systems operational</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <Calendar className="h-5 w-5" />
                  Schedule Review
                </Button>
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <Users className="h-5 w-5" />
                  Team Dashboard
                </Button>
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <FileText className="h-5 w-5" />
                  Generate Report
                </Button>
                <Button variant="outline" className="h-16 flex-col gap-2">
                  <Settings className="h-5 w-5" />
                  Unit Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">System Alerts</h3>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Archive className="h-4 w-4 mr-2" />
                Archive All
              </Button>
            </div>
          </div>
          
          <div className="space-y-3">
            {systemAlerts.map((alert) => (
              <Card key={alert.id} className={getAlertColor(alert.type)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{alert.title}</span>
                        {alert.unit && (
                          <Badge variant="outline" className="text-xs">
                            {alert.unit}
                          </Badge>
                        )}
                        {alert.actionRequired && (
                          <Badge variant="destructive" className="text-xs">
                            Action Required
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{alert.message}</p>
                      <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {alert.actionRequired && (
                        <Button size="sm">
                          Resolve
                        </Button>
                      )}
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* KPIs Tab */}
        <TabsContent value="metrics" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kpiMetrics.map((metric) => (
              <Card key={metric.id}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">
                        {metric.label}
                      </span>
                      {getTrendIcon(metric.trend)}
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-baseline gap-2">
                        <span className={`text-2xl font-bold ${getStatusColor(metric.status)}`}>
                          {metric.value}
                          {typeof metric.value === 'number' && metric.target && '%'}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {metric.trendValue}
                        </span>
                      </div>
                      
                      {metric.target && typeof metric.value === 'number' && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span>Target: {metric.target}%</span>
                            <span>{metric.value}%</span>
                          </div>
                          <Progress 
                            value={(metric.value / metric.target) * 100} 
                            className="h-2" 
                          />
                        </div>
                      )}
                    </div>
                    
                    <Badge 
                      variant="outline" 
                      className={`text-xs capitalize ${
                        metric.status === 'good' ? 'border-green-200 text-green-700 bg-green-50 dark:border-green-800 dark:text-green-300 dark:bg-green-950/20' :
                        metric.status === 'warning' ? 'border-orange-200 text-orange-700 bg-orange-50 dark:border-orange-800 dark:text-orange-300 dark:bg-orange-950/20' :
                        'border-red-200 text-red-700 bg-red-50 dark:border-red-800 dark:text-red-300 dark:bg-red-950/20'
                      }`}
                    >
                      {metric.category}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Resources Tab */}
        <TabsContent value="resources" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Resource Utilization */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Resource Utilization
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {resources.map((resource) => (
                  <div key={resource.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-sm font-medium">{resource.name}</span>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${getResourceStatusColor(resource.status)}`}
                          >
                            {resource.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground capitalize">
                            {resource.type}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {resource.utilization}/{resource.capacity}
                        </div>
                        {resource.nextAvailable && (
                          <div className="text-xs text-muted-foreground">
                            Next: {resource.nextAvailable}
                          </div>
                        )}
                      </div>
                    </div>
                    <Progress 
                      value={(resource.utilization / resource.capacity) * 100} 
                      className="h-2"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* System Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  System Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium">Scheduling System</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-green-100 text-green-700 border-green-200">
                      Online
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium">Notification Service</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-green-100 text-green-700 border-green-200">
                      Online
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm font-medium">Backup System</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-700 border-yellow-200">
                      Maintenance
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium">Database</span>
                    </div>
                    <Badge variant="outline" className="text-xs bg-green-100 text-green-700 border-green-200">
                      Online
                    </Badge>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <span>Last Health Check:</span>
                    <span className="text-muted-foreground">2 minutes ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}