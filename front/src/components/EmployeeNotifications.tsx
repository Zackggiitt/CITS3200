import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Bell, CheckCircle, AlertCircle, Clock, User, Calendar, 
  MessageSquare, X, Check, Archive, Filter, Trash2
} from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'urgent';
  category: 'schedule' | 'assignment' | 'system' | 'message';
  unitCode?: string;
  timestamp: string;
  read: boolean;
  actionRequired?: boolean;
}

interface EmployeeNotificationsProps {
  employeeName: string;
  isUnitCoordinator?: boolean;
  selectedUnitId?: string | null;
  unitCode?: string;
}

export function EmployeeNotifications({ 
  employeeName, 
  isUnitCoordinator = false, 
  selectedUnitId = null,
  unitCode = 'All Units'
}: EmployeeNotificationsProps) {
  // Mock notifications data
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Schedule Update',
      message: 'Your lab session for Design Fundamentals has been moved to Engineering Lab B.',
      type: 'info',
      category: 'schedule',
      unitCode: 'GENG2000',
      timestamp: '2 hours ago',
      read: false,
      actionRequired: true
    },
    {
      id: '2',
      title: 'New Assignment',
      message: 'You have been assigned to the CAD Workshop session on Wednesday 14:00-16:00.',
      type: 'success',
      category: 'assignment',
      unitCode: 'GENG2000',
      timestamp: '4 hours ago',
      read: false
    },
    {
      id: '3',
      title: 'Registration Reminder',
      message: 'Jessica Wu has not completed her profile setup. Please follow up.',
      type: 'warning',
      category: 'system',
      unitCode: 'GENG2000',
      timestamp: '1 day ago',
      read: true,
      actionRequired: true
    },
    {
      id: '4',
      title: 'Time Off Request',
      message: 'Emma Davis has requested time off for March 15-16. Please review.',
      type: 'info',
      category: 'message',
      unitCode: 'COMP2005',
      timestamp: '1 day ago',
      read: false,
      actionRequired: true
    },
    {
      id: '5',
      title: 'System Maintenance',
      message: 'The scheduling system will be offline for maintenance on Sunday 2:00-4:00 AM.',
      type: 'warning',
      category: 'system',
      timestamp: '2 days ago',
      read: true
    },
    {
      id: '6',
      title: 'Schedule Published',
      message: 'The schedule for COMP2005 has been published and facilitators have been notified.',
      type: 'success',
      category: 'schedule',
      unitCode: 'COMP2005',
      timestamp: '3 days ago',
      read: true
    }
  ]);

  const [filter, setFilter] = useState<'all' | 'unread' | 'action_required'>('all');

  // Filter notifications based on unit context and current filter
  const filteredNotifications = notifications.filter(notification => {
    // Apply unit filter if selectedUnitId is provided
    if (selectedUnitId && notification.unitCode) {
      // For unit coordinators, we need to match the unit code
      // This is a simplified approach - in real app, you'd match by unit ID
      const unitCodes = ['GENG2000', 'COMP2005', 'DATA3002'];
      const selectedIndex = ['1', '2', '3'].indexOf(selectedUnitId);
      const expectedUnitCode = unitCodes[selectedIndex];
      
      if (notification.unitCode !== expectedUnitCode) {
        return false;
      }
    }

    // Apply additional filters
    switch (filter) {
      case 'unread':
        return !notification.read;
      case 'action_required':
        return notification.actionRequired;
      default:
        return true;
    }
  });

  const unreadCount = filteredNotifications.filter(n => !n.read).length;
  const actionRequiredCount = filteredNotifications.filter(n => n.actionRequired).length;

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => 
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-orange-600" />;
      case 'urgent':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Bell className="h-4 w-4 text-blue-600" />;
    }
  };

  const getNotificationBadge = (type: string) => {
    switch (type) {
      case 'success':
        return <Badge variant="default" className="bg-green-100 text-green-800">Success</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Warning</Badge>;
      case 'urgent':
        return <Badge variant="destructive">Urgent</Badge>;
      default:
        return <Badge variant="outline">Info</Badge>;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'schedule':
        return <Calendar className="h-3 w-3" />;
      case 'assignment':
        return <User className="h-3 w-3" />;
      case 'message':
        return <MessageSquare className="h-3 w-3" />;
      default:
        return <Bell className="h-3 w-3" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Notifications</h2>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{filteredNotifications.length} total</span>
            {unreadCount > 0 && <span>{unreadCount} unread</span>}
            {actionRequiredCount > 0 && <span>{actionRequiredCount} require action</span>}
            {selectedUnitId && <span>• Showing: {unitCode}</span>}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              <Check className="h-4 w-4 mr-2" />
              Mark All Read
            </Button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={(value) => setFilter(value as any)}>
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="all" className="flex items-center gap-2">
            All
            <Badge variant="secondary" className="ml-1 text-xs">
              {notifications.filter(n => !selectedUnitId || !n.unitCode || n.unitCode === unitCode).length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="unread" className="flex items-center gap-2">
            Unread
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-1 text-xs">
                {unreadCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="action_required" className="flex items-center gap-2">
            Action Required
            {actionRequiredCount > 0 && (
              <Badge variant="destructive" className="ml-1 text-xs">
                {actionRequiredCount}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-6">
          {filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Bell className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
                <h3 className="text-lg font-medium mb-2">No notifications</h3>
                <p className="text-muted-foreground">
                  {filter === 'unread' && 'All notifications have been read.'}
                  {filter === 'action_required' && 'No notifications require action.'}
                  {filter === 'all' && selectedUnitId && `No notifications for ${unitCode}.`}
                  {filter === 'all' && !selectedUnitId && 'You have no notifications at this time.'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notification) => (
                <Card 
                  key={notification.id} 
                  className={`transition-colors ${
                    !notification.read ? 'bg-blue-50/50 border-blue-200' : ''
                  } ${
                    notification.actionRequired ? 'border-l-4 border-l-orange-500' : ''
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="flex-shrink-0 mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className={`font-medium truncate ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {notification.title}
                            </h4>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0"></div>
                            )}
                          </div>
                          
                          <p className={`text-sm mb-2 ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {notification.timestamp}
                            </span>
                            <span className="flex items-center gap-1">
                              {getCategoryIcon(notification.category)}
                              {notification.category}
                            </span>
                            {notification.unitCode && (
                              <Badge variant="outline" className="text-xs">
                                {notification.unitCode}
                              </Badge>
                            )}
                            {notification.actionRequired && (
                              <Badge variant="secondary" className="bg-orange-100 text-orange-800 text-xs">
                                Action Required
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {!notification.read && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => markAsRead(notification.id)}
                            className="h-8 w-8 p-0"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => deleteNotification(notification.id)}
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Actions for Unit Coordinators */}
      {isUnitCoordinator && actionRequiredCount > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              Actions Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredNotifications
                .filter(n => n.actionRequired)
                .slice(0, 3)
                .map((notification) => (
                <div key={notification.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{notification.title}</p>
                    <p className="text-sm text-muted-foreground truncate">{notification.message}</p>
                  </div>
                  <div className="flex gap-2 ml-3">
                    <Button size="sm" variant="outline">
                      View
                    </Button>
                    <Button size="sm">
                      Action
                    </Button>
                  </div>
                </div>
              ))}
              
              {filteredNotifications.filter(n => n.actionRequired).length > 3 && (
                <div className="text-center pt-2">
                  <Button variant="ghost" size="sm">
                    View all {filteredNotifications.filter(n => n.actionRequired).length} items requiring action
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}