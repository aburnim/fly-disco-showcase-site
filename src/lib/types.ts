export interface ExperimentMetadata {
  assay: string;
  exp_datetime: string;
  experimenter: string;
  lab: string;
  protocol: string;
  screen_type: string;
  screen_reason: string;
  data_capture_version: string;
  led_protocol: string;
  session: {
    apparatus: {
      apparatus_id: string;
      room: string;
      rig: string;
      plate: string;
      top_plate: string;
      visual_surround: string;
      bowl: string;
      camera: string;
      computer: string;
      harddrive: string;
    };
    flies: {
      line: string;
      effector: string;
      gender: string;
      cross_date: string;
      flip_date: string;
      hours_starved: string;
      cross_barcode: string;
      flip_used: string;
      wish_list: string;
      robot_stock_copy: string;
      num_flies: string;
      rearing: {
        rearing_protocol: string;
        rearing_incubator: string;
      };
      handling: {
        handling_protocol: string;
        handler_cross: string;
        handler_sorting: string;
        hours_sorted: string;
        handler_starvation: string;
        seconds_shiftflytemp: string;
        seconds_fliesloaded: string;
        num_flies_dead: string;
        num_flies_damaged: string;
      };
    };
  };
  environment: {
    temperature: string;
    humidity: string;
  };
  notes_behavioral: string;
  notes_technical: string;
  notes_keyword: string;
  flag_review: string;
  flag_redo: string;
  flag_aborted: string;
  flag_legacy: string;
}

export interface BehaviorStatistic {
  name: string;
  value: number;
  description?: string;
}

export interface ExperimentData {
  id: string;
  flyLine: string;
  date: string;
  metadata: ExperimentMetadata;
  behaviorStats: BehaviorStatistic[];
  plots: string[];
  videos: string[];
  gifs: string[];
  dataPath: string;
}

export interface FlyLine {
  name: string;
  experiments: ExperimentData[];
  totalExperiments: number;
  latestExperiment?: ExperimentData;
  description?: string;
}

export interface PlotData {
  filename: string;
  path: string;
  type: 'histogram' | 'stats' | 'stimulus' | 'perfly';
  metric: string;
  category: string;
}

export interface VideoData {
  filename: string;
  path: string;
  type: 'ctrax_results' | 'apt_results';
  description: string;
}

export interface GifData {
  filename: string;
  path: string;
  activationPeriod: number;
  flyId: number;
}

export interface PerFrameFeature {
  name: string;
  description: string;
  category: 'position' | 'orientation' | 'shape' | 'velocity' | 'social' | 'wing' | 'wall';
}