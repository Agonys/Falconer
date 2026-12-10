import type { LayoutId } from '@shared/workspace/layoutIds';

export interface LayoutDefinition {
  id: LayoutId;
  label: string;
  paneCount: number;
}
