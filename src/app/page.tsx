
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Compass, Sparkles, ShieldCheck, HeartPulse } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 overflow-hidden bg-primary">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <Image 
            src="https://picsum.photos/seed/hero/1200/600" 
            alt="Hero Background" 
            fill 
            className="object-cover"
            priority
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center max-w-4xl">
          <Badge className="bg-accent text-primary font-bold px-4 py-1 mb-6 rounded-full inline-flex animate-bounce">
            Find Your Path
          </Badge>
          <h1 className="font-headline text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Connect with Trusted <span className="text-accent">Spiritual Guides</span>
          </h1>
          <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            Discover a curated community of intuitive guides, energy healers, and life coaches dedicated to your spiritual growth and personal evolution.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-primary font-bold text-lg px-8 rounded-full" asChild>
              <Link href="/browse">Explore Practitioners</Link>
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10 font-bold text-lg px-8 rounded-full" asChild>
              <Link href="/practitioner/dashboard">Join as a Guide</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-headline text-3xl font-bold mb-4">Why Choose In2Great?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">We provide the space for meaningful connections between wisdom seekers and spiritual masters.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 bg-background rounded-2xl border text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-secondary">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-headline text-xl font-bold mb-3">Vetted Guides</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Every practitioner on our platform undergoes a thorough verification process to ensure authenticity and quality.</p>
            </div>
            <div className="p-8 bg-background rounded-2xl border text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-secondary">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-headline text-xl font-bold mb-3">Secure Payments</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Safe and seamless transactions powered by Stripe, protecting both the client and the practitioner.</p>
            </div>
            <div className="p-8 bg-background rounded-2xl border text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-secondary">
                <HeartPulse className="w-6 h-6" />
              </div>
              <h3 className="font-headline text-xl font-bold mb-3">Personalized Match</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Advanced filters help you find the guide that truly resonates with your unique spiritual needs.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-accent/10">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-headline text-3xl font-bold mb-6">Ready to start your journey?</h2>
          <Button size="lg" className="bg-primary text-white hover:bg-primary/90 rounded-full px-12" asChild>
            <Link href="/browse">Book Your First Session</Link>
          </Button>
        </div>
      </section>

      <footer className="bg-primary text-white py-12 border-t border-white/10">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Compass className="text-accent w-6 h-6" />
            <span className="font-headline text-2xl font-bold tracking-tight">In2Great</span>
          </div>
          <p className="text-white/60 text-sm mb-8">&copy; 2024 In2Great Marketplace. All rights reserved.</p>
          <div className="flex justify-center gap-6">
            <Link href="#" className="text-white/60 hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-white/60 hover:text-white transition-colors">Terms of Service</Link>
            <Link href="#" className="text-white/60 hover:text-white transition-colors">Contact Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-block px-3 py-1 text-xs rounded-full ${className}`}>
      {children}
    </span>
  );
}
