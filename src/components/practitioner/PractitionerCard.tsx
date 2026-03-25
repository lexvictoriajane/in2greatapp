import Image from 'next/image';
import Link from 'next/link';
import { Practitioner } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Star } from 'lucide-react';

export function PractitionerCard({ practitioner }: { practitioner: Practitioner }) {
  // Use a fallback image if the imageUrl is missing or an empty string
  const displayImageUrl = practitioner.imageUrl || 'https://picsum.photos/seed/practitioner/400/400';

  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      <div className="relative h-64 w-full overflow-hidden">
        <Image
          src={displayImageUrl}
          alt={practitioner.name || 'Practitioner'}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          data-ai-hint="spiritual practitioner"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-md flex items-center gap-1 text-xs font-bold text-primary">
          <Star className="w-3 h-3 fill-accent text-accent" /> 4.9
        </div>
      </div>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap gap-2 mb-2">
          {(practitioner.specialties || []).map((s) => (
            <Badge key={s} variant="secondary" className="text-[10px] uppercase tracking-wider">
              {s}
            </Badge>
          ))}
        </div>
        <h3 className="font-headline text-xl font-bold">{practitioner.name}</h3>
        <p className="text-sm text-muted-foreground italic">{practitioner.title}</p>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm line-clamp-2 text-muted-foreground">
          {practitioner.bio}
        </p>
      </CardContent>
      <CardFooter className="pt-0">
        <Button asChild className="w-full bg-secondary hover:bg-secondary/90 text-white">
          <Link href={`/practitioner/${practitioner.id}`}>View Profile</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
