# Employee Scheduling System

An intelligent employee scheduling management system built with React + Flask, featuring the Threshold Hybrid algorithm for optimal scheduling.

## Quick Start

### Automatic Setup (Recommended)

```bash
# Start the system (auto-installs dependencies)
./start.sh

# Stop the system
./stop.sh

# Stop and clean logs
./stop.sh --clean-logs
```

## Requirements

The script automatically installs these dependencies:

### macOS
```bash
# Homebrew (auto-installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Python 3 (auto-installed via Homebrew)
brew install python3

# Node.js (auto-installed via Homebrew)
brew install node
```

### Linux (Ubuntu/Debian)
```bash
# Python 3 (auto-installed)
sudo apt-get update
sudo apt-get install -y python3 python3-pip

# Node.js (auto-installed)
sudo apt-get install -y nodejs npm
```

### Linux (CentOS/RHEL)
```bash
# Python 3 (auto-installed)
sudo yum install -y python3 python3-pip

# Node.js (auto-installed)
sudo yum install -y nodejs npm
```

### Manual Installation (if needed)

**Backend:**
```bash
cd backend
pip install -r requirements.txt
python application.py
```

**Frontend:**
```bash
cd front
npm install
npm run dev
```

## Access

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5001

## Default Login

- **Email:** admin@example.com
- **Password:** admin123

## Features

### Admin
- System dashboard
- Employee management
- Intelligent scheduling generation
- Shift swap approvals
- API testing

### Facilitator
- Personal dashboard
- Availability management
- Skill management
- Schedule viewing
- Shift swap requests
- API testing

### Unit Coordinator
- Unit management
- Employee assignments
- Schedule monitoring
- Approval management

## Tech Stack

**Frontend:** React 18 + TypeScript + Vite + Tailwind CSS  
**Backend:** Flask + SQLAlchemy + SQLite  
**Algorithm:** Threshold Hybrid Scheduling Algorithm

## Troubleshooting

### Port Issues
```bash
# Check port usage
lsof -i :3000
lsof -i :5001

# Kill processes
kill -9 <PID>
```

### Permission Issues
```bash
# Make scripts executable
chmod +x start.sh stop.sh
```

### Dependency Issues
```bash
# Clean npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Upgrade pip
pip install --upgrade pip
```

## Log Files

- `frontend.log` - Frontend server logs
- `backend.log` - Backend server logs
- `frontend.pid` - Frontend process ID
- `backend.pid` - Backend process ID

## License

MIT License