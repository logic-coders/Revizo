export interface McqUpgrade {
  options: [string, string, string, string];
  correctOptionIndex: 0 | 1 | 2 | 3;
  optionExplanations?: [string, string, string, string];
}
