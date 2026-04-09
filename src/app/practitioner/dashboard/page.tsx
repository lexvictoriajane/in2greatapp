
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  RefreshCw, 
  Calendar as CalendarIcon, 
  DollarSign, 
  Clock, 
  UserCircle, 
  Settings, 
  Copy, 
  ExternalLink, 
  Check, 
  Loader2,
  CalendarCheck,
  User,
  MoreVertical,
  CalendarDays,
  Database
} from 'lucide-react';
import { getAIDescription } from '@/app/actions/booking';
import { toast } from '@/hooks/use-toast';
import Link from 'next/link';
import { 
  useUser, 
  useFirestore, 
  useAuth,
  useDoc, 
  useCollection, 
  useMemoFirebase, 
  updateDocumentNonBlocking, 
  addDocumentNonBlocking, 
  deleteDocumentNonBlocking,
  initiateAnonymousSignIn,
  setDocumentNonBlocking
} from '@/firebase';
import { doc, collection, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { PRACTITIONERS } from '@/lib/data';

export default function PractitionerDashboard() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  
  // Auto-login for testing
  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const practitionerRef = useMemoFirebase(() => user ? doc(db, 'practitioners', user.uid) : null, [db, user]);
  const { data: practitioner, isLoading: isPractitionerLoading } = useDoc(practitionerRef);
  
  const meetingTypesRef = useMemoFirebase(() => user ? collection(db, 'practitioners', user.uid, 'meetingTypes') : null, [db, user]);
  const { data: meetingTypes, isLoading: isMeetingsLoading } = useCollection(meetingTypesRef);

  const availabilityRef = useMemoFirebase(() => user ? collection(db, 'practitioners', user.uid, 'availabilitySlots') : null, [db, user]);
  const { data: slots, isLoading: isSlotsLoading } = useCollection(availabilityRef);

  const bookingsQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(
      collection(db, 'bookings'),
      where('practitionerId', '==', user.uid)
    );
  }, [db, user]);
  
  const { data: bookingsData, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  const bookings = useMemo(() => {
    if (!bookingsData) return null;
    return [...bookingsData].sort((a, b) => {
      const dateA = a.bookingTime ? new Date(a.bookingTime).getTime() : 0;
      const dateB = b.bookingTime ? new Date(b.bookingTime).getTime() : 0;
      return dateB - dateA;
    });
  }, [bookingsData]);

  // Seed marketplace with mock practitioners
  const seedMarketplace = async () => {
    if (!db) return;
    
    try {
      for (const p of PRACTITIONERS) {
        const pRef = doc(db, 'practitioners', p.id);
        const { meetingTypes, ...pData } = p;
        
        // Seed practitioner profile
        setDocumentNonBlocking(pRef, {
          ...pData,
          updatedAt: serverTimestamp()
        }, { merge: true });

        // Seed their meeting types
        const mtColRef = collection(db, 'practitioners', p.id, 'meetingTypes');
        for (const mt of meetingTypes) {
          const mtRef = doc(mtColRef, mt.id);
          setDocumentNonBlocking(mtRef, {
            ...mt,
            practitionerId: p.id,
            priceAmount: mt.price, // Map price to priceAmount
            durationMinutes: mt.duration, // Map duration to durationMinutes
            isActive: true,
            updatedAt: serverTimestamp()
          }, { merge: true });
        }
      }
      toast({ title: "Marketplace seeded!", description: "Mock practitioners (including Zephyr Reed) are now live." });
    } catch (error) {
      console.error("Seeding error:", error);
      toast({ title: "Seeding failed", variant: "destructive" });
    }
  };

  // Seed availability slots function
  const seedSlots = async () => {
    if (!user || !db) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const slotsToCreate = [];
    // Create 3 slots for each of the next 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const times = [10, 13, 15]; // 10 AM, 1 PM, 3 PM
      times.forEach(hour => {
        const start = new Date(date);
        start.setHours(hour, 0, 0, 0);
        const end = new Date(start);
        end.setHours(hour + 1, 0, 0, 0);
        
        slotsToCreate.push({
          practitionerId: user.uid,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          isBooked: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      });
    }

    const colRef = collection(db, 'practitioners', user.uid, 'availabilitySlots');
    slotsToCreate.forEach(slot => {
      addDocumentNonBlocking(colRef, slot);
    });
    
    toast({ title: "Availability slots generated for testing!" });
  };

  // Auto-setup logic for Practitioner Profile
  useEffect(() => {
    if (user && !practitioner && !isPractitionerLoading && practitionerRef) {
      setDocumentNonBlocking(practitionerRef, {
        id: user.uid,
        userId: user.uid,
        name: 'New Practitioner',
        title: 'Spiritual Guide',
        bio: 'Welcome to my profile. I am here to help you on your journey.',
        specialties: ['Spiritual Guidance'],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
    }
  }, [user, practitioner, isPractitionerLoading, practitionerRef]);

  // Auto-setup logic for Meeting Types
  useEffect(() => {
    if (user && meetingTypes && meetingTypes.length === 0 && !isMeetingsLoading && meetingTypesRef) {
      addDocumentNonBlocking(meetingTypesRef, {
        name: 'Spiritual Guidance Session',
        description: 'A deep dive into your spiritual journey and personal growth.',
        priceAmount: 100,
        durationMinutes: 60,
        isActive: true,
        practitionerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  }, [user, meetingTypes, isMeetingsLoading, meetingTypesRef]);

  const [activeTab, setActiveTab] = useState('profile');
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined' && user) {
      const baseUrl = window.location.origin;
      setShareUrl(`${baseUrl}/practitioner/${user.uid}`);
    }
  }, [user]);

  if (isUserLoading || isPractitionerLoading || (!user && !isUserLoading)) return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex-grow flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-accent animate-spin" />
        <p className="text-muted-foreground font-medium">Loading your portal...</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F8F8]">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-bold text-primary">Guide Dashboard</h1>
            <p className="text-muted-foreground">Manage your sessions, availability, and profile.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={seedMarketplace} className="rounded-full bg-accent text-white hover:bg-accent/90">
              <Database className="w-4 h-4 mr-2" /> Seed Marketplace Data
            </Button>
            <Button variant="outline" size="sm" asChild className="rounded-full border-accent/20 text-accent hover:bg-accent/5">
              <Link href="/admin/calendar" className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4" /> Platform Schedule
              </Link>
            </Button>
            <Button variant="outline" size="sm" className="rounded-full border-primary/20 text-primary hover:bg-primary/5" onClick={seedSlots}>
              <RefreshCw className="w-4 h-4 mr-2" /> Reset My Slots
            </Button>
          </div>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-white border p-1 rounded-full w-full max-w-4xl mx-auto flex shadow-sm">
            <TabsTrigger value="profile" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">Profile</TabsTrigger>
            <TabsTrigger value="services" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">Services</TabsTrigger>
            <TabsTrigger value="appointments" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">Appointments</TabsTrigger>
            <TabsTrigger value="availability" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">Availability</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="font-headline text-xl text-primary">Bio & Professional Details</CardTitle>
                <CardDescription>This information is visible to clients on your public booking page.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Professional Title</Label>
                  <Input 
                    defaultValue={practitioner?.title || ''} 
                    onBlur={(e) => updateDocumentNonBlocking(practitionerRef!, { title: e.target.value, updatedAt: serverTimestamp() })}
                    placeholder="e.g. Spiritual Guide, Life Coach"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">About You</Label>
                  <Textarea 
                    rows={6} 
                    defaultValue={practitioner?.bio || ''} 
                    onBlur={(e) => updateDocumentNonBlocking(practitionerRef!, { bio: e.target.value, updatedAt: serverTimestamp() })}
                    placeholder="Describe your background, approach, and how you help clients..."
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-accent/20 bg-accent/5 shadow-none">
              <CardHeader>
                <CardTitle className="text-sm font-bold text-accent uppercase tracking-wider">Your Public Booking Link</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Input value={shareUrl} readOnly className="bg-white border-accent/20" />
                  <Button asChild variant="secondary" className="bg-accent hover:bg-accent/90 text-white">
                    <Link href={`/practitioner/${user?.uid}`} target="_blank"><ExternalLink className="w-4 h-4" /></Link>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2 italic">Share this link with your clients to allow them to book sessions.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(meetingTypes || []).map((m: any) => (
                <Card key={m.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg font-headline text-primary">{m.name}</CardTitle>
                    <div className="flex items-center gap-4 mt-1 text-sm font-semibold text-secondary">
                       <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> {m.priceAmount}</span>
                       <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {m.durationMinutes} min</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3">{m.description}</p>
                  </CardContent>
                </Card>
              ))}
              <Button variant="outline" className="h-full border-dashed border-2 py-12 flex flex-col gap-2 bg-transparent hover:bg-primary/5 hover:border-primary/40 transition-all">
                <Plus className="w-8 h-8 text-primary/40" />
                <span className="font-semibold text-primary/60">Add New Service</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="appointments" className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardContent className="pt-6">
                {!bookings || bookings.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="bg-muted w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CalendarCheck className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-bold text-primary">No upcoming sessions</h3>
                    <p className="text-muted-foreground">Once a client books with you, it will appear here.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Client Notes</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((b: any) => (
                        <TableRow key={b.id}>
                          <TableCell className="font-semibold">
                            {b.bookingTime ? new Date(b.bookingTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A'}
                          </TableCell>
                          <TableCell className="text-sm">Client {b.customerId.slice(0, 5)}</TableCell>
                          <TableCell className="font-medium text-secondary">{meetingTypes?.find(m => m.id === b.meetingTypeId)?.name || 'Service'}</TableCell>
                          <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground italic">
                            {b.customerNotes ? `"${b.customerNotes}"` : '-'}
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none capitalize">{b.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="availability" className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="font-headline text-xl text-primary">Manage Availability</CardTitle>
                <CardDescription>Individual time slots that are open for client booking.</CardDescription>
              </CardHeader>
              <CardContent>
                {isSlotsLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>
                ) : !slots || slots.length === 0 ? (
                  <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
                    <p className="text-muted-foreground mb-4">You have no active slots.</p>
                    <Button variant="secondary" onClick={seedSlots}>Create Test Slots</Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {slots.sort((a,b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()).map((slot: any) => (
                      <div key={slot.id} className={`p-4 border rounded-xl shadow-sm transition-all ${slot.isBooked ? 'bg-muted/50 opacity-40' : 'bg-white hover:border-accent'}`}>
                        <div className="font-bold text-xs text-primary">{new Date(slot.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}</div>
                        <div className="text-secondary font-medium mt-1">
                          {new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {slot.isBooked ? (
                          <Badge variant="secondary" className="mt-3 w-full justify-center text-[10px]">Booked</Badge>
                        ) : (
                          <Badge variant="outline" className="mt-3 w-full justify-center text-[10px] border-accent/30 text-accent">Available</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
