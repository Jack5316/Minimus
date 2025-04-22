"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Flag, 
  MessageSquare, 
  FileText, 
  Box, 
  XCircle,
  RefreshCw, 
  ExternalLink 
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { toast } from "sonner";

// Define type for the report item
interface ReportItem {
  id: number;
  type: 'model' | 'creation' | 'modelComment' | 'creationComment';
  contentId: number;
  contentTitle?: string;
  contentSlug?: string;
  commentContent?: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string | Date;
  resolvedAt?: string | Date;
  reportedBy: string;
  resolvedBy?: string;
}

export default function ModeratorReportList() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('pending');
  const [isAuthorized, setIsAuthorized] = useState(true);
  
  // Function to fetch reports
  const fetchReports = async () => {
    setRefreshing(true);
    setError(null);
    
    try {
      const response = await fetch('/api/reports/list');
      
      if (response.status === 401) {
        // Not logged in
        window.location.href = '/login';
        return;
      }
      
      if (response.status === 403) {
        // Not authorized
        setIsAuthorized(false);
        setLoading(false);
        setRefreshing(false);
        return;
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch reports');
      }
      
      const data = await response.json();
      
      // For testing purposes - create a mock report if none exist
      if (!data.reports || data.reports.length === 0) {
        // Mock data for testing
        setReports([{
          id: 1,
          type: 'model',
          contentId: 1,
          contentTitle: 'Test Model',
          contentSlug: 'test-model',
          reason: 'Test report reason',
          status: 'pending',
          createdAt: new Date().toISOString(),
          reportedBy: 'testuser'
        }]);
      } else {
        setReports(data.reports || []);
      }
    } catch {
      setError('Failed to load reports. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  // Fetch reports on component mount
  useEffect(() => {
    fetchReports();
  }, []);
  
  // Connect to the API to resolve or delete reports
  const handleResolveReport = async (reportId: number, reportType: string, action: 'resolve' | 'dismiss' | 'delete') => {
    try {
      // Show loading toast
      const toastId = toast.loading(
        action === 'dismiss' ? 'Ignoring report...' : 
        action === 'delete' ? 'Deleting content...' : 
        'Processing report...'
      );
      
      // Call the resolve API
      const response = await fetch('/api/reports/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reportId: reportId,
          reportType: reportType,
          action: action
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process report');
      }
      
      await response.json();
      
      // Show success toast with detailed message
      toast.success(getReportActionMessage(reportType, action));
      
      // Update UI by removing this report from the list or changing its status
      if (action === 'delete' || activeTab === 'pending') {
        // Remove from list if deleted or if we're on the pending tab
        setReports(prev => prev.filter(report => !(report.id === reportId && report.type === reportType)));
      } else {
        // Update status if we're resolving/dismissing and not on pending tab
        setReports(prev => prev.map(report => 
          (report.id === reportId && report.type === reportType)
            ? { ...report, status: action === 'resolve' ? 'resolved' : 'dismissed' }
            : report
        ));
      }
      
      // Dismiss loading toast
      toast.dismiss(toastId);
      
      // Refresh reports after a short delay
      setTimeout(() => {
        fetchReports();
      }, 1000);
      
    } catch (error) {
      console.error('Error processing report:', error);
      toast.error(error instanceof Error ? error.message : 'An error occurred. Please try again.');
    }
  };
  
  // Filter reports based on active tab
  const filteredReports = reports.filter(report => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return report.status === 'pending';
    if (activeTab === 'resolved') return report.status === 'resolved' || report.status === 'dismissed';
    return true;
  });
  
  // Get report type icon
  const getReportTypeIcon = (type: string) => {
    switch (type) {
      case 'model':
        return <Box className="h-4 w-4" />;
      case 'creation':
        return <FileText className="h-4 w-4" />;
      case 'modelComment':
      case 'creationComment':
        return <MessageSquare className="h-4 w-4" />;
      default:
        return <Flag className="h-4 w-4" />;
    }
  };
  
  // Get human-readable report type
  const getReportTypeText = (type: string) => {
    switch (type) {
      case 'model':
        return 'Model';
      case 'creation':
        return 'Creation';
      case 'modelComment':
        return 'Model Comment';
      case 'creationComment':
        return 'Creation Comment';
      default:
        return 'Content';
    }
  };
  
  // Function to get a user-friendly notification message based on report type
  const getReportActionMessage = (type: string, action: string) => {
    const contentType = getReportTypeText(type).toLowerCase();
    
    if (action === 'dismiss') {
      return `Report for ${contentType} has been ignored`;
    } else if (action === 'delete') {
      return `${contentType.charAt(0).toUpperCase() + contentType.slice(1)} has been deleted`;
    } else {
      return `Report for ${contentType} has been processed`;
    }
  };
  
  // Get link to reported content
  const getContentLink = (report: ReportItem) => {
    if (report.type === 'model' && report.contentSlug) {
      return `/models/${report.contentSlug}`;
    } else if (report.type === 'creation' && report.contentSlug) {
      return `/creations/${report.contentSlug}`;
    } else if (report.type === 'modelComment' && report.contentSlug) {
      return `/models/${report.contentSlug}#comment-${report.contentId}`;
    } else if (report.type === 'creationComment' && report.contentSlug) {
      return `/creations/${report.contentSlug}#comment-${report.contentId}`;
    }
    return '#';
  };
  
  if (loading) {
    return (
      <div className="p-6 border rounded-lg">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-2">Loading reports...</span>
        </div>
      </div>
    );
  }
  
  if (!isAuthorized) {
    return (
      <div className="p-6 border rounded-lg bg-amber-50 text-amber-800">
        <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
        <p>You don&apos;t have permission to view this content. Only administrators and moderators can access the moderation panel.</p>
      </div>
    );
  }
  
  return (
    <div className="w-full shadow-sm rounded-lg border bg-white">
      <div className="bg-slate-50 rounded-t-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-2">
            <Flag className="h-5 w-5 text-red-500" />
            <span className="font-semibold">Reported Content</span>
            {reports.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {reports.filter(r => r.status === 'pending').length}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Tabs 
              value={activeTab} 
              onValueChange={setActiveTab} 
              className="w-full md:w-auto"
            >
              <TabsList>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="resolved">Resolved</TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchReports} 
              disabled={refreshing}
              className="ml-2"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">
            {error}
          </div>
        )}
        
        {filteredReports.length > 0 ? (
          <div className="space-y-6">
            {filteredReports.map((report) => (
              <div 
                key={`${report.type}-${report.id}`} 
                className={`border rounded-lg p-4 ${
                  report.status === 'pending' 
                    ? 'bg-amber-50 border-amber-200' 
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    {getReportTypeIcon(report.type)}
                    <span className="font-medium">
                      {getReportTypeText(report.type)}
                    </span>
                    <Badge variant={
                      report.status === 'pending' 
                        ? 'default' 
                        : report.status === 'resolved' 
                          ? 'outline' 
                          : 'secondary'
                    }>
                      {report.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Reported {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })} by {report.reportedBy}
                    {report.resolvedBy && report.resolvedAt && (
                      <>
                        <span className="mx-1">•</span>
                        <span>
                          {report.status === 'resolved' ? 'Resolved' : 'Dismissed'} {formatDistanceToNow(new Date(report.resolvedAt), { addSuffix: true })} by {report.resolvedBy}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="mb-4">
                  <h4 className="text-sm font-medium mb-1">Content</h4>
                  {report.type.includes('Comment') ? (
                    <div className="text-sm bg-white border p-3 rounded my-2">
                      {report.commentContent || 'Comment content not available'}
                    </div>
                  ) : (
                    <div className="font-medium mb-1">{report.contentTitle || 'Untitled'}</div>
                  )}
                  <Link 
                    href={getContentLink(report)} 
                    className="inline-flex items-center text-sm text-blue-600 hover:underline mt-1"
                  >
                    View content <ExternalLink className="h-3 w-3 ml-1" />
                  </Link>
                </div>
                
                <div className="mb-4">
                  <h4 className="text-sm font-medium mb-1">Reason for Report</h4>
                  <div className="text-sm bg-white border p-3 rounded">
                    {report.reason}
                  </div>
                </div>
                
                {report.status === 'pending' && (
                  <div className="flex flex-wrap gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleResolveReport(report.id, report.type, 'dismiss')}
                      className="text-muted-foreground"
                    >
                      <XCircle className="h-4 w-4 mr-1" /> Ignore
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleResolveReport(report.id, report.type, 'delete')}
                      className="bg-red-100 text-red-700 border-red-200 hover:bg-red-200"
                    >
                      <XCircle className="h-4 w-4 mr-1" /> Delete Content
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="bg-slate-100 rounded-full p-4 mb-4">
              <Flag className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium mb-2">No Reports Found</h3>
            <p className="text-muted-foreground max-w-md">
              {activeTab === 'pending' 
                ? 'There are no pending reports to moderate at the moment.'
                : activeTab === 'resolved'
                  ? 'No resolved reports found.'
                  : 'There are no reports to moderate at the moment.'}
            </p>
            <Button 
              className="mt-4" 
              variant="outline" 
              onClick={fetchReports}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Reports
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}