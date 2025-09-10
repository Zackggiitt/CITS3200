import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { MessageCircle, Send, Users, ArrowRightLeft, Calendar, Clock, Check, X } from 'lucide-react';

interface EmployeeChatProps {
  currentEmployee: string;
}

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  type: 'message' | 'shift-swap-proposal' | 'shift-swap-response';
  shiftSwapData?: {
    proposerShift: {
      date: string;
      time: string;
      position: string;
      location: string;
    };
    requestedShift: {
      date: string;
      time: string;
      position: string;
      location: string;
    };
    status: 'pending' | 'accepted' | 'declined';
  };
}

interface ChatRoom {
  id: string;
  participants: string[];
  messages: Message[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

interface Employee {
  id: string;
  name: string;
  position: string;
  status: 'online' | 'offline' | 'busy';
}

export function EmployeeChat({ currentEmployee }: EmployeeChatProps) {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [isShiftSwapDialogOpen, setIsShiftSwapDialogOpen] = useState(false);
  const [swapProposal, setSwapProposal] = useState({
    myShift: '',
    requestedShift: ''
  });

  // Mock data
  const employees: Employee[] = [
    { id: '1', name: 'Sarah Johnson', position: 'Manager', status: 'online' },
    { id: '2', name: 'Mike Chen', position: 'Associate', status: 'online' },
    { id: '3', name: 'Emma Davis', position: 'Supervisor', status: 'busy' },
    { id: '4', name: 'Alex Rodriguez', position: 'Associate', status: 'offline' },
    { id: '5', name: 'Lisa Wang', position: 'Cashier', status: 'online' }
  ];

  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([
    {
      id: '1',
      participants: [currentEmployee, 'Mike Chen'],
      messages: [
        {
          id: '1',
          senderId: 'Mike Chen',
          senderName: 'Mike Chen',
          content: 'Hey! Are you available to swap shifts this weekend?',
          timestamp: '10:30 AM',
          type: 'message'
        },
        {
          id: '2',
          senderId: currentEmployee,
          senderName: currentEmployee,
          content: 'Sure! What shifts are you thinking?',
          timestamp: '10:35 AM',
          type: 'message'
        },
        {
          id: '3',
          senderId: 'Mike Chen',
          senderName: 'Mike Chen',
          content: 'I want to swap my Saturday morning shift for your Sunday evening shift',
          timestamp: '10:40 AM',
          type: 'shift-swap-proposal',
          shiftSwapData: {
            proposerShift: {
              date: 'Saturday, Jan 28',
              time: '8:00 AM - 4:00 PM',
              position: 'Associate',
              location: 'Main Store'
            },
            requestedShift: {
              date: 'Sunday, Jan 29',
              time: '4:00 PM - 12:00 AM',
              position: 'Manager',
              location: 'Main Store'
            },
            status: 'pending'
          }
        }
      ],
      lastMessage: 'Shift swap proposal',
      lastMessageTime: '10:40 AM',
      unreadCount: 1
    },
    {
      id: '2',
      participants: [currentEmployee, 'Emma Davis'],
      messages: [
        {
          id: '4',
          senderId: 'Emma Davis',
          senderName: 'Emma Davis',
          content: 'Thanks for covering my shift yesterday!',
          timestamp: 'Yesterday',
          type: 'message'
        },
        {
          id: '5',
          senderId: currentEmployee,
          senderName: currentEmployee,
          content: 'No problem! Happy to help.',
          timestamp: 'Yesterday',
          type: 'message'
        }
      ],
      lastMessage: 'No problem! Happy to help.',
      lastMessageTime: 'Yesterday',
      unreadCount: 0
    }
  ]);

  // Current employee's shifts for swap proposals
  const myShifts = [
    { id: '1', date: 'Sunday, Jan 29', time: '4:00 PM - 12:00 AM', position: 'Manager', location: 'Main Store' },
    { id: '2', date: 'Monday, Jan 30', time: '8:00 AM - 4:00 PM', position: 'Manager', location: 'Main Store' },
    { id: '3', date: 'Tuesday, Jan 31', time: '2:00 PM - 10:00 PM', position: 'Manager', location: 'Branch A' }
  ];

  // Other employees' shifts available for swapping
  const availableShifts = [
    { id: '4', employeeName: 'Mike Chen', date: 'Saturday, Jan 28', time: '8:00 AM - 4:00 PM', position: 'Associate', location: 'Main Store' },
    { id: '5', employeeName: 'Emma Davis', date: 'Sunday, Jan 29', time: '6:00 AM - 2:00 PM', position: 'Supervisor', location: 'Warehouse' },
    { id: '6', employeeName: 'Alex Rodriguez', date: 'Monday, Jan 30', time: '4:00 PM - 12:00 AM', position: 'Associate', location: 'Main Store' }
  ];

  const currentChat = selectedChat ? chatRooms.find(room => room.id === selectedChat) : null;
  const otherParticipant = currentChat ? currentChat.participants.find(p => p !== currentEmployee) : null;

  const sendMessage = () => {
    if (!messageInput.trim() || !selectedChat) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentEmployee,
      senderName: currentEmployee,
      content: messageInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'message'
    };

    setChatRooms(prev => prev.map(room => 
      room.id === selectedChat 
        ? {
            ...room,
            messages: [...room.messages, newMessage],
            lastMessage: messageInput,
            lastMessageTime: newMessage.timestamp
          }
        : room
    ));

    setMessageInput('');
  };

  const sendShiftSwapProposal = () => {
    if (!swapProposal.myShift || !swapProposal.requestedShift || !selectedChat) return;

    const myShiftData = myShifts.find(s => s.id === swapProposal.myShift);
    const requestedShiftData = availableShifts.find(s => s.id === swapProposal.requestedShift);

    if (!myShiftData || !requestedShiftData) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentEmployee,
      senderName: currentEmployee,
      content: `Shift swap proposal: ${myShiftData.date} for ${requestedShiftData.date}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'shift-swap-proposal',
      shiftSwapData: {
        proposerShift: {
          date: myShiftData.date,
          time: myShiftData.time,
          position: myShiftData.position,
          location: myShiftData.location
        },
        requestedShift: {
          date: requestedShiftData.date,
          time: requestedShiftData.time,
          position: requestedShiftData.position,
          location: requestedShiftData.location
        },
        status: 'pending'
      }
    };

    setChatRooms(prev => prev.map(room => 
      room.id === selectedChat 
        ? {
            ...room,
            messages: [...room.messages, newMessage],
            lastMessage: 'Shift swap proposal',
            lastMessageTime: newMessage.timestamp
          }
        : room
    ));

    setSwapProposal({ myShift: '', requestedShift: '' });
    setIsShiftSwapDialogOpen(false);
  };

  const respondToShiftSwap = (messageId: string, response: 'accepted' | 'declined') => {
    setChatRooms(prev => prev.map(room => 
      room.id === selectedChat 
        ? {
            ...room,
            messages: room.messages.map(msg => 
              msg.id === messageId && msg.shiftSwapData
                ? {
                    ...msg,
                    shiftSwapData: {
                      ...msg.shiftSwapData,
                      status: response
                    }
                  }
                : msg
            )
          }
        : room
    ));

    // In a real app, this would notify the admin about the accepted swap
    if (response === 'accepted') {
      console.log('Shift swap accepted - notifying admin for approval');
    }
  };

  const startChat = (employee: Employee) => {
    const existingChat = chatRooms.find(room => 
      room.participants.includes(employee.name) && room.participants.includes(currentEmployee)
    );

    if (existingChat) {
      setSelectedChat(existingChat.id);
    } else {
      const newChat: ChatRoom = {
        id: Date.now().toString(),
        participants: [currentEmployee, employee.name],
        messages: [],
        lastMessage: '',
        lastMessageTime: '',
        unreadCount: 0
      };

      setChatRooms(prev => [...prev, newChat]);
      setSelectedChat(newChat.id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'busy': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Team Chat</h2>
          <p className="text-muted-foreground">Connect with your teammates and manage shift swaps</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Sidebar - Chats and Employees */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Conversations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-1 max-h-[200px] overflow-y-auto px-6">
              {chatRooms.map((room) => {
                const otherParticipant = room.participants.find(p => p !== currentEmployee);
                return (
                  <div
                    key={room.id}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedChat === room.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                    }`}
                    onClick={() => setSelectedChat(room.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {otherParticipant?.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{otherParticipant}</p>
                          <p className="text-xs opacity-75 truncate">{room.lastMessage}</p>
                        </div>
                      </div>
                      {room.unreadCount > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          {room.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <Separator className="my-4" />

            <div className="px-6 pb-4">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Team Members
              </h4>
              <div className="space-y-2">
                {employees.filter(emp => emp.name !== currentEmployee).map((employee) => (
                  <div
                    key={employee.id}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-muted cursor-pointer"
                    onClick={() => startChat(employee)}
                  >
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {employee.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background ${getStatusColor(employee.status)}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{employee.name}</p>
                        <p className="text-xs text-muted-foreground">{employee.position}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground capitalize">{employee.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="col-span-1 lg:col-span-2">
          {selectedChat && currentChat ? (
            <>
              <CardHeader className="flex flex-row items-center justify-between border-b">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {otherParticipant?.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{otherParticipant}</CardTitle>
                    <p className="text-sm text-muted-foreground">Online</p>
                  </div>
                </div>

                <Dialog open={isShiftSwapDialogOpen} onOpenChange={setIsShiftSwapDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <ArrowRightLeft className="h-4 w-4 mr-2" />
                      Propose Swap
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Propose Shift Swap</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">My Shift to Offer</label>
                        <Select value={swapProposal.myShift} onValueChange={(value) => setSwapProposal(prev => ({ ...prev, myShift: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your shift" />
                          </SelectTrigger>
                          <SelectContent>
                            {myShifts.map((shift) => (
                              <SelectItem key={shift.id} value={shift.id}>
                                {shift.date} • {shift.time} • {shift.location}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Shift I Want</label>
                        <Select value={swapProposal.requestedShift} onValueChange={(value) => setSwapProposal(prev => ({ ...prev, requestedShift: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select desired shift" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableShifts.filter(shift => shift.employeeName === otherParticipant).map((shift) => (
                              <SelectItem key={shift.id} value={shift.id}>
                                {shift.date} • {shift.time} • {shift.location}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <Button onClick={sendShiftSwapProposal} className="w-full">
                        Send Proposal
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>

              <CardContent className="flex flex-col h-[400px]">
                <ScrollArea className="flex-1 pr-4">
                  <div className="space-y-4">
                    {currentChat.messages.map((message) => (
                      <div key={message.id} className={`flex ${message.senderId === currentEmployee ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md ${
                          message.senderId === currentEmployee 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-muted'
                        } rounded-lg p-3`}>
                          {message.type === 'shift-swap-proposal' && message.shiftSwapData ? (
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <ArrowRightLeft className="h-4 w-4" />
                                <span className="font-medium text-sm">Shift Swap Proposal</span>
                              </div>
                              
                              <div className="space-y-2 text-sm">
                                <div className="bg-black/10 rounded p-2">
                                  <p className="font-medium">Offering:</p>
                                  <p>{message.shiftSwapData.proposerShift.date}</p>
                                  <p>{message.shiftSwapData.proposerShift.time}</p>
                                  <p>{message.shiftSwapData.proposerShift.location}</p>
                                </div>
                                
                                <div className="bg-black/10 rounded p-2">
                                  <p className="font-medium">Requesting:</p>
                                  <p>{message.shiftSwapData.requestedShift.date}</p>
                                  <p>{message.shiftSwapData.requestedShift.time}</p>
                                  <p>{message.shiftSwapData.requestedShift.location}</p>
                                </div>
                              </div>

                              {message.shiftSwapData.status === 'pending' && message.senderId !== currentEmployee && (
                                <div className="flex gap-2 pt-2">
                                  <Button 
                                    size="sm" 
                                    className="flex-1"
                                    onClick={() => respondToShiftSwap(message.id, 'accepted')}
                                  >
                                    <Check className="h-3 w-3 mr-1" />
                                    Accept
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="flex-1"
                                    onClick={() => respondToShiftSwap(message.id, 'declined')}
                                  >
                                    <X className="h-3 w-3 mr-1" />
                                    Decline
                                  </Button>
                                </div>
                              )}

                              {message.shiftSwapData.status !== 'pending' && (
                                <div className="pt-2">
                                  <Badge variant={message.shiftSwapData.status === 'accepted' ? 'default' : 'destructive'}>
                                    {message.shiftSwapData.status === 'accepted' ? 'Accepted - Pending Admin Approval' : 'Declined'}
                                  </Badge>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="text-sm">{message.content}</p>
                          )}
                          <p className="text-xs opacity-75 mt-2">{message.timestamp}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="flex gap-2 pt-4 border-t">
                  <Input
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={sendMessage} size="sm">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex items-center justify-center h-full">
              <div className="text-center">
                <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium">Select a conversation</p>
                <p className="text-sm text-muted-foreground">Choose a teammate to start chatting and manage shift swaps</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}