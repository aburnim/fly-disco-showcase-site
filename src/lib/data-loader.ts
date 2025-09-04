// src/lib/data-loader.ts
import { ExperimentData, FlyLine, ExperimentMetadata, BehaviorStatistic } from './types';
import { DataParser } from './data-parser';

type SourceMode = 'local' | 's3';
const SOURCE: SourceMode =
  (process.env.ASSET_SOURCE as SourceMode) === 's3' ? 's3' : 'local';
const REMOTE_BASE = process.env.ASSET_BASE_URL || ''; // e.g., https://my-bucket.s3.amazonaws.com

export class DataLoader {
  // Root inside public/ (when local) or the same subpath on your bucket/CDN
  private static datasetRoot = 'data/disco_data';

  // ---------------- small path helpers ----------------
  private static join(...parts: string[]): string {
    return parts.filter(Boolean).join('/').replace(/\/{2,}/g, '/').replace(':/', '://');
  }
  /** Route-absolute path beginning with "/" */
  private static localPath(...parts: string[]): string {
    return this.join('/', ...parts);
  }
  /** Absolute https URL for remote assets */
  private static remoteUrl(...parts: string[]): string {
    return this.join(REMOTE_BASE, ...parts);
  }
  /** Route-absolute (local) or absolute HTTPS (S3) for media */
  private static mediaUrl(...underDataset: string[]): string {
    return SOURCE === 'local'
      ? this.localPath(this.datasetRoot, ...underDataset)
      : this.remoteUrl(this.datasetRoot, ...underDataset);
  }

  /**
   * Absolute URL for server-side fetch of text (xml/tsv/json).
   * - S3 mode: direct to bucket/CDN
   * - Local: builds from request headers (Next 15: headers() is async)
   */
  private static async absoluteUrlForText(...underDataset: string[]): Promise<string> {
    if (SOURCE === 's3') return this.remoteUrl(this.datasetRoot, ...underDataset);

    // Client: return route-absolute; browser will fill origin.
    if (typeof window !== 'undefined') {
      return this.localPath(this.datasetRoot, ...underDataset);
    }

    // Server (App Router): await async dynamic API
    const { headers } = await import('next/headers');
    const h = await headers();
    const host = h.get('x-forwarded-host') ?? h.get('host');
    const proto = (h.get('x-forwarded-proto') ?? 'https').split(',')[0];
    return `${proto}://${host}${this.localPath(this.datasetRoot, ...underDataset)}`;
  }

  // ---------------- fetch helpers ----------------
  private static async fetchTextFile(...underDataset: string[]): Promise<string> {
    const url = await this.absoluteUrlForText(...underDataset);
    const res = await fetch(url, { cache: 'force-cache' });
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    return await res.text();
  }

  private static async fetchJSON<T = unknown>(...underDataset: string[]): Promise<T> {
    const url = await this.absoluteUrlForText(...underDataset);
    const res = await fetch(url, { cache: 'force-cache' });
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    return (await res.json()) as T;
  }

  // ---------------- manifest helpers ----------------
  private static async getExperimentIds(): Promise<string[]> {
    type DatasetManifest = { experiments: string[] };
    try {
      const { experiments } = await this.fetchJSON<DatasetManifest>('index.json');
      if (Array.isArray(experiments) && experiments.length) return experiments;
    } catch {}
    // Fallback: your dataset is a single section "disco_public"
    return ['disco_public'];
  }

  // ---------------- PUBLIC URL helpers (use in components if desired) ----------------
  static plotUrl(expId: string, file: string)  { return this.mediaUrl(expId, 'plots',  file); }
  static gifUrl(expId: string, file: string)   { return this.mediaUrl(expId, 'gifs',   file); }
  static videoUrl(expId: string, file: string) { return this.mediaUrl(expId, 'videos', file); }
  static glossaryUrl() { return this.mediaUrl('disco_public', 'Fly_Bowl_Glossary.txt'); }

  // ---------------- HIGH-LEVEL API ----------------
  static async loadExperimentData(): Promise<ExperimentData[]> {
    type SectionAssets = { plots?: string[]; gifs?: string[]; videos?: string[]; glossary?: string };

    const expIds = await this.getExperimentIds();
    const out: ExperimentData[] = [];

    // Optional: dataset-root metadata/stats (present in your tree)
    let rootMetadata: ExperimentMetadata | Record<string, unknown> = {};
    let rootBehaviorStats: BehaviorStatistic[] = [];
    try { rootMetadata = DataParser.parseXMLMetadata(await this.fetchTextFile('Metadata.xml')); } catch {}
    try { rootBehaviorStats = DataParser.parseBehaviorStats(await this.fetchTextFile('QuickStats.txt')); } catch {}

    for (const expId of expIds) {
      // Read assets for this section (we generated disco_public/assets.json)
      const assets = await this.fetchJSON<SectionAssets>(expId, 'assets.json').catch(() => ({} as SectionAssets));

      // Build media URLs (route-absolute locally, absolute HTTPS in S3 mode)
      const plots  = (assets.plots  ?? []).map((f) => this.plotUrl(expId, f));
      const gifs   = (assets.gifs   ?? []).map((f) => this.gifUrl(expId, f));
      const videos = (assets.videos ?? []).map((f) => this.videoUrl(expId, f));

      // Extract the actual fly line name from metadata
      const metadata = rootMetadata as ExperimentMetadata;
      const flyLineName = metadata?.session?.flies?.line || expId;
      
      const expDateTime = (rootMetadata as Record<string, string>)?.exp_datetime ?? '';
      
      // Generate proper experiment ID from metadata if available
      let experimentId = expId;
      if (metadata?.session?.flies?.line && metadata?.exp_datetime && metadata?.session?.apparatus?.rig) {
        experimentId = DataParser.generateExperimentId(metadata);
      }
      
      out.push({
        id: experimentId,
        flyLine: flyLineName, // use actual fly line from metadata
        date: DataParser.formatDate(expDateTime),
        metadata: rootMetadata as ExperimentMetadata,
        behaviorStats: rootBehaviorStats,
        plots,
        videos,
        gifs,
        dataPath: this.mediaUrl(expId), // base folder for the section
      } as ExperimentData);
    }

    return out;
  }

  static async loadFlyLines(): Promise<FlyLine[]> {
    const experiments = await this.loadExperimentData();
    const map = new Map<string, FlyLine>();
    for (const e of experiments) {
      if (!map.has(e.flyLine)) {
        // Create a proper description based on the fly line name
        const description = e.flyLine.includes('GAL4') || e.flyLine.includes('_') 
          ? `GAL4 driver line with behavioral experiments and analysis data`
          : `Behavioral experiment data and analysis for ${e.flyLine}`;
          
        map.set(e.flyLine, {
          name: e.flyLine,
          description: description,
          experiments: [],
          totalExperiments: 0,
          latestExperiment: e,
        });
      }
      map.get(e.flyLine)!.experiments.push(e);
    }
    
    // Update totalExperiments and latestExperiment
    for (const flyLine of map.values()) {
      flyLine.totalExperiments = flyLine.experiments.length;
      if (flyLine.experiments.length > 0) {
        flyLine.latestExperiment = flyLine.experiments[flyLine.experiments.length - 1];
      }
    }
    
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  static async loadGlossary(): Promise<string> {
    try {
      return await this.fetchTextFile('disco_public', 'Fly_Bowl_Glossary.txt');
    } catch (error) {
      console.error('Failed to load glossary:', error);
      return 'Glossary data not available.';
    }
  }
}
