'use client';

import Link from 'next/link';
import { Compass, LayoutDashboard, User, Search } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="border-b bg-primary text-primary-foreground sticky top-0 z-50">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-accent w-7 h-7 rounded-full flex items-center justify-center">
            <Compass className="text-primary w-4 h-4" />
          </div>
          <span className="font-headline text-lg font-bold tracking-tight">In2Great</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-xs font-medium hover:text-accent transition-colors flex items-center gap-1">
            <Search className="w-3.5 h-3.5" /> Booking
          </Link>
          <Link href="/practitioner/dashboard" className="text-xs font-medium hover:text-accent transition-colors flex items-center gap-1">
            <User className="w-3.5 h-3.5" /> Portal
          </Link>
          <Link href="/admin/dashboard" className="text-xs font-medium hover:text-accent transition-colors flex items-center gap-1">
            <LayoutDashboard className="w-3.5 h-3.5" /> Admin
          </Link>
        </div>

        {/* Right side spacer to keep layout balanced if needed, or simply empty */}
        <div className="w-10 md:hidden" />
      </div>
    </nav>
  );
}
