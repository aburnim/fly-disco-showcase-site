// src/lib/glossary-parser.ts

export interface GlossaryEntry {
  term: string;
  definition: string;
}

/**
 * Parse the glossary text file and return a map of terms to definitions
 */
export function parseGlossary(glossaryText: string): Map<string, string> {
  const entries = new Map<string, string>();
  const lines = glossaryText.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines and headers
    if (!line || line.includes('Glossary') || line.includes('statistic terms') || 
        line.includes('Per-frame feature') || line.includes('Behavior classifications')) {
      continue;
    }
    
    // Look for lines with term: definition format
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const term = line.substring(0, colonIndex).trim();
      let definition = line.substring(colonIndex + 1).trim();
      
      // Some definitions span multiple lines, collect them
      let nextLineIndex = i + 1;
      while (nextLineIndex < lines.length) {
        const nextLine = lines[nextLineIndex].trim();
        // If next line doesn't start with a term (no colon) and isn't empty, it's part of the definition
        if (nextLine && !nextLine.includes(':') && !nextLine.includes('Glossary')) {
          definition += ' ' + nextLine;
          nextLineIndex++;
        } else {
          break;
        }
      }
      
      entries.set(term.toLowerCase(), definition);
      i = nextLineIndex - 1; // Skip the lines we already processed
    }
  }
  
  return entries;
}

/**
 * Extract the base metric name from a plot filename
 * e.g., "hist_dnose2ell_nearwall.png" -> "dnose2ell_nearwall"
 */
export function extractMetricFromFilename(filename: string): string {
  // Remove file extension
  const nameWithoutExt = filename.replace(/\.(png|jpg|jpeg|gif)$/i, '');
  
  // Remove common prefixes
  const withoutPrefix = nameWithoutExt
    .replace(/^hist_/, '')
    .replace(/^stimulus_/, '')
    .replace(/^stimulusperfly_/, '')
    .replace(/^stats_/, '')
    .replace(/^perfly_/, '');
    
  return withoutPrefix.toLowerCase();
}

/**
 * Find the best matching glossary definition for a metric name
 */
export function findGlossaryDefinition(metric: string, glossaryMap: Map<string, string>): string | null {
  const lowerMetric = metric.toLowerCase();
  
  // Try exact match first
  if (glossaryMap.has(lowerMetric)) {
    return glossaryMap.get(lowerMetric)!;
  }
  
  // Try to find partial matches
  // For compound metrics like "dnose2ell_nearwall", try to find the base term
  const baseTerm = lowerMetric.split('_')[0];
  if (glossaryMap.has(baseTerm)) {
    return glossaryMap.get(baseTerm)!;
  }
  
  // Look for any entry that contains the metric as a key
  for (const [term, definition] of glossaryMap.entries()) {
    if (term.includes(lowerMetric) || lowerMetric.includes(term)) {
      return definition;
    }
  }
  
  return null;
}