export type Locale = 'ko' | 'en';
export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type TaskId =
  | 'work-at-height'
  | 'electrical'
  | 'excavation'
  | 'hot-work'
  | 'lifting'
  | 'confined-space';
export type Grade = 'stop' | 'fix' | 'caution' | 'go';

export interface Bilingual {
  ko: string;
  en: string;
}

export interface Marker {
  x: number;
  y: number;
}

export interface Hazard {
  id: string;
  severity: Severity;
  title: Bilingual;
  action: Bilingual;
  evidence?: Bilingual; // sample scenarios + bedrock results ("사진에서")
  check?: Bilingual; // task templates ("현장 확인")
  rule: Bilingual | null;
  marker?: Marker;
}

export interface ChecklistItem {
  id: string;
  text: Bilingual;
  hazardId?: string | null;
}

export interface Report {
  id: string; // e.g. `TBM-${short random}`
  source: 'sample' | 'template' | 'bedrock';
  engine: 'demo' | 'bedrock';
  createdAt: string; // ISO
  siteName: string; // user-entered site name, else scenario title (ko)
  taskId: TaskId;
  title: Bilingual;
  subtitle?: Bilingual;
  summary: Bilingual;
  image?: string; // '/samples/x.jpg' or uploaded data URL
  imageKind?: 'sample' | 'upload' | 'none';
  photoAlt?: Bilingual;
  hazards: Hazard[];
  tbm: Bilingual[];
  checklist: ChecklistItem[];
  checked: string[]; // checked checklist ids
  score: number;
  grade: Grade;
}

export interface SampleHazardData {
  id: string;
  severity: Severity;
  title: Bilingual;
  evidence: Bilingual;
  action: Bilingual;
  rule: Bilingual | null;
  marker: Marker;
}

export interface ScenarioData {
  id: string;
  task: TaskId;
  title: Bilingual;
  place: Bilingual;
  image: string;
  photoAlt: Bilingual;
  summary: Bilingual;
  hazards: SampleHazardData[];
  tbm: Bilingual[];
  checklist: ChecklistItem[];
}

export interface TemplateHazardData {
  id: string;
  severity: Severity;
  title: Bilingual;
  check: Bilingual;
  action: Bilingual;
  rule: Bilingual | null;
}

export interface TaskTemplateData {
  id: TaskId;
  label: Bilingual;
  note: Bilingual;
  hazards: TemplateHazardData[];
  tbm: Bilingual[];
  checklist: ChecklistItem[];
}
