
'use client';

import Link from 'next/link';
import { Compass, Calendar, LayoutDashboard, User, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Navbar() {
  return (
    <nav className="border-b bg-primary text-primary-foreground sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-accent w-8 h-8 rounded-full flex items-center justify-center">
            <Compass className="text-primary w-5 h-5" />
          </div>
          <span className="font-headline text-xl font-bold tracking-tight">In2Great</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/browse" className="text-sm font-medium hover:text-accent transition-colors flex items-center gap-1">
            <Search className="w-4 h-4" /> Browse
          </Link>
          <Link href="/practitioner/dashboard" className="text-sm font-medium hover:text-accent transition-colors flex items-center gap-1">
            <User className="w-4 h-4" /> Practitioner Portal
          </Link>
          <Link href="/admin/dashboard" className="text-sm font-medium hover:text-accent transition-colors flex items-center gap-1">
            <LayoutDashboard className="w-4 h-4" /> Admin
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="secondary" size="sm" asChild>
            <Link href="/browse">Book a Session</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
