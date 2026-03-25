'use client';

import { use, useState, useEffect, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Clock, DollarSign, CalendarCheck, MapPin, Globe, Star, ArrowLeft, Loader2, MessageSquare, ShieldCheck, User } from 'lucide-react';
import Link from 'next/link';
import { toast } from '@/hooks/use-toast';
import { useDoc, useFirestore, useMemoFirebase, useCollection, useUser, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc, collection, serverTimestamp, query, where } from 'firebase/firestore';

export default function PractitionerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const db = useFirestore();
  const { user: currentUser } = useUser();
  
  const practitionerRef = useMemoFirebase(() => doc(db, 'practitioners', id), [db, id]);
  const { data: practitioner, isLoading: isPractitionerLoading } = useDoc(practitionerRef);
  
  const meetingTypesRef = useMemoFirebase(() => collection(db, 'practitioners', id, 'meetingTypes'), [db, id]);
  const { data: meetingTypes, isLoading: isMeetingsLoading } = useCollection(meetingTypesRef);

  const availabilityRef = useMemoFirebase(() => collection(db, 'practitioners', id, 'availabilitySlots'), [db, id]);
  const { data: allSlots, isLoading: isSlotsLoading } = useCollection(availabilityRef);

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [customerNotes, setCustomerNotes] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setSelectedDate(today);
  }, []);

  useEffect(() => {
    if (meetingTypes && meetingTypes.length > 0 && !selectedMeetingId) {
      setSelectedMeetingId(meetingTypes[0].id);
    }
  }, [meetingTypes, selectedMeetingId]);

  // Filter slots for the selected date
  const dailySlots = useMemo(() => {
    if (!allSlots || !selectedDate) return [];
    return allSlots.filter(slot => {
      const slotDate = new Date(slot.startTime);
      return (
        !slot.isBooked &&
        slotDate.getFullYear() === selectedDate.getFullYear() &&
        slotDate.getMonth() === selectedDate.getMonth() &&
        slotDate.getDate() === selectedDate.getDate()
      );
    });
  }, [allSlots, selectedDate]);

  const seedSlotsForTesting = async () => {
    if (!practitioner) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const times = [10, 13, 15]; // 10 AM, 1 PM, 3 PM
      times.forEach(hour => {
        const start = new Date(date);
        start.setHours(hour, 0, 0, 0);
        const end = new Date(start);
        end.setHours(hour + 1, 0, 0, 0);
        
        addDocumentNonBlocking(collection(db, 'practitioners', practitioner.id, 'availabilitySlots'), {
          practitionerId: practitioner.id,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          isBooked: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      });
    }
    toast({ title: "Test slots generated!" });
  };

  if (isPractitionerLoading) return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex-grow flex items-center justify-center bg-[#F8F8F8]">
        <Loader2 className="w-12 h-12 text-accent animate-spin" />
      </div>
    </div>
  );

  if (!practitioner) return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="p-20 text-center bg-[#F8F8F8]">
        <h2 className="text-2xl font-bold">Practitioner not found</h2>
        <Button asChild variant="link" className="mt-4"><Link href="/">Back to Search</Link></Button>
      </div>
    </div>
  );

  const handleBooking = async () => {
    if (!currentUser) {
      toast({ title: "Sign-in required", description: "You must be signed in to book a session.", variant: "destructive" });
      return;
    }

    if (!selectedMeetingId || !selectedDate || !selectedSlotId) {
      toast({ title: "Incomplete selection", description: "Please choose a service, date, and time slot.", variant: "destructive" });
      return;
    }
    
    setIsBooking(true);
    const selectedSlot = dailySlots.find(s => s.id === selectedSlotId);
    
    // 1. Create the booking record
    addDocumentNonBlocking(collection(db, 'bookings'), {
      customerId: currentUser.uid,
      practitionerId: practitioner.id,
      meetingTypeId: selectedMeetingId,
      availabilitySlotId: selectedSlotId,
      bookingTime: selectedSlot?.startTime,
      status: 'confirmed',
      customerNotes: customerNotes,
      paymentTransactionId: 'test_trans_' + Date.now(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    // 2. Mark slot as booked
    const slotRef = doc(db, 'practitioners', practitioner.id, 'availabilitySlots', selectedSlotId);
    updateDocumentNonBlocking(slotRef, { 
      isBooked: true,
      updatedAt: serverTimestamp() 
    });
    
    toast({ 
      title: "Session Booked!", 
      description: `Confirmed for ${new Date(selectedSlot?.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` 
    });
    
    setIsBooking(false);
    setSelectedSlotId(null);
    setCustomerNotes('');
  };

  const selectedMeeting = meetingTypes?.find(m => m.id === selectedMeetingId);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow bg-[#F8F8F8]">
        {/* Profile Header */}
        <section className="bg-primary text-white py-12 md:py-20">
          <div className="container mx-auto px-4">
            <Link href="/" className="inline-flex items-center gap-2 text-white/60 hover:text-white mb-8 transition-colors text-sm font-semibold">
              <ArrowLeft className="w-4 h-4" /> Back to Search
            </Link>
            
            <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-center">
              <div className="relative w-40 h-40 md:w-56 md:h-56 flex-shrink-0">
                <Image 
                  src={practitioner.imageUrl || 'https://picsum.photos/seed/practitioner/400/400'} 
                  alt={practitioner.name} 
                  fill 
                  className="rounded-full object-cover border-4 border-accent/30 shadow-2xl"
                  data-ai-hint="spiritual guide portrait"
                />
              </div>
              
              <div className="flex-grow text-center md:text-left">
                <div className="flex flex-wrap gap-2 mb-4 justify-center md:justify-start">
                  {(practitioner.specialties || []).map((s: string) => (
                    <Badge key={s} className="bg-accent text-primary font-bold px-3 py-1">{s}</Badge>
                  ))}
                </div>
                <h1 className="font-headline text-4xl md:text-6xl font-bold mb-3">{practitioner.name}</h1>
                <p className="text-xl text-accent font-medium mb-6 italic">{practitioner.title}</p>
                
                <div className="flex flex-wrap gap-6 justify-center md:justify-start items-center text-sm">
                  <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                    <Star className="w-4 h-4 text-accent fill-accent" /> 4.9 (42 reviews)
                  </span>
                  <span className="flex items-center gap-2 text-white/70">
                    <Globe className="w-4 h-4 text-accent" /> Remote Session
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Booking Container */}
        <div className="container mx-auto px-4 -mt-10 mb-20">
          <div className="grid lg:grid-cols-[1fr_420px] gap-12">
            
            {/* Left Column: Info & Services */}
            <div className="space-y-12">
              <Card className="border-none shadow-sm p-8 rounded-3xl">
                <h2 className="font-headline text-2xl font-bold mb-6 text-primary flex items-center gap-2">
                  <User className="w-6 h-6 text-accent" />
                  About the Guide
                </h2>
                <div className="prose prose-teal max-w-none text-muted-foreground leading-relaxed">
                  <p>{practitioner.bio}</p>
                </div>
              </Card>

              <div className="space-y-6">
                <h2 className="font-headline text-2xl font-bold text-primary px-2">1. Choose your service</h2>
                {isMeetingsLoading ? (
                  <div className="flex justify-center p-12">
                    <Loader2 className="w-8 h-8 text-accent animate-spin" />
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {(meetingTypes || []).map((m: any) => (
                      <Card 
                        key={m.id} 
                        className={`cursor-pointer transition-all border-2 rounded-3xl overflow-hidden ${selectedMeetingId === m.id ? 'border-accent bg-accent/5' : 'border-white hover:border-accent/20 bg-white shadow-sm'}`}
                        onClick={() => setSelectedMeetingId(m.id)}
                      >
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                          <CardTitle className="font-headline text-xl text-primary">{m.name}</CardTitle>
                          <div className="flex flex-col items-end">
                            <span className="text-xl font-bold text-primary">${m.priceAmount}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1 font-semibold"><Clock className="w-3 h-3" /> {m.durationMinutes}m</span>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground text-sm line-clamp-2">{m.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Scheduling */}
            <div className="space-y-6">
              <Card className="border-none shadow-xl rounded-3xl overflow-hidden sticky top-24">
                <CardHeader className="bg-primary text-white p-8">
                  <CardTitle className="font-headline text-xl flex items-center gap-3">
                    <CalendarCheck className="w-6 h-6 text-accent" />
                    Secure Booking
                  </CardTitle>
                  <CardDescription className="text-white/60">Choose your preferred time</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  
                  {/* Step 2: Date */}
                  <div className="space-y-4">
                    <Label className="text-sm font-bold text-primary flex items-center justify-between">
                      <span>2. Select Date</span>
                      {selectedDate && <Badge variant="secondary" className="bg-accent/10 text-accent border-none">{selectedDate.toLocaleDateString()}</Badge>}
                    </Label>
                    <div className="flex justify-center bg-muted/30 p-2 rounded-2xl border border-muted">
                      <Calendar 
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => {
                          if (date) {
                            setSelectedDate(date);
                            setSelectedSlotId(null);
                          }
                        }}
                        className="rounded-md"
                      />
                    </div>
                  </div>

                  {/* Step 3: Time */}
                  <div className="space-y-4">
                    <Label className="text-sm font-bold text-primary">3. Available Time Slots</Label>
                    {isSlotsLoading ? (
                      <div className="flex justify-center py-4"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
                    ) : dailySlots.length > 0 ? (
                      <div className="grid grid-cols-3 gap-3">
                        {dailySlots.map(slot => (
                          <Button
                            key={slot.id}
                            variant={selectedSlotId === slot.id ? "default" : "outline"}
                            size="sm"
                            className={`text-xs h-10 rounded-xl font-bold ${selectedSlotId === slot.id ? 'bg-accent hover:bg-accent/90' : 'hover:border-accent hover:text-accent'}`}
                            onClick={() => setSelectedSlotId(slot.id)}
                          >
                            {new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-muted/20 rounded-2xl border border-dashed text-xs text-muted-foreground italic px-4 flex flex-col items-center gap-3">
                        <p>Give me available time slots so that I can test booking flow</p>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={seedSlotsForTesting}
                          className="text-[10px] h-7 px-4 rounded-full border-accent text-accent hover:bg-accent hover:text-white"
                        >
                          Generate Test Slots
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Step 4: Notes */}
                  <div className="space-y-4">
                    <Label className="text-sm font-bold text-primary">4. Session Preparation</Label>
                    <div className="relative">
                      <MessageSquare className="absolute top-3 left-3 w-4 h-4 text-primary/40" />
                      <Textarea 
                        placeholder="Share any specific intentions or topics you'd like to explore..." 
                        className="pl-10 text-sm rounded-2xl border-muted bg-muted/10 focus:ring-accent min-h-[100px]"
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-muted">
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-sm text-muted-foreground font-medium">Total Session Fee</span>
                      <span className="text-2xl font-bold text-primary">${selectedMeeting?.priceAmount || 0}</span>
                    </div>
                    
                    <Button 
                      className="w-full bg-secondary hover:bg-secondary/90 text-white text-lg h-16 rounded-2xl font-bold shadow-lg transition-all active:scale-[0.98] disabled:opacity-50"
                      disabled={!isHydrated || !selectedMeetingId || !selectedSlotId || isBooking}
                      onClick={handleBooking}
                    >
                      {isBooking ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <span className="flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5" />
                          Confirm & Book
                        </span>
                      )}
                    </Button>
                    <p className="text-[10px] text-center mt-4 text-muted-foreground font-medium leading-tight">
                      By confirming, you agree to our 24-hour cancellation policy.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
