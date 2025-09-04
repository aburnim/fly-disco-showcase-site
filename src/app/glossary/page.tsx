import { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DataLoader } from '@/lib/data-loader';
import { Search, Book, Info } from 'lucide-react';

async function GlossaryContent() {
  const glossaryText = await DataLoader.loadGlossary();
  
  // Parse the glossary text into sections
  const lines = glossaryText.split('\n').filter(line => line.trim());
  
  const sections: Record<string, string[]> = {
    'Behavior Statistics': [],
    'Per-frame Features': [],
    'General Terms': []
  };
  
  let currentSection = '';
  
  for (const line of lines) {
    if (line.includes('Behavior statistic terms')) {
      currentSection = 'Behavior Statistics';
    } else if (line.includes('Per-frame features')) {
      currentSection = 'Per-frame Features';
    } else if (line.includes('Miscellaneous terms')) {
      currentSection = 'General Terms';
    } else if (line.includes(':') && currentSection) {
      sections[currentSection].push(line.trim());
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Book className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Fly Disco Glossary</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Comprehensive definitions of behavioral metrics, per-frame features, and experimental terminology
          used in the FlyBowl and FlyDisco behavioral analysis system.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary mb-2">
              {sections['Behavior Statistics'].length}
            </div>
            <div className="text-sm text-muted-foreground">Behavior Statistics</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary mb-2">
              {sections['Per-frame Features'].length}
            </div>
            <div className="text-sm text-muted-foreground">Per-frame Features</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary mb-2">
              {sections['General Terms'].length}
            </div>
            <div className="text-sm text-muted-foreground">General Terms</div>
          </CardContent>
        </Card>
      </div>

      {/* Behavior Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Behavior Statistics
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Line-level statistics describing behavior across frames, flies, and videos for a given GAL4 line
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {sections['Behavior Statistics'].slice(0, 20).map((term, index) => {
              const [name, description] = term.split(': ');
              if (!name || !description) return null;
              
              return (
                <div key={index} className="border-l-2 border-primary/20 pl-4">
                  <div className="flex items-start gap-3">
                    <code className="text-sm bg-muted px-2 py-1 rounded font-mono">
                      {name.trim()}
                    </code>
                    <p className="text-sm text-muted-foreground flex-1">
                      {description.trim()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Key Behavioral Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Behavioral Categories</CardTitle>
          <p className="text-sm text-muted-foreground">
            Main categories of behaviors tracked in the FlyBowl system
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'Locomotion', behaviors: ['walk', 'stop', 'jump', 'backup'], color: 'bg-blue-100 text-blue-800' },
              { name: 'Social', behaviors: ['chase', 'touch', 'copulation'], color: 'bg-green-100 text-green-800' },
              { name: 'Wing', behaviors: ['wingextension', 'wingflick', 'winggrooming'], color: 'bg-purple-100 text-purple-800' },
              { name: 'Spatial', behaviors: ['pivotcenter', 'pivottail', 'righting'], color: 'bg-orange-100 text-orange-800' }
            ].map((category) => (
              <div key={category.name} className="p-4 border rounded-lg">
                <Badge className={category.color + ' mb-3'}>
                  {category.name}
                </Badge>
                <div className="space-y-1">
                  {category.behaviors.map((behavior) => (
                    <div key={behavior} className="text-xs text-muted-foreground">
                      {behavior}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Experimental Context */}
      <Card>
        <CardHeader>
          <CardTitle>Experimental Context</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Data Units</h4>
              <div className="space-y-2 text-sm">
                <div><strong>Trial:</strong> Single 15-minute video of 10 male and 10 female flies</div>
                <div><strong>Retest:</strong> ~4 videos collected simultaneously from the same cross</div>
                <div><strong>Sample:</strong> Single measurement for one frame and one fly</div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Key Concepts</h4>
              <div className="space-y-2 text-sm">
                <div><strong>Genetic Control:</strong> pBDPGALU negative control line (GAL4 without promoter)</div>
                <div><strong>Frame Conditions:</strong> Criteria for combining frames in statistics</div>
                <div><strong>Fly Conditions:</strong> Criteria for combining trajectories in statistics</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <div className="h-8 bg-muted rounded w-64 mx-auto animate-pulse" />
        <div className="h-4 bg-muted rounded w-96 mx-auto animate-pulse" />
      </div>
      
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i} className="animate-pulse">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="h-6 bg-muted rounded w-48" />
              {Array.from({ length: 5 }).map((_, j) => (
                <div key={j} className="h-4 bg-muted rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function GlossaryPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense fallback={<LoadingSkeleton />}>
        <GlossaryContent />
      </Suspense>
    </div>
  );
}