import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarFallback } from './ui/avatar';
import { ArrowRightLeft, Clock, Calendar, MapPin, Check, X, AlertCircle, Users, CheckCircle } from 'lucide-react';

interface SessionSwapRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  targetId: string;
  targetName: string;
  proposerSession: {
    id: string;
    date: string;
    time: string;
    position: string;
    location: string;
  };
  requestedSession: {
    id: string;
    date: string;
    time: string;
    position: string;
    location: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  respondedAt?: string;
  notes?: string;
}

interface SessionSwapRequestsProps {
  isUnitCoordinator?: boolean;
  selectedUnitId?: string;
}

export function ShiftSwapRequests({ isUnitCoordinator = false, selectedUnitId }: SessionSwapRequestsProps) {
  const [requests, setRequests] = useState<SessionSwapRequest[]>([
    {
      id: '1',
      requesterId: '2',
      requesterName: 'Mike Chen',
      targetId: '1',
      targetName: 'Sarah Johnson',
      proposerSession: {
        id: 'session1',
        date: 'Saturday, Jan 28',
        time: '8:00 AM - 4:00 PM',
        position: 'Lab Facilitator',
        location: 'Room 1.10'
      },
      requestedSession: {
        id: 'session2',
        date: 'Sunday, Jan 29',
        time: '4:00 PM - 12:00 AM',
        position: 'Lab Facilitator',
        location: 'Room 1.10'
      },
      status: 'pending',
      requestedAt: '2 hours ago'
    },
    {
      id: '2',
      requesterId: '3',
      requesterName: 'Emma Davis',
      targetId: '4',
      targetName: 'Alex Rodriguez',
      proposerSession: {
        id: 'session3',
        date: 'Monday, Jan 30',
        time: '6:00 AM - 2:00 PM',
        position: 'Lab Facilitator',
        location: 'Research Wing'
      },
      requestedSession: {
        id: 'session4',
        date: 'Monday, Jan 30',
        time: '4:00 PM - 12:00 AM',
        position: 'Lab Facilitator',
        location: 'Room 1.10'
      },
      status: 'approved',
      requestedAt: '1 day ago',
      respondedAt: '1 day ago',
      notes: 'Approved due to Emma\'s experience handling both locations.'
    },
    {
      id: '3',
      requesterId: '5',
      requesterName: 'Lisa Wang',
      targetId: '2',
      targetName: 'Mike Chen',
      proposerSession: {
        id: 'session5',
        date: 'Tuesday, Jan 31',
        time: '2:00 PM - 10:00 PM',
        position: 'Lab Facilitator',
        location: 'Branch A'
      },
      requestedSession: {
        id: 'session6',
        date: 'Tuesday, Jan 31',
        time: '8:00 AM - 4:00 PM',
        position: 'Lab Facilitator',
        location: 'Room 1.10'
      },
      status: 'rejected',
      requestedAt: '3 days ago',
      respondedAt: '2 days ago',
      notes: 'Rejected due to coverage requirements at Branch A during evening hours.'
    },
    {
      id: '4',
      requesterId: '6',
      requesterName: 'John Smith',
      targetId: '3',
      targetName: 'Emma Davis',
      proposerSession: {
        id: 'session7',
        date: 'Wednesday, Feb 1',
        time: '10:00 AM - 6:00 PM',
        position: 'Lab Facilitator',
        location: 'Room 1.10'
      },
      requestedSession: {
        id: 'session8',
        date: 'Wednesday, Feb 1',
        time: '6:00 AM - 2:00 PM',
        position: 'Lab Facilitator',
        location: 'Main Lab'
      },
      status: 'pending',
      requestedAt: '5 hours ago'
    },
    {
      id: '5',
      requesterId: '7',
      requesterName: 'Maria Garcia',
      targetId: '1',
      targetName: 'Sarah Johnson',
      proposerSession: {
        id: 'session9',
        date: 'Thursday, Feb 2',
        time: '12:00 PM - 8:00 PM',
        position: 'Lab Facilitator',
        location: 'Customer Service'
      },
      requestedSession: {
        id: 'session10',
        date: 'Thursday, Feb 2',
        time: '8:00 AM - 4:00 PM',
        position: 'Lab Facilitator',
        location: 'Room 1.10'
      },
      status: 'approved',
      requestedAt: '2 days ago',
      respondedAt: '1 day ago',
      notes: 'Approved as both facilitators are qualified for their respective locations.'
    }
  ]);

  const [selectedTab, setSelectedTab] = useState('pending');

  const pendingRequests = requests.filter(req => req.status === 'pending');
  const approvedRequests = requests.filter(req => req.status === 'approved');
  const rejectedRequests = requests.filter(req => req.status === 'rejected');

  const handleRequest = (requestId: string, action: 'approved' | 'rejected', notes?: string) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? {
            ...req,
            status: action,
            respondedAt: 'Just now',
            notes: notes || req.notes
          }
        : req
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return AlertCircle;
      case 'approved': return CheckCircle;
      case 'rejected': return X;
      default: return AlertCircle;
    }
  };

  const RequestCard = ({ request }: { request: SessionSwapRequest }) => {
    const StatusIcon = getStatusIcon(request.status);

    return (
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    {request.requesterName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    {request.targetName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div>
                <CardTitle className="text-lg">
                  {request.requesterName} ↔ {request.targetName}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Requested {request.requestedAt}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusIcon className="h-4 w-4" />
              <Badge variant={getStatusColor(request.status)}>
                {request.status}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Proposer's Session */}
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="font-medium">{request.requesterName} offers:</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  <span>{request.proposerSession.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  <span>{request.proposerSession.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3 w-3" />
                  <span>{request.proposerSession.location}</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {request.proposerSession.position}
                </Badge>
              </div>
            </div>

            {/* Requested Session */}
            <div className="bg-primary/5 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="font-medium">{request.requesterName} wants:</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  <span>{request.requestedSession.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  <span>{request.requestedSession.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3 w-3" />
                  <span>{request.requestedSession.location}</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {request.requestedSession.position}
                </Badge>
              </div>
            </div>
          </div>

          {request.notes && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Admin Notes:</strong> {request.notes}
              </AlertDescription>
            </Alert>
          )}

          {request.respondedAt && (
            <p className="text-sm text-muted-foreground">
              Responded {request.respondedAt}
            </p>
          )}

          {request.status === 'pending' && (
            <div className="flex gap-2 pt-2">
              <Button 
                size="sm"
                onClick={() => handleRequest(request.id, 'approved', 'Session swap approved - both lab facilitators have been notified.')}
                className="flex-1"
              >
                <Check className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleRequest(request.id, 'rejected', 'Session swap rejected due to operational requirements.')}
                className="flex-1"
              >
                <X className="h-4 w-4 mr-2" />
                Reject
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Session Swap Requests</h2>
          <p className="text-muted-foreground">Review and manage lab facilitator session swap requests</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{pendingRequests.length}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{approvedRequests.length}</div>
            <div className="text-sm text-muted-foreground">Approved</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{rejectedRequests.length}</div>
            <div className="text-sm text-muted-foreground">Rejected</div>
          </div>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            Pending
            {pendingRequests.length > 0 && (
              <Badge variant="destructive" className="ml-1 text-xs">
                {pendingRequests.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Approved
          </TabsTrigger>
          <TabsTrigger value="rejected" className="flex items-center gap-2">
            <X className="h-4 w-4" />
            Rejected
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <p className="text-lg font-medium">No pending requests</p>
                  <p className="text-sm text-muted-foreground">All session swap requests have been reviewed</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-4">
          {approvedRequests.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium">No approved requests</p>
                  <p className="text-sm text-muted-foreground">Approved session swaps will appear here</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {approvedRequests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4">
          {rejectedRequests.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <X className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium">No rejected requests</p>
                  <p className="text-sm text-muted-foreground">Rejected session swaps will appear here</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {rejectedRequests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}