import { Suspense } from 'react';
import Link from 'next/link';
import { ZoomableImage } from '@/components/zoomable-image';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataLoader } from '@/lib/data-loader';
import { DataParser } from '@/lib/data-parser';
import { parseGlossary, extractMetricFromFilename, findGlossaryDefinition } from '@/lib/glossary-parser';
import { ArrowLeft, Download, BarChart3, Info, Thermometer, Droplets, Calendar } from 'lucide-react';

interface Props {
  params: Promise<{ flyLine: string; experimentId: string }>;
}

async function ExperimentDetails({ flyLine, experimentId }: { flyLine: string; experimentId: string }) {
  const flyLines = await DataLoader.loadFlyLines();
  const decodedFlyLine = decodeURIComponent(flyLine);
  const flyLineData = flyLines.find(fl => fl.name === decodedFlyLine);
  
  if (!flyLineData) {
    notFound();
  }
  
  const experiment = flyLineData.experiments.find(exp => exp.id === experimentId);
  
  if (!experiment) {
    notFound();
  }

  // Load glossary for plot definitions
  const glossaryText = await DataLoader.loadGlossary();
  const glossaryMap = parseGlossary(glossaryText);

  // Group plots by category and add glossary definitions
  const plotsByCategory = experiment.plots.reduce((acc, plotPath) => {
    const filename = plotPath.split('/').pop() || '';
    const { type, metric, category } = DataParser.extractPlotInfo(filename);
    const metricName = extractMetricFromFilename(filename);
    const definition = findGlossaryDefinition(metricName, glossaryMap);
    
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push({
      filename,
      path: plotPath,
      type,
      metric,
      category,
      definition
    });
    
    return acc;
  }, {} as Record<string, Array<{filename: string; path: string; type: string; metric: string; category: string; definition: string | null}>>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/fly-lines/${encodeURIComponent(flyLine)}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to {decodedFlyLine}
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Experiment Details</h1>
            <p className="text-muted-foreground">{experiment.date}</p>
          </div>
        </div>
        <Badge variant="secondary" className="text-base px-4 py-2">
          {experiment.id}
        </Badge>
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <div className="font-semibold">{experiment.date}</div>
            <div className="text-sm text-muted-foreground">Date</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Thermometer className="h-8 w-8 mx-auto mb-2 text-red-500" />
            <div className="font-semibold">{experiment.metadata.environment?.temperature ? Number(experiment.metadata.environment.temperature).toPrecision(3) : 'N/A'}°C</div>
            <div className="text-sm text-muted-foreground">Temperature</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Droplets className="h-8 w-8 mx-auto mb-2 text-cyan-500" />
            <div className="font-semibold">{experiment.metadata.environment?.humidity ? Number(experiment.metadata.environment.humidity).toPrecision(3) : 'N/A'}%</div>
            <div className="text-sm text-muted-foreground">Humidity</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <BarChart3 className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="font-semibold">{experiment.plots.length}</div>
            <div className="text-sm text-muted-foreground">Analysis Plots</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="plots">Analysis Plots</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="gifs">Activation GIFs</TabsTrigger>
          <TabsTrigger value="data">Raw Data</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Experiment Metadata */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Experiment Metadata
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Fly Line:</span>
                    <div className="font-medium">{experiment.flyLine}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Effector:</span>
                    <div className="font-medium">{experiment.metadata.session?.flies?.effector || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Gender:</span>
                    <div className="font-medium">{experiment.metadata.session?.flies?.gender || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Rig:</span>
                    <div className="font-medium">{experiment.metadata.session?.apparatus?.rig || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Protocol:</span>
                    <div className="font-medium">{experiment.metadata.protocol || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Experimenter:</span>
                    <div className="font-medium">{experiment.metadata.experimenter || 'N/A'}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="plots" className="space-y-6">
          {Object.entries(plotsByCategory).map(([category, plots]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="capitalize">{category} Plots</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {plots.map((plot) => (
                    <div key={plot.filename} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                      <div className="aspect-square bg-muted rounded mb-3 relative overflow-hidden">
                        <ZoomableImage
                          src={plot.path}
                          alt={plot.metric}
                          fill
                          className="object-contain"
                          unoptimized
                          experimentDate={experiment.date}
                          flyLine={experiment.flyLine}
                          definition={plot.definition || undefined}
                        />
                      </div>
                      <h4 className="font-medium text-sm mb-2 capitalize">
                        {plot.metric.replace(/_/g, ' ')}
                      </h4>
                      
                      {/* Glossary definition */}
                      {plot.definition && (
                        <div className="mb-3 p-2 bg-blue-50 border-l-4 border-blue-200 rounded-r">
                          <p className="text-xs text-blue-800 leading-relaxed">
                            <strong>Definition:</strong> {plot.definition}
                          </p>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {plot.type}
                        </Badge>
                        <Button variant="ghost" size="sm" asChild>
                          <a href={plot.path} target="_blank" rel="noopener noreferrer">
                            <Download className="h-3 w-3" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="videos" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {experiment.videos.map((videoPath) => {
              const filename = videoPath.split('/').pop() || '';
              const videoInfo = DataParser.extractVideoInfo(filename);
              
              return (
                <Card key={filename}>
                  <CardHeader>
                    <CardTitle className="text-lg capitalize">
                      {videoInfo.type?.replace(/_/g, ' ') || 'Video'} Video
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {videoInfo.description || 'Video content'}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
                      <video 
                        controls 
                        className="w-full h-full rounded-lg"
                        preload="metadata"
                      >
                        <source src={videoPath} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="gifs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Fly Activation Periods</CardTitle>
              <p className="text-sm text-muted-foreground">
                Individual fly responses during stimulus activation periods
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {experiment.gifs.map((gifPath) => {
                  const filename = gifPath.split('/').pop() || '';
                  const gifInfo = DataParser.extractGifInfo(filename);
                  
                  return (
                    <div key={filename} className="border rounded-lg p-4">
                      <div className="aspect-square bg-muted rounded mb-3 relative overflow-hidden cursor-pointer">
                        <ZoomableImage
                          src={gifPath}
                          alt={`Fly ${gifInfo.flyId || 'Unknown'} - Activation Period ${gifInfo.activationPeriod || 'Unknown'}`}
                          fill
                          className="object-contain"
                          unoptimized
                          experimentDate={experiment.date}
                          flyLine={experiment.flyLine}
                          definition={`Individual fly behavior during stimulus activation period ${gifInfo.activationPeriod || 'Unknown'} for fly ${gifInfo.flyId || 'Unknown'}.`}
                        />
                      </div>
                      <div className="text-center">
                        <div className="font-medium">Fly {gifInfo.flyId || 'Unknown'}</div>
                        <div className="text-sm text-muted-foreground">
                          Activation Period {gifInfo.activationPeriod || 'Unknown'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Raw data downloads and export options coming soon.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-6">
        <div className="space-y-3">
          <div className="h-8 bg-muted rounded w-64 animate-pulse" />
          <div className="h-4 bg-muted rounded w-32 animate-pulse" />
        </div>
        <div className="h-8 bg-muted rounded w-24 animate-pulse" />
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4 text-center">
              <div className="h-8 w-8 bg-muted rounded mx-auto mb-2" />
              <div className="h-6 bg-muted rounded mb-2" />
              <div className="h-4 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default async function Page({ params }: Props) {
  const { flyLine, experimentId } = await params;
  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense fallback={<LoadingSkeleton />}>
        <ExperimentDetails flyLine={flyLine} experimentId={experimentId} />
      </Suspense>
    </div>
  );
}