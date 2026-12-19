export type ChapterId =
  | 'genesis-block'
  | 'manipulation-history'
  | 'open-source-forks'
  | 'blocksize-war-2017'
  | 'fifty-one-attacks'
  | 'security-patching'
  | 'taproot-schnorr';

export type DiagramKind =
  | 'genesis'
  | 'manipulation'
  | 'forks'
  | 'blocksize'
  | 'fifty-one'
  | 'patching'
  | 'taproot';

export interface CheckCallout {
  id: string;
  prompt: string;
  hint: string;
  answer: string;
}

export interface ComparisonRow {
  dimension: string;
  leftValue: string;
  rightValue: string;
}

export interface ComparisonTableData {
  title: string;
  leftHeader: string;
  rightHeader: string;
  rows: ComparisonRow[];
}

export interface PseudocodeSnippet {
  title: string;
  languageLabel: string;
  code: string;
  caption: string;
}

export interface PrimarySourceRef {
  identifier: string;
  title: string;
  scope: string;
}

export interface LessonSection {
  id: string;
  heading: string;
  paragraphs: string[];
  highlightLabel?: string;
  highlightText?: string;
  codeSnippet?: PseudocodeSnippet;
}

export interface LessonChapter {
  id: ChapterId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  readTimeMinutes: number;
  summary: string;
  keyTakeaways: string[];
  diagram: {
    kind: DiagramKind;
    title: string;
    caption: string;
  };
  comparisonTable?: ComparisonTableData;
  hasGenesisInspector?: boolean;
  hasInteractiveReorgCalc?: boolean;
  sections: LessonSection[];
  primarySources: PrimarySourceRef[];
  checkCallouts: CheckCallout[];
}

export interface QuizQuestion {
  id: string;
  chapterId: ChapterId;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export type RuleClassification = 'consensus' | 'policy';

export interface ClassifierEdgeCase {
  id: string;
  scenario: string;
  detail: string;
  classification: RuleClassification;
  reference: string;
  explanation: string;
}

export interface CourseProgressState {
  completedChapters: ChapterId[];
  lastChapterId: ChapterId;
  quizAnswers: Record<string, number>;
  askPanelEnabled: boolean;
}
