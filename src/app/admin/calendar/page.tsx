
'use client';

import { useMemo, useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft,
  Loader2,
  Clock,
  User,
  UserCheck
} from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function AdminCalendarPage() {
  const db = useFirestore();
  const [date, setDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    // Initializing the date on the client to avoid hydration mismatch
    setDate(new Date());
  }, []);

  const bookingsRef = useMemoFirebase(() => collection(db, 'bookings'), [db]);
  const { data: bookings, isLoading: isBookingsLoading } = useCollection(bookingsRef);

  const practitionersRef = useMemoFirebase(() => collection(db, 'practitioners'), [db]);
  const { data: practitioners, isLoading: isPractitionersLoading } = useCollection(practitionersRef);

  const dayBookings = useMemo(() => {
    if (!bookings || !date) return [];
    return bookings.filter(b => {
      if (!b.bookingTime) return false;
      const bDate = new Date(b.bookingTime);
      return (
        bDate.getDate() === date.getDate() &&
        bDate.getMonth() === date.getMonth() &&
        bDate.getFullYear() === date.getFullYear()
      );
    }).sort((a, b) => {
      const timeA = a.bookingTime ? new Date(a.bookingTime).getTime() : 0;
      const timeB = b.bookingTime ? new Date(b.bookingTime).getTime() : 0;
      return timeA - timeB;
    });
  }, [bookings, date]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F8F8]">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/admin/dashboard" className="text-xs font-bold text-accent flex items-center gap-1 mb-2 hover:underline">
              <ChevronLeft className="w-3 h-3" /> Back to Dashboard
            </Link>
            <h1 className="font-headline text-3xl font-bold text-primary">Master Booking Calendar</h1>
            <p className="text-muted-foreground text-sm">Consolidated view of all scheduled sessions across the platform.</p>
          </div>
        </header>

        <div className="grid lg:grid-cols-[400px_1fr] gap-8">
          {/* Calendar Selector */}
          <div className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-headline">Select Date</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border bg-white"
                />
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-primary text-white">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 font-headline">
                  <CalendarIcon className="w-5 h-5 text-accent" />
                  Day Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{dayBookings.length}</div>
                <p className="text-white/60 text-sm">Total sessions for this date</p>
              </CardContent>
            </Card>
          </div>

          {/* Bookings List */}
          <Card className="border-none shadow-sm min-h-[500px]">
            <CardHeader className="border-b bg-white">
              <CardTitle className="text-xl font-headline text-primary">
                Sessions for {date?.toLocaleDateString([], { dateStyle: 'full' }) || '...'}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {isBookingsLoading || isPractitionersLoading || !date ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="w-10 h-10 animate-spin text-accent" />
                </div>
              ) : dayBookings.length > 0 ? (
                <div className="space-y-4">
                  {dayBookings.map(booking => {
                    const practitioner = practitioners?.find(p => p.id === booking.practitionerId);
                    return (
                      <div key={booking.id} className="flex flex-col md:flex-row md:items-center justify-between p-6 border rounded-2xl bg-white hover:border-accent transition-colors gap-4 shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center text-accent shrink-0">
                            <Clock className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-lg font-bold text-primary">
                              {new Date(booking.bookingTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <div className="flex flex-col text-sm text-muted-foreground">
                              <span className="flex items-center gap-1 font-medium text-secondary">
                                <UserCheck className="w-3 h-3" /> Guide: {practitioner?.name || 'Unknown'}
                              </span>
                              <span className="flex items-center gap-1">
                                <User className="w-3 h-3" /> Client ID: {booking.customerId?.slice(0, 8) || '...'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none px-4 py-1 font-bold">
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-32 text-center">
                  <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center mb-4">
                    <CalendarIcon className="w-8 h-8 text-muted-foreground/40" />
                  </div>
                  <h3 className="text-lg font-bold text-primary font-headline">No sessions scheduled</h3>
                  <p className="text-muted-foreground text-sm max-w-xs">There are no appointments recorded for this specific date.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
