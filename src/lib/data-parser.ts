import { ExperimentData, ExperimentMetadata, BehaviorStatistic, FlyLine } from './types';
import { XMLParser } from 'fast-xml-parser';

export class DataParser {
  static parseXMLMetadata(xmlContent: string): ExperimentMetadata {
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: ""
    });
    
    const parsed = parser.parse(xmlContent);
    const exp = parsed.experiment;
    
    return {
      assay: exp.assay,
      exp_datetime: exp.exp_datetime,
      experimenter: exp.experimenter,
      lab: exp.lab,
      protocol: exp.protocol,
      screen_type: exp.screen_type,
      screen_reason: exp.screen_reason,
      data_capture_version: exp.data_capture_version,
      led_protocol: exp.led_protocol,
      session: {
        apparatus: exp.session.apparatus,
        flies: {
          ...exp.session.flies,
          rearing: exp.session.flies.rearing,
          handling: exp.session.flies.handling
        }
      },
      environment: exp.environment,
      notes_behavioral: exp.notes_behavioral,
      notes_technical: exp.notes_technical,
      notes_keyword: exp.notes_keyword,
      flag_review: exp.flag_review,
      flag_redo: exp.flag_redo,
      flag_aborted: exp.flag_aborted,
      flag_legacy: exp.flag_legacy
    };
  }

  static parseBehaviorStats(statsContent: string): BehaviorStatistic[] {
    const lines = statsContent.split('\n');
    const stats: BehaviorStatistic[] = [];
    
    for (const line of lines) {
      if (line.trim() && !line.startsWith('#')) {
        const parts = line.split('\t');
        if (parts.length >= 2) {
          const name = parts[0].trim();
          const value = parseFloat(parts[1]);
          
          if (!isNaN(value)) {
            stats.push({ name, value });
          }
        }
      }
    }
    
    return stats;
  }

  static extractPlotInfo(filename: string) {
    const name = filename.replace('.png', '');
    const parts = name.split('_');
    
    let type: 'histogram' | 'stats' | 'stimulus' | 'perfly' = 'stats';
    let metric = name;
    let category = 'general';
    
    if (name.startsWith('hist_')) {
      type = 'histogram';
      metric = name.substring(5);
    } else if (name.startsWith('stats_perfly_')) {
      type = 'perfly';
      metric = name.substring(13);
    } else if (name.startsWith('stats_')) {
      type = 'stats';
      metric = name.substring(6);
    } else if (name.startsWith('stimulus_')) {
      type = 'stimulus';
      metric = name.substring(9);
    }
    
    // Categorize metrics
    if (metric.includes('walk') || metric.includes('move') || metric.includes('vel')) {
      category = 'locomotion';
    } else if (metric.includes('wing')) {
      category = 'wing';
    } else if (metric.includes('chase') || metric.includes('touch') || metric.includes('near')) {
      category = 'social';
    } else if (metric.includes('wall')) {
      category = 'spatial';
    }
    
    return { type, metric, category };
  }

  static extractGifInfo(filename: string) {
    const match = filename.match(/activation_period(\d+)_fly(\d+)\.gif/);
    return {
      activationPeriod: match ? parseInt(match[1]) : 0,
      flyId: match ? parseInt(match[2]) : 0
    };
  }

  static extractVideoInfo(filename: string) {
    if (filename.includes('ctrax_results')) {
      return {
        type: 'ctrax_results' as const,
        description: 'Ctrax tracking results video showing fly trajectories and behavior detection'
      };
    } else if (filename.includes('apt_results')) {
      return {
        type: 'apt_results' as const,
        description: 'APT pose estimation results showing detailed fly posture tracking'
      };
    }
    
    return {
      type: 'ctrax_results' as const,
      description: 'Behavioral tracking results video'
    };
  }

  static generateExperimentId(metadata: ExperimentMetadata): string {
    const flyLine = metadata.session.flies.line;
    const datetime = metadata.exp_datetime;
    const rig = metadata.session.apparatus.rig;
    
    return `${flyLine}_${rig}_${datetime}`;
  }

  static formatDate(datetime: string): string {
    // Format: 20230705T111622 -> July 5, 2023
    if (datetime.length >= 8) {
      const year = datetime.substring(0, 4);
      const month = datetime.substring(4, 6);
      const day = datetime.substring(6, 8);
      
      const date = new Date(`${year}-${month}-${day}`);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    
    return datetime;
  }

  static groupExperimentsByFlyLine(experiments: ExperimentData[]): FlyLine[] {
    const flyLineMap = new Map<string, ExperimentData[]>();
    
    for (const experiment of experiments) {
      const flyLineName = experiment.flyLine;
      if (!flyLineMap.has(flyLineName)) {
        flyLineMap.set(flyLineName, []);
      }
      flyLineMap.get(flyLineName)!.push(experiment);
    }
    
    const flyLines: FlyLine[] = [];
    
    for (const [name, experiments] of flyLineMap.entries()) {
      // Sort experiments by date (most recent first)
      const sortedExperiments = experiments.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      
      flyLines.push({
        name,
        experiments: sortedExperiments,
        totalExperiments: experiments.length,
        latestExperiment: sortedExperiments[0],
        description: this.getFlyLineDescription(name)
      });
    }
    
    return flyLines.sort((a, b) => a.name.localeCompare(b.name));
  }
  
  private static getFlyLineDescription(flyLine: string): string {
    const descriptions: Record<string, string> = {
      'EXT_VGLUT-GAL4': 'Vesicular glutamate transporter GAL4 line - targets glutamatergic neurons involved in excitatory neurotransmission',
      // Add more fly line descriptions as needed
    };
    
    return descriptions[flyLine] || `Split-GAL4 driver line: ${flyLine}`;
  }
}