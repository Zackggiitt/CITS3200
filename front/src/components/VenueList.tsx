import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Plus, MapPin, Building, Edit, Trash2, Search, Info, CheckCircle
} from 'lucide-react';

interface Venue {
  id: string;
  name: string;
  location?: string;
  unitId?: string; // If unit-specific, otherwise system-wide
  createdAt: string;
  usageCount: number;
}

interface VenueListProps {
  unitId?: string;
  unitCode?: string;
  onVenueAdded?: (venue: Venue) => void;
  showUsageStats?: boolean;
}

export function VenueList({ unitId, unitCode, onVenueAdded, showUsageStats = true }: VenueListProps) {
  // Mock venue data - would come from API in real app
  const [venues, setVenues] = useState<Venue[]>([
    {
      id: '1',
      name: 'Engineering Lab A',
      location: 'Building 2, Level 3, Room 301',
      unitId: unitId || undefined,
      createdAt: '2025-01-15',
      usageCount: 3
    },
    {
      id: '2',
      name: 'Computer Lab 1',
      location: 'Building 1, Level 2, Room 205',
      unitId: unitId || undefined,
      createdAt: '2025-01-15',
      usageCount: 2
    },
    {
      id: '3',
      name: 'Chemistry Lab B',
      location: 'Building 3, Level 1, Room 101',
      createdAt: '2025-01-10',
      usageCount: 1
    },
    {
      id: '4',
      name: 'Physics Lab',
      location: 'Building 2, Level 1, Room 105',
      createdAt: '2025-01-12',
      usageCount: 0
    },
    {
      id: '5',
      name: 'Maker Space',
      location: 'Building 4, Ground Floor',
      unitId: unitId || undefined,
      createdAt: '2025-01-18',
      usageCount: 1
    }
  ]);

  const [isAddVenueOpen, setIsAddVenueOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [newVenue, setNewVenue] = useState({
    name: '',
    location: ''
  });

  // Filter venues based on unit scope and search
  const filteredVenues = venues.filter(venue => {
    const matchesUnit = unitId ? (venue.unitId === unitId || !venue.unitId) : true;
    const matchesSearch = venue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (venue.location && venue.location.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesUnit && matchesSearch;
  });

  const handleAddVenue = () => {
    if (newVenue.name.trim()) {
      const venue: Venue = {
        id: Date.now().toString(),
        name: newVenue.name.trim(),
        location: newVenue.location.trim() || undefined,
        unitId: unitId,
        createdAt: new Date().toISOString().split('T')[0],
        usageCount: 0
      };

      if (editingVenue) {
        // Update existing venue
        setVenues(prev => prev.map(v => v.id === editingVenue.id ? { ...venue, id: editingVenue.id, usageCount: editingVenue.usageCount } : v));
        setEditingVenue(null);
      } else {
        // Add new venue
        setVenues(prev => [...prev, venue]);
        onVenueAdded?.(venue);
      }

      setNewVenue({ name: '', location: '' });
      setIsAddVenueOpen(false);
    }
  };

  const handleEditVenue = (venue: Venue) => {
    setNewVenue({
      name: venue.name,
      location: venue.location || ''
    });
    setEditingVenue(venue);
    setIsAddVenueOpen(true);
  };

  const handleDeleteVenue = (venueId: string) => {
    const venue = venues.find(v => v.id === venueId);
    if (venue && venue.usageCount === 0) {
      setVenues(prev => prev.filter(v => v.id !== venueId));
    }
  };

  const handleCancelEdit = () => {
    setNewVenue({ name: '', location: '' });
    setEditingVenue(null);
    setIsAddVenueOpen(false);
  };

  const getVenueTypeLabel = (venue: Venue) => {
    if (venue.unitId === unitId) return 'Unit Specific';
    if (!venue.unitId) return 'System Wide';
    return 'Other Unit';
  };

  const getVenueTypeBadge = (venue: Venue) => {
    if (venue.unitId === unitId) return <Badge className="bg-blue-100 text-blue-800">Unit Specific</Badge>;
    if (!venue.unitId) return <Badge variant="secondary">System Wide</Badge>;
    return <Badge variant="outline">Other Unit</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Venue Management {unitCode && `- ${unitCode}`}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Manage venues for consistent module creation and facilitator assignment
              </p>
            </div>
            
            <Dialog open={isAddVenueOpen} onOpenChange={setIsAddVenueOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Venue
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingVenue ? 'Edit Venue' : 'Add New Venue'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="venue-name">Venue Name *</Label>
                    <Input
                      id="venue-name"
                      placeholder="e.g., Engineering Lab A"
                      value={newVenue.name}
                      onChange={(e) => setNewVenue(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="venue-location">Location / Room Code</Label>
                    <Input
                      id="venue-location"
                      placeholder="e.g., Building 2, Level 3, Room 301"
                      value={newVenue.location}
                      onChange={(e) => setNewVenue(prev => ({ ...prev, location: e.target.value }))}
                    />
                  </div>
                  
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>CSV Import Note:</strong> Venue names must match exactly when uploading facilitator data. 
                      Use consistent naming to ensure proper matching.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="flex gap-2 pt-4">
                    <Button onClick={handleAddVenue} className="flex-1" disabled={!newVenue.name.trim()}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {editingVenue ? 'Update Venue' : 'Add Venue'}
                    </Button>
                    <Button variant="outline" onClick={handleCancelEdit} className="flex-1">
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search venues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Badge variant="outline">
                {filteredVenues.length} venue{filteredVenues.length !== 1 ? 's' : ''}
              </Badge>
            </div>

            {/* Venue Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Venue Name</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Scope</TableHead>
                    {showUsageStats && <TableHead>Usage</TableHead>}
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVenues.length > 0 ? (
                    filteredVenues.map((venue) => (
                      <TableRow key={venue.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{venue.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {venue.location || 'No location specified'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {getVenueTypeBadge(venue)}
                        </TableCell>
                        {showUsageStats && (
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <span className="text-sm">{venue.usageCount}</span>
                              <span className="text-xs text-muted-foreground">
                                module{venue.usageCount !== 1 ? 's' : ''}
                              </span>
                            </div>
                          </TableCell>
                        )}
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {new Date(venue.createdAt).toLocaleDateString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditVenue(venue)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteVenue(venue.id)}
                              disabled={venue.usageCount > 0}
                              className="text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={showUsageStats ? 6 : 5} className="text-center py-8">
                        <div className="text-muted-foreground">
                          <Building className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No venues found</p>
                          <p className="text-sm">
                            {searchTerm ? 'Try adjusting your search' : 'Add your first venue to get started'}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Help Text */}
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-1">
                  <p className="font-medium">Venue Management Tips:</p>
                  <ul className="text-sm space-y-1 ml-4 list-disc">
                    <li>Create venues before adding modules to ensure consistency</li>
                    <li>Use clear, descriptive names that facilitators will recognize</li>
                    <li>System-wide venues are available across all units</li>
                    <li>Venues in use cannot be deleted (shown by usage count)</li>
                    <li>CSV facilitator imports must use exact venue names for matching</li>
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}