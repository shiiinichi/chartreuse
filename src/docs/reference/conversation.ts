import type { ComponentReference } from './types';

export const conversationReferences: ComponentReference[] = [{
  name: 'Conversation',
  slug: 'conversation',
  summary: 'A chronological transcript with sender and time labels, Markdown agent messages, and optional activity before the message body.',
  importCode: "import { useRef, useState } from 'react';\nimport { AgentActivity, Conversation, MessageComposer, insertQuote } from '@chartreuse/ui';\nimport type { AgentActivityEvent, ConversationMessage } from '@chartreuse/ui';\nimport '@chartreuse/ui/styles.css';",
  usageCode: `const events: AgentActivityEvent[] = [
  { id: 'review', kind: 'agent', title: 'Reviewed the workspace',
    status: 'completed', durationMs: 17900 },
];
const [messages, setMessages] = useState<ConversationMessage[]>([
  { id: 'request', role: 'user', sender: 'You',
    body: 'Can you review the workspace?', timeLabel: '10:51 AM',
    dateTime: '2026-11-18T10:51:00+08:00' },
  { id: 'reply', role: 'agent', sender: 'Codex',
    body: 'The **workspace review** is complete.\\n\\n- Record findings on the task.',
    activity: <AgentActivity events={events} />,
    timeLabel: '10:52 AM', dateTime: '2026-11-18T10:52:00+08:00' },
]);
const [draft, setDraft] = useState('');
const composerRef = useRef<HTMLTextAreaElement>(null);

function sendMessage(body: string) {
  setMessages(current => [...current, { id: \`m-\${current.length}\`, role: 'user', body }]);
}

// The agent is working until its reply follows the latest user turn.
// Selected message text can be quoted into the composer as Markdown.
<Conversation messages={messages} label="Task conversation"
  pending={messages.at(-1)?.role === 'user'}
  onQuote={text => insertQuote(composerRef.current, text)} />
<MessageComposer ref={composerRef} value={draft} onValueChange={setDraft}
  onSend={sendMessage} />`,
  props: [
    { name: 'messages', type: 'readonly ConversationMessage[]', required: true, description: 'Chronological turns, oldest first. Each requires a unique stable id, role, and string body.' },
    { name: 'label', type: 'string', defaultValue: '"Conversation"', description: 'Accessible name for the transcript log.' },
    { name: 'emptyMessage', type: 'string', defaultValue: '"No messages."', description: 'Text shown when there are no messages and no pending response.' },
    { name: 'pending', type: 'boolean', defaultValue: 'false', description: 'Shows a pending-response indicator after the existing turns without moving focus or scrolling.' },
    { name: 'pendingLabel', type: 'string', defaultValue: '"Agent is working…"', description: 'Visible pending-response text. Use the actual sender name when known.' },
    { name: 'announce', type: 'boolean', defaultValue: 'false', description: 'Opt-in polite announcements of message count, last sender, and pending state. Streaming body changes are not reread.' },
    { name: 'systemMessages', type: "'note' | 'divider'", defaultValue: "'note'", description: 'How system messages read. note indents them behind a 2px left rule. divider centres the sender and text under a full-width rule 12px above them, for a notice such as "New conversation" between turns.' },
    { name: 'onQuote', type: '(text: string, message: ConversationMessage) => void', description: 'Opt-in. Shows a Quote button beside text selected within one message body and calls this with the selection and its message. Markdown messages give the selection as Markdown; text messages give plain text. Pass the text to insertQuote to add it to a MessageComposer.' },
    { name: 'quoteLabel', type: 'string', defaultValue: '"Quote"', description: 'Visible text and accessible name of the Quote button.' },
    { name: 'className', type: 'string', description: 'Additional classes on the transcript log wrapper.' },
    { name: 'ref', type: 'Ref<HTMLDivElement>', description: 'Native React 19 ref to the transcript log wrapper.' },
  ],
  nativeElement: 'div[role="log"] containing an ordered list of message articles',
  nativeProps: 'Inherits native div props/ref except children, role, aria-live, and aria-label. The transcript is explicitly aria-live="off"; announce uses a separate concise polite status region. Native events and classes target the log wrapper.',
  notes: [
    'ConversationMessage is { id, role, body, sender?, timeLabel?, dateTime?, format?, activity?, status? }. status puts content such as a Badge and a Retry button in the header between the sender and the time; the activity’s parts and the body then each span the message below that row, 8px apart. Pass status: null to keep that layout while a message has no status. Roles are user, agent, and system. Default sender labels are You, Agent, and System. Keep IDs stable while a message streams.',
    'Agent bodies use MarkdownRenderer by default; user and system bodies remain plain text with preserved line breaks. Set format to text or markdown explicitly when a turn needs a different treatment.',
    'MarkdownRenderer supports explicit breaks in table cells, skips other raw HTML and applies react-markdown’s default URL filter. Code blocks and wide tables scroll within their containers. Message bodies are strings.',
    'The activity slot appears between the message header and body. Compose AgentActivity there and supply recorded work in chronological order.',
    'Supply timeLabel for human-readable time and dateTime for an optional native time value. The component does not parse dates, infer a timezone, or generate changing relative labels.',
    'Conversation displays the transcript; MessageComposer, Drawer, and application state own sending, hosting, and scrolling. New messages never force focus or scroll. Only enable announcements for the active transcript when its host does not already announce new turns.',
    'With onQuote, a Quote button appears beside a nonempty selection inside one message body, below its end (above its start for a backward selection). It hides when the selection collapses, leaves the body, or spans several messages; headers, activity, and code-block toolbars are not quotable. Tab from a pointer selection reaches the button; Escape dismisses it and clears the selection. Pressing it clears the selection, so onQuote should move focus, as insertQuote does.',
    'Quoted Markdown keeps emphasis, inline code, links, lists, tables, block quotes, and fenced code with its language. A selection inside inline code, a list item, or a code block keeps that wrapper. Anything else falls back to its text.',
    'Markdown fragment links retain native navigation. An application using hashes for routing should handle same-document Markdown links within its preview; the documentation example does so without changing its route.',
  ],
}];
