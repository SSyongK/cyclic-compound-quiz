import { useId, useMemo } from 'react';
import { renderMoleculeSvg } from '../utils/chem';

interface MoleculeSvgProps {
  smiles: string;
  width?: number;
  height?: number;
  className?: string;
  label?: string;
}

export function MoleculeSvg({
  smiles,
  width = 280,
  height = 210,
  className = '',
  label,
}: MoleculeSvgProps) {
  const reactId = useId();
  const svgMarkup = useMemo(
    () => renderMoleculeSvg(smiles, `mol_${reactId}`, width, height),
    [smiles, reactId, width, height]
  );

  return (
    <div
      className={`mol-canvas ${className}`.trim()}
      role="img"
      aria-label={label ?? 'Chemical structure'}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}
