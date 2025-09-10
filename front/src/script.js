// Global state management
let currentWeek = 0;
let activeTab = 'dashboard';
let activeScheduleTab = 'weekly';
let editingEmployee = null;
let selectedDate = '';

// Data structures
let employees = [
    {
        id: '1',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@company.com',
        phone: '(555) 123-4567',
        position: 'Manager',
        department: 'Sales',
        status: 'active',
        hireDate: '2023-01-15'
    },
    {
        id: '2',
        name: 'Mike Chen',
        email: 'mike.chen@company.com',
        phone: '(555) 234-5678',
        position: 'Associate',
        department: 'Customer Service',
        status: 'active',
        hireDate: '2023-03-20'
    },
    {
        id: '3',
        name: 'Emma Davis',
        email: 'emma.davis@company.com',
        phone: '(555) 345-6789',
        position: 'Supervisor',
        department: 'Operations',
        status: 'active',
        hireDate: '2022-11-10'
    },
    {
        id: '4',
        name: 'John Smith',
        email: 'john.smith@company.com',
        phone: '(555) 456-7890',
        position: 'Associate',
        department: 'Sales',
        status: 'inactive',
        hireDate: '2023-06-01'
    }
];

let shifts = [
    {
        id: '1',
        employeeName: 'Sarah Johnson',
        date: '2025-01-27',
        startTime: '08:00',
        endTime: '16:00',
        position: 'Manager',
        status: 'scheduled',
        approval: 'approved',
        assignedAt: '2025-01-25T10:00:00Z'
    },
    {
        id: '2',
        employeeName: 'Mike Chen',
        date: '2025-01-27',
        startTime: '16:00',
        endTime: '00:00',
        position: 'Associate',
        status: 'scheduled',
        approval: 'pending',
        assignedAt: '2025-01-26T14:30:00Z'
    },
    {
        id: '3',
        employeeName: 'Emma Davis',
        date: '2025-01-28',
        startTime: '08:00',
        endTime: '16:00',
        position: 'Supervisor',
        status: 'scheduled',
        approval: 'declined',
        assignedAt: '2025-01-25T16:45:00Z'
    },
    {
        id: '4',
        employeeName: 'John Smith',
        date: '2025-01-28',
        startTime: '12:00',
        endTime: '20:00',
        position: 'Associate',
        status: 'scheduled',
        approval: 'approved',
        assignedAt: '2025-01-26T09:15:00Z'
    }
];

let employeeAvailability = [
    {
        employeeName: 'Sarah Johnson',
        availability: {
            monday: { available: true, startTime: '08:00', endTime: '18:00' },
            tuesday: { available: true, startTime: '08:00', endTime: '18:00' },
            wednesday: { available: false, startTime: '', endTime: '' },
            thursday: { available: true, startTime: '08:00', endTime: '18:00' },
            friday: { available: true, startTime: '08:00', endTime: '16:00' },
            saturday: { available: false, startTime: '', endTime: '' },
            sunday: { available: false, startTime: '', endTime: '' }
        },
        maxHoursPerWeek: 40,
        preferredPositions: ['Manager', 'Supervisor']
    },
    {
        employeeName: 'Mike Chen',
        availability: {
            monday: { available: true, startTime: '14:00', endTime: '22:00' },
            tuesday: { available: true, startTime: '14:00', endTime: '22:00' },
            wednesday: { available: true, startTime: '14:00', endTime: '22:00' },
            thursday: { available: false, startTime: '', endTime: '' },
            friday: { available: true, startTime: '14:00', endTime: '22:00' },
            saturday: { available: true, startTime: '10:00', endTime: '18:00' },
            sunday: { available: false, startTime: '', endTime: '' }
        },
        maxHoursPerWeek: 35,
        preferredPositions: ['Associate']
    },
    {
        employeeName: 'Emma Davis',
        availability: {
            monday: { available: true, startTime: '06:00', endTime: '14:00' },
            tuesday: { available: true, startTime: '06:00', endTime: '14:00' },
            wednesday: { available: true, startTime: '06:00', endTime: '14:00' },
            thursday: { available: true, startTime: '06:00', endTime: '14:00' },
            friday: { available: false, startTime: '', endTime: '' },
            saturday: { available: true, startTime: '08:00', endTime: '16:00' },
            sunday: { available: true, startTime: '08:00', endTime: '16:00' }
        },
        maxHoursPerWeek: 32,
        preferredPositions: ['Supervisor', 'Associate']
    },
    {
        employeeName: 'John Smith',
        availability: {
            monday: { available: true, startTime: '09:00', endTime: '17:00' },
            tuesday: { available: false, startTime: '', endTime: '' },
            wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
            thursday: { available: true, startTime: '09:00', endTime: '17:00' },
            friday: { available: true, startTime: '09:00', endTime: '17:00' },
            saturday: { available: false, startTime: '', endTime: '' },
            sunday: { available: false, startTime: '', endTime: '' }
        },
        maxHoursPerWeek: 30,
        preferredPositions: ['Associate', 'Intern']
    }
];

// Utility functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}

function getDayOfWeek(date) {
    const dayIndex = new Date(date).getDay();
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[dayIndex];
}

function getWeekDays(weekOffset) {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + 1 + (weekOffset * 7));

    const days = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        days.push({
            date: date.toISOString().split('T')[0],
            dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
            isToday: date.toDateString() === today.toDateString()
        });
    }
    return days;
}

function getShiftsForDate(date) {
    return shifts.filter(shift => shift.date === date);
}

function getAvailableEmployees(date, startTime, endTime, position) {
    const dayOfWeek = getDayOfWeek(date);
    
    return employeeAvailability.filter(emp => {
        const dayAvailability = emp.availability[dayOfWeek];
        if (!dayAvailability.available) return false;
        
        if (!emp.preferredPositions.includes(position)) return false;
        
        return startTime >= dayAvailability.startTime && endTime <= dayAvailability.endTime;
    });
}

function getBadgeClass(variant) {
    const baseClass = 'badge ';
    switch (variant) {
        case 'default': return baseClass + 'badge-default';
        case 'secondary': return baseClass + 'badge-secondary';
        case 'destructive': return baseClass + 'badge-destructive';
        case 'outline': return baseClass + 'badge-outline';
        default: return baseClass + 'badge-default';
    }
}

function getStatusVariant(status) {
    switch (status) {
        case 'scheduled': return 'default';
        case 'completed': return 'default';
        case 'missed': return 'destructive';
        case 'open': return 'secondary';
        default: return 'outline';
    }
}

function getApprovalVariant(approval) {
    switch (approval) {
        case 'approved': return 'default';
        case 'declined': return 'destructive';
        case 'pending': return 'secondary';
        case 'not_sent': return 'outline';
        default: return 'outline';
    }
}

function getApprovalIcon(approval) {
    switch (approval) {
        case 'approved': return 'check-circle';
        case 'declined': return 'x-circle';
        case 'pending': return 'alert-circle';
        case 'not_sent': return 'clock';
        default: return 'clock';
    }
}

// Dashboard functions
function renderDashboard() {
    renderStatsGrid();
    renderRecentActivity();
    renderUpcomingShifts();
}

function renderStatsGrid() {
    const stats = [
        {
            title: 'Total Employees',
            value: employees.length.toString(),
            icon: 'users',
            change: '+2 this month',
            color: 'text-blue-600'
        },
        {
            title: 'Hours Scheduled',
            value: '168',
            icon: 'clock',
            change: 'This week',
            color: 'text-green-600'
        },
        {
            title: 'Open Shifts',
            value: '3',
            icon: 'alert-triangle',
            change: 'Need coverage',
            color: 'text-orange-600'
        },
        {
            title: 'Completed Shifts',
            value: '87%',
            icon: 'check-circle',
            change: 'This week',
            color: 'text-green-600'
        }
    ];

    const statsGrid = document.getElementById('stats-grid');
    statsGrid.innerHTML = stats.map(stat => `
        <div class="bg-card rounded-lg border shadow-sm">
            <div class="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 class="text-sm font-medium">${stat.title}</h3>
                <i data-lucide="${stat.icon}" class="h-4 w-4 ${stat.color}"></i>
            </div>
            <div class="p-6 pt-0">
                <div class="text-2xl font-bold">${stat.value}</div>
                <p class="text-xs text-muted-foreground">${stat.change}</p>
            </div>
        </div>
    `).join('');
    
    lucide.createIcons();
}

function renderRecentActivity() {
    const recentActivity = [
        { employee: 'Sarah Johnson', action: 'Shift completed', time: '2 hours ago', type: 'completed' },
        { employee: 'Mike Chen', action: 'Called in sick', time: '3 hours ago', type: 'absent' },
        { employee: 'Emma Davis', action: 'Overtime approved', time: '5 hours ago', type: 'overtime' },
        { employee: 'John Smith', action: 'Schedule updated', time: '1 day ago', type: 'updated' }
    ];

    const activityContainer = document.getElementById('recent-activity');
    activityContainer.innerHTML = recentActivity.map(activity => {
        let variant = 'outline';
        if (activity.type === 'completed') variant = 'default';
        else if (activity.type === 'absent') variant = 'destructive';
        else if (activity.type === 'overtime') variant = 'secondary';

        return `
            <div class="flex items-center justify-between">
                <div class="flex flex-col">
                    <p class="font-medium">${activity.employee}</p>
                    <p class="text-sm text-muted-foreground">${activity.action}</p>
                </div>
                <div class="flex items-center gap-2">
                    <span class="${getBadgeClass(variant)}">${activity.type}</span>
                    <span class="text-xs text-muted-foreground">${activity.time}</span>
                </div>
            </div>
        `;
    }).join('');
}

function renderUpcomingShifts() {
    const upcomingShifts = [
        { employee: 'Sarah Johnson', shift: 'Morning Shift', time: '8:00 AM - 4:00 PM', date: 'Today' },
        { employee: 'Mike Chen', shift: 'Evening Shift', time: '4:00 PM - 12:00 AM', date: 'Today' },
        { employee: 'Emma Davis', shift: 'Night Shift', time: '12:00 AM - 8:00 AM', date: 'Tomorrow' },
        { employee: 'John Smith', shift: 'Morning Shift', time: '8:00 AM - 4:00 PM', date: 'Tomorrow' }
    ];

    const shiftsContainer = document.getElementById('upcoming-shifts');
    shiftsContainer.innerHTML = upcomingShifts.map(shift => `
        <div class="flex items-center justify-between">
            <div class="flex flex-col">
                <p class="font-medium">${shift.employee}</p>
                <p class="text-sm text-muted-foreground">${shift.shift}</p>
            </div>
            <div class="flex flex-col items-end">
                <span class="text-sm font-medium">${shift.time}</span>
                <span class="text-xs text-muted-foreground">${shift.date}</span>
            </div>
        </div>
    `).join('');
}

// Employee management functions
function renderEmployees() {
    const employeesTable = document.getElementById('employees-table');
    employeesTable.innerHTML = employees.map(employee => `
        <tr class="border-b">
            <td class="p-2 font-medium">${employee.name}</td>
            <td class="p-2">${employee.position}</td>
            <td class="p-2">${employee.department}</td>
            <td class="p-2">
                <div class="flex flex-col gap-1">
                    <div class="flex items-center gap-1 text-sm">
                        <i data-lucide="mail" class="h-3 w-3"></i>
                        ${employee.email}
                    </div>
                    <div class="flex items-center gap-1 text-sm">
                        <i data-lucide="phone" class="h-3 w-3"></i>
                        ${employee.phone}
                    </div>
                </div>
            </td>
            <td class="p-2">
                <span class="${getBadgeClass(employee.status === 'active' ? 'default' : 'secondary')}">
                    ${employee.status}
                </span>
            </td>
            <td class="p-2">${employee.hireDate}</td>
            <td class="p-2">
                <div class="flex items-center gap-2">
                    <button class="inline-flex items-center justify-center rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background hover:bg-accent hover:text-accent-foreground" onclick="editEmployee('${employee.id}')">
                        <i data-lucide="edit" class="h-3 w-3"></i>
                    </button>
                    <button class="inline-flex items-center justify-center rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background hover:bg-accent hover:text-accent-foreground" onclick="deleteEmployee('${employee.id}')">
                        <i data-lucide="trash-2" class="h-3 w-3"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    lucide.createIcons();
}

function showEmployeeModal(employee = null) {
    editingEmployee = employee;
    const modal = document.getElementById('employee-modal');
    const title = document.getElementById('employee-modal-title');
    const submitBtn = modal.querySelector('button[type="submit"]');
    
    title.textContent = employee ? 'Edit Employee' : 'Add New Employee';
    submitBtn.textContent = employee ? 'Update Employee' : 'Add Employee';
    
    if (employee) {
        document.getElementById('employee-name').value = employee.name;
        document.getElementById('employee-email').value = employee.email;
        document.getElementById('employee-phone').value = employee.phone;
        document.getElementById('employee-position').value = employee.position;
        document.getElementById('employee-department').value = employee.department;
        document.getElementById('employee-status').value = employee.status;
    } else {
        document.getElementById('employee-form').reset();
    }
    
    modal.classList.remove('hidden');
    modal.classList.add('flex', 'fade-in');
}

function hideEmployeeModal() {
    const modal = document.getElementById('employee-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex', 'fade-in');
    editingEmployee = null;
}

function saveEmployee(formData) {
    if (editingEmployee) {
        const index = employees.findIndex(emp => emp.id === editingEmployee.id);
        if (index !== -1) {
            employees[index] = { ...employees[index], ...formData };
        }
    } else {
        const newEmployee = {
            id: Date.now().toString(),
            ...formData,
            hireDate: new Date().toISOString().split('T')[0]
        };
        employees.push(newEmployee);
    }
    
    renderEmployees();
    hideEmployeeModal();
}

function editEmployee(id) {
    const employee = employees.find(emp => emp.id === id);
    showEmployeeModal(employee);
}

function deleteEmployee(id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        employees = employees.filter(emp => emp.id !== id);
        renderEmployees();
    }
}

// Schedule functions
function renderWeeklySchedule() {
    const weekDays = getWeekDays(currentWeek);
    const calendar = document.getElementById('weekly-calendar');
    
    calendar.innerHTML = weekDays.map(day => {
        const dayShifts = getShiftsForDate(day.date);
        
        return `
            <div class="space-y-2">
                <div class="text-center p-2 rounded-lg calendar-day ${day.isToday ? 'today' : 'bg-muted'}">
                    <div class="font-medium">${day.dayName}</div>
                    <div class="text-sm">${new Date(day.date).getDate()}</div>
                </div>
                
                <div class="space-y-1 min-h-[250px]">
                    ${dayShifts.map(shift => {
                        const approvalIcon = getApprovalIcon(shift.approval);
                        return `
                            <div class="p-2 bg-card border rounded text-xs space-y-1 shift-card">
                                <div class="font-medium">${shift.employeeName}</div>
                                <div class="flex items-center gap-1 text-muted-foreground">
                                    <i data-lucide="clock" class="h-3 w-3"></i>
                                    ${shift.startTime} - ${shift.endTime}
                                </div>
                                <div class="flex items-center justify-between">
                                    <span class="text-muted-foreground">${shift.position}</span>
                                    <span class="${getBadgeClass(getStatusVariant(shift.status))} text-xs">
                                        ${shift.status}
                                    </span>
                                </div>
                                <div class="flex items-center justify-between pt-1">
                                    <div class="flex items-center gap-1">
                                        <i data-lucide="${approvalIcon}" class="h-3 w-3"></i>
                                        <span class="text-xs capitalize">${shift.approval.replace('_', ' ')}</span>
                                    </div>
                                    <span class="${getBadgeClass(getApprovalVariant(shift.approval))} text-xs">
                                        ${shift.approval === 'not_sent' ? 'Not Sent' : shift.approval}
                                    </span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                    
                    <button class="w-full text-xs inline-flex items-center justify-center rounded-md border border-input bg-background px-2 py-2 ring-offset-background hover:bg-accent hover:text-accent-foreground" onclick="showShiftModal('${day.date}')">
                        <i data-lucide="plus" class="h-3 w-3 mr-1"></i>
                        Add Shift
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    lucide.createIcons();
}

function renderAvailability() {
    const availabilityGrid = document.getElementById('availability-grid');
    const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    
    availabilityGrid.innerHTML = employeeAvailability.map(emp => `
        <div class="bg-card rounded-lg border shadow-sm">
            <div class="p-6 pb-3">
                <div class="flex items-center justify-between">
                    <h3 class="text-base font-semibold">${emp.employeeName}</h3>
                    <span class="${getBadgeClass('outline')}">${emp.maxHoursPerWeek}h/week max</span>
                </div>
            </div>
            <div class="p-6 pt-0">
                <div class="grid grid-cols-7 gap-2 mb-3">
                    ${daysOfWeek.map(day => {
                        const availability = emp.availability[day];
                        return `
                            <div class="text-center">
                                <div class="text-xs font-medium capitalize mb-1">${day.slice(0, 3)}</div>
                                ${availability.available ? `
                                    <div class="bg-green-100 text-green-800 p-1 rounded text-xs">
                                        <div>${availability.startTime}</div>
                                        <div>to</div>
                                        <div>${availability.endTime}</div>
                                    </div>
                                ` : `
                                    <div class="bg-gray-100 text-gray-500 p-2 rounded text-xs">
                                        Not Available
                                    </div>
                                `}
                            </div>
                        `;
                    }).join('')}
                </div>
                <div class="text-sm text-muted-foreground">
                    <strong>Preferred Positions:</strong> ${emp.preferredPositions.join(', ')}
                </div>
            </div>
        </div>
    `).join('');
}

function renderApprovals() {
    const approvalStats = getApprovalStats();
    
    // Render approval stats
    const statsContainer = document.getElementById('approval-stats');
    statsContainer.innerHTML = `
        <div class="bg-card rounded-lg border shadow-sm">
            <div class="p-6 pb-2">
                <h3 class="text-base font-semibold">Approval Rate</h3>
            </div>
            <div class="p-6 pt-0">
                <div class="text-2xl font-bold text-green-600">${approvalStats.approvalRate}%</div>
                <p class="text-xs text-muted-foreground">
                    ${approvalStats.approved} of ${approvalStats.total} shifts approved
                </p>
            </div>
        </div>
        
        <div class="bg-card rounded-lg border shadow-sm">
            <div class="p-6 pb-2">
                <h3 class="text-base font-semibold">Pending Approvals</h3>
            </div>
            <div class="p-6 pt-0">
                <div class="text-2xl font-bold text-orange-600">${approvalStats.pending}</div>
                <p class="text-xs text-muted-foreground">Awaiting employee response</p>
            </div>
        </div>
        
        <div class="bg-card rounded-lg border shadow-sm">
            <div class="p-6 pb-2">
                <h3 class="text-base font-semibold">Declined Shifts</h3>
            </div>
            <div class="p-6 pt-0">
                <div class="text-2xl font-bold text-red-600">${approvalStats.declined}</div>
                <p class="text-xs text-muted-foreground">Need reassignment</p>
            </div>
        </div>
    `;
    
    // Render pending approvals
    const pendingApprovals = shifts.filter(s => s.approval === 'pending' || s.approval === 'declined');
    const pendingContainer = document.getElementById('pending-approvals');
    
    if (pendingApprovals.length === 0) {
        pendingContainer.innerHTML = `
            <div class="text-center py-8">
                <i data-lucide="check-circle" class="h-12 w-12 text-green-500 mx-auto mb-4"></i>
                <p class="text-muted-foreground">All shifts have been approved!</p>
            </div>
        `;
    } else {
        pendingContainer.innerHTML = `
            <div class="space-y-3">
                ${pendingApprovals.map(shift => {
                    const approvalIcon = getApprovalIcon(shift.approval);
                    return `
                        <div class="flex items-center justify-between p-3 border rounded-lg">
                            <div class="space-y-1">
                                <div class="font-medium">${shift.employeeName}</div>
                                <div class="text-sm text-muted-foreground">
                                    ${formatDate(shift.date)} • ${shift.startTime} - ${shift.endTime} • ${shift.position}
                                </div>
                                ${shift.assignedAt ? `
                                    <div class="text-xs text-muted-foreground">
                                        Assigned ${formatDate(shift.assignedAt)}
                                    </div>
                                ` : ''}
                            </div>
                            <div class="flex items-center gap-3">
                                <div class="flex items-center gap-1">
                                    <i data-lucide="${approvalIcon}" class="h-4 w-4"></i>
                                    <span class="${getBadgeClass(getApprovalVariant(shift.approval))}">
                                        ${shift.approval}
                                    </span>
                                </div>
                                <div class="flex gap-2">
                                    <button class="inline-flex items-center justify-center rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background hover:bg-accent hover:text-accent-foreground">
                                        Reassign
                                    </button>
                                    <button class="inline-flex items-center justify-center rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background hover:bg-accent hover:text-accent-foreground">
                                        Message
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    
    lucide.createIcons();
    
    // Update approval badge count
    updateApprovalBadge();
}

function getApprovalStats() {
    const total = shifts.length;
    const approved = shifts.filter(s => s.approval === 'approved').length;
    const declined = shifts.filter(s => s.approval === 'declined').length;
    const pending = shifts.filter(s => s.approval === 'pending').length;
    const notSent = shifts.filter(s => s.approval === 'not_sent').length;

    return {
        total,
        approved,
        declined,
        pending,
        notSent,
        approvalRate: total > 0 ? Math.round((approved / total) * 100) : 0
    };
}

function updateApprovalBadge() {
    const pendingCount = shifts.filter(s => s.approval === 'pending' || s.approval === 'declined').length;
    const badge = document.getElementById('approval-count');
    
    if (pendingCount > 0) {
        badge.textContent = pendingCount;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

// Shift modal functions
function showShiftModal(date) {
    selectedDate = date;
    const modal = document.getElementById('shift-modal');
    const dateInput = document.getElementById('shift-date');
    
    dateInput.value = formatDate(date);
    document.getElementById('shift-form').reset();
    document.getElementById('shift-date').value = formatDate(date);
    
    modal.classList.remove('hidden');
    modal.classList.add('flex', 'fade-in');
    
    updateAvailableEmployees();
}

function hideShiftModal() {
    const modal = document.getElementById('shift-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex', 'fade-in');
    selectedDate = '';
}

function updateAvailableEmployees() {
    const startTime = document.getElementById('shift-start-time').value;
    const endTime = document.getElementById('shift-end-time').value;
    const position = document.getElementById('shift-position').value;
    
    if (selectedDate && startTime && endTime && position) {
        const available = getAvailableEmployees(selectedDate, startTime, endTime, position);
        const container = document.getElementById('available-employees');
        
        if (available.length > 0) {
            const countDiv = document.getElementById('available-count');
            const listDiv = document.getElementById('available-list');
            
            countDiv.textContent = `${available.length} employee(s) available for this time slot:`;
            listDiv.innerHTML = available.map(emp => {
                const dayOfWeek = getDayOfWeek(selectedDate);
                const availability = emp.availability[dayOfWeek];
                return `
                    <div class="flex items-center justify-between text-sm">
                        <span>${emp.employeeName}</span>
                        <span class="${getBadgeClass('outline')} text-xs">
                            ${availability.startTime} - ${availability.endTime}
                        </span>
                    </div>
                `;
            }).join('');
            
            container.classList.remove('hidden');
        } else {
            container.classList.add('hidden');
        }
    } else {
        document.getElementById('available-employees').classList.add('hidden');
    }
}

function saveShift(formData) {
    const shift = {
        id: Date.now().toString(),
        ...formData,
        date: selectedDate,
        status: 'scheduled',
        approval: 'not_sent',
        assignedAt: new Date().toISOString()
    };
    
    shifts.push(shift);
    renderCurrentScheduleView();
    hideShiftModal();
}

// Auto-schedule functions
function handleAutoSchedule() {
    const button = document.getElementById('auto-schedule-btn');
    const results = document.getElementById('auto-schedule-results');
    
    // Show loading state
    button.innerHTML = `
        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2 spinner"></div>
        Auto-Scheduling...
    `;
    button.disabled = true;
    
    // Simulate auto-scheduling process
    setTimeout(() => {
        const suggestedShifts = [
            {
                id: 'auto-1',
                employeeName: 'Emma Davis',
                date: '2025-01-29',
                startTime: '06:00',
                endTime: '14:00',
                position: 'Supervisor',
                status: 'scheduled',
                approval: 'not_sent',
                assignedAt: new Date().toISOString()
            },
            {
                id: 'auto-2',
                employeeName: 'Mike Chen',
                date: '2025-01-29',
                startTime: '14:00',
                endTime: '22:00',
                position: 'Associate',
                status: 'scheduled',
                approval: 'not_sent',
                assignedAt: new Date().toISOString()
            }
        ];
        
        results.innerHTML = `
            <div class="alert alert-success">
                <i data-lucide="check-circle" class="h-4 w-4"></i>
                <div>Found ${suggestedShifts.length} optimal shift assignments!</div>
            </div>

            <div class="space-y-3">
                <h4 class="font-medium">Suggested Shifts:</h4>
                ${suggestedShifts.map((shift, index) => `
                    <div class="flex items-center justify-between p-2 bg-muted rounded">
                        <div class="text-sm">
                            <div class="font-medium">${shift.employeeName}</div>
                            <div class="text-muted-foreground">
                                ${formatDate(shift.date)} • ${shift.startTime} - ${shift.endTime} • ${shift.position}
                            </div>
                        </div>
                        <span class="${getBadgeClass('secondary')}">Suggested</span>
                    </div>
                `).join('')}

                <div class="space-y-2">
                    <h4 class="font-medium text-orange-600">Needs Attention:</h4>
                    <div class="text-sm text-orange-600 bg-orange-50 p-2 rounded">
                        Weekend coverage still needed
                    </div>
                </div>
            </div>

            <div class="flex gap-2 pt-2">
                <button class="flex-1 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background hover:bg-primary/90" onclick="applyAutoSchedule()">
                    Apply All Shifts
                </button>
                <button class="flex-1 inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm ring-offset-background hover:bg-accent hover:text-accent-foreground">
                    Review Individual
                </button>
            </div>
        `;
        
        results.classList.remove('hidden');
        
        // Reset button
        button.innerHTML = `
            <i data-lucide="wand-2" class="h-4 w-4 mr-2"></i>
            Auto-Schedule Week
        `;
        button.disabled = false;
        
        lucide.createIcons();
    }, 2000);
}

function applyAutoSchedule() {
    const suggestedShifts = [
        {
            id: 'auto-1',
            employeeName: 'Emma Davis',
            date: '2025-01-29',
            startTime: '06:00',
            endTime: '14:00',
            position: 'Supervisor',
            status: 'scheduled',
            approval: 'not_sent',
            assignedAt: new Date().toISOString()
        },
        {
            id: 'auto-2',
            employeeName: 'Mike Chen',
            date: '2025-01-29',
            startTime: '14:00',
            endTime: '22:00',
            position: 'Associate',
            status: 'scheduled',
            approval: 'not_sent',
            assignedAt: new Date().toISOString()
        }
    ];
    
    shifts.push(...suggestedShifts);
    document.getElementById('auto-schedule-results').classList.add('hidden');
    renderCurrentScheduleView();
}

// Navigation functions
function switchTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active', 'bg-background', 'shadow-sm');
    });
    
    // Show selected tab content
    document.getElementById(`${tabName}-tab`).classList.remove('hidden');
    
    // Add active class to selected tab button
    const activeButton = document.querySelector(`[data-tab="${tabName}"]`);
    activeButton.classList.add('active', 'bg-background', 'shadow-sm');
    
    activeTab = tabName;
    
    // Render content based on active tab
    switch (tabName) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'schedule':
            renderCurrentScheduleView();
            break;
        case 'employees':
            renderEmployees();
            break;
    }
}

function switchScheduleTab(tabName) {
    // Hide all schedule tab contents
    document.querySelectorAll('.schedule-tab-content').forEach(content => {
        content.classList.add('hidden');
    });
    
    // Remove active class from all schedule tab buttons
    document.querySelectorAll('.schedule-tab-button').forEach(button => {
        button.classList.remove('active', 'bg-background', 'shadow-sm');
    });
    
    // Show selected schedule tab content
    document.getElementById(`${tabName === 'weekly' ? 'weekly-schedule' : tabName === 'auto-schedule' ? 'auto-schedule-view' : tabName === 'availability' ? 'availability-view' : 'approvals-view'}`).classList.remove('hidden');
    
    // Add active class to selected schedule tab button
    const activeButton = document.querySelector(`[data-schedule-tab="${tabName}"]`);
    activeButton.classList.add('active', 'bg-background', 'shadow-sm');
    
    activeScheduleTab = tabName;
    
    // Render content based on active schedule tab
    renderCurrentScheduleView();
}

function renderCurrentScheduleView() {
    switch (activeScheduleTab) {
        case 'weekly':
            renderWeeklySchedule();
            break;
        case 'availability':
            renderAvailability();
            break;
        case 'approvals':
            renderApprovals();
            break;
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Lucide icons
    lucide.createIcons();
    
    // Tab navigation
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', () => {
            switchTab(button.dataset.tab);
        });
    });
    
    // Schedule tab navigation
    document.querySelectorAll('.schedule-tab-button').forEach(button => {
        button.addEventListener('click', () => {
            switchScheduleTab(button.dataset.scheduleTab);
        });
    });
    
    // Week navigation
    document.getElementById('prev-week').addEventListener('click', () => {
        currentWeek--;
        renderWeeklySchedule();
    });
    
    document.getElementById('next-week').addEventListener('click', () => {
        currentWeek++;
        renderWeeklySchedule();
    });
    
    document.getElementById('today-btn').addEventListener('click', () => {
        currentWeek = 0;
        renderWeeklySchedule();
    });
    
    // Employee modal
    document.getElementById('add-employee-btn').addEventListener('click', () => {
        showEmployeeModal();
    });
    
    document.getElementById('cancel-employee').addEventListener('click', () => {
        hideEmployeeModal();
    });
    
    document.getElementById('employee-modal').addEventListener('click', (e) => {
        if (e.target.id === 'employee-modal') {
            hideEmployeeModal();
        }
    });
    
    document.getElementById('employee-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            name: document.getElementById('employee-name').value,
            email: document.getElementById('employee-email').value,
            phone: document.getElementById('employee-phone').value,
            position: document.getElementById('employee-position').value,
            department: document.getElementById('employee-department').value,
            status: document.getElementById('employee-status').value
        };
        saveEmployee(formData);
    });
    
    // Shift modal
    document.getElementById('cancel-shift').addEventListener('click', () => {
        hideShiftModal();
    });
    
    document.getElementById('shift-modal').addEventListener('click', (e) => {
        if (e.target.id === 'shift-modal') {
            hideShiftModal();
        }
    });
    
    document.getElementById('shift-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            employeeName: document.getElementById('shift-employee').value,
            startTime: document.getElementById('shift-start-time').value,
            endTime: document.getElementById('shift-end-time').value,
            position: document.getElementById('shift-position').value
        };
        saveShift(formData);
    });
    
    // Update available employees when shift details change
    ['shift-start-time', 'shift-end-time', 'shift-position'].forEach(id => {
        document.getElementById(id).addEventListener('change', updateAvailableEmployees);
    });
    
    // Auto-schedule button
    document.getElementById('auto-schedule-btn').addEventListener('click', handleAutoSchedule);
    
    // Initial render
    renderDashboard();
    updateApprovalBadge();
});

// Make functions globally available
window.editEmployee = editEmployee;
window.deleteEmployee = deleteEmployee;
window.showShiftModal = showShiftModal;
window.applyAutoSchedule = applyAutoSchedule;