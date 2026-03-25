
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
import { Clock, DollarSign, CalendarCheck, MapPin, Globe, Star, ArrowLeft, Loader2, MessageSquare } from 'lucide-react';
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

  if (isPractitionerLoading) return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex-grow flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-accent animate-spin" />
      </div>
    </div>
  );

  if (!practitioner) return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="p-20 text-center">Practitioner not found</div>
    </div>
  );

  const handleBooking = async () => {
    if (!currentUser) {
      toast({ title: "Please sign in to book", variant: "destructive" });
      return;
    }

    if (!selectedMeetingId || !selectedDate || !selectedSlotId) {
      toast({ title: "Please complete all selections", variant: "destructive" });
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
      paymentTransactionId: 'pending_' + Date.now(),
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
      title: "Booking Confirmed!", 
      description: `Your session with ${practitioner.name} is scheduled for ${new Date(selectedSlot?.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` 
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
        <section className="bg-primary text-white py-16">
          <div className="container mx-auto px-4">
            <Link href="/" className="inline-flex items-center gap-2 text-white/70 hover:text-accent mb-8 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Search
            </Link>
            
            <div className="flex flex-col md:flex-row gap-12 items-center">
              <div className="relative w-48 h-48 md:w-64 md:h-64 flex-shrink-0">
                <Image 
                  src={practitioner.imageUrl || 'https://picsum.photos/seed/practitioner/400/400'} 
                  alt={practitioner.name} 
                  fill 
                  className="rounded-full object-cover border-4 border-accent shadow-xl"
                  data-ai-hint="spiritual guide portrait"
                />
              </div>
              
              <div className="flex-grow text-center md:text-left">
                <div className="flex flex-wrap gap-2 mb-4 justify-center md:justify-start">
                  {(practitioner.specialties || []).map((s: string) => (
                    <Badge key={s} className="bg-accent text-primary font-bold">{s}</Badge>
                  ))}
                </div>
                <h1 className="font-headline text-4xl md:text-5xl font-bold mb-2">{practitioner.name}</h1>
                <p className="text-xl text-white/80 mb-6 italic">{practitioner.title}</p>
                
                <div className="flex flex-wrap gap-6 justify-center md:justify-start items-center text-sm font-light">
                  <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur">
                    <Star className="w-4 h-4 text-accent fill-accent" /> 4.9 (42 reviews)
                  </span>
                  <span className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-accent" /> English
                  </span>
                  <span className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-accent" /> Remote / Online
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Content Tabs */}
        <div className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-[1fr_450px] gap-12">
            
            {/* Main Info */}
            <div className="space-y-12">
              <section className="bg-white p-8 rounded-2xl shadow-sm border">
                <h2 className="font-headline text-2xl font-bold mb-6 pb-2 border-b">About {practitioner.name?.split(' ')[0]}</h2>
                <div className="prose prose-teal max-w-none text-muted-foreground leading-relaxed">
                  <p>{practitioner.bio}</p>
                </div>
              </section>

              <section>
                <h2 className="font-headline text-2xl font-bold mb-6">Step 1: Select Service</h2>
                {isMeetingsLoading ? (
                  <div className="flex justify-center p-12">
                    <Loader2 className="w-8 h-8 text-accent animate-spin" />
                  </div>
                ) : (
                  <div className="grid gap-6">
                    {(meetingTypes || []).map((m: any) => (
                      <Card 
                        key={m.id} 
                        className={`cursor-pointer transition-all border-2 ${selectedMeetingId === m.id ? 'border-accent bg-accent/5' : 'hover:border-accent/30'}`}
                        onClick={() => setSelectedMeetingId(m.id)}
                      >
                        <CardHeader className="flex flex-row items-center justify-between">
                          <div>
                            <CardTitle className="font-headline text-xl">{m.name}</CardTitle>
                            <CardDescription className="flex items-center gap-4 mt-2">
                              <span className="flex items-center gap-1 font-semibold text-secondary"><Clock className="w-4 h-4" /> {m.durationMinutes} min</span>
                              <span className="flex items-center gap-1 font-semibold text-primary"><DollarSign className="w-4 h-4" /> ${m.priceAmount}</span>
                            </CardDescription>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground text-sm">{m.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Booking Wizard */}
            <div className="space-y-6">
              <Card className="sticky top-24 border shadow-md overflow-hidden">
                <CardHeader className="bg-primary text-white">
                  <CardTitle className="font-headline">Booking Details</CardTitle>
                  <CardDescription className="text-white/70">Complete steps below to book</CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-8">
                  
                  {/* Step 2: Date */}
                  <div className="space-y-3">
                    <Label className="font-bold flex items-center gap-2">
                      <span className="bg-accent text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">2</span>
                      Choose Date
                    </Label>
                    <div className="flex justify-center">
                      <Calendar 
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => {
                          if (date) {
                            setSelectedDate(date);
                            setSelectedSlotId(null);
                          }
                        }}
                        className="rounded-md border shadow-none"
                      />
                    </div>
                  </div>

                  {/* Step 3: Time */}
                  <div className="space-y-3">
                    <Label className="font-bold flex items-center gap-2">
                      <span className="bg-accent text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">3</span>
                      Available Times
                    </Label>
                    {isSlotsLoading ? (
                      <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 animate-spin" /></div>
                    ) : dailySlots.length > 0 ? (
                      <div className="grid grid-cols-3 gap-2">
                        {dailySlots.map(slot => (
                          <Button
                            key={slot.id}
                            variant={selectedSlotId === slot.id ? "default" : "outline"}
                            size="sm"
                            className="text-xs h-8"
                            onClick={() => setSelectedSlotId(slot.id)}
                          >
                            {new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground italic text-center py-4 bg-muted/20 rounded-lg">
                        No available slots for this date.
                      </p>
                    )}
                  </div>

                  {/* Step 4: Notes */}
                  <div className="space-y-3">
                    <Label className="font-bold flex items-center gap-2">
                      <span className="bg-accent text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">4</span>
                      Notes for {practitioner.name.split(' ')[0]}
                    </Label>
                    <div className="relative">
                      <MessageSquare className="absolute top-3 left-3 w-4 h-4 text-muted-foreground" />
                      <Textarea 
                        placeholder="Tell the guide what you'd like to focus on..." 
                        className="pl-9 text-sm"
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="space-y-2 pt-4 border-t">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Session Fee</span>
                      <span className="font-bold text-lg text-primary">${selectedMeeting?.priceAmount || 0}</span>
                    </div>
                  </div>
                </CardContent>
                
                <div className="p-6 pt-0">
                  <Button 
                    className="w-full bg-secondary hover:bg-secondary/90 text-lg h-14 rounded-xl font-bold shadow-lg transition-transform active:scale-95"
                    disabled={!isHydrated || !selectedMeetingId || !selectedSlotId || isBooking}
                    onClick={handleBooking}
                  >
                    {isBooking ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <CalendarCheck className="w-5 h-5 mr-2" />
                        Confirm Booking
                      </>
                    )}
                  </Button>
                  <p className="text-[10px] text-center mt-3 text-muted-foreground">
                    By clicking confirm, you agree to our booking policy.
                  </p>
                </div>
              </Card>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
