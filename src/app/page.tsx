import { Suspense } from 'react';
import { FlyLineCard } from '@/components/fly-line-card';
import { Card, CardContent } from '@/components/ui/card';
import { DataLoader } from '@/lib/data-loader';
import { Spotlight } from 'lucide-react';




async function FlyLineGrid() {
  const flyLines = await DataLoader.loadFlyLines();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {flyLines.map((flyLine) => (
        <FlyLineCard key={flyLine.name} flyLine={flyLine} />
      ))}
    </div>
  );
}

function LoadingSkeleton() {
  return (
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
  );
}

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="text-center py-12">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-6">
            {/* <Spotlight className="h-12 w-12 text-primary" /> */}
            <h1 className="text-4xl font-bold">The Fly Disco Data Showcase</h1>
          </div>
          <p className="text-xl text-muted-foreground mb-8">
            Interactive database for Fly Disco experimental results. </p> <p>
            Explore <em>Drosophila</em> neural manipulations from the outputs of the Fly Disco analysis pipeline.</p> <p> 
            For more information see <a href="https://www.biorxiv.org/content/10.1101/2024.11.04.621948v1" className="text-blue-600 underline hover:text-blue-800">Robie, A., <em>et al.</em> doi:10.1101/2024.11.04.621948.</a>
          </p>
        </div>
      </section>

      {/* Fly Lines Section */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">Fly Lines</h2>
            <p className="text-muted-foreground mt-2">
              Browse available GAL4 driver lines and their behavioral experiments
            </p>
          </div>
        </div>

        <Suspense fallback={<LoadingSkeleton />}>
          <FlyLineGrid />
        </Suspense>
      </section>

      {/* Quick Stats */}
      <section className="mt-16">
        <div className="bg-muted/30 rounded-lg p-8">
          <h3 className="text-2xl font-bold mb-6">Database Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">1</div>
              <div className="text-sm text-muted-foreground">Fly Lines</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">1</div>
              <div className="text-sm text-muted-foreground">Experiments</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">9</div>
              <div className="text-sm text-muted-foreground">Plot Types</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
