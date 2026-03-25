'use client';

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MOCK_BOOKINGS, PRACTITIONERS } from '@/lib/data';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  Users, 
  Calendar as CalendarIcon, 
  Wallet, 
  ArrowUpRight,
  Split
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function AdminDashboard() {
  const totalRevenue = MOCK_BOOKINGS.reduce((acc, curr) => acc + curr.amount, 0);
  const totalFees = MOCK_BOOKINGS.reduce((acc, curr) => acc + curr.marketplaceFee, 0);
  const totalPayouts = MOCK_BOOKINGS.reduce((acc, curr) => acc + curr.practitionerShare, 0);

  const chartData = [
    { name: 'Total Revenue', value: totalRevenue, fill: 'hsl(var(--primary))' },
    { name: 'Marketplace (20%)', value: totalFees, fill: 'hsl(var(--accent))' },
    { name: 'Practitioner (80%)', value: totalPayouts, fill: 'hsl(var(--secondary))' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F8F8]">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        <header className="mb-12">
          <h1 className="font-headline text-3xl font-bold">Marketplace Overview</h1>
          <p className="text-muted-foreground">Monitor platform performance, transactions, and bookings.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
              <Wallet className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3 text-green-500" /> +12% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Marketplace Fees</CardTitle>
              <Split className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">${totalFees.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Net revenue (20% split)</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Guides</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{PRACTITIONERS.length}</div>
              <p className="text-xs text-muted-foreground mt-1">4 pending applications</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Bookings</CardTitle>
              <CalendarIcon className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{MOCK_BOOKINGS.length}</div>
              <p className="text-xs text-muted-foreground mt-1">8 upcoming sessions</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-[2fr_1fr] gap-8 mb-12">
          {/* Revenue Split Chart */}
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="font-headline text-lg">Financial Distribution</CardTitle>
              <CardDescription>Revenue split based on the 20/80 marketplace model.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow pt-4">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                    <Tooltip 
                      cursor={{fill: 'transparent'}}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-lg">Platform Health</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                  <span className="text-sm font-medium">Stripe Connect</span>
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Operational</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                  <span className="text-sm font-medium">AI Description Tool</span>
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Operational</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                  <span className="text-sm font-medium">Calendar Sync</span>
                  <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">2 Sync Errors</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-headline text-xl">Master Booking Log</CardTitle>
              <CardDescription>Comprehensive view of all marketplace activity.</CardDescription>
            </div>
            <Button variant="outline" size="sm">Export Data</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Practitioner</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Marketplace (20%)</TableHead>
                  <TableHead>Payout (80%)</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_BOOKINGS.map((booking) => {
                  const practitioner = PRACTITIONERS.find(p => p.id === booking.practitionerId);
                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="font-mono text-xs">{booking.id}</TableCell>
                      <TableCell className="text-sm">{booking.date} {booking.time}</TableCell>
                      <TableCell className="font-medium">{practitioner?.name}</TableCell>
                      <TableCell>Client {booking.clientId}</TableCell>
                      <TableCell className="font-bold">${booking.amount}</TableCell>
                      <TableCell className="text-accent font-semibold">${booking.marketplaceFee}</TableCell>
                      <TableCell className="text-secondary font-semibold">${booking.practitionerShare}</TableCell>
                      <TableCell>
                        <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'} className="capitalize">
                          {booking.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
