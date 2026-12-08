import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Code, File, Folder, Plus } from 'lucide-react';
import { Button, Chip, ChipGroup, IconButton, TextField } from '../../src/system';
import '../../src/system/styles.css';

function Fixture() {
  const [removed, setRemoved] = useState<string[]>([]);
  const [opened, setOpened] = useState('');
  const remove = (id: string) => setRemoved(current => [...current, id]);
  return <main style={{ display: 'grid', gap: 24, padding: 24, justifyItems: 'start' }}>
    <h1>Chip fixture</h1>
    <div data-testid="sizes" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Button size="sm" variant="secondary">Small button</Button>
      <IconButton size="sm" variant="secondary" icon={Plus} label="Add reference" />
      <TextField size="sm" label="Small field" hideLabel placeholder="Small field" />
      <Chip data-testid="size-chip" icon={Code} detail=":319–330">chat.py</Chip>
    </div>
    <ChipGroup label="References" data-testid="group">
      <Chip data-testid="static" icon={Code} detail=":319–330">chat.py</Chip>
      {!removed.includes('removable') && <Chip data-testid="removable" icon={File} removeLabel="Remove src/adk_orchestrator/agents.py from message" onRemove={() => remove('removable')}>agents.py</Chip>}
      <Chip data-testid="clickable" icon={Folder} label="Open plugins/copilot" onClick={() => setOpened('plugins/copilot')}>plugins/copilot</Chip>
      {!removed.includes('both') && <Chip data-testid="both" icon={Code} detail=":117–127" title="Open src/adk_orchestrator/models.py, lines 117–127" onClick={() => setOpened('models.py')}
        removeLabel="Remove src/adk_orchestrator/models.py, lines 117–127 from message" onRemove={() => remove('both')}>models.py</Chip>}
      <Chip data-testid="link" icon={File} href="#chip-group">ChipGroup reference</Chip>
      <Chip data-testid="disabled" icon={Code} detail=":319–330" disabled title="Open src/adk_orchestrator/chat.py, lines 319–330" onClick={() => setOpened('disabled')} onRemove={() => remove('disabled')}>chat.py</Chip>
      <Chip data-testid="plain">No icon</Chip>
    </ChipGroup>
    <div data-testid="narrow" style={{ inlineSize: 240 }}>
      <ChipGroup label="Long references">
        <Chip data-testid="long" icon={Code} detail=":1204–1288" onRemove={() => {}} removeLabel="Remove the selection bridge from message">src/adk_orchestrator/integrations/vscode/selection_bridge.py</Chip>
      </ChipGroup>
    </div>
    <p role="status" data-testid="status">{opened ? `Opened ${opened}` : 'Nothing opened'}</p>
  </main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Fixture /></StrictMode>);
