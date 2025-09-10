import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { ScrollArea } from './ui/scroll-area';
import { 
  Upload, FileText, CheckCircle, AlertCircle, Download, 
  Users, Mail, MapPin, BookOpen, UserCheck, X, Eye,
  FileSpreadsheet, ArrowRight
} from 'lucide-react';

interface FacilitatorData {
  name: string;
  email: string;
  venue: string;
  module?: string;
  role?: string;
  status?: 'new' | 'existing' | 'error';
  errorMessage?: string;
}

interface CSVUploadCardProps {
  unitCode: string;
  onDataImported: (data: FacilitatorData[]) => void;
}

export function CSVUploadCard({ unitCode, onDataImported }: CSVUploadCardProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [csvData, setCsvData] = useState<FacilitatorData[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [importStats, setImportStats] = useState({ new: 0, existing: 0, errors: 0 });

  // Sample CSV data for template
  const sampleCSVContent = `Facilitator Name,Email,Venue,Module,Role
Dr. Sarah Johnson,sarah.johnson@university.edu,Engineering Lab A,Module 1,Lab Facilitator
Prof. Mike Chen,mike.chen@university.edu,Computer Lab 1,Module 2,Senior Facilitator
Dr. Emma Davis,emma.davis@university.edu,Chemistry Lab B,Module 3,Lab Facilitator
Alex Rodriguez,alex.rodriguez@university.edu,Physics Lab,Module 1,Lab Facilitator`;

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const parseCSV = (text: string): FacilitatorData[] => {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    
    // Expected headers mapping
    const headerMap = {
      'facilitator name': 'name',
      'name': 'name',
      'email': 'email',
      'venue': 'venue',
      'location': 'venue',
      'lab': 'venue',
      'module': 'module',
      'role': 'role'
    };

    const data: FacilitatorData[] = [];
    const existingEmails = ['emma.davis@university.edu', 'john.smith@university.edu']; // Mock existing users

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const rowData: Partial<FacilitatorData> = {};
      
      headers.forEach((header, index) => {
        const mappedKey = headerMap[header as keyof typeof headerMap];
        if (mappedKey && values[index]) {
          (rowData as any)[mappedKey] = values[index];
        }
      });

      if (rowData.name && rowData.email && rowData.venue) {
        const facilitator: FacilitatorData = {
          name: rowData.name,
          email: rowData.email,
          venue: rowData.venue,
          module: rowData.module || 'Not specified',
          role: rowData.role || 'Lab Facilitator',
          status: existingEmails.includes(rowData.email) ? 'existing' : 'new'
        };

        // Basic email validation
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(facilitator.email)) {
          facilitator.status = 'error';
          facilitator.errorMessage = 'Invalid email format';
        }

        data.push(facilitator);
      }
    }

    return data;
  };

  const handleFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Please upload a CSV file');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 20;
      });
    }, 200);

    try {
      const text = await file.text();
      const parsedData = parseCSV(text);
      
      setTimeout(() => {
        setCsvData(parsedData);
        setShowPreview(true);
        setUploading(false);
        setUploadProgress(100);
      }, 1000);
    } catch (error) {
      console.error('Error parsing CSV:', error);
      setUploading(false);
      alert('Error parsing CSV file. Please check the format.');
    }
  };

  const handleConfirmImport = async () => {
    setIsImporting(true);
    
    // Simulate import process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const stats = {
      new: csvData.filter(d => d.status === 'new').length,
      existing: csvData.filter(d => d.status === 'existing').length,
      errors: csvData.filter(d => d.status === 'error').length
    };
    
    setImportStats(stats);
    setIsImporting(false);
    setImportSuccess(true);
    onDataImported(csvData);
  };

  const downloadSampleCSV = () => {
    const blob = new Blob([sampleCSVContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${unitCode}_facilitators_template.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const resetUpload = () => {
    setCsvData([]);
    setShowPreview(false);
    setImportSuccess(false);
    setUploadProgress(0);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-green-100 text-green-800">New</Badge>;
      case 'existing':
        return <Badge variant="secondary">Existing</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (importSuccess) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Import Successful!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium text-green-800">
                    Facilitators imported successfully for {unitCode}
                  </p>
                  <div className="text-sm text-green-700">
                    <p>• {importStats.new} new facilitators added (invitation emails sent)</p>
                    <p>• {importStats.existing} existing facilitators updated</p>
                    {importStats.errors > 0 && (
                      <p className="text-orange-700">• {importStats.errors} entries had errors</p>
                    )}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
            
            <div className="flex gap-2">
              <Button onClick={resetUpload} variant="outline">
                Import More Data
              </Button>
              <Button onClick={() => window.location.reload()}>
                Continue to Unit Setup
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (showPreview && csvData.length > 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Preview Import Data - {unitCode}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Review the data below before importing. {csvData.length} facilitators found.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <ScrollArea className="h-64 w-full border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Venue</TableHead>
                    <TableHead>Module</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {csvData.map((facilitator, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{facilitator.name}</TableCell>
                      <TableCell>{facilitator.email}</TableCell>
                      <TableCell className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        {facilitator.venue}
                      </TableCell>
                      <TableCell>{facilitator.module}</TableCell>
                      <TableCell>{facilitator.role}</TableCell>
                      <TableCell>
                        {getStatusBadge(facilitator.status || 'new')}
                        {facilitator.errorMessage && (
                          <p className="text-xs text-destructive mt-1">{facilitator.errorMessage}</p>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <UserCheck className="h-4 w-4 text-green-600" />
                  <span>{csvData.filter(d => d.status === 'new').length} new</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span>{csvData.filter(d => d.status === 'existing').length} existing</span>
                </div>
                {csvData.filter(d => d.status === 'error').length > 0 && (
                  <div className="flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    <span>{csvData.filter(d => d.status === 'error').length} errors</span>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" onClick={resetUpload}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button 
                  onClick={handleConfirmImport} 
                  disabled={isImporting || csvData.filter(d => d.status !== 'error').length === 0}
                >
                  {isImporting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Importing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirm Import ({csvData.filter(d => d.status !== 'error').length} facilitators)
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5" />
          Bulk Import – Facilitators and Venues
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Upload a CSV file containing facilitator details and lab venues. This will auto-populate the unit setup and send invitations to facilitators.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {!uploading ? (
            <div
              className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive 
                  ? 'border-primary bg-primary/5' 
                  : 'border-muted-foreground/25 hover:border-primary/50'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".csv"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              
              <div className="space-y-4">
                <div className="flex items-center justify-center w-16 h-16 mx-auto bg-muted rounded-full">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-medium">Upload CSV File</h3>
                  <p className="text-sm text-muted-foreground">
                    Drag and drop your CSV file here, or click to browse
                  </p>
                </div>
                
                <Button variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  Choose File
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 p-8 text-center">
              <div className="flex items-center justify-center w-16 h-16 mx-auto bg-primary/10 rounded-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
              <div className="space-y-2">
                <h3 className="font-medium">Processing CSV File...</h3>
                <p className="text-sm text-muted-foreground">
                  Parsing facilitator data and validating entries
                </p>
              </div>
              <Progress value={uploadProgress} className="w-full max-w-xs mx-auto" />
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="space-y-1">
              <p className="text-sm font-medium">Expected CSV Format:</p>
              <p className="text-xs text-muted-foreground">
                Facilitator Name, Email, Venue, Module (optional), Role (optional)
              </p>
            </div>
            
            <Button variant="outline" size="sm" onClick={downloadSampleCSV}>
              <Download className="h-4 w-4 mr-2" />
              Download Template
            </Button>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <p className="font-medium">Import Notes:</p>
                <ul className="text-sm space-y-1 ml-4 list-disc">
                  <li>New facilitators will receive invitation emails automatically</li>
                  <li>Existing facilitators will have their information updated</li>
                  <li>Invalid email addresses will be flagged for review</li>
                  <li>You can review all data before final import</li>
                </ul>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </CardContent>
    </Card>
  );
}