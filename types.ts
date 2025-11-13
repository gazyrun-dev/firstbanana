
export enum GenerationMode {
  Vector = 'vector',
  Matrix = 'matrix'
}

export interface UploadedImage {
  id: number;
  file: File;
  base64Data: string;
  previewUrl: string;
}

export interface Prompt {
  id: number;
  title: string;
  text: string;
}

export type OutputStatus = 'pending' | 'generating' | 'complete' | 'error';

export interface Output {
  id: number;
  sourceImageId: number;
  promptId: number | null;
  imageUrl: string | null;
  status: OutputStatus;
  error: string | null;
}
