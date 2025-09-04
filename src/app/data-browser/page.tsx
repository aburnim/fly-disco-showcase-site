'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Filter, Download, SortAsc, SortDesc } from 'lucide-react';

// Sample data structure - in a real app, this would come from your data loader
const sampleMetrics = [
  { name: 'walk', value: 0.234, experiment: 'EXT_VGLUT-GAL4_RigB_20230705T111622', category: 'locomotion', description: 'Fraction of time flies behavior is classified as walk' },
  { name: 'chase_male', value: 0.078, experiment: 'EXT_VGLUT-GAL4_RigB_20230705T111622', category: 'social', description: 'Fraction of time male flies behavior is classified as chase' },
  { name: 'velmag_ctr', value: 1.453, experiment: 'EXT_VGLUT-GAL4_RigB_20230705T111622', category: 'locomotion', description: 'Magnitude of the velocity of the fitted ellipse center' },
  { name: 'wingextension_male', value: 0.045, experiment: 'EXT_VGLUT-GAL4_RigB_20230705T111622', category: 'wing', description: 'Fraction of time male flies behavior is classified as wingextension' },
  { name: 'dcenter', value: 23.45, experiment: 'EXT_VGLUT-GAL4_RigB_20230705T111622', category: 'social', description: 'Minimum distance from the center of this fly to the center of another fly' },
  { name: 'dist2wall', value: 15.67, experiment: 'EXT_VGLUT-GAL4_RigB_20230705T111622', category: 'spatial', description: 'Distance to the arena wall from the animals center' },
  // Add more sample data as needed
];

type SortDirection = 'asc' | 'desc' | null;

export default function DataBrowserPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(sampleMetrics.map(m => m.category))];
    return cats.sort();
  }, []);

  // Filter and sort data
  const filteredAndSortedMetrics = useMemo(() => {
    const filtered = sampleMetrics.filter(metric => {
      const matchesSearch = metric.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          metric.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || metric.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    });

    // Apply sorting
    if (sortField && sortDirection) {
      filtered.sort((a, b) => {
        let aValue = a[sortField as keyof typeof a];
        let bValue = b[sortField as keyof typeof b];
        
        if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = (bValue as string).toLowerCase();
        }
        
        if (sortDirection === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }

    return filtered;
  }, [searchTerm, categoryFilter, sortField, sortDirection]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      // Toggle sort direction
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortField(null);
        setSortDirection(null);
      } else {
        setSortDirection('asc');
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <SortAsc className="h-4 w-4 ml-1" /> : <SortDesc className="h-4 w-4 ml-1" />;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'locomotion': 'bg-blue-100 text-blue-800',
      'social': 'bg-green-100 text-green-800',
      'wing': 'bg-purple-100 text-purple-800',
      'spatial': 'bg-orange-100 text-orange-800',
      'general': 'bg-gray-100 text-gray-800',
    };
    return colors[category] || colors.general;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Data Browser</h1>
        <p className="text-muted-foreground">
          Search and explore behavioral metrics across all experiments
        </p>
      </div>

      {/* Controls */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search metrics by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <div className="w-full md:w-48">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Export Button */}
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-muted-foreground">
          Showing {filteredAndSortedMetrics.length} of {sampleMetrics.length} metrics
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {categoryFilter !== 'all' && `Category: ${categoryFilter}`}
            {searchTerm && ` | Search: "${searchTerm}"`}
          </span>
        </div>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Behavioral Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button 
                      variant="ghost" 
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort('name')}
                    >
                      Metric Name
                      {getSortIcon('name')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button 
                      variant="ghost" 
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort('value')}
                    >
                      Value
                      {getSortIcon('value')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button 
                      variant="ghost" 
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort('category')}
                    >
                      Category
                      {getSortIcon('category')}
                    </Button>
                  </TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>
                    <Button 
                      variant="ghost" 
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort('experiment')}
                    >
                      Experiment
                      {getSortIcon('experiment')}
                    </Button>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedMetrics.map((metric, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      <code className="text-sm bg-muted px-2 py-1 rounded">
                        {metric.name}
                      </code>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono">
                        {typeof metric.value === 'number' ? metric.value.toFixed(4) : metric.value}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={getCategoryColor(metric.category)}>
                        {metric.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-xs">
                      {metric.description}
                    </TableCell>
                    <TableCell>
                      <Button variant="link" className="h-auto p-0 text-sm">
                        {metric.experiment}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredAndSortedMetrics.length === 0 && (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                No metrics found matching your criteria
              </div>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Categories Overview */}
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Metrics by Category</CardTitle>
            <p className="text-sm text-muted-foreground">
              Distribution of behavioral metrics across different categories
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map(category => {
                const count = sampleMetrics.filter(m => m.category === category).length;
                return (
                  <div key={category} className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold mb-2">{count}</div>
                    <Badge className={getCategoryColor(category)}>
                      {category}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}