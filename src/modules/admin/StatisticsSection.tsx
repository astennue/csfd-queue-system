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

const COLORS = ['#2F80ED', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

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
  { quarter: 'Q1', count: 305, avgWait: 13 },
  { quarter: 'Q2', count: 420, avgWait: 15 },
  { quarter: 'Q3', count: 380, avgWait: 12 },
  { quarter: 'Q4', count: 450, avgWait: 14 },
];

export default function StatisticsSection() {
  const { getTodayStats } = useQueue();
  const todayStats = getTodayStats();

  const handleExport = (format: 'csv' | 'pdf') => {
    toast.success(`${format.toUpperCase()} report downloaded`);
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
            <CardTitle className="text-xl">Daily Transactions</CardTitle>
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
                      onClick={() => handleExport('csv')}
                    >
                      <FileSpreadsheet className="w-4 h-4 mr-2" />
                      Export CSV
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={() => handleExport('pdf')}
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
                  <Bar dataKey="count" fill="#2F80ED" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Service Distribution */}
        <Card className="card-umak">
          <CardHeader>
            <CardTitle className="text-xl">Service Distribution</CardTitle>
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
          <CardTitle className="text-xl">Quarterly Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quarterlyData.map((quarter) => (
              <div
                key={quarter.quarter}
                className="p-4 rounded-xl bg-secondary/30 border hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-lg">{quarter.quarter} 2024</h4>
                  <Button variant="ghost" size="sm" className="h-8 px-2">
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
          <CardTitle className="text-xl">Average Wait Time Trend</CardTitle>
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
