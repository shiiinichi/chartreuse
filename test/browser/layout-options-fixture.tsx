import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Bot } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Flex, List, MarkdownRenderer, PagePanel, Stat, WorkspaceContent } from '../../src/system';
import '../../src/system/styles.css';

const rows = [
  { id: 'pr', title: <h4 style={{ margin: 0 }}>#1 Fix the composer height</h4>, description: 'fix/composer → main', trailing: <Badge variant="ghost">Draft</Badge>, href: '#pr' },
  { id: 'lint', title: <h4 style={{ margin: 0 }}>lint</h4>, description: 'CI', trailing: <Badge variant="ghost" tone="danger">Failure</Badge>, href: '#lint' },
];
const tall = Array.from({ length: 30 }, (_, index) => <p key={index}>Setting {index + 1}</p>);

function Fixture() {
  return <main style={{ display: 'grid', gap: 24, padding: 24, inlineSize: 900 }}>
    <h1>Layout options fixture</h1>

    <div data-testid="scroller" style={{ blockSize: 600, overflow: 'auto', paddingBlock: 24, boxSizing: 'border-box', border: '1px solid' }}>
      <PagePanel data-testid="content-panel" title="Settings" height="content" headingSize="lg" gutter={30} headerPadding={24} bodyPadding={0} footerPadding={16}
        description="Manage task prefixes, harness connections, agent tools, agent prompts, MCP servers, file access, and code guidance, across every task board in this workspace."
        footer={<Button>Save settings</Button>}>
        <div data-testid="content-body">{tall}</div>
      </PagePanel>
    </div>
    <div style={{ blockSize: 300 }}>
      <PagePanel data-testid="fill-panel" title="Fill panel" footer={<Button>Save</Button>}><div>{tall}</div></PagePanel>
    </div>

    <div data-testid="workspace" style={{ display: 'flex', blockSize: 300 }}>
      <WorkspaceContent data-testid="filled" fill width="full" style={{ overflow: 'auto' }}>
        <header style={{ blockSize: 40 }}>Header</header>
        <div data-testid="filled-scroller" style={{ flex: 1, minBlockSize: 0, overflow: 'auto' }}>{tall}</div>
      </WorkspaceContent>
      <WorkspaceContent data-testid="grown" fill="grow" width="full" style={{ overflow: 'auto' }}>
        <div data-testid="grown-child" style={{ flex: '1 0 auto', minBlockSize: 120, background: 'var(--cr-color-subtle)' }}>Lanes</div>
      </WorkspaceContent>
    </div>

    <div data-testid="empty-host" style={{ display: 'flex', flexDirection: 'column', blockSize: 400 }}>
      <div style={{ blockSize: 40 }}>Thread header</div>
      <EmptyState variant="dashed" fill icon={Bot} title="Start a conversation" description="Ask the orchestrator." />
    </div>

    <div data-testid="muted" style={{ color: 'rgb(82, 100, 95)', fontSize: 15, lineHeight: 1.5 }}>
      <MarkdownRenderer inherit>{'First paragraph with a [link](#a).\n\nSecond paragraph.'}</MarkdownRenderer>
    </div>

    <ul style={{ display: 'flex', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
      <li><Stat data-testid="tile-info" layout="tile" tone="info" label="Planning" value={2} /></li>
      <li><Stat data-testid="tile-accent" layout="tile" accent="cat-3" label="User Alignment" value={1} /></li>
      <li><Stat data-testid="tile-neutral" layout="tile" label="To do" value={4} /></li>
    </ul>

    <div style={{ inlineSize: 420 }}>
      <Card data-testid="bleed-card" header={<h3 style={{ margin: 0 }}>PR details</h3>}>
        <Flex direction="column" gap={3}>
          <List aria-label="Pull request" marker="none" dividers bleed="var(--cr-space-4)" items={rows} />
          <List aria-label="Facts" marker="none" size="sm" align="baseline" items={[{ id: 'decision', title: 'Review decision', trailing: <Badge tone="danger">Changes requested</Badge> }]} />
          <List aria-label="Checks" marker="none" dividers bleed="var(--cr-space-4)" items={rows} />
        </Flex>
      </Card>
    </div>
  </main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Fixture /></StrictMode>);
