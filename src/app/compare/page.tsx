'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { GitCompare, TrendingUp, TrendingDown, Minus } from 'lucide-react';

// Sample data for comparison - in a real app, this would come from your data loader
const sampleExperiments = [
  {
    id: 'EXT_VGLUT-GAL4_RigB_20230705T111622',
    flyLine: 'EXT_VGLUT-GAL4',
    date: 'July 5, 2023',
    metrics: {
      walk: 0.234,
      chase_male: 0.078,
      velmag_ctr: 1.453,
      wingextension_male: 0.045,
      dcenter: 23.45,
      dist2wall: 15.67
    }
  },
  // For demo purposes, we'll create a second "experiment" with different values
  {
    id: 'SAMPLE EXT_VGLUT-GAL4_RigA_20230710T141200',
    flyLine: 'EXT_VGLUT-GAL4',
    date: 'FAKE DATA EXAMPLE July 10, 2023',
    metrics: {
      walk: 0.198,
      chase_male: 0.095,
      velmag_ctr: 1.289,
      wingextension_male: 0.052,
      dcenter: 21.78,
      dist2wall: 17.23
    }
  }
];

export default function ComparePage() {
  const [experiment1, setExperiment1] = useState<string>('');
  const [experiment2, setExperiment2] = useState<string>('');

  const exp1Data = sampleExperiments.find(exp => exp.id === experiment1);
  const exp2Data = sampleExperiments.find(exp => exp.id === experiment2);

  const calculateDifference = (metric: string) => {
    if (!exp1Data || !exp2Data) return null;
    
    const val1 = exp1Data.metrics[metric as keyof typeof exp1Data.metrics];
    const val2 = exp2Data.metrics[metric as keyof typeof exp2Data.metrics];
    
    if (val1 === undefined || val2 === undefined) return null;
    
    const diff = ((val2 - val1) / val1) * 100;
    return {
      absolute: val2 - val1,
      percentage: diff,
      direction: diff > 0 ? 'increase' : diff < 0 ? 'decrease' : 'same'
    };
  };

  const getDifferenceIcon = (direction: string) => {
    switch (direction) {
      case 'increase':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'decrease':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getDifferenceColor = (direction: string) => {
    switch (direction) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <GitCompare className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Experiment Comparison</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Compare analysis results between different experiments side-by-side
        </p>
      </div>

      {/* Experiment Selection */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Select Experiments to Compare</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Experiment 1</label>
              <Select value={experiment1} onValueChange={setExperiment1}>
                <SelectTrigger>
                  <SelectValue placeholder="Select first experiment..." />
                </SelectTrigger>
                <SelectContent>
                  {sampleExperiments.map(exp => (
                    <SelectItem key={exp.id} value={exp.id}>
                      {exp.flyLine} - {exp.date}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Experiment 2</label>
              <Select value={experiment2} onValueChange={setExperiment2}>
                <SelectTrigger>
                  <SelectValue placeholder="Select second experiment..." />
                </SelectTrigger>
                <SelectContent>
                  {sampleExperiments.map(exp => (
                    <SelectItem 
                      key={exp.id} 
                      value={exp.id}
                      disabled={exp.id === experiment1}
                    >
                      {exp.flyLine} - {exp.date}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {exp1Data && exp2Data && (
        <div className="space-y-8">
          {/* Experiment Overview Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Experiment 1</CardTitle>
                <Badge variant="secondary">{exp1Data.id}</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <span className="text-sm text-muted-foreground">Fly Line:</span>
                  <div className="font-medium">{exp1Data.flyLine}</div>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Date:</span>
                  <div className="font-medium">{exp1Data.date}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Experiment 2</CardTitle>
                <Badge variant="secondary">{exp2Data.id}</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <span className="text-sm text-muted-foreground">Fly Line:</span>
                  <div className="font-medium">{exp2Data.flyLine}</div>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Date:</span>
                  <div className="font-medium">{exp2Data.date}</div>
                </div>
              </CardContent>
            </Card>
          </div>


          {/* Summary Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Comparison Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {Object.keys(exp1Data.metrics).filter(metric => {
                      const diff = calculateDifference(metric);
                      return diff?.direction === 'increase';
                    }).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Metrics Increased</div>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-red-600 mb-2">
                    {Object.keys(exp1Data.metrics).filter(metric => {
                      const diff = calculateDifference(metric);
                      return diff?.direction === 'decrease';
                    }).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Metrics Decreased</div>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-gray-600 mb-2">
                    {Object.keys(exp1Data.metrics).filter(metric => {
                      const diff = calculateDifference(metric);
                      return diff?.direction === 'same';
                    }).length}
                  </div>
                  <div className="text-sm text-muted-foreground">No Change</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {!exp1Data || !exp2Data ? (
        <Card>
          <CardContent className="p-12 text-center">
            <GitCompare className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Select Two Experiments</h3>
            <p className="text-muted-foreground">
              Choose two experiments from the dropdowns above to see a detailed comparison
              of their behavioral metrics and analysis results.
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}