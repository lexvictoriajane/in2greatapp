
'use client';

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Specialty } from '@/lib/data';
import { PractitionerCard } from '@/components/practitioner/PractitionerCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, SlidersHorizontal, Filter, Loader2, CalendarDays, ArrowRight } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { BrandLogo } from '@/components/brand/BrandLogo';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  
  const db = useFirestore();
  const practitionersRef = useMemoFirebase(() => collection(db, 'practitioners'), [db]);
  const { data: practitioners, isLoading } = useCollection(practitionersRef);

  const filteredPractitioners = (practitioners || []).filter((p) => {
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty = selectedSpecialty === 'all' || p.specialties?.includes(selectedSpecialty as Specialty);
    return matchesSearch && matchesSpecialty;
  });

  const specialties: Specialty[] = ['Spiritual Guidance', 'Chakra Balancing', 'Meditation', 'Life Coaching', 'Tarot Reading', 'Breathwork'];

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F8F8]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[600px] w-full flex items-center justify-center overflow-hidden">
        <Image
          src="https://picsum.photos/seed/hero/1200/600"
          alt="Serene Landscape"
          fill
          className="object-cover brightness-[0.65]"
          priority
          data-ai-hint="serene landscape"
        />
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <Badge className="bg-accent/20 text-accent border-accent/30 mb-6 backdrop-blur-sm px-4 py-1.5 text-sm rounded-full font-bold">
            Curated Spiritual Marketplace
          </Badge>
          <h1 className="font-headline text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-xl leading-tight">
            Elevate Your <span className="text-accent">Spiritual Journey</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-10 font-medium max-w-2xl mx-auto drop-shadow-md leading-relaxed">
            Connect with world-class practitioners for guided growth, healing, and profound transformation.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              size="lg" 
              className="bg-accent hover:bg-accent/90 text-primary font-bold rounded-full px-10 h-16 text-xl shadow-2xl transition-all hover:scale-105 active:scale-95"
              onClick={() => document.getElementById('search-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Find your guide today
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-white/40 text-white hover:bg-white/10 rounded-full px-10 h-16 text-xl backdrop-blur-sm"
              asChild
            >
              <Link href="/practitioner/dashboard">Join as a Guide</Link>
            </Button>
          </div>
        </div>
      </section>
      
      <main id="search-section" className="flex-grow container mx-auto px-4 py-16">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="font-headline text-4xl font-bold mb-3 text-primary tracking-tight">Browse Practitioners</h2>
            <p className="text-muted-foreground text-lg">Filter by specialty to find the perfect match for your current intentions.</p>
          </div>
          <Button variant="ghost" size="lg" asChild className="text-accent hover:text-accent/80 hover:bg-accent/5 font-bold group">
            <Link href="/admin/calendar" className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5" />
              View Master Schedule
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </header>

        {/* Filters */}
        <section className="bg-white p-8 rounded-3xl border shadow-xl mb-12 transform -translate-y-4">
          <div className="grid md:grid-cols-[1fr_auto_auto] gap-6 items-end">
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                <Search className="w-3 h-3" /> Search by name or keyword
              </label>
              <Input 
                placeholder="Who are you looking for?" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-2xl border-input focus:ring-accent h-14 px-6 text-lg bg-[#F8F8F8]/50"
              />
            </div>

            <div className="space-y-3 min-w-[220px]">
              <label className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                <Filter className="w-3 h-3" /> Area of Expertise
              </label>
              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger className="rounded-2xl border-input focus:ring-accent h-14 px-6 text-lg bg-[#F8F8F8]/50">
                  <SelectValue placeholder="All Specialties" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="all">All Specialties</SelectItem>
                  {specialties.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button variant="outline" className="rounded-2xl flex items-center gap-2 h-14 px-8 border-input hover:bg-accent/10 font-bold">
              <SlidersHorizontal className="w-5 h-5" /> More Filters
            </Button>
          </div>
        </section>

        {/* Results Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="w-16 h-16 text-accent animate-spin" />
            <p className="text-muted-foreground font-medium animate-pulse">Scanning the energy field...</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredPractitioners.length > 0 ? (
              filteredPractitioners.map(p => (
                <PractitionerCard key={p.id} practitioner={p as any} />
              ))
            ) : (
              <div className="col-span-full py-32 text-center space-y-6">
                <div className="bg-muted w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                  <Search className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="font-headline text-2xl font-bold text-primary">No results found</h3>
                <p className="text-muted-foreground text-lg max-w-md mx-auto">We couldn't find any guides matching those criteria. Try expanding your search.</p>
                <Button 
                  variant="link" 
                  size="lg" 
                  onClick={() => { setSearchQuery(''); setSelectedSpecialty('all'); }} 
                  className="text-accent text-lg font-bold"
                >
                  Reset filters
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-12 border-t bg-white">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 text-primary">
              <BrandLogo className="w-full h-full" />
            </div>
            <div>
              <span className="font-headline text-xl font-bold block leading-none">In2Great Booking</span>
              <span className="text-xs text-muted-foreground font-medium">Elevating Human Connection</span>
            </div>
          </div>
          
          <div className="flex gap-8 text-sm font-bold text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Find a Guide</Link>
            <Link href="/practitioner/dashboard" className="hover:text-primary transition-colors">Become a Guide</Link>
            <Link href="/admin/dashboard" className="hover:text-primary transition-colors">Marketplace Stats</Link>
          </div>

          <p className="text-xs text-muted-foreground font-medium italic">
            &copy; 2024 In2Great Booking. Conscious connections for a modern world.
          </p>
        </div>
      </footer>
    </div>
  );
}
