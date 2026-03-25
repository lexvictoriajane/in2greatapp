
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
  MoreVertical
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
import { doc, collection, serverTimestamp, query, where } from 'firebase/firestore';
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

  // Fetch bookings for this practitioner. 
  // We removed orderBy here to avoid the need for a composite index which often causes permission errors.
  const bookingsQuery = useMemoFirebase(() => {
    if (!user || !db) return null;
    return query(
      collection(db, 'bookings'),
      where('practitionerId', '==', user.uid)
    );
  }, [db, user]);
  
  const { data: bookingsData, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  // Sort bookings in-memory to avoid composite index requirements
  const bookings = useMemo(() => {
    if (!bookingsData) return null;
    return [...bookingsData].sort((a, b) => {
      const dateA = a.bookingTime ? new Date(a.bookingTime).getTime() : 0;
      const dateB = b.bookingTime ? new Date(b.bookingTime).getTime() : 0;
      return dateB - dateA;
    });
  }, [bookingsData]);

  // Auto-create profile if it doesn't exist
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

  // Seed a default 60-minute service for $100 if none exist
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

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && user) {
      const baseUrl = window.location.origin;
      setShareUrl(`${baseUrl}/practitioner/${user.uid}`);
    }
  }, [user]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast({ title: "Link copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateDescription = async (meetingId: string, meetingName: string) => {
    if (!meetingName) {
      toast({ title: "Please enter a service name first", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    const description = await getAIDescription(meetingName);
    
    if (user) {
      const docRef = doc(db, 'practitioners', user.uid, 'meetingTypes', meetingId);
      updateDocumentNonBlocking(docRef, { description, updatedAt: serverTimestamp() });
      toast({ title: "AI Description generated!" });
    }
    
    setIsGenerating(false);
  };

  const addMeetingType = () => {
    if (!user || !meetingTypesRef) return;
    
    addDocumentNonBlocking(meetingTypesRef, {
      name: 'New Service',
      description: '',
      priceAmount: 100,
      durationMinutes: 60,
      isActive: true,
      practitionerId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  };

  const removeMeetingType = (id: string) => {
    if (!user) return;
    const docRef = doc(db, 'practitioners', user.uid, 'meetingTypes', id);
    deleteDocumentNonBlocking(docRef);
  };

  const updateProfileField = (field: string, value: any) => {
    if (practitionerRef) {
      updateDocumentNonBlocking(practitionerRef, { [field]: value, updatedAt: serverTimestamp() });
    }
  };

  const updateMeetingField = (id: string, field: string, value: any) => {
    if (user) {
      const docRef = doc(db, 'practitioners', user.uid, 'meetingTypes', id);
      updateDocumentNonBlocking(docRef, { [field]: value, updatedAt: serverTimestamp() });
    }
  };

  if (isUserLoading || isPractitionerLoading || (!user && !isUserLoading)) return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex-grow flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-accent animate-spin" />
        <p className="text-muted-foreground animate-pulse font-medium">Setting up your secure session...</p>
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
            <p className="text-muted-foreground">Manage your profile, offerings, and bookings.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-full">
              <RefreshCw className="w-4 h-4 mr-2" /> Sync Calendar
            </Button>
          </div>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-white border p-1 rounded-full w-full max-w-3xl mx-auto flex">
            <TabsTrigger value="profile" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">
              <UserCircle className="w-4 h-4 mr-2" /> Profile
            </TabsTrigger>
            <TabsTrigger value="services" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">
              <Sparkles className="w-4 h-4 mr-2" /> Services
            </TabsTrigger>
            <TabsTrigger value="appointments" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">
              <CalendarCheck className="w-4 h-4 mr-2" /> Appointments
            </TabsTrigger>
            <TabsTrigger value="availability" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">
              <CalendarIcon className="w-4 h-4 mr-2" /> Availability
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">
              <Settings className="w-4 h-4 mr-2" /> Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <div className="grid lg:grid-cols-[1fr_400px] gap-6">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-headline">Public Profile Information</CardTitle>
                    <CardDescription>This information will be visible to potential clients.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Display Name</Label>
                        <Input 
                          id="name" 
                          defaultValue={practitioner?.name || ''} 
                          onBlur={(e) => updateProfileField('name', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="title">Professional Title</Label>
                        <Input 
                          id="title" 
                          defaultValue={practitioner?.title || ''} 
                          onBlur={(e) => updateProfileField('title', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea 
                        id="bio" 
                        rows={6} 
                        defaultValue={practitioner?.bio || ''} 
                        onBlur={(e) => updateProfileField('bio', e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="border-accent/20 bg-accent/5">
                  <CardHeader>
                    <CardTitle className="font-headline text-lg flex items-center gap-2">
                      <ExternalLink className="w-5 h-5 text-accent" />
                      Your Booking Link
                    </CardTitle>
                    <CardDescription>
                      Share this custom link in your social media bio to let clients book with you directly.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Input 
                        value={shareUrl} 
                        readOnly 
                        className="bg-white font-mono text-xs h-10" 
                      />
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-10 w-10 shrink-0"
                        onClick={handleCopyLink}
                      >
                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                    <div className="pt-2">
                      <Button variant="secondary" className="w-full rounded-full" asChild>
                        <Link href={`/practitioner/${user?.uid}`} target="_blank">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Public Profile
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="services" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-headline text-xl font-bold">Manage Your Offerings</h2>
              <Button onClick={addMeetingType} className="bg-secondary text-white rounded-full">
                <Plus className="w-4 h-4 mr-2" /> Add New Service
              </Button>
            </div>

            {isMeetingsLoading ? (
              <div className="flex justify-center p-12">
                <Loader2 className="w-8 h-8 text-accent animate-spin" />
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {(meetingTypes || []).map((m: any) => (
                  <Card key={m.id} className="relative overflow-hidden">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1 w-full mr-8">
                          <Label>Service Name</Label>
                          <Input 
                            defaultValue={m.name} 
                            onBlur={(e) => updateMeetingField(m.id, 'name', e.target.value)}
                          />
                        </div>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeMeetingType(m.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label className="flex items-center gap-1"><Clock className="w-3 h-3" /> Duration (min)</Label>
                          <Input 
                            type="number" 
                            defaultValue={m.durationMinutes} 
                            onBlur={(e) => updateMeetingField(m.id, 'durationMinutes', parseInt(e.target.value))}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> Price ($)</Label>
                          <Input 
                            type="number" 
                            defaultValue={m.priceAmount} 
                            onBlur={(e) => updateMeetingField(m.id, 'priceAmount', parseInt(e.target.value))}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label>Description</Label>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-secondary text-xs h-7 gap-1"
                            onClick={() => handleGenerateDescription(m.id, m.name)}
                            disabled={isGenerating}
                          >
                            <Sparkles className="w-3 h-3" /> {isGenerating ? 'Generating...' : 'AI Enhance'}
                          </Button>
                        </div>
                        <Textarea 
                          rows={4} 
                          placeholder="Explain what clients will gain..." 
                          defaultValue={m.description}
                          onBlur={(e) => updateMeetingField(m.id, 'description', e.target.value)}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="appointments" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-headline text-2xl">Upcoming Appointments</CardTitle>
                  <CardDescription>Track and manage your client sessions.</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                {isBookingsLoading ? (
                  <div className="flex justify-center p-12">
                    <Loader2 className="w-8 h-8 text-accent animate-spin" />
                  </div>
                ) : !bookings || bookings.length === 0 ? (
                  <div className="text-center py-20 space-y-4">
                    <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                      <CalendarCheck className="w-8 h-8" />
                    </div>
                    <h3 className="font-headline text-xl font-bold">No appointments yet</h3>
                    <p className="text-muted-foreground">When clients book your services, they will appear here.</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((booking: any) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium">
                            <div className="flex flex-col">
                              <span className="flex items-center gap-2">
                                <CalendarIcon className="w-3 h-3 text-muted-foreground" />
                                {booking.bookingTime ? new Date(booking.bookingTime).toLocaleDateString() : 'No date'}
                              </span>
                              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                {booking.bookingTime ? new Date(booking.bookingTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'No time'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm">Client {booking.customerId?.slice(0, 5)}...</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {meetingTypes?.find(m => m.id === booking.meetingTypeId)?.name || 'Service'}
                          </TableCell>
                          <TableCell>
                            <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'} className="capitalize text-[10px]">
                              {booking.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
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
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Standard Availability</CardTitle>
                <CardDescription>Define your weekly working hours. These will be synchronized with your external calendar.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => (
                    <div key={day} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <span className="font-semibold w-24">{day}</span>
                      <div className="flex items-center gap-3">
                        <Input className="w-32" defaultValue="09:00 AM" />
                        <span>to</span>
                        <Input className="w-32" defaultValue="05:00 PM" />
                      </div>
                      <Button variant="ghost" className="text-primary text-xs">Edit</Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
