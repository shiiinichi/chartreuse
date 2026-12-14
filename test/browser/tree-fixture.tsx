import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Folder } from 'lucide-react';
import { Tree, Text } from '../../src/system';
import type { TreeNode } from '../../src/system';
import '../../src/system/styles.css';

const nodes: TreeNode[] = [{ id: 'parent', label: 'Coordinator', children: [{ id: 'child', label: 'Reviewer' }] }, { id: 'other', label: 'Other' }];
const calls: string[] = [];
(window as unknown as { treeCalls: string[] }).treeCalls = calls;

/** Like the agent monitor: controlled expansion and selection, with the chevron beside a custom title. */
function ControlledTree() {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return <Tree label="Controlled tree" nodes={nodes} togglePosition="end" expandedIds={expandedIds} selectedId={selectedId}
    onExpandedChange={ids => { calls.push(`expanded:${ids.join(',')}`); setExpandedIds(ids); }}
    onSelectionChange={id => { calls.push(`selected:${id}`); setSelectedId(id); }}
    renderNode={(node, state) => <Text bold>{node.label}{state.toggle}</Text>} />;
}

const menuNodes: TreeNode[] = [{ ...nodes[0], icon: Folder }, nodes[1]];

/** A navigation menu: each group row opens and closes its group and only leaves are selected. */
function MenuTree({ label, togglePosition }: { label: string; togglePosition: 'none' | 'trailing' }) {
  const [selectedId, setSelectedId] = useState<string | null>('other');
  return <Tree label={label} nodes={menuNodes} variant="plain" togglePosition={togglePosition} selectedId={selectedId}
    onExpandedChange={ids => calls.push(`menu-expanded:${ids.join(',')}`)}
    onSelectionChange={id => { calls.push(`menu-selected:${id}`); setSelectedId(id); }} />;
}

createRoot(document.getElementById('root')!).render(<StrictMode>
  <main style={{ display: 'grid', gap: 24, padding: 24, inlineSize: 420 }}>
    <h1>Tree fixture</h1>
    <Tree label="Start tree" nodes={nodes} />
    <Tree label="End tree" nodes={nodes} togglePosition="end"
      renderNode={(node, state) => <Text bold>{node.label}{state.toggle}</Text>} />
    <Tree label="Plain end tree" nodes={nodes} variant="plain" togglePosition="end" />
    <ControlledTree />
    <MenuTree label="Menu tree" togglePosition="none" />
    <MenuTree label="Trailing menu tree" togglePosition="trailing" />
  </main>
</StrictMode>);
