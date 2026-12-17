export type SectionId = 'hero' | 'experience' | 'projects' | 'contact';

export interface ScrollStageState {
  /** Normalized full-page scroll progress [0..1] */
  progress: number;
  /** Smoothed scroll velocity for subtle particle inertia */
  velocity: number;
  /** Portrait exit transition [0..1] across 16%..38% scroll */
  portraitFade: number;
  /** Bokeh -> distributed node-and-edge network morph [0..1] across 18%..38% scroll */
  networkMorph: number;
  /** Network -> calm contact orbital halo morph [0..1] across 78%..91% scroll */
  haloMorph: number;
  /** Neural network glow / density / opacity ramp [0..1] from Experience through Projects */
  networkIntensity: number;
  /** Currently active section for top navigation indicator */
  activeSection: SectionId;
}

export interface SkillDomain {
  id: string;
  title: string;
  accent: 'teal' | 'amber';
  summary: string;
  skills: string[];
}

export interface TimelineEntry {
  id: string;
  kind: 'work' | 'education';
  role: string;
  organization: string;
  organizationUrl?: string;
  location: string;
  period: string;
  badge?: string;
  highlights: string[];
  stack: string[];
  repoUrl?: string;
  repoLabel?: string;
}

export interface ProjectEntry {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  featured?: boolean;
  description: string;
  architectureFlow: string[];
  highlights: string[];
  stack: string[];
  githubUrl: string;
}

export interface RecognitionData {
  award: {
    title: string;
    organization: string;
    detail: string;
  };
  publication: {
    title: string;
    meta: string;
  };
  certifications: string[];
  languages: string[];
}
