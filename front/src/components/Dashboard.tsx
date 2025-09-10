import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Users, Clock, AlertTriangle, CheckCircle } from 'lucide-react';

export function Dashboard() {
  const stats = [
    {
      title: 'Total Employees',
      value: '24',
      icon: Users,
      change: '+2 this month',
      color: 'text-blue-600'
    },
    {
      title: 'Hours Scheduled',
      value: '168',
      icon: Clock,
      change: 'This week',
      color: 'text-green-600'
    },
    {
      title: 'Open Shifts',
      value: '3',
      icon: AlertTriangle,
      change: 'Need coverage',
      color: 'text-orange-600'
    },
    {
      title: 'Completed Shifts',
      value: '87%',
      icon: CheckCircle,
      change: 'This week',
      color: 'text-green-600'
    }
  ];

  const recentActivity = [
    { employee: 'Sarah Johnson', action: 'Shift completed', time: '2 hours ago', type: 'completed' },
    { employee: 'Mike Chen', action: 'Called in sick', time: '3 hours ago', type: 'absent' },
    { employee: 'Emma Davis', action: 'Overtime approved', time: '5 hours ago', type: 'overtime' },
    { employee: 'John Smith', action: 'Schedule updated', time: '1 day ago', type: 'updated' }
  ];

  const upcomingShifts = [
    { employee: 'Sarah Johnson', shift: 'Morning Shift', time: '8:00 AM - 4:00 PM', date: 'Today' },
    { employee: 'Mike Chen', shift: 'Evening Shift', time: '4:00 PM - 12:00 AM', date: 'Today' },
    { employee: 'Emma Davis', shift: 'Night Shift', time: '12:00 AM - 8:00 AM', date: 'Tomorrow' },
    { employee: 'John Smith', shift: 'Morning Shift', time: '8:00 AM - 4:00 PM', date: 'Tomorrow' }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <p className="font-medium">{activity.employee}</p>
                    <p className="text-sm text-muted-foreground">{activity.action}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={activity.type === 'completed' ? 'default' : 
                              activity.type === 'absent' ? 'destructive' : 
                              activity.type === 'overtime' ? 'secondary' : 'outline'}
                    >
                      {activity.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Shifts */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Shifts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingShifts.map((shift, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <p className="font-medium">{shift.employee}</p>
                    <p className="text-sm text-muted-foreground">{shift.shift}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-medium">{shift.time}</span>
                    <span className="text-xs text-muted-foreground">{shift.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}