import { useQueue } from '@/context/QueueContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { 
  Download, 
  TrendingUp, 
  Users, 
  Clock, 
  Calendar,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from 'sonner';

const COLORS = ['#0066CC', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

// Mock data for charts
const dailyData = [
  { day: 'Mon', count: 45, waitTime: 12 },
  { day: 'Tue', count: 52, waitTime: 15 },
  { day: 'Wed', count: 38, waitTime: 10 },
  { day: 'Thu', count: 65, waitTime: 18 },
  { day: 'Fri', count: 48, waitTime: 14 },
  { day: 'Sat', count: 25, waitTime: 8 },
  { day: 'Sun', count: 15, waitTime: 5 },
];

const serviceData = [
  { name: 'Good Moral', value: 120, color: COLORS[0] },
  { name: 'Complaint', value: 45, color: COLORS[1] },
  { name: 'Clearance', value: 80, color: COLORS[2] },
  { name: 'Admission', value: 35, color: COLORS[3] },
  { name: 'Other', value: 25, color: COLORS[4] },
];

const quarterlyData = [
  { quarter: 'Q1', period: 'Jan - Mar', count: 305, avgWait: 13 },
  { quarter: 'Q2', period: 'Apr - Jun', count: 420, avgWait: 15 },
  { quarter: 'Q3', period: 'Jul - Sep', count: 380, avgWait: 12 },
  { quarter: 'Q4', period: 'Oct - Dec', count: 450, avgWait: 14 },
];

export default function StatisticsSection() {
  const { getTodayStats, queueEntries } = useQueue();
  const todayStats = getTodayStats();

  const handleExportCSV = () => {
    // Generate CSV from queue entries
    const headers = [
      'Date/Time',
      'Transaction Code',
      'Queue Number',
      'Client Name',
      'Email',
      'Service Type',
      'Status',
      'Counter',
      'Staff',
    ];

    const rows = queueEntries.map((entry) => [
      new Date(entry.createdAt).toLocaleString(),
      entry.transactionCode,
      entry.queueNumber,
      entry.clientName,
      entry.email,
      entry.serviceType,
      entry.status,
      entry.counterNumber || '-',
      entry.assignedStaffName || '-',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CSFD_Statistics_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('CSV report downloaded successfully');
  };

  const handleExportPDF = () => {
    // For now, we'll create a printable HTML version
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Please allow popups to download PDF');
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>CSFD Statistics Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          h1 { color: #0066CC; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #0066CC; color: white; }
          tr:nth-child(even) { background-color: #f2f2f2; }
          .header { display: flex; align-items: center; gap: 20px; margin-bottom: 30px; }
          .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 20px 0; }
          .stat-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; }
          .stat-value { font-size: 32px; font-weight: bold; color: #0066CC; }
          .stat-label { color: #666; margin-top: 8px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>CSFD Statistics Report</h1>
          <p>Generated: ${new Date().toLocaleString()}</p>
        </div>
        
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${todayStats.total}</div>
            <div class="stat-label">Today Served</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">145</div>
            <div class="stat-label">This Week</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">580</div>
            <div class="stat-label">This Month</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${todayStats.avgWaitTime}m</div>
            <div class="stat-label">Avg Wait Time</div>
          </div>
        </div>

        <h2>Transaction Details</h2>
        <table>
          <thead>
            <tr>
              <th>Date/Time</th>
              <th>Transaction Code</th>
              <th>Queue #</th>
              <th>Client</th>
              <th>Service</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${queueEntries.map(e => `
              <tr>
                <td>${new Date(e.createdAt).toLocaleString()}</td>
                <td>${e.transactionCode}</td>
                <td>${e.queueNumber}</td>
                <td>${e.clientName}</td>
                <td>${e.serviceType}</td>
                <td>${e.status}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
    
    toast.success('PDF report generated. Use Print to PDF to save.');
  };

  const handleDownloadQuarterly = (quarter: typeof quarterlyData[0]) => {
    const csv = [
      ['Quarter', 'Period', 'Total Served', 'Average Wait Time'].join(','),
      [quarter.quarter, quarter.period, quarter.count, `${quarter.avgWait} min`].join(','),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CSFD_${quarter.quarter}_Report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success(`${quarter.quarter} report downloaded`);
  };

  const stats = [
    {
      title: 'Today Served',
      value: todayStats.total,
      icon: Users,
      trend: '+12%',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'This Week',
      value: 145,
      icon: Calendar,
      trend: '+8%',
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'This Month',
      value: 580,
      icon: TrendingUp,
      trend: '+15%',
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Avg Wait Time',
      value: `${todayStats.avgWaitTime} min`,
      icon: Clock,
      trend: '-5%',
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="card-umak">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                  <Badge variant="outline" className="mt-2 text-xs">
                    {stat.trend} from last period
                  </Badge>
                </div>
                <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Transactions Chart */}
        <Card className="card-umak">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-display">Daily Transactions</CardTitle>
            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-40">
                  <div className="space-y-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={handleExportCSV}
                    >
                      <FileSpreadsheet className="w-4 h-4 mr-2" />
                      Export CSV
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={handleExportPDF}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Export PDF
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="day" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" fill="#0066CC" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Service Distribution */}
        <Card className="card-umak">
          <CardHeader>
            <CardTitle className="text-xl font-display">Service Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={serviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {serviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {serviceData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {item.name} ({item.value})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quarterly Reports */}
      <Card className="card-umak">
        <CardHeader>
          <CardTitle className="text-xl font-display">Quarterly Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quarterlyData.map((quarter) => (
              <div
                key={quarter.quarter}
                className="p-4 rounded-xl bg-secondary/30 border hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-lg">{quarter.quarter} 2024</h4>
                    <p className="text-xs text-muted-foreground">{quarter.period}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 px-2"
                    onClick={() => handleDownloadQuarterly(quarter)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Served</span>
                    <span className="font-medium">{quarter.count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Avg Wait</span>
                    <span className="font-medium">{quarter.avgWait} min</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Wait Time Trend */}
      <Card className="card-umak">
        <CardHeader>
          <CardTitle className="text-xl font-display">Average Wait Time Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="day" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="waitTime"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={{ fill: '#F59E0B' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
