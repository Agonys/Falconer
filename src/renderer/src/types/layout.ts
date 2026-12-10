export type LayoutId = 'single' | 'columns' | 'grid';

export interface LayoutDefinition {
  id: LayoutId;
  label: string;
  paneCount: number;
}
