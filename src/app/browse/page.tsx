
'use client';

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { PRACTITIONERS, Specialty } from '@/lib/data';
import { PractitionerCard } from '@/components/practitioner/PractitionerCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function BrowsePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');

  const filteredPractitioners = PRACTITIONERS.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty = selectedSpecialty === 'all' || p.specialties.includes(selectedSpecialty as Specialty);
    return matchesSearch && matchesSpecialty;
  });

  const specialties: Specialty[] = ['Spiritual Guidance', 'Chakra Balancing', 'Meditation', 'Life Coaching', 'Tarot Reading', 'Breathwork'];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-12">
        <header className="mb-12">
          <h1 className="font-headline text-4xl font-bold mb-4">Discover Your Guide</h1>
          <p className="text-muted-foreground text-lg">Browse our curated collection of spiritual practitioners and start your transformation.</p>
        </header>

        {/* Filters */}
        <section className="bg-white p-6 rounded-2xl border shadow-sm mb-12">
          <div className="grid md:grid-cols-[1fr_auto_auto] gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Search className="w-4 h-4" /> Search Guides
              </label>
              <Input 
                placeholder="Search by name or keyword..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-full px-6"
              />
            </div>

            <div className="space-y-2 min-w-[200px]">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Filter className="w-4 h-4" /> Specialty
              </label>
              <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                <SelectTrigger className="rounded-full px-6">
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

            <Button variant="outline" className="rounded-full flex items-center gap-2 h-10 px-6">
              <SlidersHorizontal className="w-4 h-4" /> More Filters
            </Button>
          </div>
        </section>

        {/* Results */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredPractitioners.length > 0 ? (
            filteredPractitioners.map(p => (
              <PractitionerCard key={p.id} practitioner={p} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-headline text-xl font-bold">No guides found</h3>
              <p className="text-muted-foreground">Try adjusting your search filters to find what you're looking for.</p>
              <Button variant="link" onClick={() => { setSearchQuery(''); setSelectedSpecialty('all'); }}>
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
