import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataLoader } from '@/lib/data-loader';
import { Calendar, Thermometer, Droplets, Eye, Play, Image as ImageIcon } from 'lucide-react';

interface Props {
  params: Promise<{ flyLine: string }>;
}

async function FlyLineDetails({ flyLine }: { flyLine: string }) {
  const flyLines = await DataLoader.loadFlyLines();
  const decodedFlyLine = decodeURIComponent(flyLine);
  const flyLineData = flyLines.find(fl => fl.name === decodedFlyLine);

  if (!flyLineData) {
    notFound();
  }

  // const experiment = flyLineData.latestExperiment;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b pb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{flyLineData.name}</h1>
            <p className="text-lg text-muted-foreground mt-2">{flyLineData.description}</p>
          </div>
          <Badge variant="secondary" className="text-base px-4 py-2">
            {flyLineData.totalExperiments} {flyLineData.totalExperiments === 1 ? 'experiment' : 'experiments'}
          </Badge>
        </div>
      </div>

      {/* Experiment Cards */}
      <div className="grid gap-6">
        {flyLineData.experiments.map((exp) => (
          <Card key={exp.id} className="overflow-hidden">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="flex items-center gap-3">
                    <span>Experiment: {exp.date}</span>
                    <Badge variant="outline">{exp.id}</Badge>
                  </CardTitle>
                  
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{exp.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Thermometer className="h-4 w-4" />
                      <span>{Number(exp.metadata.environment.temperature).toPrecision(3)}°C</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="h-4 w-4" />
                      <span>{Number(exp.metadata.environment.humidity).toPrecision(3)}% humidity</span>
                    </div>
                  </div>
                </div>
                
                <Button asChild>
                  <Link href={`/fly-lines/${encodeURIComponent(flyLine)}/experiments/${exp.id}`}>
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Link>
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Experimental Info */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">Experiment Info</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Rig:</span> {exp.metadata.session.apparatus.rig}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Plate:</span> {exp.metadata.session.apparatus.plate}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Protocol:</span> {exp.metadata.protocol}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Experimenter:</span> {exp.metadata.experimenter}
                    </div>
                  </div>
                </div>


                {/* Media Summary */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">Available Data</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-blue-500" />
                      <span>{exp.plots.length} analysis plots</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Play className="h-4 w-4 text-green-500" />
                      <span>{exp.videos.length} tracking videos</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-orange-500" />
                      <span>{exp.gifs.length} activation GIFs</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-6">
        <div className="space-y-3">
          <div className="h-8 bg-muted rounded w-64 animate-pulse" />
          <div className="h-4 bg-muted rounded w-96 animate-pulse" />
        </div>
      </div>
      
      <Card className="animate-pulse">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="h-6 bg-muted rounded w-48" />
            <div className="grid grid-cols-3 gap-6">
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-4 bg-muted rounded" />
                ))}
              </div>
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-4 bg-muted rounded" />
                ))}
              </div>
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-4 bg-muted rounded" />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default async function Page({ params }: Props) {
  const { flyLine } = await params;
  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense fallback={<LoadingSkeleton />}>
        <FlyLineDetails flyLine={flyLine} />
      </Suspense>
    </div>
  );
}