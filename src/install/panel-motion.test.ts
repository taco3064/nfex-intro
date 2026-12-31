import { describe, expect, it } from 'vitest';
import { getPanelMotion } from './panel-motion';
import { getInstallPanelTrim, installPanelTimings, installShotTimings } from './timing';

const panels = installPanelTimings.map(panel => ({ ...panel, shotTo: installShotTimings.find(({ id }) => id === panel.shot)!.to }));
const settled = { x: 0, opacity: 1 };

describe('the motion of the gold-framed screens', () => {
  it.each(panels)('brings the $shot panel in from 60 px to the right in 14 frames', (panel) => {
    expect(getPanelMotion(panel.from - 1, panel)).toBeNull();
    expect(getPanelMotion(panel.from, panel)).toEqual({ x: 60, opacity: 0 });
    expect(getPanelMotion(panel.from + 13, panel)!.x).toBeGreaterThan(0);
    expect(getPanelMotion(panel.from + 14, panel)).toEqual(settled);
  });

  it.each(panels)('never moves the $shot panel at even speed', (panel) => {
    const steps = Array.from({ length: 14 }, (_, index) =>
      getPanelMotion(panel.from + index, panel)!.x - getPanelMotion(panel.from + index + 1, panel)!.x);
    steps.slice(1).forEach((step, index) => {
      expect(step).toBeGreaterThan(0);
      expect(step).toBeLessThan(steps[index]);
    });
  });

  it('takes only the panel of the wedding shot away before the cut, back to the right in its last 14 frames', () => {
    expect(panels.filter(({ to, shotTo }) => to < shotTo).map(({ shot }) => shot)).toEqual(['wedding']);
    const wedding = panels.find(({ shot }) => shot === 'wedding')!;
    expect(getPanelMotion(3997, wedding)).toEqual(settled);
    let before = 0;
    for (let frame = 3998; frame < 4011; frame += 1) {
      const { x } = getPanelMotion(frame, wedding)!;
      expect(x, `frame ${frame}`).toBeGreaterThan(before);
      before = x;
    }
    expect(getPanelMotion(4011, wedding)).toBeNull();
  });

  it.each(panels.filter(({ shot }) => shot !== 'wedding'))('keeps the $shot panel in place until the cut', (panel) => {
    expect(panel.to).toBe(panel.shotTo);
    for (let frame = panel.from + 14; frame < panel.to; frame += 1) {
      expect(getPanelMotion(frame, panel), `frame ${frame}`).toEqual(settled);
    }
  });

  it('starts every clip at the frame that belongs to the film\'s frame', () => {
    expect(installPanelTimings.map(getInstallPanelTrim)).toEqual([69, 5, 5, 5, 5, 5, 5]);
  });
});
