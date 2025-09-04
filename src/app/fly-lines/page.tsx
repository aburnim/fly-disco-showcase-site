import { Suspense } from 'react';
import { FlyLineCard } from '@/components/fly-line-card';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { DataLoader } from '@/lib/data-loader';
import { Search, Database } from 'lucide-react';

async function FlyLineList() {
  const flyLines = await DataLoader.loadFlyLines();

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search fly lines..."
              className="pl-10"
              disabled
            />
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Search functionality will be available with more fly lines
          </p>
        </CardContent>
      </Card>

      {/* Fly Lines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {flyLines.map((flyLine) => (
          <FlyLineCard key={flyLine.name} flyLine={flyLine} />
        ))}
      </div>

      {flyLines.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Database className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Fly Lines Found</h3>
            <p className="text-muted-foreground">
              No fly line data is currently available. Please check your data directory.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <Card className="animate-pulse">
        <CardContent className="p-6">
          <div className="h-10 bg-muted rounded" />
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="h-6 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-full" />
                <div className="h-4 bg-muted rounded w-2/3" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function FlyLinesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Fly Lines</h1>
        <p className="text-muted-foreground">
          Browse all available GAL4 driver lines and their associated behavioral experiments
        </p>
      </div>

      <Suspense fallback={<LoadingSkeleton />}>
        <FlyLineList />
      </Suspense>
    </div>
  );
}