import type { ComponentReference } from './types';

export const treeReferences: ComponentReference[] = [{
  name: 'Tree',
  slug: 'tree',
  summary: 'An expandable single-selection hierarchy with branch connectors, custom node content, and keyboard navigation.',
  importCode: "import { useState } from 'react';\nimport { Tree } from '@chartreuse/ui';\nimport type { TreeNode } from '@chartreuse/ui';\nimport '@chartreuse/ui/styles.css';",
  usageCode: `const nodes: TreeNode[] = [{
  id: 'coordinator', label: 'Coordinator',
  children: [
    { id: 'reviewer-1', label: 'Reviewer · Call 2' },
    { id: 'reviewer-2', label: 'Reviewer · Call 3' },
  ],
}];
const files: TreeNode[] = [{
  id: 'src', label: 'src',
  children: [{ id: 'app', label: 'App.tsx' }, { id: 'main', label: 'main.tsx' }],
}];
const [selectedCall, setSelectedCall] = useState<string | null>('reviewer-1');

<Tree
  label="Call hierarchy"
  nodes={nodes}
  defaultExpandedIds={['coordinator']}
  selectedId={selectedCall}
  onSelectionChange={setSelectedCall}
/>

// Use plain rows for a compact navigator.
<Tree label="Workspace files" nodes={files} variant="plain" />`,
  props: [
    { name: 'nodes', type: 'readonly TreeNode[]', required: true, description: 'Root nodes. Each node has a unique id, a plain-text label, and optional description, IconSource icon, and children.' },
    { name: 'label', type: 'string', required: true, description: 'Accessible name for the hierarchy. A native aria-labelledby prop may associate an existing visible heading instead.' },
    { name: 'selectedId', type: 'string | null', description: 'Controlled selected node. Selection is independent of keyboard focus.' },
    { name: 'defaultSelectedId', type: 'string | null', defaultValue: 'null', description: 'Initial selected node when selection is uncontrolled.' },
    { name: 'onSelectionChange', type: '(id: string, node: TreeNode) => void', description: 'Called when clicking an unselected node, Enter, or Space requests a different selection. With togglePosition="none" or "trailing", branches are never selected.' },
    { name: 'expandedIds', type: 'readonly string[]', description: 'Controlled IDs of expanded parent nodes.' },
    { name: 'defaultExpandedIds', type: 'readonly string[]', defaultValue: '[]', description: 'Initially expanded parents when expansion is uncontrolled.' },
    { name: 'onExpandedChange', type: '(ids: string[]) => void', description: 'Reports the next expanded IDs after a chevron click, a click on the selected branch, an arrow-key request, or, with togglePosition="none" or "trailing", a click, Enter, or Space on a branch.' },
    { name: 'variant', type: "'outline' | 'plain'", defaultValue: "'outline'", description: 'Outline gives each node a card surface; plain uses compact rows.' },
    { name: 'connectors', type: 'boolean', defaultValue: 'true', description: 'Shows the parent rail and branch connectors.' },
    { name: 'togglePosition', type: "'start' | 'end' | 'trailing' | 'none'", defaultValue: "'start'", description: 'Where the expand chevron goes. "end" places it after the title, and leaf rows reserve no chevron space, so their content starts at the row padding. With renderNode, place state.toggle beside your title; if renderNode does not read it, the chevron goes at the end of the row\'s first line. "none" shows no chevron and makes each branch row its own toggle: a click, Enter, or Space expands or collapses it and never selects it, as for the groups of a navigation menu. Leaves reserve no space, and state.toggle is undefined. "trailing" works like "none" and adds a chevron at each branch row\'s trailing edge that shows whether it is open; it is not a control of its own, so the row keeps its hover.' },
    { name: 'flush', type: 'boolean', defaultValue: 'false', description: 'Drops the 4px outer padding, so each row’s border sits on the container’s content edge and lines up with fields and text above it. The padding is spacing only: hover, the selected surface, and an app focus ring with a negative outline-offset all draw inside the row, so a scrolling ancestor never clips flush rows.' },
    { name: 'alignLeaves', type: 'boolean', defaultValue: 'true', description: 'With the start position, leaf rows keep an empty 24px chevron slot so their text lines up with sibling branches. Set false to start leaf content at the row padding instead.' },
    { name: 'renderNode', type: '(node: TreeNode, state: TreeNodeState) => ReactNode', description: 'Optional display content replacing the default label and description. State supplies selected, expanded, level, and, with togglePosition="end", toggle: the chevron for a branch (null for leaves). Keep node.label visibly present and omit interactive descendants.' },
    { name: 'emptyMessage', type: 'ReactNode', defaultValue: "'No items available.'", description: 'Content displayed when nodes is empty.' },
    { name: 'className', type: 'string', description: 'Additional classes on the root ul.' },
    { name: 'ref', type: 'Ref<HTMLUListElement>', description: 'Native ref to the root ul.' },
  ],
  nativeElement: 'ul[role="tree"] with li[role="treeitem"] and nested ul[role="group"]',
  nativeProps: 'Inherits ul props/ref except children, role, onSelect, aria-label, and tabIndex. label supplies aria-label; onSelectionChange owns selection and the tree owns its one Tab stop. Native onKeyDown, onKeyUp, onFocus, and onBlur callbacks are composed with tree behavior.',
  notes: [
    'Use Tree when parent-child relationships need to be exposed. Use an ordinary list for unrelated cards or a disclosure when content simply needs to expand.',
    'Each tree is one Tab stop. Up/Down move through visible nodes; Right opens a branch or enters its first child, Left closes a branch or returns to its parent. Left/Right are mirrored in right-to-left layouts.',
    'Home and End reach the first and last visible nodes. Typing a label moves focus to a matching node; repeated initial letters cycle through matches.',
    'Enter and Space select; arrow keys move focus without changing the selected node. Keep the inspector or other actions beside the tree, rather than inside its node content.',
    'TreeNode IDs must be stable and unique within the tree. Supply expandedIds/onExpandedChange or defaultExpandedIds independently from controlled or uncontrolled selection.',
    'A custom renderNode may show status, time, descriptions, and counts, as in the call hierarchy. Keep node.label visible, supply a concise description for supplemental accessible context, and avoid nested links, buttons, or form controls.',
    'A pointer click on a branch chevron expands or collapses that branch without selecting it, in either chevron position and with renderNode. Elsewhere, a click on a row selects it, and a click on the selected branch expands or collapses it. Arrow keys expand and collapse as usual.',
    'For a navigation menu whose groups only hold their items, set togglePosition="none" or "trailing": a click, Enter, or Space on a branch row expands or collapses it without selecting it. Only leaves are selected, and Right and Left still open and close branches. Each level then indents by one icon and its gap, so a child’s text lines up with its parent’s text after the parent’s icon. "none" shows no chevron; "trailing" shows one at the trailing edge of each branch row, as wide as an icon, that turns as the group opens and closes.',
    'The chevron stays out of the tab order and hidden from assistive technology (aria-hidden), since the tree is one Tab stop and aria-expanded on the treeitem carries the state. It is a 24px ghost control: a pointer cursor and a hover background that replaces the row hover while the pointer is on it.',
    'Soft badges in Tree rows keep their light palette in both themes and selection states.',
    'Use outline nodes for multiline summaries and plain rows for compact navigation. Indentation responds to the tree’s container width so the same component fits panels and wider pages.',
  ],
}];
