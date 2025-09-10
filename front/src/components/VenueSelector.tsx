import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Plus, MapPin, Building, Search, CheckCircle, Info
} from 'lucide-react';

interface Venue {
  id: string;
  name: string;
  location?: string;
  unitId?: string;
  usageCount: number;
}

interface VenueSelectorProps {
  value?: string;
  onChange: (venueId: string, venueName: string) => void;
  unitId?: string;
  placeholder?: string;
  required?: boolean;
}

export function VenueSelector({ value, onChange, unitId, placeholder = "Select a venue", required = false }: VenueSelectorProps) {
  // Mock venue data - would come from API in real app
  const [venues, setVenues] = useState<Venue[]>([
    {
      id: '1',
      name: 'Engineering Lab A',
      location: 'Building 2, Level 3, Room 301',
      unitId: unitId || undefined,
      usageCount: 3
    },
    {
      id: '2',
      name: 'Computer Lab 1',
      location: 'Building 1, Level 2, Room 205',
      unitId: unitId || undefined,
      usageCount: 2
    },
    {
      id: '3',
      name: 'Chemistry Lab B',
      location: 'Building 3, Level 1, Room 101',
      usageCount: 1
    },
    {
      id: '4',
      name: 'Physics Lab',
      location: 'Building 2, Level 1, Room 105',
      usageCount: 0
    },
    {
      id: '5',
      name: 'Maker Space',
      location: 'Building 4, Ground Floor',
      unitId: unitId || undefined,
      usageCount: 1
    },
    {
      id: '6',
      name: 'Statistics Lab',
      location: 'Building 1, Level 3, Room 305',
      usageCount: 0
    }
  ]);

  const [isAddVenueOpen, setIsAddVenueOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newVenue, setNewVenue] = useState({
    name: '',
    location: ''
  });

  // Filter venues based on unit scope and search
  const availableVenues = venues.filter(venue => {
    const matchesUnit = unitId ? (venue.unitId === unitId || !venue.unitId) : true;
    return matchesUnit;
  });

  const filteredVenues = availableVenues.filter(venue => {
    if (!searchTerm) return true;
    return venue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           (venue.location && venue.location.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  const selectedVenue = venues.find(v => v.id === value);

  const handleAddVenue = () => {
    if (newVenue.name.trim()) {
      const venue: Venue = {
        id: Date.now().toString(),
        name: newVenue.name.trim(),
        location: newVenue.location.trim() || undefined,
        unitId: unitId,
        usageCount: 0
      };

      setVenues(prev => [...prev, venue]);
      onChange(venue.id, venue.name);
      setNewVenue({ name: '', location: '' });
      setIsAddVenueOpen(false);
    }
  };

  const handleVenueSelect = (venueId: string) => {
    const venue = venues.find(v => v.id === venueId);
    if (venue) {
      onChange(venueId, venue.name);
    }
  };

  const getVenueTypeBadge = (venue: Venue) => {
    if (venue.unitId === unitId) return <Badge variant="default" className="text-xs">Unit</Badge>;
    if (!venue.unitId) return <Badge variant="secondary" className="text-xs">System</Badge>;
    return <Badge variant="outline" className="text-xs">Other</Badge>;
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Select value={value} onValueChange={handleVenueSelect}>
            <SelectTrigger>
              <SelectValue placeholder={placeholder}>
                {selectedVenue && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedVenue.name}</span>
                    {getVenueTypeBadge(selectedVenue)}
                  </div>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <div className="p-2">
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search venues..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 h-8"
                  />
                </div>
              </div>
              
              {filteredVenues.length > 0 ? (
                <>
                  {filteredVenues.map((venue) => (
                    <SelectItem key={venue.id} value={venue.id}>
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <div className="flex flex-col">
                            <span className="font-medium">{venue.name}</span>
                            {venue.location && (
                              <span className="text-xs text-muted-foreground">
                                {venue.location}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {getVenueTypeBadge(venue)}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                  <div className="border-t mt-2 pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => setIsAddVenueOpen(true)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add New Venue
                    </Button>
                  </div>
                </>
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  <Building className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No venues found</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => setIsAddVenueOpen(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Venue
                  </Button>
                </div>
              )}
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsAddVenueOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Venue
        </Button>
      </div>

      {/* Add Venue Modal */}
      <Dialog open={isAddVenueOpen} onOpenChange={setIsAddVenueOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Venue</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-venue-name">Venue Name *</Label>
              <Input
                id="new-venue-name"
                placeholder="e.g., Engineering Lab A"
                value={newVenue.name}
                onChange={(e) => setNewVenue(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-venue-location">Location / Room Code</Label>
              <Input
                id="new-venue-location"
                placeholder="e.g., Building 2, Level 3, Room 301"
                value={newVenue.location}
                onChange={(e) => setNewVenue(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>
            
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>Important:</strong> Use a clear, recognizable name. This venue name must match exactly 
                in your facilitator CSV upload for proper assignment.
              </AlertDescription>
            </Alert>
            
            <div className="flex gap-2 pt-2">
              <Button 
                onClick={handleAddVenue} 
                className="flex-1" 
                disabled={!newVenue.name.trim()}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Add Venue
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setNewVenue({ name: '', location: '' });
                  setIsAddVenueOpen(false);
                }} 
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Selected Venue Info */}
      {selectedVenue && selectedVenue.location && (
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {selectedVenue.location}
        </div>
      )}
    </div>
  );
}