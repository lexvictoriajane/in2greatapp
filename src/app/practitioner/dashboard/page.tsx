'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Sparkles, RefreshCw, Calendar as CalendarIcon, DollarSign, Clock, LayoutDashboard, UserCircle, Settings, Copy, ExternalLink, Check } from 'lucide-react';
import { PRACTITIONERS } from '@/lib/data';
import { getAIDescription } from '@/app/actions/booking';
import { toast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function PractitionerDashboard() {
  const [practitioner, setPractitioner] = useState(PRACTITIONERS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Construct the full URL on the client side to avoid hydration mismatches
    if (typeof window !== 'undefined') {
      const baseUrl = window.location.origin;
      setShareUrl(`${baseUrl}/practitioner/${practitioner.id}`);
    }
  }, [practitioner.id]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast({ title: "Link copied to clipboard!", description: "You can now share this on your social media." });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateDescription = async (index: number) => {
    const meeting = practitioner.meetingTypes[index];
    if (!meeting.name) {
      toast({ title: "Please enter a service name first", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    const description = await getAIDescription(meeting.name);
    
    const updatedTypes = [...practitioner.meetingTypes];
    updatedTypes[index].description = description;
    setPractitioner({ ...practitioner, meetingTypes: updatedTypes });
    
    setIsGenerating(false);
    toast({ title: "AI Description generated!" });
  };

  const addMeetingType = () => {
    const newType = {
      id: `m${Date.now()}`,
      name: 'New Service',
      description: '',
      price: 100,
      duration: 60
    };
    setPractitioner({
      ...practitioner,
      meetingTypes: [...practitioner.meetingTypes, newType]
    });
  };

  const removeMeetingType = (id: string) => {
    setPractitioner({
      ...practitioner,
      meetingTypes: practitioner.meetingTypes.filter(m => m.id !== id)
    });
  };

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
            <Button className="rounded-full bg-primary">Save Changes</Button>
          </div>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-white border p-1 rounded-full w-full max-w-2xl mx-auto flex">
            <TabsTrigger value="profile" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">
              <UserCircle className="w-4 h-4 mr-2" /> Profile
            </TabsTrigger>
            <TabsTrigger value="services" className="flex-1 rounded-full data-[state=active]:bg-primary data-[state=active]:text-white">
              <Sparkles className="w-4 h-4 mr-2" /> Services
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
                        <Input id="name" defaultValue={practitioner.name} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="title">Professional Title</Label>
                        <Input id="title" defaultValue={practitioner.title} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea id="bio" rows={6} defaultValue={practitioner.bio} />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="border-secondary/20 bg-secondary/5">
                  <CardHeader>
                    <CardTitle className="font-headline text-lg flex items-center gap-2">
                      <ExternalLink className="w-5 h-5 text-secondary" />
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
                        <Link href={`/practitioner/${practitioner.id}`} target="_blank">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Public Profile
                        </Link>
                      </Button>
                    </div>
                    <p className="text-[10px] text-muted-foreground text-center">
                      Tip: Link this in your Instagram, TikTok, or Twitter bio!
                    </p>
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

            <div className="grid md:grid-cols-2 gap-6">
              {practitioner.meetingTypes.map((m, index) => (
                <Card key={m.id} className="relative overflow-hidden">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1 w-full mr-8">
                        <Label>Service Name</Label>
                        <Input 
                          defaultValue={m.name} 
                          onChange={(e) => {
                            const updated = [...practitioner.meetingTypes];
                            updated[index].name = e.target.value;
                            setPractitioner({ ...practitioner, meetingTypes: updated });
                          }}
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
                        <Input type="number" defaultValue={m.duration} />
                      </div>
                      <div className="space-y-1">
                        <Label className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> Price ($)</Label>
                        <Input type="number" defaultValue={m.price} />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label>Description</Label>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-secondary text-xs h-7 gap-1"
                          onClick={() => handleGenerateDescription(index)}
                          disabled={isGenerating}
                        >
                          <Sparkles className="w-3 h-3" /> {isGenerating ? 'Generating...' : 'AI Enhance'}
                        </Button>
                      </div>
                      <Textarea 
                        rows={4} 
                        placeholder="Explain what clients will gain..." 
                        value={m.description}
                        onChange={(e) => {
                          const updated = [...practitioner.meetingTypes];
                          updated[index].description = e.target.value;
                          setPractitioner({ ...practitioner, meetingTypes: updated });
                        }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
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
