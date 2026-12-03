import { StrictMode } from 'react';
import type { SyntheticEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { MarkdownRenderer } from '../../src/system';
import '../../src/system/styles.css';

const scheme = new URLSearchParams(location.search).get('scheme');
if (scheme) document.documentElement.style.colorScheme = scheme;

const flowchart = [
  '```mermaid',
  'flowchart TD',
  '    UI[React dashboard] <-->|HTTP and WebSocket| API[FastAPI backend]',
  '    CLI[CLI] -->|HTTP| API',
  '    API --> Boards[Boards and chat threads]',
  '    Boards -->|Chat turn| Engine[Run engine]',
  '    Boards --> DB[(SQLite)]',
  '    Engine --> DB',
  '```',
].join('\n');
const sequence = '```mermaid\nsequenceDiagram\n    Coordinator->>PR manager: Prepare and create the PR\n    PR manager-->>Coordinator: PR URL\n```';
const invalid = '```mermaid\nflowchart TD\n    A[Start --> \n```';
const wide = '```mermaid\nflowchart LR\n' + Array.from({ length: 9 }, (_, index) => `    S${index}[Stage ${index + 1} of the release pipeline] --> S${index + 1}`).join('\n') + '\n```';

// Counts events from inside a dialog that React passed on to the section around the Markdown.
const countLeak = (event: SyntheticEvent) => {
  if (event.target instanceof Element && event.target.closest('dialog')) document.body.dataset.leakedEvents = String(Number(document.body.dataset.leakedEvents || 0) + 1);
};

createRoot(document.getElementById('root')!).render(<StrictMode>
  <main style={{ inlineSize: 640, padding: 16, boxSizing: 'border-box' }}>
    <section data-testid="flowchart" onKeyDown={countLeak} onClick={countLeak} onFocus={countLeak}><MarkdownRenderer>{`How the parts connect:\n\n${flowchart}`}</MarkdownRenderer></section>
    <section data-testid="sequence"><MarkdownRenderer>{sequence}</MarkdownRenderer></section>
    <section data-testid="invalid"><MarkdownRenderer>{invalid}</MarkdownRenderer></section>
    <section data-testid="wide"><MarkdownRenderer>{wide}</MarkdownRenderer></section>
  </main>
</StrictMode>);
