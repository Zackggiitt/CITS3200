from flask import Blueprint, request, jsonify
from models import db, User, Session, Assignment, SwapRequest, Availability, SwapStatus, FacilitatorSkill, SkillLevel, Unit, Module
from auth import facilitator_required, get_current_user, login_required
from datetime import datetime, time
from utils import role_required
from models import UserRole
import json

facilitator_bp = Blueprint('facilitator', __name__, url_prefix='/facilitator')

def get_greeting():
    """Return time-based greeting"""
    hour = datetime.now().hour
    if hour < 12:
        return "Good Morning"
    elif hour < 17:
        return "Good Afternoon"
    else:
        return "Good Evening"

@facilitator_bp.route("/api/dashboard")
@login_required
@role_required(UserRole.FACILITATOR)
def dashboard():
    """API endpoint for facilitator dashboard"""
    try:
        user = get_current_user()
        greeting = get_greeting()
        
        # Get facilitator's assignments
        assignments = Assignment.query.filter_by(facilitator_id=user.id).join(Session).order_by(Session.start_time).all()
        
        # Get facilitator's swap requests
        swap_requests = SwapRequest.query.filter(
            (SwapRequest.requester_assignment_id.in_([a.id for a in assignments])) |
            (SwapRequest.target_assignment_id.in_([a.id for a in assignments]))
        ).all()
        
        return jsonify({
            'success': True,
            'data': {
                'greeting': greeting,
                'user': {
                    'id': user.id,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'email': user.email
                },
                'assignments_count': len(assignments),
                'pending_swaps': len([s for s in swap_requests if s.status == SwapStatus.PENDING])
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching dashboard data: {str(e)}'
        }), 500

@facilitator_bp.route('/api/schedule')
@facilitator_required
def view_schedule():
    """API endpoint to get facilitator's schedule"""
    try:
        user = get_current_user()
        assignments = Assignment.query.filter_by(facilitator_id=user.id).join(Session).order_by(Session.start_time).all()
        
        assignments_data = []
        for assignment in assignments:
            assignments_data.append({
                'id': assignment.id,
                'session_id': assignment.session_id,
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

@facilitator_bp.route('/api/availability', methods=['GET'])
@facilitator_required
def get_availability():
    """API endpoint to get facilitator's availability"""
    try:
        user = get_current_user()
        availability_slots = Availability.query.filter_by(user_id=user.id).all()
        
        availability_data = []
        for slot in availability_slots:
            availability_data.append({
                'id': slot.id,
                'day_of_week': slot.day_of_week,
                'start_time': slot.start_time.strftime('%H:%M') if slot.start_time else None,
                'end_time': slot.end_time.strftime('%H:%M') if slot.end_time else None,
                'is_available': slot.is_available
            })
        
        return jsonify({
            'success': True,
            'data': availability_data
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching availability: {str(e)}'
        }), 500

@facilitator_bp.route('/api/availability', methods=['PUT'])
@facilitator_required
def update_availability():
    """API endpoint to update facilitator's availability"""
    try:
        user = get_current_user()
        data = request.get_json()
        availability_slots = data.get('availability', [])
        
        # Clear existing availability
        Availability.query.filter_by(user_id=user.id).delete()
        
        # Add new availability slots
        for slot in availability_slots:
            availability = Availability(
                user_id=user.id,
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

@facilitator_bp.route('/api/skills', methods=['GET'])
@facilitator_required
def get_skills():
    """API endpoint to get facilitator's skills"""
    try:
        user = get_current_user()
        
        # Get all modules
        modules = Module.query.all()
        modules_data = []
        for module in modules:
            modules_data.append({
                'id': module.id,
                'module_name': module.module_name,
                'module_type': module.module_type,
                'unit_code': module.unit.unit_code if module.unit else None
            })
        
        # Get facilitator's current skills
        current_skills = {}
        for skill in user.facilitator_skills:
            current_skills[skill.module_id] = skill.skill_level.value
        
        return jsonify({
            'success': True,
            'data': {
                'modules': modules_data,
                'current_skills': current_skills,
                'preferences': getattr(user, 'preferences', ''),
                'skill_levels': [level.value for level in SkillLevel]
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching skills: {str(e)}'
        }), 500

@facilitator_bp.route('/api/skills', methods=['PUT'])
@facilitator_required
def update_skills():
    """API endpoint to update facilitator's skills"""
    try:
        user = get_current_user()
        data = request.get_json()
        
        preferences = data.get('preferences', '')
        skills = data.get('skills', {})
        
        # Update preferences
        user.preferences = preferences
        
        # Clear existing skills
        FacilitatorSkill.query.filter_by(facilitator_id=user.id).delete()
        
        # Add new skills
        for module_id, skill_level in skills.items():
            if skill_level and skill_level != 'uninterested':
                facilitator_skill = FacilitatorSkill(
                    facilitator_id=user.id,
                    module_id=int(module_id),
                    skill_level=SkillLevel(skill_level)
                )
                db.session.add(facilitator_skill)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Skills and preferences updated successfully'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error updating skills: {str(e)}'
        }), 500

@facilitator_bp.route('/api/swaps')
@facilitator_required
def view_swaps():
    """API endpoint to get facilitator's swap requests"""
    try:
        user = get_current_user()
        
        # Get swap requests made by this facilitator
        my_requests = SwapRequest.query.filter_by(requester_id=user.id).all()
        my_requests_data = []
        for swap in my_requests:
            my_requests_data.append({
                'id': swap.id,
                'requester_assignment_id': swap.requester_assignment_id,
                'target_assignment_id': swap.target_assignment_id,
                'status': swap.status.value,
                'reason': swap.reason,
                'created_at': swap.created_at.isoformat() if swap.created_at else None,
                'admin_response': swap.admin_response
            })
        
        # Get swap requests targeting this facilitator's assignments
        user_assignments = Assignment.query.filter_by(facilitator_id=user.id).all()
        assignment_ids = [a.id for a in user_assignments]
        
        requests_for_me = SwapRequest.query.filter(
            SwapRequest.target_assignment_id.in_(assignment_ids)
        ).all()
        requests_for_me_data = []
        for swap in requests_for_me:
            requests_for_me_data.append({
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
            'data': {
                'my_requests': my_requests_data,
                'requests_for_me': requests_for_me_data
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error fetching swaps: {str(e)}'
        }), 500

@facilitator_bp.route('/api/swaps/request', methods=['POST'])
@facilitator_required
def request_swap():
    """API endpoint to create a swap request"""
    try:
        user = get_current_user()
        data = request.get_json()
        
        my_assignment_id = data.get('my_assignment_id')
        target_assignment_id = data.get('target_assignment_id')
        reason = data.get('reason', '')
        
        if not my_assignment_id or not target_assignment_id:
            return jsonify({
                'success': False,
                'message': 'Assignment IDs are required'
            }), 400
        
        # Validate assignments
        my_assignment = Assignment.query.filter_by(id=my_assignment_id, facilitator_id=user.id).first()
        target_assignment = Assignment.query.get(target_assignment_id)
        
        if not my_assignment or not target_assignment:
            return jsonify({
                'success': False,
                'message': 'Invalid assignment selection'
            }), 400
        
        # Check if swap request already exists
        existing_request = SwapRequest.query.filter_by(
            requester_id=user.id,
            requester_assignment_id=my_assignment_id,
            target_assignment_id=target_assignment_id
        ).first()
        
        if existing_request:
            return jsonify({
                'success': False,
                'message': 'Swap request already exists for these assignments'
            }), 400
        
        # Create swap request
        swap_request = SwapRequest(
            requester_id=user.id,
            requester_assignment_id=my_assignment_id,
            target_assignment_id=target_assignment_id,
            reason=reason,
            status=SwapStatus.PENDING
        )
        
        db.session.add(swap_request)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Swap request submitted successfully',
            'data': {
                'id': swap_request.id,
                'status': swap_request.status.value
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Error creating swap request: {str(e)}'
        }), 500