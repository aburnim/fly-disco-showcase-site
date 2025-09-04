import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FlyLine } from '@/lib/types';
import { Calendar } from 'lucide-react';

interface FlyLineCardProps {
  flyLine: FlyLine;
}

export function FlyLineCard({ flyLine }: FlyLineCardProps) {
  const latestDate = flyLine.latestExperiment?.date;
  
  return (
    <Link href={`/fly-lines/${encodeURIComponent(flyLine.name)}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg">{flyLine.name}</CardTitle>
              <CardDescription className="text-sm line-clamp-2">
                {flyLine.description}
              </CardDescription>
            </div>
            <Badge variant="secondary">
              {flyLine.totalExperiments} {flyLine.totalExperiments === 1 ? 'experiment' : 'experiments'}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {latestDate && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Latest: {latestDate}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}