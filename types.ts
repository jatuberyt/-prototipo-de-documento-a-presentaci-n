export interface SlideData {
  title: string;
  content: string[];
  speakerNotes?: string;
  visualType?: 'bar_chart' | 'pie_chart' | 'stat_grid' | 'timeline';
  visualData?: any; // Flexible type to handle the different structures
}

export enum AppTab {
  PRESENTER = 'PRESENTER',
  VEO = 'VEO',
  IMAGEN = 'IMAGEN'
}

export interface GeneratedVideo {
  uri: string;
  mimeType: string;
}

export type AspectRatio = '16:9' | '9:16';
export type ImageSize = '1K' | '2K' | '4K';

export interface AlertState {
  type: 'success' | 'error' | 'info';
  message: string;
}