import Link from 'next/link';
import { Navigation } from './navigation';
import { Spotlight } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Spotlight className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">Fly Disco Data Showcase</span>
          </Link>
          
          <Navigation />
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Branson Lab</span>
          </div>
        </div>
      </div>
    </header>
  );
}