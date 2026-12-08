import { useEffect, useRef, useState } from 'react';
import { Code, File, Folder } from 'lucide-react';
import { Button } from '../system/components';
import { Chip } from '../system/Chip';
import { Flex } from '../system/Flex';
import { ChipGroup } from '../system/ToggleChip';
import { ExampleGallery, Showcase } from './shared';
import { Text } from '../system';
import './chip-demo.css';

type Reference = { id: string; kind: 'code' | 'file' | 'folder'; path: string; name: string; lines?: string };

const icons = { code: Code, file: File, folder: Folder };
const kinds = { code: 'Code', file: 'File', folder: 'Folder' };
const references: Reference[] = [
  { id: 'chat', kind: 'code', path: 'src/adk_orchestrator/chat.py', name: 'chat.py', lines: '319–330' },
  { id: 'models', kind: 'code', path: 'src/adk_orchestrator/models.py', name: 'models.py', lines: '117–127' },
  { id: 'agents', kind: 'file', path: 'src/adk_orchestrator/agents.py', name: 'agents.py' },
  { id: 'copilot', kind: 'folder', path: 'plugins/copilot', name: 'plugins/copilot' },
];
const describe = (reference: Reference) => reference.lines ? `${reference.path}, lines ${reference.lines}` : reference.path;
const detailOf = (reference: Reference) => reference.lines && `:${reference.lines}`;

const shared = `import { Code, File, Folder } from 'lucide-react';
import { Chip, ChipGroup } from '@chartreuse/ui';

type Reference = { id: string; kind: 'code' | 'file' | 'folder'; path: string; name: string; lines?: string };
const icons = { code: Code, file: File, folder: Folder };
const describe = (reference: Reference) =>
  reference.lines ? reference.path + ', lines ' + reference.lines : reference.path;`;

function StaticChips() {
  return <Showcase title="Static" description="An icon, a label, and a muted detail. The native title holds the full path." code={`${shared}

export function References({ references }: { references: Reference[] }) {
  return <ChipGroup label="References">
    {references.map(reference => <Chip key={reference.id} icon={icons[reference.kind]}
      detail={reference.lines && ':' + reference.lines} title={describe(reference)}>
      {reference.name}
    </Chip>)}
  </ChipGroup>;
}`}>
    <ChipGroup label="References">
      {references.map(reference => <Chip key={reference.id} icon={icons[reference.kind]} detail={detailOf(reference)} title={`${kinds[reference.kind]}: ${describe(reference)}`}>{reference.name}</Chip>)}
    </ChipGroup>
  </Showcase>;
}

function RemovableChips() {
  const [items, setItems] = useState(references);
  const group = useRef<HTMLDivElement>(null);
  const reset = useRef<HTMLButtonElement>(null);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  useEffect(() => {
    if (focusIndex === null) return;
    const buttons = group.current?.querySelectorAll<HTMLButtonElement>('.cr-chip-remove') ?? [];
    (buttons[Math.min(focusIndex, buttons.length - 1)] ?? reset.current)?.focus();
    setFocusIndex(null);
  }, [focusIndex]);
  const remove = (index: number) => {
    setItems(current => current.filter((_, position) => position !== index));
    setFocusIndex(index);
  };
  return <Showcase title="Removable" description="Each chip ends in its own remove button with a specific name. After a removal, focus moves to the next chip, so keyboard users keep their place." code={`import { useEffect, useRef, useState } from 'react';
${shared}

export function DraftReferences({ initial }: { initial: Reference[] }) {
  const [items, setItems] = useState(initial);
  const group = useRef<HTMLDivElement>(null);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  useEffect(() => {
    if (focusIndex === null) return;
    const buttons = group.current?.querySelectorAll<HTMLButtonElement>('.cr-chip-remove') ?? [];
    buttons[Math.min(focusIndex, buttons.length - 1)]?.focus();
    setFocusIndex(null);
  }, [focusIndex]);
  return <ChipGroup ref={group} label="References">
    {items.map((reference, index) => <Chip key={reference.id} icon={icons[reference.kind]}
      detail={reference.lines && ':' + reference.lines} title={describe(reference)}
      removeLabel={'Remove ' + describe(reference) + ' from message'}
      onRemove={() => {
        setItems(current => current.filter(item => item.id !== reference.id));
        setFocusIndex(index);
      }}>
      {reference.name}
    </Chip>)}
  </ChipGroup>;
}`}>
    <Flex direction="column" gap={3} align="start">
      <ChipGroup ref={group} label="References">
        {items.map((reference, index) => <Chip key={reference.id} icon={icons[reference.kind]} detail={detailOf(reference)} title={`${kinds[reference.kind]}: ${describe(reference)}`} removeLabel={`Remove ${describe(reference)} from message`} onRemove={() => remove(index)}>{reference.name}</Chip>)}
      </ChipGroup>
      {items.length < references.length && <Button ref={reset} variant="secondary" size="sm" onClick={() => setItems(references)}>Reset references</Button>}
    </Flex>
  </Showcase>;
}

function ClickableChips() {
  const [opened, setOpened] = useState<string | null>(null);
  return <Showcase title="Clickable" description="In a sent message the whole chip opens the item. onClick makes the body a button and href makes it a link; hovering shades the whole chip. The visible text names it and the title describes it." code={`${shared}

export function SentReferences({ references, onOpen }: { references: Reference[]; onOpen: (reference: Reference) => void }) {
  return <ChipGroup label="References">
    {references.map(reference => <Chip key={reference.id} icon={icons[reference.kind]}
      detail={reference.lines && ':' + reference.lines} title={'Open ' + describe(reference)}
      onClick={() => onOpen(reference)}>
      {reference.name}
    </Chip>)}
    <Chip icon={File} href="#components/chip-group" title="Open the ChipGroup reference">ChipGroup reference</Chip>
  </ChipGroup>;
}`}>
    <Flex direction="column" gap={3} align="start">
      <ChipGroup label="References">
        {references.map(reference => <Chip key={reference.id} icon={icons[reference.kind]} detail={detailOf(reference)} title={`Open ${kinds[reference.kind]}: ${describe(reference)}`} onClick={() => setOpened(describe(reference))}>{reference.name}</Chip>)}
        <Chip icon={File} href="#components/chip-group" title="Open the ChipGroup reference">ChipGroup reference</Chip>
      </ChipGroup>
      <Text size="small" className="chip-demo-status" role="status">{opened ? `Opened ${opened}.` : 'Choose a reference to open it.'}</Text>
    </Flex>
  </Showcase>;
}

function ClickableRemovableChips() {
  const [items, setItems] = useState(references.slice(0, 2));
  const [status, setStatus] = useState('Open or remove a reference.');
  return <Showcase title="Clickable and removable" description="The body and the remove button are two sibling Tab stops. Hovering the remove button shades only that button." code={`${shared}

<ChipGroup label="References">
  {items.map(reference => <Chip key={reference.id} icon={icons[reference.kind]}
    detail={reference.lines && ':' + reference.lines} title={'Open ' + describe(reference)}
    onClick={() => open(reference)}
    removeLabel={'Remove ' + describe(reference) + ' from message'}
    onRemove={() => remove(reference)}>
    {reference.name}
  </Chip>)}
</ChipGroup>`}>
    <Flex direction="column" gap={3} align="start">
      <ChipGroup label="References">
        {items.map(reference => <Chip key={reference.id} icon={icons[reference.kind]} detail={detailOf(reference)} title={`Open ${kinds[reference.kind]}: ${describe(reference)}`} onClick={() => setStatus(`Opened ${describe(reference)}.`)} removeLabel={`Remove ${describe(reference)} from message`} onRemove={() => { setItems(current => current.filter(item => item.id !== reference.id)); setStatus(`Removed ${describe(reference)}.`); }}>{reference.name}</Chip>)}
      </ChipGroup>
      <Text size="small" className="chip-demo-status" role="status">{status}</Text>
      {items.length < 2 && <Button variant="secondary" size="sm" onClick={() => { setItems(references.slice(0, 2)); setStatus('Open or remove a reference.'); }}>Reset references</Button>}
    </Flex>
  </Showcase>;
}

function TruncatedChips() {
  const path = 'src/adk_orchestrator/integrations/vscode/selection_bridge.py';
  return <Showcase title="Long labels" description="A long label truncates with an ellipsis while the detail keeps its width, and the title shows the full path. The chips sit in a 240px column." code={`import { Code, Folder } from 'lucide-react';
import { Chip, ChipGroup } from '@chartreuse/ui';

<div style={{ maxInlineSize: 240 }}>
  <ChipGroup label="References">
    <Chip icon={Code} detail=":1204–1288" onRemove={() => {}}
      removeLabel="Remove ${path}, lines 1204–1288 from message">
      ${path}
    </Chip>
    <Chip icon={Folder} onClick={() => {}} label="Open plugins/copilot/agents/review/prompts">
      plugins/copilot/agents/review/prompts
    </Chip>
  </ChipGroup>
</div>`}>
    <div className="chip-demo-narrow">
      <ChipGroup label="References">
        <Chip icon={Code} detail=":1204–1288" removeLabel={`Remove ${path}, lines 1204–1288 from message`} onRemove={() => {}}>{path}</Chip>
        <Chip icon={Folder} label="Open plugins/copilot/agents/review/prompts" onClick={() => {}}>plugins/copilot/agents/review/prompts</Chip>
      </ChipGroup>
    </div>
  </Showcase>;
}

function DisabledChips() {
  return <Showcase title="Disabled" description="disabled turns off the body and the remove button and fades the chip, for example while a message is sending." code={`import { Code, File } from 'lucide-react';
import { Chip, ChipGroup } from '@chartreuse/ui';

<ChipGroup label="References">
  <Chip icon={Code} detail=":319–330" disabled onRemove={() => {}}
    removeLabel="Remove src/adk_orchestrator/chat.py, lines 319–330 from message">chat.py</Chip>
  <Chip icon={File} disabled onClick={() => {}} title="Open src/adk_orchestrator/agents.py">agents.py</Chip>
</ChipGroup>`}>
    <ChipGroup label="References">
      <Chip icon={Code} detail=":319–330" disabled removeLabel="Remove src/adk_orchestrator/chat.py, lines 319–330 from message" onRemove={() => {}}>chat.py</Chip>
      <Chip icon={File} disabled title="Open src/adk_orchestrator/agents.py" onClick={() => {}}>agents.py</Chip>
    </ChipGroup>
  </Showcase>;
}

export function ChipDemo() {
  return <ExampleGallery className="chip-demo">
    <StaticChips />
    <RemovableChips />
    <ClickableChips />
    <ClickableRemovableChips />
    <TruncatedChips />
    <DisabledChips />
  </ExampleGallery>;
}
