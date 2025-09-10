from flask import Blueprint, request, jsonify
from models import db, User, UserRole, Unit, Module, FacilitatorSkill, SkillLevel, Availability, SwapRequest, SwapStatus, Session, Assignment
from werkzeug.security import generate_password_hash
from datetime import datetime, time
from auth import admin_required, get_current_user
from flask_wtf.csrf import validate_csrf
import json

admin_bp = Blueprint('admin', __name__, url_prefix='/admin')

@admin_bp.route('/api/dashboard')
@admin_required
def dashboard():
    """API endpoint for admin dashboard statistics"""
    try:
        # Get statistics for admin dashboard
        total_facilitators = User.query.filter_by(role=UserRole.FACILITATOR).count()
        total_sessions = Session.query.count()
        pending_swaps = SwapRequest.query.filter_by(status=SwapStatus.PENDING).count()
        unassigned_sessions = Session.query.outerjoin(Assignment).filter(Assignment.id == None).count()
        
        stats = {
            'total_facilitators': total_facilitators,
            'total_sessions': total_sessions,
            'pending_swaps': pending_swaps,
            'unassigned_sessions': unassigned_sessions
        }
        
        return jsonify({
            'success': True,
            'data': stats
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching dashboard data: {str(e)}'
        }), 500

@admin_bp.route('/api/units', methods=['POST'])
@admin_required
def create_unit():
    """API endpoint to create a new unit"""
    try:
        data = request.get_json()
        unit_code = data.get('unit_code', '').strip().upper()
        unit_name = data.get('unit_name', '').strip()
        
        if not unit_code or not unit_name:
            return jsonify({
                'success': False,
                'message': 'Unit code and name are required'
            }), 400
        
        if Unit.query.filter_by(unit_code=unit_code).first():
            return jsonify({
                'success': False,
                'message': 'Unit code already exists'
            }), 400
        
        unit = Unit(unit_code=unit_code, unit_name=unit_name)
        db.session.add(unit)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Unit created successfully',
            'data': {
                'id': unit.id,
                'unit_code': unit.unit_code,
                'unit_name': unit.unit_name
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error creating unit: {str(e)}'
        }), 500

@admin_bp.route('/api/initialize-sample-modules', methods=['POST'])
@admin_required
def initialize_sample_modules():
    """API endpoint to initialize sample modules and sessions"""
    try:
        # Import and run the add_sample_sessions script
        from add_sample_sessions import add_sample_sessions
        
        # Run the function to add sample sessions
        add_sample_sessions()
        
        return jsonify({
            'success': True,
            'message': 'Successfully initialized sample modules and sessions'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error running add_sample_sessions.py: {str(e)}'
        }), 500

@admin_bp.route('/api/facilitators', methods=['POST'])
@admin_required
def create_facilitator():
    """API endpoint to create a new facilitator"""
    try:
        data = request.get_json()
        email = data.get('email', '').strip().lower()
        first_name = data.get('first_name', '').strip()
        last_name = data.get('last_name', '').strip()
        password = data.get('password', '')
        min_hours = int(data.get('min_hours', 0))
        max_hours = int(data.get('max_hours', 20))
        
        if not all([email, first_name, last_name, password]):
            return jsonify({
                'success': False,
                'message': 'All fields are required'
            }), 400
        
        if User.query.filter_by(email=email).first():
            return jsonify({
                'success': False,
                'message': 'Email already exists'
            }), 400
        
        # Create facilitator
        facilitator = User(
            email=email,
            first_name=first_name,
            last_name=last_name,
            role=UserRole.FACILITATOR,
            password_hash=generate_password_hash(password),
            min_hours=min_hours,
            max_hours=max_hours
        )
        db.session.add(facilitator)
        db.session.flush()  # Get the ID without committing
        
        # Add module skills if provided
        skills = data.get('skills', {})
        for module_id, skill_level_value in skills.items():
            if skill_level_value:
                facilitator_skill = FacilitatorSkill(
                    facilitator_id=facilitator.id,
                    module_id=int(module_id),
                    skill_level=SkillLevel(skill_level_value)
                )
                db.session.add(facilitator_skill)
        
        # Add availability slots if provided
        availability_data = data.get('availability', [])
        for slot in availability_data:
            availability = Availability(
                user_id=facilitator.id,
                day_of_week=slot['day_of_week'],
                start_time=datetime.strptime(slot['start_time'], '%H:%M').time(),
                end_time=datetime.strptime(slot['end_time'], '%H:%M').time(),
                is_available=True
            )
            db.session.add(availability)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Facilitator created successfully',
            'data': {
                'id': facilitator.id,
                'email': facilitator.email,
                'first_name': facilitator.first_name,
                'last_name': facilitator.last_name
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error creating facilitator: {str(e)}'
        }), 500

@admin_bp.route('/api/sessions')
@admin_required
def get_sessions():
    """API endpoint to get all sessions"""
    try:
        sessions = Session.query.all()
        sessions_data = []
        
        for session in sessions:
            sessions_data.append({
                'id': session.id,
                'module_code': session.module_code,
                'session_type': session.session_type,
                'start_time': session.start_time.isoformat() if session.start_time else None,
                'end_time': session.end_time.isoformat() if session.end_time else None,
                'location': session.location,
                'max_facilitators': session.max_facilitators
            })
        
        return jsonify({
            'success': True,
            'data': sessions_data
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching sessions: {str(e)}'
        }), 500

@admin_bp.route('/api/sessions', methods=['POST'])
@admin_required
def create_session():
    """API endpoint to create a new session"""
    try:
        data = request.get_json()
        module_code = data.get('module_code', '').strip()
        session_type = data.get('session_type', '')
        start_time = datetime.fromisoformat(data.get('start_time'))
        end_time = datetime.fromisoformat(data.get('end_time'))
        location = data.get('location', '').strip()
        required_skills = data.get('required_skills', [])
        max_facilitators = int(data.get('max_facilitators', 1))
        
        if not all([module_code, session_type, start_time, end_time]):
            return jsonify({
                'success': False,
                'message': 'Required fields are missing'
            }), 400
        
        session = Session(
            module_code=module_code,
            session_type=session_type,
            start_time=start_time,
            end_time=end_time,
            location=location,
            required_skills=json.dumps(required_skills),
            max_facilitators=max_facilitators
        )
        
        db.session.add(session)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Session created successfully',
            'data': {
                'id': session.id,
                'module_code': session.module_code,
                'session_type': session.session_type
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error creating session: {str(e)}'
        }), 500

@admin_bp.route('/api/schedule')
@admin_required
def get_schedule():
    """API endpoint to get current schedule assignments"""
    try:
        assignments = Assignment.query.join(Session).join(User).all()
        assignments_data = []
        
        for assignment in assignments:
            assignments_data.append({
                'id': assignment.id,
                'session_id': assignment.session_id,
                'facilitator_id': assignment.facilitator_id,
                'facilitator_name': f"{assignment.facilitator.first_name} {assignment.facilitator.last_name}",
                'session_info': {
                    'module_code': assignment.session.module_code,
                    'session_type': assignment.session.session_type,
                    'start_time': assignment.session.start_time.isoformat() if assignment.session.start_time else None,
                    'end_time': assignment.session.end_time.isoformat() if assignment.session.end_time else None,
                    'location': assignment.session.location
                },
                'assigned_at': assignment.assigned_at.isoformat() if assignment.assigned_at else None,
                'score': assignment.score
            })
        
        return jsonify({
            'success': True,
            'data': assignments_data
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching schedule: {str(e)}'
        }), 500

@admin_bp.route('/api/schedule/generate', methods=['POST'])
@admin_required
def generate_schedule():
    """
    API endpoint for schedule generation using Threshold Hybrid algorithm
    Uses real facilitators and sessions from database
    """
    try:
        # Import the threshold hybrid algorithm
        from algorithm_comparison import AdvancedSchedulingEngine, AlgorithmType
        from models import User, UserRole, Session, Assignment
        
        # Get request data
        data = request.get_json() or {}
        clear_existing = data.get('clear_existing', False)
        
        # Clear existing assignments if requested
        if clear_existing:
            Assignment.query.delete()
            db.session.commit()
        
        # Initialize the scheduling engine
        engine = AdvancedSchedulingEngine()
        
        # Generate schedule using threshold hybrid algorithm
        result = engine.generate_schedule(AlgorithmType.THRESHOLD_HYBRID)
        
        if result['success']:
            # Save assignments to database
            for assignment_data in result['assignments']:
                assignment = Assignment(
                    session_id=assignment_data['session_id'],
                    facilitator_id=assignment_data['facilitator_id'],
                    assigned_at=datetime.utcnow(),
                    score=assignment_data['score']
                )
                db.session.add(assignment)
            
            db.session.commit()
            
            # Format results for API response
            formatted_assignments = []
            for assignment_data in result['assignments']:
                session = Session.query.get(assignment_data['session_id'])
                facilitator = User.query.get(assignment_data['facilitator_id'])
                
                if session and facilitator:
                    formatted_assignments.append({
                        'id': assignment_data.get('id'),
                        'session_id': session.id,
                        'facilitator_id': facilitator.id,
                        'facilitator_name': f"{facilitator.first_name} {facilitator.last_name}",
                        'facilitator_email': facilitator.email,
                        'session_name': session.course_name or f"Session {session.id}",
                        'start_time': session.start_time.isoformat(),
                        'end_time': session.end_time.isoformat(),
                        'location': session.location or 'TBA',
                        'score': round(assignment_data['score'], 2)
                    })
            
            # Create API response
            return jsonify({
                'success': True,
                'message': f'Successfully generated {len(result["assignments"])} assignments using Threshold Hybrid algorithm!',
                'data': {
                    'assignments': formatted_assignments,
                    'assignments_made': len(result['assignments']),
                    'total_sessions': result.get('total_sessions', 0),
                    'assigned_sessions': result.get('assigned_sessions', 0),
                    'conflicts': result.get('conflicts', []),
                    'algorithm': 'Threshold Hybrid'
                }
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'No assignments could be generated. Check facilitator availability and skills.',
                'data': {
                    'assignments': [],
                    'assignments_made': 0,
                    'conflicts': result.get('conflicts', ['No suitable assignments found']),
                    'algorithm': 'Threshold Hybrid'
                }
            }), 200
        
    except Exception as e:
        # Handle any errors gracefully
        error_message = f"Error generating schedule: {str(e)}"
        return jsonify({
            'success': False,
            'message': error_message,
            'data': {
                'assignments': [],
                'assignments_made': 0,
                'conflicts': [error_message],
                'algorithm': 'Threshold Hybrid'
            }
        }), 500

@admin_bp.route('/api/swaps')
@admin_required
def get_swaps():
    """API endpoint to get all swap requests"""
    try:
        swaps = SwapRequest.query.all()
        swaps_data = []
        
        for swap in swaps:
            swaps_data.append({
                'id': swap.id,
                'requester_assignment_id': swap.requester_assignment_id,
                'target_assignment_id': swap.target_assignment_id,
                'status': swap.status.value,
                'reason': swap.reason,
                'created_at': swap.created_at.isoformat() if swap.created_at else None,
                'admin_response': swap.admin_response
            })
        
        return jsonify({
            'success': True,
            'data': swaps_data
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching swaps: {str(e)}'
        }), 500

@admin_bp.route('/api/swaps/<int:swap_id>/approve', methods=['POST'])
@admin_required
def approve_swap(swap_id):
    """API endpoint to approve a swap request"""
    try:
        swap = SwapRequest.query.get_or_404(swap_id)
        
        if swap.status != SwapStatus.PENDING:
            return jsonify({
                'success': False,
                'message': 'Swap request is no longer pending'
            }), 400
        
        # Get the assignments
        requester_assignment = Assignment.query.get(swap.requester_assignment_id)
        target_assignment = Assignment.query.get(swap.target_assignment_id)
        
        # Swap the facilitators
        requester_assignment.facilitator_id, target_assignment.facilitator_id = \
            target_assignment.facilitator_id, requester_assignment.facilitator_id
        
        # Update swap status
        swap.status = SwapStatus.APPROVED
        swap.admin_response = f"Approved by admin on {datetime.now()}"
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Swap request approved successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error approving swap: {str(e)}'
        }), 500

@admin_bp.route('/api/swaps/<int:swap_id>/reject', methods=['POST'])
@admin_required
def reject_swap(swap_id):
    """API endpoint to reject a swap request"""
    try:
        user = get_current_user()
        swap_request = SwapRequest.query.get_or_404(swap_id)
        
        swap_request.status = SwapStatus.REJECTED
        swap_request.reviewed_at = datetime.utcnow()
        swap_request.reviewed_by = user.id
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Swap request rejected'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error rejecting swap: {str(e)}'
        }), 500

@admin_bp.route('/api/modules')
@admin_required
def get_modules():
    """API endpoint to get all modules"""
    try:
        modules = Module.query.all()
        modules_data = []
        
        for module in modules:
            modules_data.append({
                'id': module.id,
                'unit_id': module.unit_id,
                'module_name': module.module_name,
                'module_type': module.module_type,
                'unit_code': module.unit.unit_code if module.unit else None,
                'sessions_count': len(module.sessions)
            })
        
        return jsonify({
            'success': True,
            'data': modules_data
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching modules: {str(e)}'
        }), 500

@admin_bp.route('/api/modules', methods=['POST'])
@admin_required
def create_module():
    """API endpoint to create a new module"""
    try:
        data = request.get_json()
        unit_id = data.get('unit_id')
        module_name = data.get('module_name', '').strip()
        module_type = data.get('module_type', '')
        day_of_week = data.get('day_of_week')
        start_time = data.get('start_time')
        end_time = data.get('end_time')
        
        # Validate input
        if not module_name:
            return jsonify({
                'success': False,
                'message': 'Module name is required'
            }), 400
        
        if not unit_id:
            return jsonify({
                'success': False,
                'message': 'Unit must be selected'
            }), 400
        
        # Check if module already exists in this unit
        existing_module = Module.query.filter_by(unit_id=unit_id, module_name=module_name).first()
        if existing_module:
            return jsonify({
                'success': False,
                'message': 'A module with this name already exists in the selected unit'
            }), 400
        
        module = Module(
            unit_id=unit_id,
            module_name=module_name,
            module_type=module_type
        )
        
        db.session.add(module)
        db.session.flush()  # Get the module ID without committing
        
        # Handle timing information if provided
        if day_of_week is not None and start_time and end_time:
            from datetime import datetime, time
            
            # Create datetime objects with today's date and specified times
            today = datetime.today()
            start_hour, start_minute = map(int, start_time.split(':'))
            end_hour, end_minute = map(int, end_time.split(':'))
            
            start_datetime = datetime.combine(today.date(), time(start_hour, start_minute))
            end_datetime = datetime.combine(today.date(), time(end_hour, end_minute))
            
            session = Session(
                module_id=module.id,
                day_of_week=int(day_of_week),
                start_time=start_datetime,
                end_time=end_datetime,
                session_type=module_type
            )
            db.session.add(session)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Module created successfully',
            'data': {
                'id': module.id,
                'module_name': module.module_name,
                'module_type': module.module_type
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error creating module: {str(e)}'
        }), 500

@admin_bp.route('/api/modules/<int:module_id>', methods=['PUT'])
@admin_required
def edit_module(module_id):
    """API endpoint to edit a module"""
    try:
        module = Module.query.get_or_404(module_id)
        data = request.get_json()
        
        unit_id = data.get('unit_id')
        module_name = data.get('module_name', '').strip()
        module_type = data.get('module_type')
        day_of_week = data.get('day_of_week')
        start_time = data.get('start_time')
        end_time = data.get('end_time')
        
        # Validate input
        if not module_name:
            return jsonify({
                'success': False,
                'message': 'Module name is required'
            }), 400
        
        if not unit_id:
            return jsonify({
                'success': False,
                'message': 'Unit must be selected'
            }), 400
        
        # Check if another module already exists with this name for this unit
        existing_module = Module.query.filter_by(unit_id=unit_id, module_name=module_name).first()
        if existing_module and existing_module.id != module_id:
            return jsonify({
                'success': False,
                'message': 'A module with this name already exists in the selected unit'
            }), 400
        
        # Update module information
        module.unit_id = unit_id
        module.module_name = module_name
        module.module_type = module_type
        
        # Handle timing information
        session = module.sessions[0] if module.sessions else None
        
        if day_of_week is not None and start_time and end_time:
            # If session exists, update it
            if session:
                # Update day of week
                session.day_of_week = int(day_of_week)
                
                # Update start and end times
                start_hour, start_minute = map(int, start_time.split(':'))
                end_hour, end_minute = map(int, end_time.split(':'))
                
                if session.start_time:
                    start_datetime = session.start_time.replace(hour=start_hour, minute=start_minute, second=0, microsecond=0)
                    session.start_time = start_datetime
                
                if session.end_time:
                    end_datetime = session.end_time.replace(hour=end_hour, minute=end_minute, second=0, microsecond=0)
                    session.end_time = end_datetime
            else:
                # Create a new session if none exists
                from datetime import datetime, time
                
                today = datetime.today()
                start_hour, start_minute = map(int, start_time.split(':'))
                end_hour, end_minute = map(int, end_time.split(':'))
                
                start_datetime = datetime.combine(today.date(), time(start_hour, start_minute))
                end_datetime = datetime.combine(today.date(), time(end_hour, end_minute))
                
                session = Session(
                    module_id=module.id,
                    day_of_week=int(day_of_week),
                    start_time=start_datetime,
                    end_time=end_datetime,
                    session_type=module_type
                )
                db.session.add(session)
        elif session:
            # If timing information is removed, delete the session
            db.session.delete(session)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Module updated successfully',
            'data': {
                'id': module.id,
                'module_name': module.module_name,
                'module_type': module.module_type
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error updating module: {str(e)}'
        }), 500

@admin_bp.route('/api/modules/<int:module_id>', methods=['DELETE'])
@admin_required
def delete_module(module_id):
    """API endpoint to delete a module"""
    try:
        module = Module.query.get_or_404(module_id)
        
        # Delete associated sessions and facilitator skills
        Session.query.filter_by(module_id=module_id).delete()
        FacilitatorSkill.query.filter_by(module_id=module_id).delete()
        
        db.session.delete(module)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Module deleted successfully'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error deleting module: {str(e)}'
        }), 500

@admin_bp.route('/api/modules/<int:module_id>/details')
@admin_required
def module_details(module_id):
    """API endpoint to get module details with facilitator skills"""
    try:
        module = Module.query.get_or_404(module_id)
        
        # Get facilitators grouped by skill level
        facilitator_skills = FacilitatorSkill.query.filter_by(module_id=module_id).all()
        
        # Group facilitators by skill level
        skill_groups = {
            'proficient': [],
            'leader': [],
            'interested': [],
            'uninterested': []
        }
        
        for fs in facilitator_skills:
            facilitator_data = {
                'id': fs.facilitator.id,
                'first_name': fs.facilitator.first_name,
                'last_name': fs.facilitator.last_name,
                'email': fs.facilitator.email
            }
            skill_groups[fs.skill_level.value].append(facilitator_data)
        
        return jsonify({
            'success': True,
            'data': {
                'module': {
                    'id': module.id,
                    'module_name': module.module_name,
                    'module_type': module.module_type,
                    'unit_code': module.unit.unit_code if module.unit else None
                },
                'skill_groups': skill_groups
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching module details: {str(e)}'
        }), 500

@admin_bp.route('/api/module-details', methods=['POST'])
@admin_required
def create_module_details():
    """API endpoint to create module details (session)"""
    try:
        data = request.get_json()
        
        module_code = data.get('module_code', '').strip()
        session_type = data.get('session_type', '')
        start_time = data.get('start_time')
        end_time = data.get('end_time')
        location = data.get('location', '').strip()
        required_skills = data.get('required_skills', [])
        max_facilitators = int(data.get('max_facilitators', 1))
        
        if not all([module_code, session_type, start_time, end_time]):
            return jsonify({
                'success': False,
                'message': 'Required fields are missing'
            }), 400
        
        # Create session (which represents module details)
        session = Session(
            module_code=module_code,
            session_type=session_type,
            start_time=datetime.fromisoformat(start_time),
            end_time=datetime.fromisoformat(end_time),
            location=location,
            required_skills=json.dumps(required_skills),
            max_facilitators=max_facilitators
        )
        
        db.session.add(session)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Module details created successfully',
            'data': {
                'id': session.id,
                'module_code': session.module_code,
                'session_type': session.session_type
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error creating module details: {str(e)}'
        }), 500

@admin_bp.route('/api/facilitators')
@admin_required
def manage_facilitators():
    """API endpoint to get all facilitators with their skills and availability summary"""
    try:
        # Get all facilitators with their skills and availability
        facilitators = User.query.filter_by(role=UserRole.FACILITATOR).all()
        
        # Get all modules for skill management
        modules = Module.query.all()
        
        # Prepare facilitator data with skills and availability summary
        facilitator_data = []
        for facilitator in facilitators:
            # Count skills
            skills_count = FacilitatorSkill.query.filter_by(facilitator_id=facilitator.id).count()
            
            # Count availability slots
            availability_count = Availability.query.filter_by(user_id=facilitator.id, is_available=True).count()
            
            facilitator_data.append({
                'id': facilitator.id,
                'email': facilitator.email,
                'first_name': facilitator.first_name,
                'last_name': facilitator.last_name,
                'min_hours': facilitator.min_hours,
                'max_hours': facilitator.max_hours,
                'skills_count': skills_count,
                'availability_count': availability_count,
                'total_modules': len(modules)
            })
        
        return jsonify({
            'success': True,
            'data': {
                'facilitators': facilitator_data,
                'total_modules': len(modules)
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching facilitators: {str(e)}'
        }), 500

@admin_bp.route('/api/facilitators/<int:facilitator_id>')
@admin_required
def get_facilitator(facilitator_id):
    """API endpoint to get facilitator details with skills and availability"""
    try:
        facilitator = User.query.get_or_404(facilitator_id)
        
        if facilitator.role != UserRole.FACILITATOR:
            return jsonify({
                'success': False,
                'message': 'User is not a facilitator'
            }), 400
        
        # Get all modules
        modules = Module.query.all()
        modules_data = [{
            'id': module.id,
            'module_name': module.module_name,
            'module_type': module.module_type,
            'unit_code': module.unit.unit_code if module.unit else None
        } for module in modules]
        
        # Get facilitator's current skills
        current_skills = {}
        for skill in facilitator.facilitator_skills:
            current_skills[skill.module_id] = skill.skill_level.value
        
        # Get facilitator's availability
        availability_slots = Availability.query.filter_by(user_id=facilitator_id).all()
        availability_data = [{
            'id': slot.id,
            'day_of_week': slot.day_of_week,
            'start_time': slot.start_time.strftime('%H:%M') if slot.start_time else None,
            'end_time': slot.end_time.strftime('%H:%M') if slot.end_time else None,
            'is_available': slot.is_available
        } for slot in availability_slots]
        
        return jsonify({
            'success': True,
            'data': {
                'facilitator': {
                    'id': facilitator.id,
                    'email': facilitator.email,
                    'first_name': facilitator.first_name,
                    'last_name': facilitator.last_name,
                    'min_hours': facilitator.min_hours,
                    'max_hours': facilitator.max_hours
                },
                'modules': modules_data,
                'current_skills': current_skills,
                'availability_slots': availability_data,
                'skill_levels': [level.value for level in SkillLevel]
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching facilitator: {str(e)}'
        }), 500

@admin_bp.route('/api/facilitators/<int:facilitator_id>/basic', methods=['PUT'])
@admin_required
def update_facilitator_basic(facilitator_id):
    """API endpoint to update facilitator basic info (min/max hours)"""
    try:
        facilitator = User.query.get_or_404(facilitator_id)
        data = request.get_json()
        
        min_hours = data.get('min_hours')
        max_hours = data.get('max_hours')
        
        if min_hours is not None:
            facilitator.min_hours = min_hours
        if max_hours is not None:
            facilitator.max_hours = max_hours
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Basic information updated successfully'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error updating basic information: {str(e)}'
        }), 500

@admin_bp.route('/api/facilitators/<int:facilitator_id>/skills', methods=['PUT'])
@admin_required
def update_facilitator_skills(facilitator_id):
    """API endpoint to update facilitator module skills"""
    try:
        facilitator = User.query.get_or_404(facilitator_id)
        data = request.get_json()
        skills = data.get('skills', {})
        
        # Clear existing skills
        FacilitatorSkill.query.filter_by(facilitator_id=facilitator_id).delete()
        
        # Add new skills
        for module_id, skill_value in skills.items():
            if skill_value:
                skill_level = SkillLevel(skill_value)
                facilitator_skill = FacilitatorSkill(
                    facilitator_id=facilitator_id,
                    module_id=int(module_id),
                    skill_level=skill_level
                )
                db.session.add(facilitator_skill)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Module skills updated successfully'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error updating skills: {str(e)}'
        }), 500

@admin_bp.route('/api/facilitators/<int:facilitator_id>/availability', methods=['PUT'])
@admin_required
def update_facilitator_availability(facilitator_id):
    """API endpoint to update facilitator availability schedule"""
    try:
        facilitator = User.query.get_or_404(facilitator_id)
        data = request.get_json()
        availability_slots = data.get('availability', [])
        
        # Clear existing availability
        Availability.query.filter_by(user_id=facilitator_id).delete()
        
        # Add new availability slots
        for slot in availability_slots:
            availability = Availability(
                user_id=facilitator_id,
                day_of_week=slot['day_of_week'],
                start_time=datetime.strptime(slot['start_time'], '%H:%M').time(),
                end_time=datetime.strptime(slot['end_time'], '%H:%M').time(),
                is_available=slot.get('is_available', True)
            )
            db.session.add(availability)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Availability updated successfully'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error updating availability: {str(e)}'
        }), 500