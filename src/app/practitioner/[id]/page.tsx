
'use client';

import { use, useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Clock, DollarSign, CalendarCheck, MapPin, Globe, Star, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from '@/hooks/use-toast';
import { createBookingRequest } from '@/app/actions/booking';
import { useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection } from 'firebase/firestore';

export default function PractitionerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const db = useFirestore();
  
  const practitionerRef = useMemoFirebase(() => doc(db, 'practitioners', id), [db, id]);
  const { data: practitioner, isLoading: isPractitionerLoading } = useDoc(practitionerRef);
  
  const meetingTypesRef = useMemoFirebase(() => collection(db, 'practitioners', id, 'meetingTypes'), [db, id]);
  const { data: meetingTypes, isLoading: isMeetingsLoading } = useCollection(meetingTypesRef);

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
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
    if (!selectedMeetingId || !selectedDate) {
      toast({ title: "Please select a service and date", variant: "destructive" });
      return;
    }
    
    setIsBooking(true);
    const result = await createBookingRequest({ 
      practitionerId: practitioner.id, 
      meetingId: selectedMeetingId, 
      date: selectedDate 
    });
    
    setIsBooking(false);
    if (result.success) {
      toast({ title: "Booking request successful!", description: "You will receive a payment link via email." });
    }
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
                    <Globe className="w-4 h-4 text-accent" /> English, Spanish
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
          <div className="grid lg:grid-cols-[1fr_400px] gap-12">
            
            {/* Main Info */}
            <div className="space-y-12">
              <section className="bg-white p-8 rounded-2xl shadow-sm border">
                <h2 className="font-headline text-2xl font-bold mb-6 pb-2 border-b">About {practitioner.name?.split(' ')[0]}</h2>
                <div className="prose prose-teal max-w-none text-muted-foreground leading-relaxed">
                  <p>{practitioner.bio}</p>
                  <p className="mt-4">
                    My practice is rooted in compassion and deep listening. I believe that every individual holds the internal wisdom to heal and grow, and my role as a guide is to provide the space, tools, and reflections to help you unlock that potential.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="font-headline text-2xl font-bold mb-6">Service Offerings</h2>
                {isMeetingsLoading ? (
                  <div className="flex justify-center p-12">
                    <Loader2 className="w-8 h-8 text-accent animate-spin" />
                  </div>
                ) : (
                  <div className="grid gap-6">
                    {(meetingTypes || []).map((m: any) => (
                      <Card 
                        key={m.id} 
                        className={`cursor-pointer transition-all border-2 ${selectedMeetingId === m.id ? 'border-secondary bg-secondary/5 ring-1 ring-secondary' : 'hover:border-secondary/50'}`}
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
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selectedMeetingId === m.id ? 'border-secondary bg-secondary' : 'border-muted'}`}>
                            {selectedMeetingId === m.id && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground">{m.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Booking Sidebar */}
            <div className="space-y-6">
              <Card className="sticky top-24 border shadow-md">
                <CardHeader className="bg-primary text-white rounded-t-lg">
                  <CardTitle className="font-headline">Schedule a Session</CardTitle>
                  <CardDescription className="text-white/70">Select your preferred date</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex justify-center mb-6">
                    <Calendar 
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => date && setSelectedDate(date)}
                      className="rounded-md border shadow-none"
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm border-b pb-2">
                      <span className="text-muted-foreground">Session</span>
                      <span className="font-semibold">
                        {isHydrated && selectedMeeting ? selectedMeeting.name : 'Not selected'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-b pb-2">
                      <span className="text-muted-foreground">Date</span>
                      <span className="font-semibold">
                        {isHydrated && selectedDate ? selectedDate.toLocaleDateString() : 'Not selected'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground font-bold">Total Due</span>
                      <span className="text-2xl font-headline font-bold text-primary">
                        ${isHydrated && selectedMeeting ? selectedMeeting.priceAmount : '0'}
                      </span>
                    </div>
                  </div>
                </CardContent>
                <div className="p-6 pt-0">
                  <Button 
                    className="w-full bg-secondary hover:bg-secondary/90 text-lg h-12 rounded-full font-bold shadow-lg shadow-secondary/20"
                    disabled={!isHydrated || !selectedMeetingId || !selectedDate || isBooking}
                    onClick={handleBooking}
                  >
                    {isBooking ? 'Processing...' : (
                      <>
                        <CalendarCheck className="w-5 h-5 mr-2" />
                        Book Now
                      </>
                    )}
                  </Button>
                  <p className="text-[10px] text-center mt-3 text-muted-foreground">
                    Secure checkout powered by Stripe. You won't be charged yet.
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
