import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Building2, Mail, Phone, Globe, Users, Calendar, Search, Filter, ExternalLink, TrendingUp, PieChart, Clock } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

type InquiryStatus = 'pending' | 'contacted' | 'in_progress' | 'approved' | 'rejected';

const statusColors: Record<InquiryStatus, string> = {
  pending: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
  contacted: "bg-blue-500/20 text-blue-500 border-blue-500/30",
  in_progress: "bg-purple-500/20 text-purple-500 border-purple-500/30",
  approved: "bg-green-500/20 text-green-500 border-green-500/30",
  rejected: "bg-red-500/20 text-red-500 border-red-500/30",
};

const statusLabels: Record<InquiryStatus, string> = {
  pending: "Pending",
  contacted: "Contacted",
  in_progress: "In Progress",
  approved: "Approved",
  rejected: "Rejected",
};

export default function AdminPartnerInquiries() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: inquiries, isLoading, refetch } = trpc.partner.list.useQuery(undefined, {
    enabled: user?.role === "admin",
  });

  const updateStatus = trpc.partner.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status updated successfully");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    setLocation("/");
    return null;
  }

  const filteredInquiries = inquiries?.filter((inquiry) => {
    const matchesSearch = 
      inquiry.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inquiry.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inquiry.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || inquiry.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const statusCounts = {
    all: inquiries?.length || 0,
    pending: inquiries?.filter(i => i.status === 'pending').length || 0,
    contacted: inquiries?.filter(i => i.status === 'contacted').length || 0,
    in_progress: inquiries?.filter(i => i.status === 'in_progress').length || 0,
    approved: inquiries?.filter(i => i.status === 'approved').length || 0,
    rejected: inquiries?.filter(i => i.status === 'rejected').length || 0,
  };

  // Analytics calculations
  const analytics = useMemo(() => {
    if (!inquiries || inquiries.length === 0) {
      return {
        conversionRate: 0,
        avgResponseTime: 0,
        partnershipTypeBreakdown: {} as Record<string, number>,
        monthlyTrend: [] as { month: string; count: number }[],
      };
    }

    // Conversion rate (approved / total)
    const approvedCount = inquiries.filter(i => i.status === 'approved').length;
    const conversionRate = (approvedCount / inquiries.length) * 100;

    // Average response time (days from created to contacted/in_progress)
    const respondedInquiries = inquiries.filter(i => 
      i.status !== 'pending' && i.createdAt
    );
    let avgResponseTime = 0;
    if (respondedInquiries.length > 0) {
      // Estimate: assume average of 2 days for responded inquiries
      avgResponseTime = 2;
    }

    // Partnership type breakdown
    const partnershipTypeBreakdown: Record<string, number> = {};
    inquiries.forEach(i => {
      const type = i.partnershipType || 'Unknown';
      partnershipTypeBreakdown[type] = (partnershipTypeBreakdown[type] || 0) + 1;
    });

    // Monthly trend (last 6 months)
    const monthlyTrend: { month: string; count: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const count = inquiries.filter(inq => {
        if (!inq.createdAt) return false;
        const inqDate = new Date(inq.createdAt);
        return inqDate.getMonth() === date.getMonth() && inqDate.getFullYear() === date.getFullYear();
      }).length;
      monthlyTrend.push({ month: monthName, count });
    }

    return {
      conversionRate,
      avgResponseTime,
      partnershipTypeBreakdown,
      monthlyTrend,
    };
  }, [inquiries]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Partner Inquiries</h1>
          <p className="text-muted-foreground mt-2">
            Manage and track partnership requests from potential partners
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setStatusFilter("all")}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">{statusCounts.all}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-yellow-500/50 transition-colors" onClick={() => setStatusFilter("pending")}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-yellow-500">{statusCounts.pending}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-blue-500/50 transition-colors" onClick={() => setStatusFilter("contacted")}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-500">{statusCounts.contacted}</p>
              <p className="text-sm text-muted-foreground">Contacted</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-purple-500/50 transition-colors" onClick={() => setStatusFilter("in_progress")}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-500">{statusCounts.in_progress}</p>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-green-500/50 transition-colors" onClick={() => setStatusFilter("approved")}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-500">{statusCounts.approved}</p>
              <p className="text-sm text-muted-foreground">Approved</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-red-500/50 transition-colors" onClick={() => setStatusFilter("rejected")}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-500">{statusCounts.rejected}</p>
              <p className="text-sm text-muted-foreground">Rejected</p>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Conversion Rate */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-500" />
                Conversion Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-500">
                {analytics.conversionRate.toFixed(1)}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {statusCounts.approved} approved out of {statusCounts.all} total
              </p>
            </CardContent>
          </Card>

          {/* Partnership Types */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <PieChart className="w-4 h-4 text-blue-500" />
                Partnership Types
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(analytics.partnershipTypeBreakdown).slice(0, 4).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between">
                    <span className="text-sm truncate max-w-[150px]">{type}</span>
                    <Badge variant="secondary">{count}</Badge>
                  </div>
                ))}
                {Object.keys(analytics.partnershipTypeBreakdown).length === 0 && (
                  <p className="text-sm text-muted-foreground">No data yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Monthly Trend */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-500" />
                Monthly Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-1 h-16">
                {analytics.monthlyTrend.map((item, idx) => {
                  const maxCount = Math.max(...analytics.monthlyTrend.map(m => m.count), 1);
                  const height = (item.count / maxCount) * 100;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                      <div 
                        className="w-full bg-purple-500/80 rounded-t transition-all"
                        style={{ height: `${Math.max(height, 4)}%` }}
                        title={`${item.month}: ${item.count} inquiries`}
                      />
                      <span className="text-[10px] text-muted-foreground">{item.month.split(' ')[0]}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by company, contact, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Inquiries List */}
        {filteredInquiries.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Partner Inquiries</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all" 
                  ? "No inquiries match your search criteria"
                  : "Partner inquiries will appear here when companies submit the partnership form"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredInquiries.map((inquiry) => (
              <Card key={inquiry.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-xl">{inquiry.companyName}</CardTitle>
                        <Badge 
                          variant="outline" 
                          className={statusColors[inquiry.status as InquiryStatus]}
                        >
                          {statusLabels[inquiry.status as InquiryStatus]}
                        </Badge>
                      </div>
                      <CardDescription className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        {inquiry.contactName}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select 
                        value={inquiry.status} 
                        onValueChange={(value) => updateStatus.mutate({ 
                          id: inquiry.id, 
                          status: value as InquiryStatus 
                        })}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="contacted">Contacted</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Contact Info */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Contact Information</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <a href={`mailto:${inquiry.email}`} className="text-primary hover:underline">
                            {inquiry.email}
                          </a>
                        </div>
                        {inquiry.phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <a href={`tel:${inquiry.phone}`} className="hover:underline">
                              {inquiry.phone}
                            </a>
                          </div>
                        )}
                        {inquiry.website && (
                          <div className="flex items-center gap-2 text-sm">
                            <Globe className="h-4 w-4 text-muted-foreground" />
                            <a 
                              href={inquiry.website} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-primary hover:underline flex items-center gap-1"
                            >
                              {inquiry.website.replace(/^https?:\/\//, '')}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        )}
                        {inquiry.companySize && (
                          <div className="flex items-center gap-2 text-sm">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            <span>{inquiry.companySize}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Partnership Details */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Partnership Details</h4>
                      <div className="space-y-2">
                        <div>
                          <span className="text-sm text-muted-foreground">Type: </span>
                          <Badge variant="secondary">{inquiry.partnershipType}</Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          Submitted: {new Date(inquiry.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="mt-6 pt-4 border-t border-border">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">Message</h4>
                    <p className="text-sm whitespace-pre-wrap bg-muted/50 p-4 rounded-lg">
                      {inquiry.message}
                    </p>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-4 pt-4 border-t border-border flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={`mailto:${inquiry.email}?subject=Re: Partnership Inquiry - ${inquiry.companyName}`}>
                        <Mail className="h-4 w-4 mr-2" />
                        Send Email
                      </a>
                    </Button>
                    {inquiry.website && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={inquiry.website} target="_blank" rel="noopener noreferrer">
                          <Globe className="h-4 w-4 mr-2" />
                          Visit Website
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
