export enum AppStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface GeneratedImage {
  original: string; // Base64
  processed: string | null; // Base64
  prompt: string;
}

export interface ProcessingOptions {
  style: 'corporate' | 'startup' | 'executive';
  customInstructions?: string;
}
