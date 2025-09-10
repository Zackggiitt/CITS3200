import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ArrowRightLeft, Clock, MapPin, User, Plus, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { generateFacilitatorSessions } from './utils/session-helpers';
import { toast } from 'sonner@2.0.3';

interface FacilitatorShiftSwapsProps {
  employeeName: string;
  selectedUnitId?: string | null;
  selectedUnit?: any;
}

interface ShiftSwapRequest {
  id: string;
  sessionId: string;
  sessionName: string;
  sessionDate: string;
  sessionTime: string;
  sessionLocation: string;
  reason: string;
  suggestedFacilitator: string;
  status: 'pending' | 'approved' | 'rejected';
  requestDate: string;
  responseDate?: string;
  responseNote?: string;
}

export function FacilitatorShiftSwaps({ employeeName, selectedUnitId, selectedUnit }: FacilitatorShiftSwapsProps) {
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [suggestedFacilitator, setSuggestedFacilitator] = useState('');
  const [swapRequests, setSwapRequests] = useState<ShiftSwapRequest[]>([
    {
      id: 'swap-1',
      sessionId: 'session-1',
      sessionName: 'Design Fundamentals - Group A',
      sessionDate: 'Monday, Jan 15',
      sessionTime: '10:00 AM - 12:00 PM',
      sessionLocation: 'Engineering Lab A',
      reason: 'Medical appointment that cannot be rescheduled',
      suggestedFacilitator: 'Dr. Sarah Chen',
      status: 'pending',
      requestDate: '2025-01-10',
    },
    {
      id: 'swap-2',
      sessionId: 'session-2',
      sessionName: 'CAD Workshop - Advanced',
      sessionDate: 'Wednesday, Jan 10',
      sessionTime: '2:00 PM - 4:00 PM',
      sessionLocation: 'Computer Lab 1',
      reason: 'Conference presentation',
      suggestedFacilitator: 'Prof. Michael Torres',
      status: 'approved',
      requestDate: '2025-01-05',
      responseDate: '2025-01-06',
      responseNote: 'Approved. Dr. Torres has confirmed availability.',
    },
    {
      id: 'swap-3',
      sessionId: 'session-3',
      sessionName: 'Prototyping Lab - Group B',
      sessionDate: 'Friday, Jan 8',
      sessionTime: '9:00 AM - 11:00 AM',
      sessionLocation: 'Maker Space',
      reason: 'Family emergency - need immediate time off',
      suggestedFacilitator: 'Dr. Emily Johnson',
      status: 'rejected',
      requestDate: '2025-01-03',
      responseDate: '2025-01-04',
      responseNote: 'Unfortunately, Dr. Johnson is not available and we could not find an alternative facilitator for this short notice request.',
    },
  ]);

  // Get facilitator's sessions
  const facilitatorSessions = selectedUnit 
    ? generateFacilitatorSessions(selectedUnit.code, selectedUnit.startDate, selectedUnit.endDate)
    : [];

  // Sample facilitators for suggestions
  const availableFacilitators = [
    'Dr. Sarah Chen',
    'Prof. Michael Torres',
    'Dr. Lisa Wang',
    'Prof. James Rodriguez',
    'Dr. Emily Johnson',
    'Prof. David Kim',
    'Dr. Rachel Adams',
    'Prof. Alex Morgan',
  ];

  const handleRequestSwap = () => {
    if (!selectedSession || !reason.trim() || !suggestedFacilitator) {
      toast.error('Please fill in all required fields');
      return;
    }

    const newRequest: ShiftSwapRequest = {
      id: `swap-${Date.now()}`,
      sessionId: selectedSession.id || `session-${Date.now()}`,
      sessionName: selectedSession.sessionName || selectedSession.name,
      sessionDate: selectedSession.date,
      sessionTime: selectedSession.time,
      sessionLocation: selectedSession.location,
      reason: reason.trim(),
      suggestedFacilitator,
      status: 'pending',
      requestDate: new Date().toISOString().split('T')[0],
    };

    setSwapRequests(prev => [newRequest, ...prev]);
    
    // Reset form
    setSelectedSession(null);
    setReason('');
    setSuggestedFacilitator('');
    setIsRequestDialogOpen(false);

    toast.success('Shift swap request submitted successfully!', {
      description: `Your request for ${selectedSession.sessionName || selectedSession.name} has been sent for approval.`,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="secondary" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'approved':
        return (
          <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Shift Swaps</h2>
          <p className="text-muted-foreground">
            Request shift swaps when you cannot attend scheduled sessions
          </p>
        </div>
        
        <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Request Swap
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Request Shift Swap</DialogTitle>
              <DialogDescription>
                Select a session you need to swap and provide details about your request.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Session Selection */}
              <div className="space-y-2">
                <Label htmlFor="session">Select Session *</Label>
                <Select 
                  value={selectedSession?.id || ''} 
                  onValueChange={(value) => {
                    const session = facilitatorSessions.find(s => s.id === value);
                    setSelectedSession(session);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a session to swap" />
                  </SelectTrigger>
                  <SelectContent>
                    {facilitatorSessions.map((session) => (
                      <SelectItem key={session.id || session.date + session.time} value={session.id || session.date + session.time}>
                        <div className="flex flex-col">
                          <span className="font-medium">{session.sessionName || session.name}</span>
                          <span className="text-sm text-muted-foreground">
                            {session.date} • {session.time} • {session.location}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Reason */}
              <div className="space-y-2">
                <Label htmlFor="reason">Reason for Swap Request *</Label>
                <Textarea
                  id="reason"
                  placeholder="Please explain why you need to swap this session (e.g., medical appointment, family emergency, conference, etc.)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Suggested Facilitator */}
              <div className="space-y-2">
                <Label htmlFor="facilitator">Suggested Replacement Facilitator *</Label>
                <Select value={suggestedFacilitator} onValueChange={setSuggestedFacilitator}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a facilitator you've discussed this with" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableFacilitators.map((facilitator) => (
                      <SelectItem key={facilitator} value={facilitator}>
                        {facilitator}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Choose someone you've already spoken with about covering this session
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsRequestDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleRequestSwap}>
                  Submit Request
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Current Unit Info */}
      {selectedUnit && (
        <Card className="bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 rounded-lg dark:bg-blue-900/40">
                <ArrowRightLeft className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="font-medium text-blue-900 dark:text-blue-100">
                  {selectedUnit.code} - {selectedUnit.name}
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  You have {facilitatorSessions.length} assigned sessions in this unit
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Swap Requests */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold">Your Swap Requests</h3>
        
        {swapRequests.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <ArrowRightLeft className="h-12 w-12 text-muted-foreground opacity-50 mb-4" />
              <p className="text-muted-foreground text-center">
                No shift swap requests yet
              </p>
              <p className="text-sm text-muted-foreground text-center mt-1">
                When you need to swap a session, click "Request Swap" above
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Pending Requests */}
            {(() => {
              const pendingRequests = swapRequests.filter(request => request.status === 'pending');
              
              return (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                    <h4 className="font-semibold text-lg">Pending Requests</h4>
                    <Badge variant="secondary" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                      {pendingRequests.length}
                    </Badge>
                  </div>
                  
                  {pendingRequests.length === 0 ? (
                    <Card className="border-dashed">
                      <CardContent className="flex flex-col items-center justify-center py-8">
                        <AlertCircle className="h-8 w-8 text-muted-foreground opacity-50 mb-2" />
                        <p className="text-muted-foreground text-center text-sm">
                          No pending requests
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {pendingRequests.map((request) => (
                        <Card key={request.id} className="border-yellow-200">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium">{request.sessionName}</h4>
                                  {getStatusBadge(request.status)}
                                </div>
                                
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {request.sessionDate} • {request.sessionTime}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {request.sessionLocation}
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <p className="text-sm">
                                    <span className="font-medium">Reason:</span> {request.reason}
                                  </p>
                                  <div className="flex items-center gap-1 text-sm">
                                    <User className="h-3 w-3" />
                                    <span className="font-medium">Suggested facilitator:</span> {request.suggestedFacilitator}
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                                  <span>Requested: {formatDate(request.requestDate)}</span>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Approved Requests */}
            {(() => {
              const approvedRequests = swapRequests.filter(request => request.status === 'approved');
              
              return (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <h4 className="font-semibold text-lg">Approved Requests</h4>
                    <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                      {approvedRequests.length}
                    </Badge>
                  </div>
                  
                  {approvedRequests.length === 0 ? (
                    <Card className="border-dashed">
                      <CardContent className="flex flex-col items-center justify-center py-8">
                        <CheckCircle className="h-8 w-8 text-muted-foreground opacity-50 mb-2" />
                        <p className="text-muted-foreground text-center text-sm">
                          No approved requests
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {approvedRequests.map((request) => (
                        <Card key={request.id} className="border-green-200 bg-green-50/30">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium">{request.sessionName}</h4>
                                  {getStatusBadge(request.status)}
                                </div>
                                
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {request.sessionDate} • {request.sessionTime}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {request.sessionLocation}
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <p className="text-sm">
                                    <span className="font-medium">Reason:</span> {request.reason}
                                  </p>
                                  <div className="flex items-center gap-1 text-sm">
                                    <User className="h-3 w-3" />
                                    <span className="font-medium">Suggested facilitator:</span> {request.suggestedFacilitator}
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                                  <span>Requested: {formatDate(request.requestDate)}</span>
                                  {request.responseDate && (
                                    <span>Approved: {formatDate(request.responseDate)}</span>
                                  )}
                                </div>

                                {request.responseNote && (
                                  <div className="bg-green-100/50 rounded-lg p-3 mt-2 border border-green-200">
                                    <p className="text-sm text-green-800">
                                      <span className="font-medium">Response:</span> {request.responseNote}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Declined Requests */}
            {(() => {
              const declinedRequests = swapRequests.filter(request => request.status === 'rejected');
              
              return (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <h4 className="font-semibold text-lg">Declined Requests</h4>
                    <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-200">
                      {declinedRequests.length}
                    </Badge>
                  </div>
                  
                  {declinedRequests.length === 0 ? (
                    <Card className="border-dashed">
                      <CardContent className="flex flex-col items-center justify-center py-8">
                        <XCircle className="h-8 w-8 text-muted-foreground opacity-50 mb-2" />
                        <p className="text-muted-foreground text-center text-sm">
                          No declined requests
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {declinedRequests.map((request) => (
                        <Card key={request.id} className="border-red-200 bg-red-50/30">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium">{request.sessionName}</h4>
                                  {getStatusBadge(request.status)}
                                </div>
                                
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {request.sessionDate} • {request.sessionTime}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {request.sessionLocation}
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <p className="text-sm">
                                    <span className="font-medium">Reason:</span> {request.reason}
                                  </p>
                                  <div className="flex items-center gap-1 text-sm">
                                    <User className="h-3 w-3" />
                                    <span className="font-medium">Suggested facilitator:</span> {request.suggestedFacilitator}
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                                  <span>Requested: {formatDate(request.requestDate)}</span>
                                  {request.responseDate && (
                                    <span>Declined: {formatDate(request.responseDate)}</span>
                                  )}
                                </div>

                                {request.responseNote && (
                                  <div className="bg-red-100/50 rounded-lg p-3 mt-2 border border-red-200">
                                    <p className="text-sm text-red-800">
                                      <span className="font-medium">Response:</span> {request.responseNote}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Help Section */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-lg">How Shift Swaps Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-medium text-blue-700">1</div>
                Submit Request
              </h4>
              <p className="text-sm text-muted-foreground">
                Select the session you can't attend, provide a clear reason, and suggest a replacement facilitator you've already spoken with.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-medium text-blue-700">2</div>
                Coordinator Review
              </h4>
              <p className="text-sm text-muted-foreground">
                Your unit coordinator will review the request and confirm with the suggested facilitator before approval.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-medium text-blue-700">3</div>
                Get Notification
              </h4>
              <p className="text-sm text-muted-foreground">
                You'll receive a notification when your request is approved or if changes are needed.
              </p>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-medium text-blue-700">4</div>
                Schedule Updated
              </h4>
              <p className="text-sm text-muted-foreground">
                Once approved, the schedule is automatically updated and all relevant parties are notified.
              </p>
            </div>
          </div>
          
          <div className="border-t pt-3 mt-4">
            <p className="text-sm text-muted-foreground">
              <strong>Tip:</strong> Always discuss with potential replacement facilitators before submitting a request. 
              This helps ensure faster approval and shows consideration for your colleagues.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}