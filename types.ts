export type Operator = '+' | '-' | '×' | '÷';

export interface CalculatorState {
  displayValue: string;
  firstOperand: number | null;
  operator: Operator | null;
  waitingForSecondOperand: boolean;
}

export enum ButtonType {
  Number = 'number',
  Operator = 'operator',
  Function = 'function', // Equals, Clear
}