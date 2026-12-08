import { StrictMode } from 'react';
import type { CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { AgentActivity, AgentActivityBranches } from '../../src/system';
import type { AgentActivityEvent } from '../../src/system';
import '../../src/system/styles.css';

const events = (prefix: string, count: number): AgentActivityEvent[] => Array.from({ length: count }, (_, index) => ({ id: `${prefix}${index}`, kind: 'command', title: `${prefix} step ${index + 1}`, status: 'completed' }));

function Tree({ id, style }: { id: string; style?: CSSProperties }) {
  return <div data-testid={id} style={{ inlineSize: 480, ...style }}>
    <AgentActivity label="Coordinator" events={events('c', 2)} />
    <AgentActivityBranches label="Sub-agents of Coordinator">
      <div><AgentActivity label="Explorer" defaultOpen={false} events={events('e', 2)} /></div>
      <div><AgentActivity label="Reviewer" defaultOpen={false} events={events('r', 1)} /></div>
    </AgentActivityBranches>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode>
  <main style={{ display: 'grid', gap: 32, padding: 24 }}>
    <h1>Activity branches fixture</h1>
    <Tree id="padded" />
    <Tree id="flush" style={{ '--cr-agent-activity-inset': '0px' } as CSSProperties} />
  </main>
</StrictMode>);
