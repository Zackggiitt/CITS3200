#!/bin/bash

# Employee Scheduling System Stop Script
# Stops frontend and backend servers

# Color definitions
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored messages
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Stop process
stop_process() {
    local pid_file=$1
    local process_name=$2
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if kill -0 "$pid" 2>/dev/null; then
            print_info "Stopping $process_name (PID: $pid)..."
            kill "$pid"
            sleep 2
            
            # Force kill if process is still running
            if kill -0 "$pid" 2>/dev/null; then
                print_warning "Force killing $process_name..."
                kill -9 "$pid"
            fi
            
            print_success "$process_name stopped"
        else
            print_warning "$process_name process not found (PID: $pid)"
        fi
        
        rm -f "$pid_file"
    else
        print_warning "$pid_file file not found"
    fi
}

# Main function
main() {
    echo "==========================================="
    echo "    Employee Scheduling System"
    echo "    Stop Script"
    echo "==========================================="
    echo
    
    print_info "Stopping servers..."
    
    # Stop frontend server
    stop_process "frontend.pid" "Frontend server"
    
    # Stop backend server
    stop_process "backend.pid" "Backend server"
    
    # Additional cleanup: terminate any remaining processes by name
    print_info "Cleaning up any remaining processes..."
    
    # Terminate possible frontend processes
    pkill -f "npm run dev" 2>/dev/null && print_info "Cleaned up remaining frontend processes" || true
    
    # Terminate possible backend processes
    pkill -f "python.*application.py" 2>/dev/null && print_info "Cleaned up remaining backend processes" || true
    
    # Clean log files (optional)
    if [ "$1" = "--clean-logs" ]; then
        print_info "Cleaning log files..."
        rm -f frontend.log backend.log
        print_success "Log files cleaned"
    fi
    
    echo
    print_success "All servers stopped!"
    echo
    
    if [ "$1" != "--clean-logs" ]; then
        print_info "Tip: Use './stop.sh --clean-logs' to also clean log files"
    fi
}

# Execute main function
main "$@"