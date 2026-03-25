'use client';

import Link from 'next/link';
import { LayoutDashboard, User, Search, Menu } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from '@/components/ui/button';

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
      {/* Medical Cross */}
      <path d="M22 35H32V25H38V35H48V41H38V51H32V41H22V35Z" fill="white" />
      {/* Leaf/Sprout */}
      <path d="M55 45C55 45 75 45 82 65C82 65 65 72 55 45Z" fill="white" />
      <path d="M50 50C50 50 65 60 68 80C68 80 52 82 50 50Z" fill="white" />
      <path d="M52 88V50" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Navbar() {
  const navLinks = [
    { href: "/", label: "Booking", icon: <Search className="w-4 h-4" /> },
    { href: "/practitioner/dashboard", label: "Portal", icon: <User className="w-4 h-4" /> },
    { href: "/admin/dashboard", label: "Admin", icon: <LayoutDashboard className="w-4 h-4" /> },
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