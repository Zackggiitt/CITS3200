// Shared session generation logic for consistency between dashboard and schedule views

interface SessionTemplate {
  dayOfWeek: string;
  time: string;
  status: 'confirmed' | 'pending';
  location: string;
  unit: string;
  session: string;
}

interface GeneratedSession extends SessionTemplate {
  id: string;
  date: string; // formatted date like "Today", "Tomorrow", "Monday, Jul 8"
  fullDate: string; // actual date like "7/8/2025"
  rawDate: Date; // actual Date object for sorting
  startTime: string;
  endTime: string;
  sessionName: string;
  sessionType: string;
  sessionIcon: string;
  unitCode: string;
  approval: 'approved' | 'pending' | 'declined';
  position: string;
  groupSize?: number;
  equipment?: string;
  notes?: string;
}

// Helper function to calculate actual dates for sessions based on unit dates and day of week
export const calculateSessionDates = (dayOfWeek: string, startDate?: string, endDate?: string): Date[] => {
  if (!startDate || !endDate) return [];
  
  // Create dates with explicit UTC timezone to avoid timezone issues
  const start = new Date(startDate + 'T00:00:00Z');
  const end = new Date(endDate + 'T23:59:59Z');
  const dates = [];
  
  // Map day names to numbers (0 = Sunday, 1 = Monday, etc.)
  const dayMap: { [key: string]: number } = {
    'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3, 
    'thursday': 4, 'friday': 5, 'saturday': 6
  };
  
  const targetDay = dayMap[dayOfWeek.toLowerCase()];
  if (targetDay === undefined) return [];
  
  // Find the first occurrence of the target day starting from the unit start date
  const current = new Date(start);
  
  // Calculate how many days to add to get to the target day of week
  const currentDay = current.getUTCDay();
  let daysToAdd = targetDay - currentDay;
  if (daysToAdd < 0) {
    daysToAdd += 7; // Move to next week if target day has already passed
  }
  
  current.setUTCDate(current.getUTCDate() + daysToAdd);
  
  // Collect all dates for this day within the unit period
  while (current <= end) {
    // Create a new date object to avoid reference issues
    const sessionDate = new Date(current);
    dates.push(sessionDate);
    current.setUTCDate(current.getUTCDate() + 7); // Move to next week
  }
  
  return dates;
};

// Helper function to format date for display
export const formatSessionDate = (date: Date): string => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // Create date strings for comparison (YYYY-MM-DD format)
  const sessionDateStr = date.toISOString().split('T')[0];
  const todayStr = today.toISOString().split('T')[0];
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  
  if (sessionDateStr === todayStr) {
    return `Today (${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`;
  } else if (sessionDateStr === tomorrowStr) {
    return `Tomorrow (${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`;
  } else {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'short', 
      day: 'numeric' 
    });
  }
};

// Helper function to determine session type and icon
const getSessionTypeInfo = (sessionName: string) => {
  const sessionNameLower = sessionName.toLowerCase();
  
  if (sessionNameLower.includes('tutorial')) {
    return { type: 'Tutorial', icon: '📚' };
  } else if (sessionNameLower.includes('workshop') || sessionNameLower.includes('cad')) {
    return { type: 'Workshop', icon: '🛠️' };
  } else if (sessionNameLower.includes('practical') || sessionNameLower.includes('prototyping')) {
    return { type: 'Practical', icon: '⚡' };
  } else if (sessionNameLower.includes('sql') || sessionNameLower.includes('database')) {
    return { type: 'Database Lab', icon: '💾' };
  } else if (sessionNameLower.includes('statistics') || sessionNameLower.includes('programming')) {
    return { type: 'Analytics Lab', icon: '📊' };
  } else if (sessionNameLower.includes('lab') || sessionNameLower.includes('design')) {
    return { type: 'Lab Session', icon: '🔬' };
  }
  
  return { type: 'Lab Session', icon: '🔬' };
};

// Helper function to get required equipment
const getRequiredEquipment = (sessionName: string): string => {
  if (sessionName.toLowerCase().includes('cad') || sessionName.toLowerCase().includes('computer')) {
    return 'Computers, CAD Software';
  } else if (sessionName.toLowerCase().includes('lab') || sessionName.toLowerCase().includes('practical')) {
    return 'Lab Equipment, Safety Gear';
  } else if (sessionName.toLowerCase().includes('design') || sessionName.toLowerCase().includes('prototyping')) {
    return '3D Printers, Workshop Tools';
  } else if (sessionName.toLowerCase().includes('database') || sessionName.toLowerCase().includes('sql')) {
    return 'Database Server Access';
  }
  return 'Standard Teaching Equipment';
};

// Helper function to generate session notes
const getSessionNotes = (sessionName: string, sessionType: string): string => {
  const notes = [
    'Review safety protocols before start',
    'Ensure all students have access credentials',
    'Prepare demonstration materials',
    'Check equipment functionality',
    'Have backup activities ready',
    'Monitor student progress closely'
  ];
  return notes[Math.floor(Math.random() * notes.length)];
};

// Main function to generate sessions for a facilitator
export const generateFacilitatorSessions = (unitCode: string, startDate?: string, endDate?: string): GeneratedSession[] => {
  // Unit-specific session templates
  const sessionTemplates: { [key: string]: SessionTemplate[] } = {
    'GENG2000': [
      { 
        dayOfWeek: 'Monday', 
        time: '10:00 AM - 12:00 PM', 
        status: 'confirmed', 
        location: 'Engineering Lab A', 
        unit: 'GENG2000', 
        session: 'Design Fundamentals - Group A' 
      },
      { 
        dayOfWeek: 'Wednesday', 
        time: '2:00 PM - 4:00 PM', 
        status: 'confirmed', 
        location: 'Computer Lab 1', 
        unit: 'GENG2000', 
        session: 'CAD Workshop - Advanced' 
      },
      { 
        dayOfWeek: 'Friday', 
        time: '9:00 AM - 11:00 AM', 
        status: 'pending', 
        location: 'Maker Space', 
        unit: 'GENG2000', 
        session: 'Prototyping Lab' 
      }
    ],
    'COMP2005': [
      { 
        dayOfWeek: 'Tuesday', 
        time: '11:00 AM - 1:00 PM', 
        status: 'confirmed', 
        location: 'Computer Lab 2', 
        unit: 'COMP2005', 
        session: 'SQL Fundamentals - Group A' 
      },
      { 
        dayOfWeek: 'Thursday', 
        time: '2:00 PM - 4:00 PM', 
        status: 'confirmed', 
        location: 'Computer Lab 2', 
        unit: 'COMP2005', 
        session: 'Database Design Workshop' 
      }
    ],
    'DATA3002': [
      { 
        dayOfWeek: 'Monday', 
        time: '9:00 AM - 11:00 AM', 
        status: 'confirmed', 
        location: 'Stats Lab', 
        unit: 'DATA3002', 
        session: 'Statistics Review' 
      },
      { 
        dayOfWeek: 'Friday', 
        time: '10:00 AM - 12:00 PM', 
        status: 'pending', 
        location: 'Stats Lab', 
        unit: 'DATA3002', 
        session: 'R Programming' 
      }
    ]
  };

  const templates = sessionTemplates[unitCode] || [];
  const sessions: GeneratedSession[] = [];
  const today = new Date();
  
  templates.forEach((template, index) => {
    const dates = calculateSessionDates(template.dayOfWeek, startDate, endDate);
    
    dates.forEach((date, weekIndex) => {
      const sessionType = getSessionTypeInfo(template.session);
      
      // Parse time range
      const timeRange = template.time.split(' - ');
      const startTime = timeRange[0];
      const endTime = timeRange[1];

      // Determine approval status
      const isPastOrCurrent = date <= today;
      let approval: 'approved' | 'pending' | 'declined';
      
      if (isPastOrCurrent) {
        approval = 'approved'; // Past sessions are generally approved
      } else {
        // Use the template status for future sessions
        approval = template.status === 'confirmed' ? 'approved' : 
                  template.status === 'pending' ? 'pending' : 'approved';
      }

      sessions.push({
        id: `${unitCode}-${index}-week${weekIndex}`,
        ...template,
        date: formatSessionDate(date),
        fullDate: date.toLocaleDateString(),
        rawDate: date,
        startTime: startTime,
        endTime: endTime,
        sessionName: template.session,
        sessionType: sessionType.type,
        sessionIcon: sessionType.icon,
        unitCode: unitCode,
        approval: approval,
        position: `${sessionType.type} Facilitator`,
        groupSize: Math.floor(Math.random() * 20) + 15, // 15-35 students
        equipment: getRequiredEquipment(template.session),
        notes: getSessionNotes(template.session, sessionType.type)
      });
    });
  });

  // Sort by actual date
  return sessions.sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime());
};

// Function to generate sessions across all units for dashboard overview
export const generateAllUnitsSessions = (allUnits: any[]): GeneratedSession[] => {
  const allSessions: GeneratedSession[] = [];
  
  allUnits.forEach(unit => {
    const unitSessions = generateFacilitatorSessions(unit.code, unit.startDate, unit.endDate);
    allSessions.push(...unitSessions);
  });
  
  // Sort by actual date
  return allSessions.sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime());
};