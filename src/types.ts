export type CompoundCategory =
  | '5-membered-heterocycle'
  | '6-membered-heterocycle'
  | 'fused-heterocycle'
  | 'substituted-benzene'
  | 'polycyclic-bridged'
  | 'alicyclic-special';

export interface CategoryMeta {
  id: CompoundCategory;
  label: string;
  koreanLabel: string;
  description: string;
}

export interface Compound {
  id: string;
  name: string;
  koreanName: string;
  aliases: string[];
  smiles: string;
  category: CompoundCategory;
  hint: string;
}

export type QuizMode = 'structure-to-name' | 'name-to-structure' | 'type-name';

export interface QuizQuestion {
  target: Compound;
  choices: Compound[];
}
