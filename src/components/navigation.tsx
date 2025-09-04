'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Home, Database, GitCompare, Book } from 'lucide-react';

const navigation = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Fly Lines', href: '/fly-lines', icon: Database },
  { name: 'Compare', href: '/compare', icon: GitCompare },
  { name: 'Glossary', href: '/glossary', icon: Book },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center space-x-4 lg:space-x-6">
      {navigation.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        
        return (
          <Button
            key={item.name}
            variant={isActive ? 'default' : 'ghost'}
            size="sm"
            asChild
          >
            <Link
              href={item.href}
              className={cn(
                'flex items-center gap-2 text-sm font-medium transition-colors',
                isActive
                  ? 'text-primary-foreground'
                  : 'text-muted-foreground hover:text-primary'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.name}
            </Link>
          </Button>
        );
      })}
    </nav>
  );
}