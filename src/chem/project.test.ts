import { describe, expect, it } from 'vitest';
import { generateIrAndRamanSpectra, SYMMETRY_MOLECULES } from './irRamanSymmetry';

describe('IR & Raman Symmetry Selection Rules', () => {
  it('enforces Mutual Exclusion on centrosymmetric molecules', () => {
    for (const id of ['co2', 'c2h4', 'c6h6', 'sf6'] as const) {
      const mol = SYMMETRY_MOLECULES[id];
      expect(mol.modes.filter((m) => m.irActive && m.ramanActive).length).toBe(0);
    }
    const spec = generateIrAndRamanSpectra('co2');
    expect(spec.irSpectrum.some((v) => v > 0.5)).toBe(true);
  });
});
