import { describe, it, expect } from 'vitest';
import { evaluateExpression } from '../utils/calculator';

describe('evaluateExpression', () => {
  it('evaluates simple addition', () => {
    expect(evaluateExpression('120+45')).toBe(165);
  });

  it('evaluates multiplication', () => {
    expect(evaluateExpression('120+45*2')).toBe(210);
  });

  it('evaluates division', () => {
    expect(evaluateExpression('1000/4')).toBe(250);
  });

  it('evaluates subtraction', () => {
    expect(evaluateExpression('500-200')).toBe(300);
  });

  it('evaluates parentheses', () => {
    expect(evaluateExpression('(100+50)*2')).toBe(300);
  });

  it('evaluates percentage: 1000-10%', () => {
    expect(evaluateExpression('1000-10%')).toBe(900);
  });

  it('evaluates percentage: 500+20%', () => {
    expect(evaluateExpression('500+20%')).toBe(600);
  });

  it('handles decimals', () => {
    expect(evaluateExpression('10.5+20.3')).toBe(30.8);
  });

  it('returns null for empty input', () => {
    expect(evaluateExpression('')).toBeNull();
  });

  it('returns null for invalid input', () => {
    expect(evaluateExpression('abc')).toBeNull();
  });

  it('returns null for division by zero', () => {
    // Division by zero gives Infinity, which is not finite
    expect(evaluateExpression('10/0')).toBeNull();
  });

  it('handles single number', () => {
    expect(evaluateExpression('42')).toBe(42);
  });
});
