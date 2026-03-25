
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
  CalendarDays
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
import { doc, collection, serverTimestamp, query, where, writeBatch, getDocs } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';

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

  // Auto-setup logic
  useEffect(() => {
    if (user && !practitioner && !isPractitionerLoading && practitionerRef) {
      setDocumentNonBlocking(practitionerRef, {
        id: user.uid,
        userId: user.uid,
        name: 'New Practitioner',
        title: 'Spiritual Guide',
        bio: 'Welcome to my profile.',
        specialties: ['Spiritual Guidance'],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
    }
  }, [user, practitioner, isPractitionerLoading, practitionerRef]);

  useEffect(() => {
    if (user && meetingTypes && meetingTypes.length === 0 && !isMeetingsLoading && meetingTypesRef) {
      addDocumentNonBlocking(meetingTypesRef, {
        name: 'Spiritual Guidance Session',
        description: 'A deep dive into your spiritual journey.',
        priceAmount: 100,
        durationMinutes: 60,
        isActive: true,
        practitionerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  }, [user, meetingTypes, isMeetingsLoading, meetingTypesRef]);

  // Seed availability slots for testing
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

  const [isGenerating, setIsGenerating] = useState(false);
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
            <h1 className="font-headline text-3xl font-bold">Guide Dashboard</h1>
            <p className="text-muted-foreground">Manage your journey as a practitioner.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-full" onClick={seedSlots}>
              <CalendarDays className="w-4 h-4 mr-2" /> Seed Test Slots
            </Button>
          </div>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-white border p-1 rounded-full w-full max-w-4xl mx-auto flex">
            <TabsTrigger value="profile" className="flex-1 rounded-full">Profile</TabsTrigger>
            <TabsTrigger value="services" className="flex-1 rounded-full">Services</TabsTrigger>
            <TabsTrigger value="appointments" className="flex-1 rounded-full">Appointments</TabsTrigger>
            <TabsTrigger value="availability" className="flex-1 rounded-full">Availability</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Bio & Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Professional Title</Label>
                  <Input defaultValue={practitioner?.title || ''} onBlur={(e) => updateDocumentNonBlocking(practitionerRef!, { title: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>About You</Label>
                  <Textarea rows={6} defaultValue={practitioner?.bio || ''} onBlur={(e) => updateDocumentNonBlocking(practitionerRef!, { bio: e.target.value })} />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-accent/20 bg-accent/5">
              <CardHeader>
                <CardTitle className="text-sm">Your Public Page</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Input value={shareUrl} readOnly className="bg-white" />
                  <Button asChild variant="secondary">
                    <Link href={`/practitioner/${user?.uid}`} target="_blank"><ExternalLink className="w-4 h-4" /></Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {(meetingTypes || []).map((m: any) => (
                <Card key={m.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{m.name}</CardTitle>
                    <CardDescription>${m.priceAmount} / {m.durationMinutes} min</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{m.description}</p>
                  </CardContent>
                </Card>
              ))}
              <Button variant="outline" className="h-full border-dashed py-12 flex flex-col gap-2">
                <Plus className="w-8 h-8 opacity-50" />
                <span>Add Service</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="appointments" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                {!bookings || bookings.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground">No sessions scheduled yet.</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Client ID</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((b: any) => (
                        <TableRow key={b.id}>
                          <TableCell className="font-medium">
                            {b.bookingTime ? new Date(b.bookingTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A'}
                          </TableCell>
                          <TableCell className="font-mono text-xs">{b.customerId.slice(0, 8)}...</TableCell>
                          <TableCell>{meetingTypes?.find(m => m.id === b.meetingTypeId)?.name || 'Service'}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{b.customerNotes || '-'}</TableCell>
                          <TableCell><Badge>{b.status}</Badge></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="availability" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Active Slots</CardTitle>
                <CardDescription>Manage the specific blocks of time clients can book.</CardDescription>
              </CardHeader>
              <CardContent>
                {isSlotsLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                ) : !slots || slots.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    No individual slots defined. Use "Seed Test Slots" to populate some.
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {slots.sort((a,b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()).map((slot: any) => (
                      <div key={slot.id} className={`p-3 border rounded-lg text-xs ${slot.isBooked ? 'bg-muted opacity-50' : 'bg-white'}`}>
                        <div className="font-bold">{new Date(slot.startTime).toLocaleDateString()}</div>
                        <div className="text-muted-foreground">
                          {new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {slot.isBooked && <Badge variant="secondary" className="mt-2 w-full justify-center">Booked</Badge>}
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
