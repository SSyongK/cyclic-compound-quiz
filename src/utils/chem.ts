import OCL from 'openchemlib';

/**
 * Parses a SMILES string, generates 2D coordinates, and returns a responsive SVG string.
 */
export function renderMoleculeSvg(
  smiles: string,
  svgId: string,
  width = 280,
  height = 210
): string {
  const mol = OCL.Molecule.fromSmiles(smiles);
  mol.inventCoordinates();
  const safeId = svgId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const rawSvg = mol.toSVG(width, height, safeId, {
    suppressChiralText: true,
    suppressESR: true,
    suppressCIPParity: true,
  });

  // Replace fixed pixel width/height on the root <svg> while preserving viewBox
  return rawSvg.replace(
    /<svg([^>]*?)width="[^"]*"([^>]*?)height="[^"]*"([^>]*?)>/,
    '<svg$1width="100%"$2height="auto"$3 style="display:block;max-width:100%;height:auto;">'
  );
}

/**
 * Returns the molecular formula string for a SMILES.
 */
export function getMolecularFormula(smiles: string): string {
  const mol = OCL.Molecule.fromSmiles(smiles);
  return mol.getMolecularFormula().formula;
}

/**
 * Returns OCL canonical ID code for uniqueness validation.
 */
export function getCanonicalIdCode(smiles: string): string {
  const mol = OCL.Molecule.fromSmiles(smiles);
  return mol.getIDCode();
}
