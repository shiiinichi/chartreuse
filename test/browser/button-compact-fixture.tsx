import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Plus, Sparkles } from 'lucide-react';
import { Button, ButtonSelect, IconButton } from '../../src/system';
import '../../src/system/styles.css';

const modes = [{ value: 'balanced', label: 'Balanced' }, { value: 'fast', label: 'Fast' }];
const sizes = ['sm', 'md', 'lg'] as const;

function Fixture() {
  return <main style={{ display: 'grid', gap: 16, padding: 24, justifyItems: 'start' }}>
    <h1>Compact button fixture</h1>
    {sizes.map(size => <div key={size} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Button data-testid={`default-${size}`} size={size} variant="secondary" icon={Plus}>Add file</Button>
      <Button data-testid={`compact-${size}`} size={size} variant="secondary" icon={Plus} compact>Add file</Button>
      <ButtonSelect data-testid={`select-default-${size}`} size={size} variant="secondary" icon={Sparkles} aria-label={`Mode ${size}`} options={modes} defaultValue="balanced" />
      <ButtonSelect data-testid={`select-compact-${size}`} size={size} variant="secondary" icon={Sparkles} aria-label={`Compact mode ${size}`} options={modes} defaultValue="balanced" compact />
    </div>)}
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Button data-testid="compact-disabled" size="sm" variant="secondary" icon={Plus} compact disabled>Add file</Button>
      {/* compact is not part of IconButton's API; check that a stray one leaves icon buttons square. */}
      <IconButton data-testid="icon-compact" size="sm" variant="secondary" icon={Plus} label="Add" {...{ compact: true }} />
      <p>Undo the change. <Button data-testid="link-compact" variant="link" compact>Undo</Button></p>
    </div>
  </main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Fixture /></StrictMode>);
