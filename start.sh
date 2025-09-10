#!/bin/bash

# Employee Scheduling System Auto Start Script
# Automatically configures environment and starts frontend and backend servers

set -e  # Exit on error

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

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Install Homebrew (macOS only)
install_homebrew() {
    if [[ "$OSTYPE" == "darwin"* ]]; then
        print_info "Installing Homebrew..."
        /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
        
        # Add Homebrew to PATH
        if [[ -f "/opt/homebrew/bin/brew" ]]; then
            export PATH="/opt/homebrew/bin:$PATH"
        elif [[ -f "/usr/local/bin/brew" ]]; then
            export PATH="/usr/local/bin:$PATH"
        fi
        
        # Verify installation
        if command_exists brew; then
            print_success "Homebrew installed successfully"
            return 0
        else
            print_error "Homebrew installation failed"
            return 1
        fi
    else
        print_error "Homebrew is only supported on macOS"
        return 1
    fi
}

# Check if port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0  # Port is in use
    else
        return 1  # Port is free
    fi
}

# Wait for port to start
wait_for_port() {
    local port=$1
    local timeout=${2:-30}
    local count=0
    
    print_info "Waiting for port $port to start..."
    while [ $count -lt $timeout ]; do
        if check_port $port; then
            print_success "Port $port is now active"
            return 0
        fi
        sleep 1
        count=$((count + 1))
    done
    
    print_error "Port $port startup timeout"
    return 1
}

# Main function
main() {
    echo "==========================================="
    echo "    Employee Scheduling System"
    echo "    Auto Start Script"
    echo "==========================================="
    echo
    
    # Check current directory
    if [ ! -d "backend" ] || [ ! -d "front" ]; then
        print_error "Please run this script from the project root directory"
        exit 1
    fi
    
    print_info "Starting environment check and configuration..."
    
    # 1. Check and install Python
    print_info "Checking Python environment..."
    if ! command_exists python3; then
        print_warning "Python 3 not installed, installing automatically..."
        
        # Detect OS and install Python
        if [[ "$OSTYPE" == "darwin"* ]]; then
            # macOS
            if command_exists brew; then
                print_info "Installing Python 3 using Homebrew..."
                brew install python3
            else
                print_warning "Homebrew not installed, installing automatically..."
                if install_homebrew; then
                    print_info "Installing Python 3 using Homebrew..."
                    brew install python3
                else
                    print_error "Homebrew installation failed, please install Python 3 manually"
                    exit 1
                fi
            fi
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            # Linux
            if command_exists apt-get; then
                print_info "Installing Python 3 using apt..."
                sudo apt-get update
                sudo apt-get install -y python3 python3-pip
            elif command_exists yum; then
                print_info "Installing Python 3 using yum..."
                sudo yum install -y python3 python3-pip
            else
                print_error "Cannot auto-install Python 3, please install manually"
                exit 1
            fi
        else
            print_error "Unsupported OS, please install Python 3 manually"
            exit 1
        fi
        
        # Verify installation
        if ! command_exists python3; then
            print_error "Python 3 installation failed"
            exit 1
        fi
    fi
    
    python_version=$(python3 --version 2>&1 | cut -d' ' -f2)
    print_success "Python version: $python_version"
    
    # Check pip3
    if ! command_exists pip3; then
        print_warning "pip3 not found, attempting to install..."
        if [[ "$OSTYPE" == "darwin"* ]]; then
            # macOS usually has pip3 with Python
            if python3 -m pip --version >/dev/null 2>&1; then
                print_info "Using python3 -m pip instead of pip3"
                alias pip3='python3 -m pip'
            fi
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            if command_exists apt-get; then
                sudo apt-get install -y python3-pip
            elif command_exists yum; then
                sudo yum install -y python3-pip
            fi
        fi
    fi
    
    # 2. Check and install Node.js
    print_info "Checking Node.js environment..."
    if ! command_exists node; then
        print_warning "Node.js not installed, installing automatically..."
        
        # Detect OS and install Node.js
        if [[ "$OSTYPE" == "darwin"* ]]; then
            # macOS
            if command_exists brew; then
                print_info "Installing Node.js using Homebrew..."
                brew install node
            else
                print_warning "Homebrew not installed, installing automatically..."
                if install_homebrew; then
                    print_info "Installing Node.js using Homebrew..."
                    brew install node
                else
                    print_error "Homebrew installation failed, please install Node.js manually"
                    exit 1
                fi
            fi
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            # Linux
            if command_exists apt-get; then
                print_info "Installing Node.js using apt..."
                sudo apt-get update
                sudo apt-get install -y nodejs npm
            elif command_exists yum; then
                print_info "Installing Node.js using yum..."
                sudo yum install -y nodejs npm
            else
                print_error "Cannot auto-install Node.js, please install manually"
                exit 1
            fi
        else
            print_error "Unsupported OS, please install Node.js manually"
            exit 1
        fi
        
        # Verify installation
        if ! command_exists node; then
            print_error "Node.js installation failed"
            exit 1
        fi
    fi
    
    node_version=$(node --version)
    print_success "Node.js version: $node_version"
    
    # 3. Check npm
    if ! command_exists npm; then
        print_error "npm not installed, this should not happen"
        exit 1
    fi
    
    npm_version=$(npm --version)
    print_success "npm version: $npm_version"
    
    # 4. Check port usage
    print_info "Checking port usage..."
    
    if check_port 3000; then
        print_warning "Port 3000 is in use, attempting to terminate related processes"
        pkill -f "npm run dev" || true
        sleep 2
    fi
    
    if check_port 5001; then
        print_warning "Port 5001 is in use, attempting to terminate related processes"
        pkill -f "python.*application.py" || true
        sleep 2
    fi
    
    # 5. Configure backend environment
    print_info "Configuring backend environment..."
    cd backend
    
    # Check and install Python dependencies
    if [ ! -f "requirements.txt" ]; then
        print_error "requirements.txt file not found"
        exit 1
    fi
    
    print_info "Installing Python dependencies..."
    # Try pip3 first, fallback to python3 -m pip
    if command_exists pip3; then
        if ! pip3 install -r requirements.txt --user; then
            print_error "Python dependencies installation failed"
            exit 1
        fi
    elif python3 -m pip --version >/dev/null 2>&1; then
        if ! python3 -m pip install -r requirements.txt --user; then
            print_error "Python dependencies installation failed"
            exit 1
        fi
    else
        print_error "Cannot find pip, please install Python dependencies manually"
        exit 1
    fi
    
    print_success "Backend dependencies installed"
    cd ..
    
    # 6. Configure frontend environment
    print_info "Configuring frontend environment..."
    cd front
    
    # Check and install Node.js dependencies
    if [ ! -f "package.json" ]; then
        print_error "package.json file not found"
        exit 1
    fi
    
    print_info "Installing Node.js dependencies..."
    if ! npm install; then
        print_error "Node.js dependencies installation failed"
        exit 1
    fi
    
    print_success "Frontend dependencies installed"
    cd ..
    
    # 7. Start backend server
    print_info "Starting backend server..."
    cd backend
    
    # Start backend in background
    nohup python3 application.py > ../backend.log 2>&1 &
    backend_pid=$!
    
    cd ..
    
    # Wait for backend to start
    if wait_for_port 5001 30; then
        print_success "Backend server started successfully (PID: $backend_pid)"
        echo $backend_pid > backend.pid
    else
        print_error "Backend server startup failed"
        kill $backend_pid 2>/dev/null || true
        exit 1
    fi
    
    # 8. Start frontend server
    print_info "Starting frontend server..."
    cd front
    
    # Start frontend in background
    nohup npm run dev > ../frontend.log 2>&1 &
    frontend_pid=$!
    
    cd ..
    
    # Wait for frontend to start
    if wait_for_port 3000 30; then
        print_success "Frontend server started successfully (PID: $frontend_pid)"
        echo $frontend_pid > frontend.pid
    else
        print_error "Frontend server startup failed"
        kill $frontend_pid 2>/dev/null || true
        kill $backend_pid 2>/dev/null || true
        exit 1
    fi
    
    # 9. Display startup information
    echo
    echo "==========================================="
    print_success "System startup complete!"
    echo "==========================================="
    echo
    print_info "Server Information:"
    echo "  Frontend: http://localhost:3000"
    echo "  Backend:  http://localhost:5001"
    echo
    print_info "Default Admin Account:"
    echo "  Email:    admin@example.com"
    echo "  Password: admin123"
    echo
    print_info "Log Files:"
    echo "  Frontend: frontend.log"
    echo "  Backend:  backend.log"
    echo
    print_info "Process IDs:"
    echo "  Frontend PID: $frontend_pid (saved in frontend.pid)"
    echo "  Backend PID:  $backend_pid (saved in backend.pid)"
    echo
    print_warning "To stop servers, run: ./stop.sh"
    echo
    
    # 10. Auto-open browser (optional)
    if command_exists open; then
        print_info "Opening browser..."
        sleep 3
        open http://localhost:3000
    elif command_exists xdg-open; then
        print_info "Opening browser..."
        sleep 3
        xdg-open http://localhost:3000
    else
        print_info "Please manually open browser and visit: http://localhost:3000"
    fi
    
    print_success "Startup script completed!"
}

# Signal handling
trap 'print_warning "Received interrupt signal, cleaning up..."; kill $(jobs -p) 2>/dev/null || true; exit 1' INT TERM

# Execute main function
main "$@"