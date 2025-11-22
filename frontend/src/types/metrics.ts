export interface Metrics {
  word_count: number;
  sentence_count: number;
  filler_count: number;
  filler_words: string[];
  duration_sec: number;
  wpm: number;
  clarity: number;
  confidence: number;
  structure: number;
}