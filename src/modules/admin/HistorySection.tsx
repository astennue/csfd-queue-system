import { useState } from 'react';
import { useQueue } from '@/context/QueueContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { 
  Search, 
  Download, 
  Filter, 
  Calendar as CalendarIcon,
  FileSpreadsheet,
  FileText,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { ServiceTypeLabels, type ServiceType, type QueueStatus } from '@/types';
import { formatDateTime } from '@/data/mockData';

export default function HistorySection() {
  const { queueEntries, counters, filterTransactions } = useQueue();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<{
    startDate?: Date;
    endDate?: Date;
    serviceType?: ServiceType;
    status?: QueueStatus;
    counterId?: string;
  }>({});
  const [showFilters, setShowFilters] = useState(false);

  const filteredEntries = filterTransactions({
    searchQuery,
    ...filters,
  });

  const handleExportCSV = () => {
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
      'Special Assistance',
    ];

    const rows = filteredEntries.map((entry) => [
      formatDateTime(new Date(entry.createdAt)),
      entry.transactionCode,
      entry.queueNumber,
      entry.clientName,
      entry.email,
      ServiceTypeLabels[entry.serviceType],
      entry.status,
      entry.counterNumber || '-',
      entry.assignedStaffName || '-',
      entry.specialAssistance !== 'none' ? entry.specialAssistance : '-',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `csfd-transactions-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  };

  const handleExportPDF = () => {
    toast.info('PDF export coming soon');
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== undefined) || searchQuery;

  return (
    <Card className="card-umak">
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <CardTitle className="text-xl">Transaction History</CardTitle>
          
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-[200px]"
              />
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className={showFilters ? 'bg-primary/10' : ''}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 w-2 h-2 rounded-full bg-primary" />
              )}
            </Button>

            {/* Export */}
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
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 p-4 rounded-xl bg-secondary/30 animate-slide-up">
            <div className="flex flex-wrap items-end gap-4">
              {/* Date Range */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[180px] justify-start">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {filters.startDate ? (
                        format(filters.startDate, 'PP')
                      ) : (
                        <span className="text-muted-foreground">Pick date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.startDate}
                      onSelect={(date) => setFilters({ ...filters, startDate: date })}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">End Date</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[180px] justify-start">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {filters.endDate ? (
                        format(filters.endDate, 'PP')
                      ) : (
                        <span className="text-muted-foreground">Pick date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.endDate}
                      onSelect={(date) => setFilters({ ...filters, endDate: date })}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Service Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Service Type</label>
                <Select
                  value={filters.serviceType}
                  onValueChange={(value) =>
                    setFilters({ ...filters, serviceType: value as ServiceType })
                  }
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All services" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All services</SelectItem>
                    {Object.entries(ServiceTypeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={filters.status}
                  onValueChange={(value) =>
                    setFilters({ ...filters, status: value as QueueStatus })
                  }
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All statuses</SelectItem>
                    <SelectItem value="waiting">Waiting</SelectItem>
                    <SelectItem value="serving">Serving</SelectItem>
                    <SelectItem value="hold">On Hold</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Counter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Counter</label>
                <Select
                  value={filters.counterId}
                  onValueChange={(value) => setFilters({ ...filters, counterId: value })}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="All counters" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All counters</SelectItem>
                    {counters.map((counter) => (
                      <SelectItem key={counter.id} value={counter.id}>
                        {counter.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-2">
                  <X className="w-4 h-4" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent>
        <div className="rounded-xl border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date/Time</TableHead>
                <TableHead>Transaction Code</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Counter</TableHead>
                <TableHead>Staff</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.length > 0 ? (
                filteredEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDateTime(new Date(entry.createdAt))}
                    </TableCell>
                    <TableCell className="mono text-sm">
                      {entry.transactionCode}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{entry.clientName}</div>
                        <div className="text-xs text-muted-foreground">{entry.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>{ServiceTypeLabels[entry.serviceType]}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          entry.status === 'completed'
                            ? 'default'
                            : entry.status === 'serving'
                            ? 'secondary'
                            : entry.status === 'hold'
                            ? 'outline'
                            : 'destructive'
                        }
                      >
                        {entry.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{entry.counterNumber || '-'}</TableCell>
                    <TableCell>{entry.assignedStaffName || '-'}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No transactions found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Summary */}
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {filteredEntries.length} of {queueEntries.length} transactions
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
