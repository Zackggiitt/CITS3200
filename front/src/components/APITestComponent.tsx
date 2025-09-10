import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { adminAPI, facilitatorAPI } from '../services/api';
import { toast } from 'sonner';

interface APITestComponentProps {
  userRole: 'admin' | 'facilitator' | 'unit_coordinator';
}

export const APITestComponent: React.FC<APITestComponentProps> = ({ userRole }) => {
  const [loading, setLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [scheduleData, setScheduleData] = useState<any>(null);

  // Test dashboard API
  const testDashboard = async () => {
    setLoading(true);
    try {
      let data;
      if (userRole === 'admin') {
        data = await adminAPI.getDashboard();
      } else if (userRole === 'facilitator') {
        data = await facilitatorAPI.getDashboard();
      }
      
      setDashboardData(data);
      toast.success('Dashboard data loaded successfully!');
    } catch (error) {
      console.error('Dashboard API error:', error);
      toast.error(`Failed to load dashboard: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Test schedule API
  const testSchedule = async () => {
    setLoading(true);
    try {
      let data;
      if (userRole === 'admin') {
        data = await adminAPI.getSchedule();
      } else if (userRole === 'facilitator') {
        data = await facilitatorAPI.getSchedule();
      }
      
      setScheduleData(data);
      toast.success('Schedule data loaded successfully!');
    } catch (error) {
      console.error('Schedule API error:', error);
      toast.error(`Failed to load schedule: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  // Test schedule generation (admin only)
  const testGenerateSchedule = async () => {
    if (userRole !== 'admin') return;
    
    setLoading(true);
    try {
      const data = await adminAPI.generateSchedule({ clear_existing: false });
      toast.success('Schedule generated successfully!');
      console.log('Generated schedule:', data);
    } catch (error) {
      console.error('Generate schedule error:', error);
      toast.error(`Failed to generate schedule: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>API Connection Test - {userRole.charAt(0).toUpperCase() + userRole.slice(1)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Button 
              onClick={testDashboard} 
              disabled={loading}
              variant="outline"
            >
              {loading ? 'Loading...' : 'Test Dashboard API'}
            </Button>
            
            <Button 
              onClick={testSchedule} 
              disabled={loading}
              variant="outline"
            >
              {loading ? 'Loading...' : 'Test Schedule API'}
            </Button>
            
            {userRole === 'admin' && (
              <Button 
                onClick={testGenerateSchedule} 
                disabled={loading}
                variant="default"
              >
                {loading ? 'Generating...' : 'Test Generate Schedule'}
              </Button>
            )}
          </div>
          
          {dashboardData && (
            <div className="mt-4">
              <h4 className="font-medium mb-2">Dashboard Data:</h4>
              <pre className="bg-muted p-3 rounded text-sm overflow-auto max-h-40">
                {JSON.stringify(dashboardData, null, 2)}
              </pre>
            </div>
          )}
          
          {scheduleData && (
            <div className="mt-4">
              <h4 className="font-medium mb-2">Schedule Data:</h4>
              <pre className="bg-muted p-3 rounded text-sm overflow-auto max-h-40">
                {JSON.stringify(scheduleData, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};