import { useMemo, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import {
  generateIrAndRamanSpectra,
  SYMMETRY_MOLECULES,
  type SymmetryMoleculeId,
} from '../chem/irRamanSymmetry';
import { downloadTextFile } from '../utils/ioUtils';
import { ScientificPlot } from './ScientificPlot';

export function IrRamanSymmetryPanel() {
  const [molId, setMolId] = useState<SymmetryMoleculeId>('co2');
  const [fwhmCm1, setFwhmCm1] = useState(24);

  const mol = SYMMETRY_MOLECULES[molId];
  const spectra = useMemo(() => generateIrAndRamanSpectra(molId, fwhmCm1), [molId, fwhmCm1]);

  const irCount = mol.modes.filter((m) => m.irActive).length;
  const ramanCount = mol.modes.filter((m) => m.ramanActive).length;
  const bothCount = mol.modes.filter((m) => m.irActive && m.ramanActive).length;

  return (
    <div className="module-grid">
      <aside className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <Sparkles size={17} />
              7. IR &amp; Raman Symmetry
            </h2>
            <p className="panel-subtitle">Point groups, selection rules &amp; Mutual Exclusion</p>
          </div>
        </div>

        <div className="control-group">
          <div className="control-label"><span>Molecule / Point Group</span></div>
          <select value={molId} onChange={(e) => setMolId(e.target.value as SymmetryMoleculeId)}>
            {(Object.keys(SYMMETRY_MOLECULES) as SymmetryMoleculeId[]).map((id) => (
              <option key={id} value={id}>
                {SYMMETRY_MOLECULES[id].name} ({SYMMETRY_MOLECULES[id].formula}) — {SYMMETRY_MOLECULES[id].pointGroup}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>Spectral Linewidth (FWHM)</span>
            <span className="control-value">{fwhmCm1} cm⁻¹</span>
          </div>
          <input
            type="range"
            min={8}
            max={60}
            step={2}
            value={fwhmCm1}
            onChange={(e) => setFwhmCm1(Number(e.target.value))}
          />
        </div>

        <div className="panel" style={{ background: 'var(--bg-card)', marginBottom: '0.9rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--accent-cyan)' }}>
            Group Theory Summary ({mol.pointGroup})
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            {mol.summary}
          </div>
          <div style={{ marginTop: '0.55rem', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--accent-amber)' }}>
            Γ<sub>vib</sub> = {mol.gammaVib}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            const rows = [
              'mode,irrep,freq_cm1,ir_active,ir_intensity,raman_active,raman_intensity,depolarization',
              ...mol.modes.map(
                (m) =>
                  `"${m.label}",${m.irrep},${m.frequencyCm1},${m.irActive},${m.irIntensity},${m.ramanActive},${m.ramanIntensity},"${m.depolarizationRatio}"`
              ),
            ];
            downloadTextFile(`symmetry_ir_raman_${molId}.csv`, rows.join('\n'));
          }}
        >
          <Download size={14} />
          Export Selection Rules CSV
        </button>
      </aside>

      <div className="canvas-stack">
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Point Group</div>
            <div className="kpi-value">{mol.pointGroup}</div>
            <div className="kpi-sub">
              Inversion center i: {mol.hasInversionCenter ? 'Present' : 'Absent'}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Mutual Exclusion</div>
            <div className="kpi-value">
              <span className={`badge ${mol.mutualExclusionApplies ? 'badge-ok' : 'badge-warn'}`}>
                {mol.mutualExclusionApplies ? 'ENFORCED (0 Overlap)' : 'NOT APPLICABLE'}
              </span>
            </div>
            <div className="kpi-sub">{bothCount} modes active in both</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">IR-Active Modes</div>
            <div className="kpi-value" style={{ color: 'var(--accent-cyan)' }}>{irCount}</div>
            <div className="kpi-sub">Requires Δμ ≠ 0 (x, y, z)</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Raman-Active Modes</div>
            <div className="kpi-value" style={{ color: 'var(--accent-emerald)' }}>{ramanCount}</div>
            <div className="kpi-sub">Requires Δα ≠ 0 (quadratic)</div>
          </div>
        </div>

        <div className="two-col">
          <ScientificPlot
            title="IR Absorption Spectrum (Δμ ≠ 0)"
            subtitle="Electric-dipole allowed transitions transforming as x, y, or z"
            xLabel="Wavenumber (cm⁻¹)"
            yLabel="Relative IR Intensity"
            series={[
              {
                label: 'IR Active',
                x: spectra.wavenumbers,
                y: spectra.irSpectrum,
                color: '#38bdf8',
                mode: 'area',
              },
            ]}
            markers={mol.modes
              .filter((m) => m.irActive)
              .map((m) => ({
                x: m.frequencyCm1,
                y: m.irIntensity / 100,
                label: `${m.irrep} (${m.frequencyCm1})`,
                color: '#38bdf8',
              }))}
            reverseX
            xMin={300}
            xMax={4000}
            yMin={0}
            yMax={1.15}
            height={280}
            exportFilename={`ir_sym_${molId}.png`}
          />

          <ScientificPlot
            title="Raman Scattering Spectrum (Δα ≠ 0)"
            subtitle="Polarizability transitions transforming as x², y², z², xy, xz, yz"
            xLabel="Raman Shift (cm⁻¹)"
            yLabel="Relative Raman Intensity"
            series={[
              {
                label: 'Raman Active',
                x: spectra.wavenumbers,
                y: spectra.ramanSpectrum,
                color: '#34d399',
                mode: 'area',
              },
            ]}
            markers={mol.modes
              .filter((m) => m.ramanActive)
              .map((m) => ({
                x: m.frequencyCm1,
                y: m.ramanIntensity / 100,
                label: `${m.irrep} (${m.frequencyCm1})`,
                color: '#34d399',
              }))}
            reverseX
            xMin={300}
            xMax={4000}
            yMin={0}
            yMax={1.15}
            height={280}
            exportFilename={`raman_sym_${molId}.png`}
          />
        </div>

        <div className="two-col">
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Vibrational Selection Rules Table</h3>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Mode</th>
                    <th>Irrep</th>
                    <th>cm⁻¹</th>
                    <th>IR</th>
                    <th>Raman</th>
                    <th>Depol. ρ</th>
                  </tr>
                </thead>
                <tbody>
                  {mol.modes.map((m, i) => (
                    <tr key={i}>
                      <td style={{ fontFamily: 'var(--font-sans)' }}>{m.label}</td>
                      <td><strong>{m.irrep}</strong></td>
                      <td>{m.frequencyCm1}</td>
                      <td>
                        <span className={`badge ${m.irActive ? 'badge-info' : 'badge-err'}`}>
                          {m.irActive ? 'Active' : 'Silent'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${m.ramanActive ? 'badge-ok' : 'badge-err'}`}>
                          {m.ramanActive ? 'Active' : 'Silent'}
                        </span>
                      </td>
                      <td>{m.depolarizationRatio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Point Group Character Table ({mol.pointGroup})</h3>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Irrep</th>
                    {mol.characterTable.ops.map((op) => (
                      <th key={op}>{op}</th>
                    ))}
                    <th>IR</th>
                    <th>Raman</th>
                  </tr>
                </thead>
                <tbody>
                  {mol.characterTable.rows.map((r) => (
                    <tr key={r.irrep}>
                      <td><strong>{r.irrep}</strong></td>
                      {r.chars.map((c, idx) => (
                        <td key={idx}>{c}</td>
                      ))}
                      <td>{r.linearBasis}</td>
                      <td>{r.quadraticBasis}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
