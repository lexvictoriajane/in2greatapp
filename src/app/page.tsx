'use client';

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { PRACTITIONERS, Specialty } from '@/lib/data';
import { PractitionerCard } from '@/components/practitioner/PractitionerCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, Filter, Compass } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from 'next/link';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');

  const filteredPractitioners = PRACTITIONERS.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty = selectedSpecialty === 'all' || p.specialties.includes(selectedSpecialty as Specialty);
    return matchesSearch && matchesSpecialty;
  });

  const specialties: Specialty[] = ['Spiritual Guidance', 'Chakra Balancing', 'Meditation', 'Life Coaching', 'Tarot Reading'];

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F8F8]">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-bold mb-2">Find Your Guide</h1>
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
                className="rounded-lg"
              />
            </div>

            <div className="space-y-2 min-w-[180px]">
              <label className="text-xs font-semibold flex items-center gap-2 text-muted-foreground">
                <Filter className="w-3 h-3" /> Specialty
              </label>
              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger className="rounded-lg">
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

            <Button variant="outline" className="rounded-lg flex items-center gap-2 h-10 px-4">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </Button>
          </div>
        </section>

        {/* Results Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPractitioners.length > 0 ? (
            filteredPractitioners.map(p => (
              <PractitionerCard key={p.id} practitioner={p} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="bg-muted w-12 h-12 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-6 h-6 text-muted-foreground" />
              </div>
              <h3 className="font-headline text-lg font-bold">No results found</h3>
              <p className="text-muted-foreground text-sm">Adjust your filters and try again.</p>
              <Button variant="link" size="sm" onClick={() => { setSearchQuery(''); setSelectedSpecialty('all'); }}>
                Reset filters
              </Button>
            </div>
          )}
        </div>
      </main>

      <footer className="py-6 border-t bg-white text-center text-xs text-muted-foreground">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 opacity-50">
            <Compass className="w-4 h-4" />
            <span className="font-bold">In2Great App</span>
          </div>
          <p>&copy; 2024. Functional booking widget.</p>
        </div>
      </footer>
    </div>
  );
}
