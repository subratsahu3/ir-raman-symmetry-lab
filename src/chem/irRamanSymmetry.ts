import { linspace, lorentzian } from './mathUtils';

export type SymmetryMoleculeId = 'co2' | 'n2o' | 'h2o' | 'nh3' | 'ch4' | 'c2h4' | 'c6h6' | 'sf6';

export interface SymmetryMode {
  label: string;
  irrep: string;
  frequencyCm1: number;
  description: string;
  irActive: boolean;
  irIntensity: number; // 0..100
  ramanActive: boolean;
  ramanIntensity: number; // 0..100
  depolarizationRatio: string; // e.g. '0.12 (Polarized)' or '0.75 (Depolarized)' or 'Silent'
}

export interface CharacterTableData {
  ops: string[];
  rows: { irrep: string; chars: (number | string)[]; linearBasis: string; quadraticBasis: string }[];
}

export interface SymmetryMoleculeSpec {
  id: SymmetryMoleculeId;
  name: string;
  formula: string;
  pointGroup: string;
  hasInversionCenter: boolean;
  mutualExclusionApplies: boolean;
  gammaVib: string;
  summary: string;
  characterTable: CharacterTableData;
  modes: SymmetryMode[];
}

export const SYMMETRY_MOLECULES: Record<SymmetryMoleculeId, SymmetryMoleculeSpec> = {
  co2: {
    id: 'co2',
    name: 'Carbon Dioxide',
    formula: 'CO2',
    pointGroup: 'D∞h',
    hasInversionCenter: true,
    mutualExclusionApplies: true,
    gammaVib: 'Σg+ + Πu (2×) + Σu+',
    summary:
      'Centrosymmetric linear molecule (3N - 5 = 4 modes). Strict Mutual Exclusion holds: symmetric stretch (Σg+, 1388 cm^-1) is Raman-only, while bending (Πu, 667 cm^-1) and antisymmetric stretch (Σu+, 2349 cm^-1) are IR-only.',
    characterTable: {
      ops: ['E', '2C∞^φ', '∞σv', 'i', '2S∞^φ', '∞C2'],
      rows: [
        { irrep: 'Σg+', chars: [1, 1, 1, 1, 1, 1], linearBasis: '—', quadraticBasis: 'x²+y², z² (Raman)' },
        { irrep: 'Σu+', chars: [1, 1, 1, -1, -1, -1], linearBasis: 'z (IR)', quadraticBasis: '—' },
        { irrep: 'Πg', chars: [2, '2cosφ', 0, 2, '-2cosφ', 0], linearBasis: 'Rx, Ry', quadraticBasis: 'xz, yz (Raman)' },
        { irrep: 'Πu', chars: [2, '2cosφ', 0, -2, '2cosφ', 0], linearBasis: 'x, y (IR)', quadraticBasis: '—' },
      ],
    },
    modes: [
      {
        label: 'ν2 (O=C=O bend)',
        irrep: 'Πu',
        frequencyCm1: 667,
        description: 'Doubly degenerate bending perpendicular to molecular axis',
        irActive: true,
        irIntensity: 68,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
      {
        label: 'ν1 (Sym C=O stretch)',
        irrep: 'Σg+',
        frequencyCm1: 1388,
        description: 'Symmetric breathing stretch (Fermi resonance with 2ν2 at 1285 cm^-1)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 95,
        depolarizationRatio: '0.08 (Polarized)',
      },
      {
        label: 'ν3 (Asym C=O stretch)',
        irrep: 'Σu+',
        frequencyCm1: 2349,
        description: 'Antisymmetric stretch along C-O axis',
        irActive: true,
        irIntensity: 100,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
    ],
  },
  n2o: {
    id: 'n2o',
    name: 'Nitrous Oxide',
    formula: 'N2O (N-N-O)',
    pointGroup: 'C∞v',
    hasInversionCenter: false,
    mutualExclusionApplies: false,
    gammaVib: '2Σ+ + Π',
    summary:
      'Non-centrosymmetric linear isomer of CO2. Because there is no inversion center (i), Mutual Exclusion does NOT apply — all 3 fundamental frequencies are simultaneously IR- and Raman-active!',
    characterTable: {
      ops: ['E', '2C∞^φ', '∞σv'],
      rows: [
        { irrep: 'Σ+', chars: [1, 1, 1], linearBasis: 'z (IR)', quadraticBasis: 'x²+y², z² (Raman)' },
        { irrep: 'Σ-', chars: [1, 1, -1], linearBasis: 'Rz', quadraticBasis: '—' },
        { irrep: 'Π', chars: [2, '2cosφ', 0], linearBasis: 'x, y (IR)', quadraticBasis: 'xz, yz (Raman)' },
      ],
    },
    modes: [
      {
        label: 'ν2 (N-N-O bend)',
        irrep: 'Π',
        frequencyCm1: 589,
        description: 'Doubly degenerate linear bend',
        irActive: true,
        irIntensity: 42,
        ramanActive: true,
        ramanIntensity: 18,
        depolarizationRatio: '0.75 (Depolarized)',
      },
      {
        label: 'ν1 (Sym N-O/N-N stretch)',
        irrep: 'Σ+',
        frequencyCm1: 1285,
        description: 'Pseudo-symmetric stretch',
        irActive: true,
        irIntensity: 78,
        ramanActive: true,
        ramanIntensity: 92,
        depolarizationRatio: '0.14 (Polarized)',
      },
      {
        label: 'ν3 (Asym N≡N stretch)',
        irrep: 'Σ+',
        frequencyCm1: 2224,
        description: 'Asymmetric N-N-O stretch',
        irActive: true,
        irIntensity: 96,
        ramanActive: true,
        ramanIntensity: 48,
        depolarizationRatio: '0.22 (Polarized)',
      },
    ],
  },
  h2o: {
    id: 'h2o',
    name: 'Water',
    formula: 'H2O',
    pointGroup: 'C2v',
    hasInversionCenter: false,
    mutualExclusionApplies: false,
    gammaVib: '2A1 + B2',
    summary:
      'Non-centrosymmetric bent triatomic (3N - 6 = 3 modes). Every irreducible representation (A1, B2) spans both linear (z, y) and quadratic functions, making all 3 modes active in both IR and Raman.',
    characterTable: {
      ops: ['E', 'C2', 'σv(xz)', 'σv\'(yz)'],
      rows: [
        { irrep: 'A1', chars: [1, 1, 1, 1], linearBasis: 'z (IR)', quadraticBasis: 'x², y², z² (Raman)' },
        { irrep: 'A2', chars: [1, 1, -1, -1], linearBasis: 'Rz', quadraticBasis: 'xy (Raman)' },
        { irrep: 'B1', chars: [1, -1, 1, -1], linearBasis: 'x (IR)', quadraticBasis: 'xz (Raman)' },
        { irrep: 'B2', chars: [1, -1, -1, 1], linearBasis: 'y (IR)', quadraticBasis: 'yz (Raman)' },
      ],
    },
    modes: [
      {
        label: 'ν2 (H-O-H scissor)',
        irrep: 'A1',
        frequencyCm1: 1595,
        description: 'Symmetric H-O-H bending mode',
        irActive: true,
        irIntensity: 84,
        ramanActive: true,
        ramanIntensity: 14,
        depolarizationRatio: '0.35 (Polarized)',
      },
      {
        label: 'ν1 (Sym O-H stretch)',
        irrep: 'A1',
        frequencyCm1: 3657,
        description: 'Symmetric O-H stretch (strong in Raman)',
        irActive: true,
        irIntensity: 32,
        ramanActive: true,
        ramanIntensity: 96,
        depolarizationRatio: '0.06 (Polarized)',
      },
      {
        label: 'ν3 (Asym O-H stretch)',
        irrep: 'B2',
        frequencyCm1: 3756,
        description: 'Antisymmetric O-H stretch (strong in IR)',
        irActive: true,
        irIntensity: 76,
        ramanActive: true,
        ramanIntensity: 26,
        depolarizationRatio: '0.75 (Depolarized)',
      },
    ],
  },
  nh3: {
    id: 'nh3',
    name: 'Ammonia',
    formula: 'NH3',
    pointGroup: 'C3v',
    hasInversionCenter: false,
    mutualExclusionApplies: false,
    gammaVib: '2A1 + 2E',
    summary:
      'Trigonal pyramidal C3v (3N - 6 = 6 modes -> 4 distinct bands due to E degeneracy). Both A1 and E are simultaneously IR- and Raman-active.',
    characterTable: {
      ops: ['E', '2C3', '3σv'],
      rows: [
        { irrep: 'A1', chars: [1, 1, 1], linearBasis: 'z (IR)', quadraticBasis: 'x²+y², z² (Raman)' },
        { irrep: 'A2', chars: [1, 1, -1], linearBasis: 'Rz', quadraticBasis: '—' },
        { irrep: 'E', chars: [2, -1, 0], linearBasis: 'x, y (IR)', quadraticBasis: '(x²-y², xy), (xz, yz) (Raman)' },
      ],
    },
    modes: [
      {
        label: 'ν2 (Umbrella bend)',
        irrep: 'A1',
        frequencyCm1: 950,
        description: 'Symmetric pyramidal inversion',
        irActive: true,
        irIntensity: 98,
        ramanActive: true,
        ramanIntensity: 22,
        depolarizationRatio: '0.28 (Polarized)',
      },
      {
        label: 'ν4 (Asym bend)',
        irrep: 'E',
        frequencyCm1: 1627,
        description: 'Doubly degenerate H-N-H bend',
        irActive: true,
        irIntensity: 45,
        ramanActive: true,
        ramanIntensity: 25,
        depolarizationRatio: '0.75 (Depolarized)',
      },
      {
        label: 'ν1 (Sym N-H stretch)',
        irrep: 'A1',
        frequencyCm1: 3337,
        description: 'Totally symmetric N-H stretch',
        irActive: true,
        irIntensity: 34,
        ramanActive: true,
        ramanIntensity: 95,
        depolarizationRatio: '0.05 (Polarized)',
      },
      {
        label: 'ν3 (Asym N-H stretch)',
        irrep: 'E',
        frequencyCm1: 3444,
        description: 'Doubly degenerate N-H stretch',
        irActive: true,
        irIntensity: 48,
        ramanActive: true,
        ramanIntensity: 38,
        depolarizationRatio: '0.75 (Depolarized)',
      },
    ],
  },
  ch4: {
    id: 'ch4',
    name: 'Methane',
    formula: 'CH4',
    pointGroup: 'Td',
    hasInversionCenter: false,
    mutualExclusionApplies: false,
    gammaVib: 'A1 + E + 2T2',
    summary:
      'Tetrahedral Td (9 modes -> 4 fundamentals). Only T2 modes are IR-active (x, y, z transform as T2), while A1, E, and T2 are all Raman-active!',
    characterTable: {
      ops: ['E', '8C3', '3C2', '6S4', '6σd'],
      rows: [
        { irrep: 'A1', chars: [1, 1, 1, 1, 1], linearBasis: '—', quadraticBasis: 'x²+y²+z² (Raman)' },
        { irrep: 'E', chars: [2, -1, 2, 0, 0], linearBasis: '—', quadraticBasis: '2z²-x²-y², x²-y² (Raman)' },
        { irrep: 'T1', chars: [3, 0, -1, 1, -1], linearBasis: 'Rx, Ry, Rz', quadraticBasis: '—' },
        { irrep: 'T2', chars: [3, 0, -1, -1, 1], linearBasis: 'x, y, z (IR)', quadraticBasis: 'xy, xz, yz (Raman)' },
      ],
    },
    modes: [
      {
        label: 'ν4 (T2 bend)',
        irrep: 'T2',
        frequencyCm1: 1306,
        description: 'Triply degenerate H-C-H bend (IR + Raman)',
        irActive: true,
        irIntensity: 66,
        ramanActive: true,
        ramanIntensity: 20,
        depolarizationRatio: '0.75 (Depolarized)',
      },
      {
        label: 'ν2 (E twist)',
        irrep: 'E',
        frequencyCm1: 1534,
        description: 'Doubly degenerate deformation (Raman-only)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 32,
        depolarizationRatio: '0.75 (Depolarized)',
      },
      {
        label: 'ν1 (A1 breathing)',
        irrep: 'A1',
        frequencyCm1: 2917,
        description: 'Totally symmetric C-H stretch (Strong polarized Raman, IR-forbidden)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 100,
        depolarizationRatio: '0.00 (Polarized)',
      },
      {
        label: 'ν3 (T2 C-H stretch)',
        irrep: 'T2',
        frequencyCm1: 3019,
        description: 'Triply degenerate C-H stretch (IR + Raman)',
        irActive: true,
        irIntensity: 92,
        ramanActive: true,
        ramanIntensity: 48,
        depolarizationRatio: '0.75 (Depolarized)',
      },
    ],
  },
  c2h4: {
    id: 'c2h4',
    name: 'Ethylene',
    formula: 'C2H4',
    pointGroup: 'D2h',
    hasInversionCenter: true,
    mutualExclusionApplies: true,
    gammaVib: '3Ag + B1g + 2B2g + B3g + Au + 2B1u + 2B2u + 2B3u',
    summary:
      'Centrosymmetric planar alkene (12 modes). Gerade (g) modes such as the C=C stretch (Ag, 1623 cm^-1) are Raman-active & IR-silent; Ungerade (u) modes are IR-active & Raman-silent; Au (1023 cm^-1) is silent in both!',
    characterTable: {
      ops: ['E', 'C2(z)', 'C2(y)', 'C2(x)', 'i', 'σ(xy)', 'σ(xz)', 'σ(yz)'],
      rows: [
        { irrep: 'Ag', chars: [1, 1, 1, 1, 1, 1, 1, 1], linearBasis: '—', quadraticBasis: 'x², y², z² (Raman)' },
        { irrep: 'Au', chars: [1, 1, 1, 1, -1, -1, -1, -1], linearBasis: '— (Silent)', quadraticBasis: '— (Silent)' },
        { irrep: 'B1u', chars: [1, 1, -1, -1, -1, -1, 1, 1], linearBasis: 'z (IR)', quadraticBasis: '—' },
        { irrep: 'B2u', chars: [1, -1, 1, -1, -1, 1, -1, 1], linearBasis: 'y (IR)', quadraticBasis: '—' },
        { irrep: 'B3u', chars: [1, -1, -1, 1, -1, 1, 1, -1], linearBasis: 'x (IR)', quadraticBasis: '—' },
      ],
    },
    modes: [
      {
        label: 'ν7 (CH2 oop wag)',
        irrep: 'B1u',
        frequencyCm1: 949,
        description: 'Out-of-plane CH2 wagging (IR-only)',
        irActive: true,
        irIntensity: 96,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
      {
        label: 'ν4 (CH2 twist)',
        irrep: 'Au',
        frequencyCm1: 1023,
        description: 'Torsional twist (Both IR & Raman Silent!)',
        irActive: false,
        irIntensity: 0,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Silent in Both',
      },
      {
        label: 'ν3 (Sym CH2 scissor)',
        irrep: 'Ag',
        frequencyCm1: 1342,
        description: 'In-phase CH2 scissoring (Raman-only)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 68,
        depolarizationRatio: '0.18 (Polarized)',
      },
      {
        label: 'ν12 (Asym CH2 scissor)',
        irrep: 'B2u',
        frequencyCm1: 1444,
        description: 'Out-of-phase CH2 scissoring (IR-only)',
        irActive: true,
        irIntensity: 48,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
      {
        label: 'ν2 (C=C stretch)',
        irrep: 'Ag',
        frequencyCm1: 1623,
        description: 'Symmetric C=C double-bond stretch (Strong Raman, IR-forbidden)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 95,
        depolarizationRatio: '0.12 (Polarized)',
      },
      {
        label: 'ν1 (Sym C-H stretch)',
        irrep: 'Ag',
        frequencyCm1: 3026,
        description: 'Totally symmetric C-H stretch (Raman-only)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 100,
        depolarizationRatio: '0.09 (Polarized)',
      },
      {
        label: 'ν9 (Asym C-H stretch)',
        irrep: 'B2u',
        frequencyCm1: 3106,
        description: 'Antisymmetric C-H stretch (IR-only)',
        irActive: true,
        irIntensity: 62,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
    ],
  },
  c6h6: {
    id: 'c6h6',
    name: 'Benzene',
    formula: 'C6H6',
    pointGroup: 'D6h',
    hasInversionCenter: true,
    mutualExclusionApplies: true,
    gammaVib: '2A1g + A2g + 2B2g + E1g + 4E2g + A2u + 2B1u + 2B2u + 3E1u + 2E2u',
    summary:
      'High-symmetry D6h aromatic ring (30 modes). Only 4 IR bands (A2u + 3E1u) and 7 Raman bands (2A1g + E1g + 4E2g) exist — zero overlap due to Mutual Exclusion! Ring breathing (A1g, 992 cm^-1) is the hallmark Raman peak.',
    characterTable: {
      ops: ['E', '2C6', '2C3', 'C2', 'i', 'σh'],
      rows: [
        { irrep: 'A1g', chars: [1, 1, 1, 1, 1, 1], linearBasis: '—', quadraticBasis: 'x²+y², z² (Raman)' },
        { irrep: 'E1g', chars: [2, 1, -1, -2, 2, -2], linearBasis: 'Rx, Ry', quadraticBasis: 'xz, yz (Raman)' },
        { irrep: 'E2g', chars: [2, -1, -1, 2, 2, 2], linearBasis: '—', quadraticBasis: 'x²-y², xy (Raman)' },
        { irrep: 'A2u', chars: [1, 1, 1, 1, -1, -1], linearBasis: 'z (IR)', quadraticBasis: '—' },
        { irrep: 'E1u', chars: [2, 1, -1, -2, -2, 2], linearBasis: 'x, y (IR)', quadraticBasis: '—' },
      ],
    },
    modes: [
      {
        label: 'ν11 (C-H oop umbrella)',
        irrep: 'A2u',
        frequencyCm1: 673,
        description: 'All 6 H atoms moving in-phase perpendicular to ring (Strongest IR)',
        irActive: true,
        irIntensity: 100,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
      {
        label: 'ν1 (Ring breathing)',
        irrep: 'A1g',
        frequencyCm1: 992,
        description: 'Totally symmetric C-C ring expansion/contraction (Strongest Raman)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 100,
        depolarizationRatio: '0.02 (Polarized)',
      },
      {
        label: 'ν18 (C-H in-plane bend)',
        irrep: 'E1u',
        frequencyCm1: 1038,
        description: 'In-plane C-H deformation (IR-only)',
        irActive: true,
        irIntensity: 42,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
      {
        label: 'ν19 (Ring C=C stretch)',
        irrep: 'E1u',
        frequencyCm1: 1486,
        description: 'Semicircle ring stretch (IR-only)',
        irActive: true,
        irIntensity: 54,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
      {
        label: 'ν8 (Ring C=C stretch)',
        irrep: 'E2g',
        frequencyCm1: 1596,
        description: 'Quadrant ring stretch (Raman-only)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 55,
        depolarizationRatio: '0.75 (Depolarized)',
      },
      {
        label: 'ν2 (Sym C-H stretch)',
        irrep: 'A1g',
        frequencyCm1: 3062,
        description: 'Totally symmetric C-H stretch (Raman-only)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 88,
        depolarizationRatio: '0.11 (Polarized)',
      },
      {
        label: 'ν20 (Asym C-H stretch)',
        irrep: 'E1u',
        frequencyCm1: 3064,
        description: 'Dipole-allowed C-H stretch (IR-only)',
        irActive: true,
        irIntensity: 72,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
    ],
  },
  sf6: {
    id: 'sf6',
    name: 'Sulfur Hexafluoride',
    formula: 'SF6',
    pointGroup: 'Oh',
    hasInversionCenter: true,
    mutualExclusionApplies: true,
    gammaVib: 'A1g + Eg + 2T1u + T2g + T2u',
    summary:
      'Octahedral Oh (15 modes -> 6 fundamentals). Mutual Exclusion splits modes cleanly: A1g, Eg, T2g are Raman-only; 2×T1u are IR-only; T2u (347 cm^-1) is hyper-Raman / silent in both!',
    characterTable: {
      ops: ['E', '8C3', '6C2', '6C4', '3C2', 'i'],
      rows: [
        { irrep: 'A1g', chars: [1, 1, 1, 1, 1, 1], linearBasis: '—', quadraticBasis: 'x²+y²+z² (Raman)' },
        { irrep: 'Eg', chars: [2, -1, 0, 0, 2, 2], linearBasis: '—', quadraticBasis: '2z²-x²-y², x²-y² (Raman)' },
        { irrep: 'T2g', chars: [3, 0, 1, -1, -1, 3], linearBasis: '—', quadraticBasis: 'xy, xz, yz (Raman)' },
        { irrep: 'T1u', chars: [3, 0, -1, 1, -1, -3], linearBasis: 'x, y, z (IR)', quadraticBasis: '—' },
        { irrep: 'T2u', chars: [3, 0, -1, -1, 1, -3], linearBasis: '— (Silent)', quadraticBasis: '— (Silent)' },
      ],
    },
    modes: [
      {
        label: 'ν6 (S-F silent bend)',
        irrep: 'T2u',
        frequencyCm1: 347,
        description: 'Octahedral bend (Silent in both IR and Raman)',
        irActive: false,
        irIntensity: 0,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Silent in Both',
      },
      {
        label: 'ν5 (S-F scissoring)',
        irrep: 'T2g',
        frequencyCm1: 525,
        description: 'Symmetric F-S-F bend (Raman-only)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 48,
        depolarizationRatio: '0.75 (Depolarized)',
      },
      {
        label: 'ν4 (S-F bend)',
        irrep: 'T1u',
        frequencyCm1: 615,
        description: 'Antisymmetric bend (IR-only)',
        irActive: true,
        irIntensity: 78,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
      {
        label: 'ν2 (Eg stretch)',
        irrep: 'Eg',
        frequencyCm1: 642,
        description: 'Doubly degenerate S-F stretch (Raman-only)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 42,
        depolarizationRatio: '0.75 (Depolarized)',
      },
      {
        label: 'ν1 (Sym breathing)',
        irrep: 'A1g',
        frequencyCm1: 774,
        description: 'Totally symmetric S-F breathing (Strongest Raman)',
        irActive: false,
        irIntensity: 0,
        ramanActive: true,
        ramanIntensity: 100,
        depolarizationRatio: '0.00 (Polarized)',
      },
      {
        label: 'ν3 (Asym S-F stretch)',
        irrep: 'T1u',
        frequencyCm1: 948,
        description: 'Triply degenerate S-F stretch (Strongest IR)',
        irActive: true,
        irIntensity: 100,
        ramanActive: false,
        ramanIntensity: 0,
        depolarizationRatio: 'Raman Silent',
      },
    ],
  },
};

export function generateIrAndRamanSpectra(
  molId: SymmetryMoleculeId,
  fwhmCm1 = 22
): {
  wavenumbers: number[];
  irSpectrum: number[];
  ramanSpectrum: number[];
} {
  const mol = SYMMETRY_MOLECULES[molId];
  const wavenumbers = linspace(4000, 300, 741);
  const irSpectrum = new Array<number>(wavenumbers.length).fill(0);
  const ramanSpectrum = new Array<number>(wavenumbers.length).fill(0);

  for (let i = 0; i < wavenumbers.length; i++) {
    const wn = wavenumbers[i];
    let ir = 0;
    let ram = 0;
    for (const m of mol.modes) {
      const shape = lorentzian(wn, m.frequencyCm1, fwhmCm1);
      if (m.irActive) ir += (m.irIntensity / 100) * shape;
      if (m.ramanActive) ram += (m.ramanIntensity / 100) * shape;
    }
    irSpectrum[i] = ir;
    ramanSpectrum[i] = ram;
  }

  return { wavenumbers, irSpectrum, ramanSpectrum };
}
