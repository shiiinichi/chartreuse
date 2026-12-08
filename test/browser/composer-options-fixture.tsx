import { StrictMode } from 'react';
import type { CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { CircleCheck, ImagePlus, Sparkles } from 'lucide-react';
import { Badge, Button, ButtonSelect, CommentThread, Conversation, Flex, MessageComposer, NavbarItem } from '../../src/system';
import '../../src/system/styles.css';

const modes = [{ value: 'fast', label: 'Fast' }, { value: 'thorough', label: 'Thorough' }];

function Fixture() {
  return <main style={{ display: 'grid', gap: 24, padding: 24, inlineSize: 700 }}>
    <h1>Composer options fixture</h1>

    <div data-testid="chat" style={{ '--cr-message-composer-gap': '4px', inlineSize: 520 } as CSSProperties}>
      <MessageComposer label="Message the orchestrator" hint={null} rows={1} autoGrow maxHeight={120} onSend={() => {}} sendSize="sm"
        controls={<Flex align="center" gap={1}><ButtonSelect size="sm" icon={Sparkles} aria-label="Mode" options={modes} defaultValue="fast" /></Flex>}
        actions={<Button size="sm" variant="secondary" icon={ImagePlus}>Attach image</Button>} />
    </div>
    <div data-testid="comments" style={{ inlineSize: 520 }}>
      <MessageComposer label="Comment" hint={null} rows={1} onSend={() => {}} sendSize="sm"
        actions={<Button size="sm" variant="secondary" icon={Sparkles}>Ask agent</Button>} />
    </div>
    <div data-testid="default" style={{ inlineSize: 520 }}>
      <MessageComposer label="Default" onSend={() => {}} />
    </div>

    <div data-testid="conversation" style={{ inlineSize: 600 }}>
      <Conversation systemMessages="divider" messages={[
        { id: 'a', role: 'agent', body: 'Agent reply.', timeLabel: '08:42 AM' },
        { id: 's', role: 'system', body: 'New conversation. Previous messages remain here for reference.' },
        { id: 'u', role: 'user', body: 'Retry this.', timeLabel: '08:59 AM', status: <><Badge tone="danger" dot>Failed</Badge><Button size="sm" variant="ghost">Retry</Button></>,
          activity: <div data-testid="card-context" style={{ justifySelf: 'start', border: '1px solid', padding: 8 }}>GA-004.6 · Card context</div> },
        { id: 'p', role: 'user', body: 'Plain message.', timeLabel: '09:01 AM', status: null },
      ]} />
    </div>

    <div style={{ inlineSize: 520 }}>
      <CommentThread data-testid="panel-thread" replyStyle="panel" comment={{ id: '1', sender: 'You', body: 'Please review.' }}
        replies={[{ id: '2', sender: 'Agent', body: 'Changes suggested.', ask: { id: '2a', body: 'Please verify this.' } }]} />
    </div>

    <ul style={{ inlineSize: 260, margin: 0, padding: 0, listStyle: 'none', border: '1px solid' }}>
      <li><NavbarItem data-testid="row" variant="row" href="#a" leading={<code>GA-004</code>} trailing={<small>3/11</small>}>A long task board title that ends in an ellipsis</NavbarItem></li>
      <li><NavbarItem data-testid="row-current" variant="row" href="#b" aria-current="page" leading={<code>GA-005</code>} trailing={<small>0/0</small>}>Current board</NavbarItem></li>
      <li style={{ '--cr-navbar-row-radius': '0', '--cr-navbar-row-marker-inset': '10px', '--cr-navbar-row-divider': '1px solid red' } as CSSProperties}>
        <NavbarItem data-testid="row-tuned" variant="row" href="#c" aria-current="page" leading={<CircleCheck size={16} />}>Tuned row</NavbarItem>
      </li>
    </ul>
    <div style={{ font: '600 14px/1.4 sans-serif', color: 'rgb(10, 20, 30)' }}>
      <NavbarItem data-testid="plain" variant="plain" href="#g" aria-current="page">Group title</NavbarItem>
    </div>
  </main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Fixture /></StrictMode>);
