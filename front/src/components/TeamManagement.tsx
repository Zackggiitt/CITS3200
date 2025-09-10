import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { 
  ArrowRightLeft, 
  Check, 
  X, 
  Clock, 
  Calendar, 
  MapPin, 
  User,
  AlertTriangle,
  MessageSquare,
  ChevronRight,
  CheckCircle,
  XCircle,
  Eye,
  Users
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface SwapRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  targetId: string;
  targetName: string;
  requesterSession: {
    id: string;
    name: string;
    day: string;
    date: string;
    startTime: string;
    endTime: string;
    venue: string;
    module: string;
  };
  targetSession: {
    id: string;
    name: string;
    day: string;
    date: string;
    startTime: string;
    endTime: string;
    venue: string;
    module: string;
  };
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  urgency: 'low' | 'medium' | 'high';
  targetApproval?: 'pending' | 'approved' | 'rejected';
  coordinatorNotes?: string;
}

// Sample data for demonstration
const SAMPLE_SWAP_REQUESTS: SwapRequest[] = [
  {
    id: '1',
    requesterId: 'req1',
    requesterName: 'Sarah Chen',
    targetId: 'tar1',
    targetName: 'Mike Johnson',
    requesterSession: {
      id: 'session1',
      name: 'Advanced CAD Workshop',
      day: 'Monday',
      date: '2025-03-10',
      startTime: '09:00',
      endTime: '12:00',
      venue: 'Computer Lab 1',
      module: 'Digital Design'
    },
    targetSession: {
      id: 'session2',
      name: 'Design Fundamentals Lab',
      day: 'Wednesday',
      date: '2025-03-12',
      startTime: '14:00',
      endTime: '17:00',
      venue: 'Engineering Lab A',
      module: 'Design Theory'
    },
    reason: 'I have a medical appointment on Monday morning that I cannot reschedule. This is urgent as the appointment is with a specialist that I\'ve been waiting 3 months to see.',
    status: 'pending',
    submittedAt: '2025-03-07T10:30:00Z',
    urgency: 'high',
    targetApproval: 'approved'
  },
  {
    id: '2',
    requesterId: 'req2',
    requesterName: 'David Kim',
    targetId: 'tar2',
    targetName: 'Emma Wilson',
    requesterSession: {
      id: 'session3',
      name: 'Prototyping Session',
      day: 'Friday',
      date: '2025-03-14',
      startTime: '10:00',
      endTime: '13:00',
      venue: 'Maker Space',
      module: 'Prototyping'
    },
    targetSession: {
      id: 'session4',
      name: 'Materials Testing Lab',
      day: 'Tuesday',
      date: '2025-03-11',
      startTime: '09:00',
      endTime: '12:00',
      venue: 'Materials Lab',
      module: 'Materials'
    },
    reason: 'Family commitment - my daughter\'s graduation ceremony is on Friday and I would really appreciate being able to attend this important milestone.',
    status: 'pending',
    submittedAt: '2025-03-06T14:20:00Z',
    urgency: 'medium',
    targetApproval: 'pending'
  },
  {
    id: '3',
    requesterId: 'req3',
    requesterName: 'Lisa Rodriguez',
    targetId: 'tar3',
    targetName: 'James Brown',
    requesterSession: {
      id: 'session5',
      name: 'Design Review Tutorial',
      day: 'Thursday',
      date: '2025-03-13',
      startTime: '11:00',
      endTime: '12:00',
      venue: 'Tutorial Room 3',
      module: 'Design Theory'
    },
    targetSession: {
      id: 'session6',
      name: 'CAD Basics Workshop',
      day: 'Monday',
      date: '2025-03-17',
      startTime: '15:00',
      endTime: '18:00',
      venue: 'Computer Lab 2',
      module: 'Digital Design'
    },
    reason: 'Professional development opportunity - attending a design thinking conference that will benefit my teaching.',
    status: 'approved',
    submittedAt: '2025-03-05T09:15:00Z',
    urgency: 'low',
    targetApproval: 'approved',
    coordinatorNotes: 'Approved - professional development aligns with unit objectives.'
  }
];

export function TeamManagement() {
  const [swapRequests, setSwapRequests] = useState<SwapRequest[]>(SAMPLE_SWAP_REQUESTS);
  const [selectedRequest, setSelectedRequest] = useState<SwapRequest | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
  const [isRejectionDialogOpen, setIsRejectionDialogOpen] = useState(false);
  const [coordinatorNotes, setCoordinatorNotes] = useState('');
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);

  const pendingRequests = swapRequests.filter(req => req.status === 'pending');
  const recentRequests = swapRequests.filter(req => req.status !== 'pending').slice(0, 5);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'medium':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getTargetApprovalStatus = (targetApproval?: string) => {
    switch (targetApproval) {
      case 'approved':
        return { icon: CheckCircle, color: 'text-green-600 dark:text-green-400', text: 'Target Approved' };
      case 'rejected':
        return { icon: XCircle, color: 'text-red-600 dark:text-red-400', text: 'Target Declined' };
      case 'pending':
        return { icon: Clock, color: 'text-orange-600 dark:text-orange-400', text: 'Awaiting Target' };
      default:
        return { icon: Clock, color: 'text-gray-600 dark:text-gray-400', text: 'No Response' };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const handleViewDetails = (request: SwapRequest) => {
    setSelectedRequest(request);
    setIsDetailsDialogOpen(true);
  };

  const handleApprovalAction = (request: SwapRequest, action: 'approve' | 'reject') => {
    setSelectedRequest(request);
    setActionType(action);
    setCoordinatorNotes('');
    
    if (action === 'approve') {
      setIsApprovalDialogOpen(true);
    } else {
      setIsRejectionDialogOpen(true);
    }
  };

  const executeAction = () => {
    if (!selectedRequest || !actionType) return;

    const updatedRequests = swapRequests.map(req => {
      if (req.id === selectedRequest.id) {
        return {
          ...req,
          status: actionType,
          coordinatorNotes: coordinatorNotes || undefined
        };
      }
      return req;
    });

    setSwapRequests(updatedRequests);

    const actionText = actionType === 'approve' ? 'approved' : 'rejected';
    toast.success(`Session swap ${actionText}`, {
      description: `${selectedRequest.requesterName}'s swap request has been ${actionText}.`
    });

    // Reset state
    setSelectedRequest(null);
    setActionType(null);
    setCoordinatorNotes('');
    setIsApprovalDialogOpen(false);
    setIsRejectionDialogOpen(false);
  };

  const SessionCard = ({ session, type }: { session: any, type: 'from' | 'to' }) => (
    <div className={`p-4 rounded-lg border-2 ${type === 'from' ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20' : 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20'}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-3 h-3 rounded-full ${type === 'from' ? 'bg-red-500' : 'bg-green-500'}`}></div>
        <span className="text-sm font-medium text-muted-foreground">
          {type === 'from' ? 'Current Session' : 'Requested Session'}
        </span>
      </div>
      <h4 className="font-medium mb-2">{session.name}</h4>
      <div className="space-y-1 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          <span>{session.day}, {formatDate(session.date)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          <span>{session.startTime} - {session.endTime}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <span>{session.venue}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {session.module}
          </Badge>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Session Swap Management</h2>
          <p className="text-muted-foreground mt-1">
            Review and approve session swap requests from facilitators
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-sm">
            {pendingRequests.length} pending approval{pendingRequests.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 mb-1">
              {pendingRequests.length}
            </div>
            <div className="text-sm text-muted-foreground">Pending Approval</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
              {swapRequests.filter(r => r.status === 'approved').length}
            </div>
            <div className="text-sm text-muted-foreground">Approved This Week</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
              {swapRequests.length}
            </div>
            <div className="text-sm text-muted-foreground">Total Requests</div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            Pending Swap Requests
            {pendingRequests.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {pendingRequests.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingRequests.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
              <h3 className="text-lg font-medium mb-2">All caught up!</h3>
              <p className="text-muted-foreground">
                No pending session swap requests to review.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map((request) => {
                const targetStatus = getTargetApprovalStatus(request.targetApproval);
                const TargetIcon = targetStatus.icon;
                
                return (
                  <div
                    key={request.id}
                    className="border border-orange-200 dark:border-orange-800 rounded-lg p-4 bg-orange-50/50 dark:bg-orange-950/10"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {request.requesterName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{request.requesterName}</div>
                            <div className="text-sm text-muted-foreground">
                              Submitted {formatDateTime(request.submittedAt)}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {request.targetName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{request.targetName}</div>
                            <div className={`text-sm flex items-center gap-1 ${targetStatus.color}`}>
                              <TargetIcon className="h-3 w-3" />
                              {targetStatus.text}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Badge className={getUrgencyColor(request.urgency)}>
                          {request.urgency === 'high' && <AlertTriangle className="h-3 w-3 mr-1" />}
                          {request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)} Priority
                        </Badge>
                      </div>
                    </div>

                    {/* Session Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-red-700 dark:text-red-400">Giving up:</div>
                        <div className="text-sm">
                          <span className="font-medium">{request.requesterSession.name}</span>
                          <div className="text-muted-foreground">
                            {request.requesterSession.day}, {formatDate(request.requesterSession.date)} • {request.requesterSession.startTime}-{request.requesterSession.endTime}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-green-700 dark:text-green-400">Taking on:</div>
                        <div className="text-sm">
                          <span className="font-medium">{request.targetSession.name}</span>
                          <div className="text-muted-foreground">
                            {request.targetSession.day}, {formatDate(request.targetSession.date)} • {request.targetSession.startTime}-{request.targetSession.endTime}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Reason */}
                    <div className="mb-4 p-3 bg-muted/50 rounded-md">
                      <div className="text-sm font-medium mb-1">Reason for swap:</div>
                      <div className="text-sm text-muted-foreground">{request.reason}</div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(request)}
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View Details
                      </Button>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleApprovalAction(request, 'reject')}
                          className="flex items-center gap-2 text-red-600 hover:text-red-700 border-red-300 hover:border-red-400"
                        >
                          <X className="h-4 w-4" />
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleApprovalAction(request, 'approve')}
                          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                          disabled={request.targetApproval !== 'approved'}
                        >
                          <Check className="h-4 w-4" />
                          Approve
                        </Button>
                      </div>
                    </div>

                    {request.targetApproval !== 'approved' && (
                      <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
                        <div className="text-xs text-yellow-800 dark:text-yellow-200">
                          ⚠️ Waiting for target facilitator approval before this can be approved
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Decisions */}
      {recentRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Recent Decisions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {request.requesterName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{request.requesterName}</div>
                      <div className="text-sm text-muted-foreground">
                        {request.requesterSession.name} → {request.targetSession.name}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(request.status)}>
                      {request.status === 'approved' && <Check className="h-3 w-3 mr-1" />}
                      {request.status === 'rejected' && <X className="h-3 w-3 mr-1" />}
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Session Swap Request Details</DialogTitle>
            <DialogDescription>
              Complete information about this swap request
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-6">
              {/* Participants */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Requester</div>
                  <div className="flex items-center gap-2">
                    <Avatar>
                      <AvatarFallback>
                        {selectedRequest.requesterName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{selectedRequest.requesterName}</div>
                      <div className="text-sm text-muted-foreground">
                        Submitted {formatDateTime(selectedRequest.submittedAt)}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Target Facilitator</div>
                  <div className="flex items-center gap-2">
                    <Avatar>
                      <AvatarFallback>
                        {selectedRequest.targetName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{selectedRequest.targetName}</div>
                      <div className="text-sm text-muted-foreground">
                        {getTargetApprovalStatus(selectedRequest.targetApproval).text}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Session Swap Details */}
              <div className="space-y-4">
                <h4 className="font-medium">Session Exchange</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SessionCard session={selectedRequest.requesterSession} type="from" />
                  <SessionCard session={selectedRequest.targetSession} type="to" />
                </div>
              </div>

              <Separator />

              {/* Reason */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium">Reason for Swap</h4>
                  <Badge className={getUrgencyColor(selectedRequest.urgency)}>
                    {selectedRequest.urgency.charAt(0).toUpperCase() + selectedRequest.urgency.slice(1)} Priority
                  </Badge>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm">{selectedRequest.reason}</p>
                </div>
              </div>

              {selectedRequest.coordinatorNotes && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium">Coordinator Notes</h4>
                    <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <p className="text-sm">{selectedRequest.coordinatorNotes}</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Approval Dialog */}
      <AlertDialog open={isApprovalDialogOpen} onOpenChange={setIsApprovalDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-green-700 dark:text-green-400">
              Approve Session Swap
            </AlertDialogTitle>
            <AlertDialogDescription>
              You are about to approve the session swap request from {selectedRequest?.requesterName}. 
              This will confirm the exchange between the two sessions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Additional Notes (Optional)</label>
              <Textarea
                placeholder="Add any notes about this approval..."
                value={coordinatorNotes}
                onChange={(e) => setCoordinatorNotes(e.target.value)}
                className="mt-2"
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={executeAction}
              className="bg-green-600 hover:bg-green-700"
            >
              <Check className="h-4 w-4 mr-2" />
              Approve Swap
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rejection Dialog */}
      <AlertDialog open={isRejectionDialogOpen} onOpenChange={setIsRejectionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-700 dark:text-red-400">
              Reject Session Swap
            </AlertDialogTitle>
            <AlertDialogDescription>
              You are about to reject the session swap request from {selectedRequest?.requesterName}. 
              Please provide a reason for the rejection.
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Reason for Rejection *</label>
              <Textarea
                placeholder="Please explain why this swap request is being rejected..."
                value={coordinatorNotes}
                onChange={(e) => setCoordinatorNotes(e.target.value)}
                className="mt-2"
                required
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={executeAction}
              disabled={!coordinatorNotes.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              <X className="h-4 w-4 mr-2" />
              Reject Swap
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}