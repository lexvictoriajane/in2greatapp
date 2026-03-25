'use client';

import { useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  Loader2,
  Split,
  ExternalLink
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
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import Link from 'next/link';

export default function AdminDashboard() {
  const db = useFirestore();
  
  // Fetch Live Bookings
  const bookingsRef = useMemoFirebase(() => collection(db, 'bookings'), [db]);
  const { data: bookings, isLoading: isBookingsLoading } = useCollection(bookingsRef);

  // Fetch Live Practitioners
  const practitionersRef = useMemoFirebase(() => collection(db, 'practitioners'), [db]);
  const { data: practitioners, isLoading: isPractitionersLoading } = useCollection(practitionersRef);

  // Calculate Financials (Assuming 20/80 split logic)
  const stats = useMemo(() => {
    if (!bookings) return { total: 0, fees: 0, payouts: 0 };
    
    const total = bookings.reduce((acc, curr) => acc + (curr.amount || 100), 0);
    const fees = total * 0.2;
    const payouts = total * 0.8;
    
    return { total, fees, payouts };
  }, [bookings]);

  const chartData = [
    { name: 'Total Revenue', value: stats.total, fill: 'hsl(var(--primary))' },
    { name: 'Marketplace (20%)', value: stats.fees, fill: 'hsl(var(--accent))' },
    { name: 'Practitioner (80%)', value: stats.payouts, fill: 'hsl(var(--secondary))' },
  ];

  if (isBookingsLoading || isPractitionersLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F8F8F8]">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-accent animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F8F8]">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        <header className="mb-12 text-center md:text-left">
          <h1 className="font-headline text-3xl font-bold text-primary">Marketplace Command Center</h1>
          <p className="text-muted-foreground">Real-time platform activity and financial metrics.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Platform Volume</CardTitle>
              <Wallet className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.total.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3 text-green-500" /> Live Data
              </p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Fees (20%)</CardTitle>
              <Split className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">${stats.fees.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Net Marketplace Revenue</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Registered Guides</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{practitioners?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Active on platform</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Link href="/admin/calendar" className="flex items-center gap-1 text-[10px] text-accent hover:underline font-bold">
                <CalendarIcon className="w-3 h-3" /> Master Calendar
              </Link>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bookings?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Sessions processed</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-[2fr_1fr] gap-8 mb-12">
          {/* Revenue Split Chart */}
          <Card className="border-none shadow-sm flex flex-col">
            <CardHeader>
              <CardTitle className="font-headline text-lg">Platform Revenue Split</CardTitle>
              <CardDescription>Visual breakdown of the 20/80 marketplace model.</CardDescription>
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
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Quick Platform Status */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="font-headline text-lg text-primary">System Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/10 border rounded-2xl">
                <span className="text-sm font-medium">Firestore Engine</span>
                <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">Connected</Badge>
              </div>
              <div className="flex items-center justify-between p-4 bg-muted/10 border rounded-2xl">
                <span className="text-sm font-medium">Auth Service</span>
                <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">Operational</Badge>
              </div>
              <div className="flex items-center justify-between p-4 bg-muted/10 border rounded-2xl">
                <span className="text-sm font-medium">Stripe Connect</span>
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">Sandboxed</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Booking Log */}
        <Card className="border-none shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between bg-primary text-white p-6">
            <div>
              <CardTitle className="font-headline text-xl">Global Booking Ledger</CardTitle>
              <CardDescription className="text-white/60">Live feed of all transactions across the marketplace.</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                <Link href="/admin/calendar" className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4" /> View Calendar
                </Link>
              </Button>
              <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                CSV Export
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="pl-6 font-bold text-primary">Booking ID</TableHead>
                  <TableHead className="font-bold text-primary">Scheduled Time</TableHead>
                  <TableHead className="font-bold text-primary">Practitioner</TableHead>
                  <TableHead className="font-bold text-primary">Client ID</TableHead>
                  <TableHead className="font-bold text-primary">Est. Amount</TableHead>
                  <TableHead className="font-bold text-primary">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings && bookings.length > 0 ? (
                  [...bookings].sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).map((booking) => {
                    const practitioner = practitioners?.find(p => p.id === booking.practitionerId);
                    return (
                      <TableRow key={booking.id} className="hover:bg-muted/30">
                        <TableCell className="pl-6 font-mono text-xs text-muted-foreground">{booking.id.slice(0, 8)}...</TableCell>
                        <TableCell className="text-sm font-medium">
                          {booking.bookingTime ? new Date(booking.bookingTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Pending'}
                        </TableCell>
                        <TableCell className="font-bold text-primary">
                          {practitioner?.name || 'Unknown Guide'}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{booking.customerId?.slice(0, 10)}</TableCell>
                        <TableCell className="font-bold text-secondary">
                          ${(booking.amount || 100).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'} className="capitalize border-none px-3">
                            {booking.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-40 text-center text-muted-foreground italic">
                      No live bookings found. Complete a booking to see it here.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}