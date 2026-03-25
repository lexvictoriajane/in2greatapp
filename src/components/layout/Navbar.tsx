'use client';

import Link from 'next/link';
import { LayoutDashboard, User, Search, Menu, CalendarDays } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/brand/BrandLogo';

export function Navbar() {
  const navLinks = [
    { href: "/", label: "Booking", icon: <Search className="w-4 h-4" /> },
    { href: "/practitioner/dashboard", label: "Portal", icon: <User className="w-4 h-4" /> },
    { href: "/admin/dashboard", label: "Admin", icon: <LayoutDashboard className="w-4 h-4" /> },
    { href: "/admin/calendar", label: "Master Calendar", icon: <CalendarDays className="w-4 h-4" /> },
  ];

  return (
    <nav className="border-b bg-primary text-primary-foreground sticky top-0 z-50">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center text-accent">
            <BrandLogo className="w-full h-full" />
          </div>
          <span className="font-headline text-lg font-bold tracking-tight text-white">In2Great</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link 
              key={link.href}
              href={link.href} 
              className="text-xs font-medium hover:text-accent transition-colors flex items-center gap-1.5"
            >
              {link.icon} {link.label}
            </Link>
          ))}
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <Menu className="w-6 h-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-primary text-white border-white/10 w-[280px]">
              <SheetHeader className="text-left border-b border-white/10 pb-4 mb-4">
                <SheetTitle className="text-white font-headline flex items-center gap-2">
                  <div className="w-6 h-6 text-accent">
                    <BrandLogo className="w-full h-full" />
                  </div>
                  In2Great Menu
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 py-2 text-lg font-medium hover:text-accent transition-colors"
                  >
                    <span className="text-accent">{link.icon}</span>
                    {link.label}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}