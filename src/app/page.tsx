
'use client';

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Specialty } from '@/lib/data';
import { PractitionerCard } from '@/components/practitioner/PractitionerCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, Filter, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

function BrandLogo({ className }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path 
        d="M50 88.5L44.2 83.2C23.6 64.5 10 52.2 10 37C10 24.7 19.7 15 32 15C38.9 15 45.6 18.2 50 23.3C54.4 18.2 61.1 15 68 15C80.3 15 90 24.7 90 37C90 52.2 76.4 64.5 55.8 83.2L50 88.5Z" 
        fill="currentColor"
      />
      <path d="M22 35H32V25H38V35H48V41H38V51H32V41H22V35Z" fill="white" />
      <path d="M55 45C55 45 75 45 82 65C82 65 65 72 55 45Z" fill="white" />
      <path d="M50 50C50 50 65 60 68 80C68 80 52 82 50 50Z" fill="white" />
      <path d="M52 88V50" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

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

  const specialties: Specialty[] = ['Spiritual Guidance', 'Chakra Balancing', 'Meditation', 'Life Coaching', 'Tarot Reading'];

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F8F8]">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-bold mb-2 text-primary">Find Your Guide</h1>
            <p className="text-muted-foreground">Select a practitioner to begin your session.</p>
          </div>
        </header>

        {/* Filters */}
        <section className="bg-white p-4 rounded-xl border shadow-sm mb-8">
          <div className="grid md:grid-cols-[1fr_auto_auto] gap-4 items-end">
            <div className="space-y-2">
              <label className="text-xs font-semibold flex items-center gap-2 text-muted-foreground">
                <Search className="w-3 h-3" /> Search Guides
              </label>
              <Input 
                placeholder="Name or specialty..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-lg border-input focus:ring-accent"
              />
            </div>

            <div className="space-y-2 min-w-[180px]">
              <label className="text-xs font-semibold flex items-center gap-2 text-muted-foreground">
                <Filter className="w-3 h-3" /> Specialty
              </label>
              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger className="rounded-lg border-input focus:ring-accent">
                  <SelectValue placeholder="All Specialties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specialties</SelectItem>
                  {specialties.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button variant="outline" className="rounded-lg flex items-center gap-2 h-10 px-4 border-input hover:bg-accent/10">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </Button>
          </div>
        </section>

        {/* Results Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-12 h-12 text-accent animate-spin" />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPractitioners.length > 0 ? (
              filteredPractitioners.map(p => (
                <PractitionerCard key={p.id} practitioner={p as any} />
              ))
            ) : (
              <div className="col-span-full py-20 text-center space-y-4">
                <div className="bg-muted w-12 h-12 rounded-full flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6 text-muted-foreground" />
                </div>
                <h3 className="font-headline text-lg font-bold">No results found</h3>
                <p className="text-muted-foreground text-sm">Adjust your filters and try again.</p>
                <Button variant="link" size="sm" onClick={() => { setSearchQuery(''); setSelectedSpecialty('all'); }} className="text-accent">
                  Reset filters
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-6 border-t bg-white text-center text-xs text-muted-foreground">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 opacity-50">
            <div className="w-5 h-5 text-primary">
              <BrandLogo className="w-full h-full" />
            </div>
            <span className="font-bold">In2Great App</span>
          </div>
          <p>&copy; 2024. Functional booking widget.</p>
        </div>
      </footer>
    </div>
  );
}
