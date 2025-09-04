import { ExperimentData, FlyLine } from './types';
import { DataParser } from './data-parser';

export class DataLoader {
  private static basePath = '/data/disco_data';

  private static getBaseUrl(): string {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return 'http://localhost:3000';
  }

  private static getFullUrl(path: string): string {
    return `${this.getBaseUrl()}${path}`;
  }

  static async loadExperimentData(): Promise<ExperimentData[]> {
    const experiments: ExperimentData[] = [];
    
    try {
      // For now, we'll create a single experiment from the sample data
      const experiment = await this.loadSingleExperiment();
      if (experiment) {
        experiments.push(experiment);
      }
      
      return experiments;
    } catch (error) {
      console.error('Error loading experiment data:', error);
      return [];
    }
  }

  private static async loadSingleExperiment(): Promise<ExperimentData | null> {
    try {
      // Load metadata
      const metadataResponse = await fetch(this.getFullUrl(`${this.basePath}/Metadata.xml`));
      if (!metadataResponse.ok) {
        throw new Error('Failed to load metadata');
      }
      const metadataXml = await metadataResponse.text();
      const metadata = DataParser.parseXMLMetadata(metadataXml);

      // Load QuickStats for behavior statistics
      const statsResponse = await fetch(this.getFullUrl(`${this.basePath}/QuickStats.txt`));
      const statsText = statsResponse.ok ? await statsResponse.text() : '';
      const behaviorStats = DataParser.parseBehaviorStats(statsText);

      // Get media files
      const plots = await this.getPlotFiles();
      const videos = await this.getVideoFiles();
      const gifs = await this.getGifFiles();

      const experimentId = DataParser.generateExperimentId(metadata);
      const flyLine = metadata.session.flies.line;
      const date = DataParser.formatDate(metadata.exp_datetime);

      return {
        id: experimentId,
        flyLine,
        date,
        metadata,
        behaviorStats,
        plots,
        videos,
        gifs,
        dataPath: this.basePath
      };
    } catch (error) {
      console.error('Error loading single experiment:', error);
      return null;
    }
  }

  private static async getPlotFiles(): Promise<string[]> {
    // Since we can't dynamically read directory contents in the browser,
    // we'll return the known plot files from our sample data
    return [
      'hist_dnose2ell_nearwall.png',
      'hist_velmag.png',
      'stats_perc_walk.png',
      'stats_perfly_perc_walk.png',
      'stats_perfly_velmag.png',
      'stats_perfly_velmag_female.png',
      'stats_velmag.png',
      'stats_velmag_female.png',
      'stimulus_medium_absdtheta.png'
    ].map(filename => `${this.basePath}/disco_public/plots/${filename}`);
  }

  private static async getVideoFiles(): Promise<string[]> {
    return [
      'ctrax_results_movie_VNC2_EXT_VGLUT-GAL4_RigB_20230705T111622.mp4',
      'apt_results_movie_VNC2_EXT_VGLUT-GAL4_RigB_20230705T111622.mp4'
    ].map(filename => `${this.basePath}/disco_public/videos/${filename}`);
  }

  private static async getGifFiles(): Promise<string[]> {
    // Sample of known GIF files
    return [
      'activation_period01_fly05.gif',
      'activation_period01_fly07.gif',
      'activation_period01_fly08.gif',
      'activation_period10_fly05.gif',
      'activation_period10_fly07.gif',
      'activation_period10_fly08.gif',
      'activation_period11_fly05.gif',
      'activation_period11_fly07.gif',
      'activation_period11_fly08.gif'
    ].map(filename => `${this.basePath}/disco_public/gifs/${filename}`);
  }

  static async loadFlyLines(): Promise<FlyLine[]> {
    const experiments = await this.loadExperimentData();
    return DataParser.groupExperimentsByFlyLine(experiments);
  }

  static async loadGlossary(): Promise<string> {
    try {
      const response = await fetch(this.getFullUrl(`${this.basePath}/disco_public/Fly_Bowl_Glossary.txt`));
      if (!response.ok) {
        throw new Error('Failed to load glossary');
      }
      return await response.text();
    } catch (error) {
      console.error('Error loading glossary:', error);
      return '';
    }
  }

  static getPlotUrl(filename: string): string {
    return `${this.basePath}/disco_public/plots/${filename}`;
  }

  static getVideoUrl(filename: string): string {
    return `${this.basePath}/disco_public/videos/${filename}`;
  }

  static getGifUrl(filename: string): string {
    return `${this.basePath}/disco_public/gifs/${filename}`;
  }
}