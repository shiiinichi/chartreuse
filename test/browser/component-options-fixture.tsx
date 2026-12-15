import { StrictMode, useState } from 'react';
import type { CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { Bot, LayoutDashboard, MessagesSquare, Search, Settings, SlidersHorizontal } from 'lucide-react';
import {
  Badge, Button, ButtonSelect, Checkbox, Disclosure, EmptyState, Form, List, Navbar, NavbarItem, NavbarItemGroup,
  SegmentedControl, SplitButton, Swimlane, Switch, Tabs, TextField,
} from '../../src/system';
import '../../src/system/styles.css';

const options = [{ value: 'board', label: 'Board' }, { value: 'list', label: 'List' }];
const links = (current: string) => [['board', 'Board', LayoutDashboard], ['chat', 'Chat', MessagesSquare], ['settings', 'Settings', Settings]].map(([id, label, icon]) =>
  <NavbarItem key={id as string} href={`#${id}`} icon={icon as typeof Bot} aria-current={id === current ? 'page' : undefined}>{label as string}</NavbarItem>);
const brand = <a href="#home" data-testid="brand-link">A very long product name that needs room</a>;

function ControlledServer() {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  return <Disclosure data-testid="controlled" open={open} onOpenChange={setOpen} title="Controlled server"
    trailing={<><Badge data-testid="controlled-badge">3 tools</Badge><Switch hideLabel label="Give agents the controlled server" checked={on} onChange={event => setOn(event.currentTarget.checked)} /></>}>
    <p>Controlled content.</p>
  </Disclosure>;
}

function Fixture() {
  return <main style={{ display: 'grid', gap: 24, padding: 24, inlineSize: 900 }}>
    <h1>Component options fixture</h1>

    <section aria-label="Segmented controls" style={{ display: 'flex', gap: 16 }}>
      <SegmentedControl data-testid="segmented-default" label="Default" hideLabel name="a" options={options} defaultValue="board" />
      <div style={{ '--cr-segmented-radius': 'var(--cr-radius-md)' } as CSSProperties}>
        <SegmentedControl data-testid="segmented-tight" label="Tight" hideLabel name="b" options={options} defaultValue="board" />
      </div>
      <div style={{ '--cr-segmented-radius': '2px' } as CSSProperties}>
        <SegmentedControl data-testid="segmented-square" label="Square" hideLabel name="c" options={options} defaultValue="board" />
      </div>
    </section>

    <section aria-label="Navbars" style={{ display: 'grid', gap: 16 }}>
      <div style={{ inlineSize: 420 }}>
        <Navbar data-testid="navbar-wrapping" aria-label="Wrapping" brand={brand}>
          <NavbarItemGroup variant="segmented" aria-label="Wrapping pages">{links('board')}</NavbarItemGroup>
        </Navbar>
      </div>
      <div style={{ inlineSize: 420 }}>
        <Navbar data-testid="navbar-single" aria-label="Single line" wrap={false} brand={brand}>
          <NavbarItemGroup variant="segmented" weight="regular" aria-label="Regular pages">{links('chat')}</NavbarItemGroup>
        </Navbar>
      </div>
      <div style={{ inlineSize: 700 }}>
        <Navbar data-testid="navbar-default-group" aria-label="Default group" brand={<span>Brand</span>}>
          <NavbarItemGroup aria-label="Default pages">{links('chat')}</NavbarItemGroup>
          <NavbarItemGroup aria-label="Regular default pages" weight="regular">{links('chat')}</NavbarItemGroup>
        </Navbar>
      </div>
    </section>

    <section aria-label="Disclosures" style={{ display: 'grid', gap: 12, inlineSize: 520 }}>
      <Disclosure data-testid="uncontrolled" title="Uncontrolled server"
        trailing={<><Badge data-testid="uncontrolled-badge">7 tools</Badge><Switch hideLabel label="Give agents the uncontrolled server" /></>}>
        <p>Uncontrolled content.</p>
      </Disclosure>
      <ControlledServer />
      <Disclosure data-testid="semibold" titleWeight="semibold" title={<span>Procedure <span data-testid="muted" style={{ fontWeight: 400 }}>when it applies</span></span>}>
        <p>Steps.</p>
      </Disclosure>
      <div style={{ inlineSize: 280 }}>
        <Disclosure data-testid="plain" variant="plain" defaultOpen title="Completed">
          <div data-testid="plain-body">Finished group</div>
        </Disclosure>
      </div>
    </section>

    <section aria-label="Tabs" style={{ display: 'grid', gap: 16 }}>
      <div style={{ inlineSize: 600 }}>
        <Tabs label="Inset tabs" inset={24} items={[{ value: 'one', label: 'One', icon: SlidersHorizontal, content: <p data-testid="inset-content">One</p> }, { value: 'two', label: 'Two', content: <p>Two</p> }]} />
      </div>
      <div style={{ inlineSize: 600 }}>
        <Tabs label="Padded tabs" inset="1.5rem" panelPadding="24px 1.5rem 0" gap="clamp(4px, 1.5%, 12px)" items={[{ value: 'one', label: 'One', content: <p data-testid="padded-content">One</p> }, { value: 'two', label: 'Two', content: <p>Two</p> }]} />
      </div>
      <div style={{ inlineSize: 600 }}>
        <Tabs label="Default tabs" items={[{ value: 'one', label: 'One', content: <p data-testid="default-content">One</p> }, { value: 'two', label: 'Two', content: <p>Two</p> }]} />
      </div>
      <div data-testid="count-tabs">
        <Tabs label="Counted tabs" items={[{ value: 'one', label: 'One', count: 12, content: <p>One</p> }, { value: 'two', label: 'Two', countLoading: true, count: 12, content: <p>Two</p> }]} />
      </div>
    </section>

    <section aria-label="Lists" style={{ display: 'grid', gap: 16, inlineSize: 400 }}>
      <List aria-label="Flush divided" dividers flush items={[{ id: 'a', title: 'First rule' }, { id: 'b', title: 'Second rule' }, { id: 'c', title: 'Third rule' }]} />
      <List aria-label="Divided" dividers items={[{ id: 'a', title: 'First rule' }, { id: 'b', title: 'Second rule' }]} />
    </section>

    <section aria-label="Badges and buttons" style={{ display: 'grid', gap: 12 }}>
      <div data-testid="badge-box" style={{ inlineSize: 120, border: '1px solid' }}>
        <Badge data-testid="badge-wrap" wrap>Waiting for review by the security team</Badge>
      </div>
      <div style={{ inlineSize: 120 }}><Badge data-testid="badge-nowrap">Waiting for review</Badge></div>
      <div style={{ display: 'flex', gap: 12 }}>
        <Badge data-testid="badge-ghost-flush" variant="ghost" tone="info" dot flush>Working</Badge>
        <Badge data-testid="badge-ghost" variant="ghost" tone="info" dot>Working</Badge>
        <Badge data-testid="badge-soft-flush" flush>Soft</Badge>
      </div>
      <div style={{ inlineSize: 160 }}>
        <Button data-testid="link-wrap" variant="link" wrap>Replace the Claude Code system prompt in sessions</Button>
      </div>
      <div style={{ inlineSize: 160 }}>
        <Button data-testid="secondary-wrap" variant="secondary" wrap>Create your first task group now</Button>
      </div>
    </section>

    <section aria-label="Checkboxes" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Checkbox data-testid="checkbox-hidden" hideLabel label="Complete checklist item 1" hint="A smaller step" />
      <Checkbox data-testid="checkbox-shown" label="Complete checklist item 2" />
      <TextField label="Checklist item 1" hideLabel defaultValue="A smaller step" />
    </section>

    <section aria-label="Split buttons" style={{ display: 'flex', gap: 12 }}>
      <div style={{ inlineSize: 120, display: 'flex' }}>
        <SplitButton data-testid="split-truncate" truncate variant="ghost" icon={Bot} menuLabel="Switch task group" options={options}>DEV-005 ADK Enhancements</SplitButton>
      </div>
      <SplitButton data-testid="split-full" variant="ghost" menuLabel="Switch board" options={options}>GA-004</SplitButton>
    </section>

    <section aria-label="Panels" style={{ display: 'flex', gap: 12 }}>
      <ButtonSelect variant="secondary" panelPadding={5} panelWidth="20rem" content={<p data-testid="panel-content">Filters</p>}>Filters</ButtonSelect>
      <ButtonSelect variant="secondary" content={<p>Default panel</p>}>Default panel</ButtonSelect>
      <SplitButton variant="secondary" menuLabel="Agent" panelPadding={4} panelWidth={240} content={<p>Agent panel</p>}>Ask agent</SplitButton>
    </section>

    <section aria-label="Flush fields" style={{ display: 'flex', gap: 12, alignItems: 'start' }}>
      <div data-testid="flush-panel" style={{ inlineSize: 280, border: '1px solid var(--cr-color-border)' }}>
        <TextField data-testid="flush-input" label="Search views" hideLabel variant="flush" icon={Search} placeholder="Search views" />
        <List data-testid="flush-list" variant="plain" flush aria-label="Views" items={[{ id: 'board', title: 'Board', onClick: () => {} }]} />
      </div>
      {/* In a Form, a flush field keeps its own layout instead of the form's label and control grid. */}
      <Form aria-label="Flush form" style={{ inlineSize: 280 }}>
        <div data-testid="flush-form-panel" style={{ border: '1px solid var(--cr-color-border)' }}>
          <TextField data-testid="flush-form-input" label="Search in a form" hideLabel variant="flush" icon={Search} required />
        </div>
        <TextField data-testid="outline-form-input" label="Outline in a form" hideLabel />
      </Form>
    </section>

    <section aria-label="Collapsible fields" style={{ display: 'flex', gap: 12, alignItems: 'center', inlineSize: 400 }}>
      <span style={{ marginInlineEnd: 'auto' }}>Toolbar</span>
      <TextField data-testid="collapsed-enabled" label="Search enabled" collapsible size="sm" type="search" icon={Search} placeholder="Search" />
      <TextField data-testid="collapsed-disabled" label="Search disabled" collapsible size="sm" type="search" icon={Search} placeholder="Search" disabled />
      <TextField data-testid="filled-disabled" label="Search filled" collapsible size="sm" type="search" icon={Search} placeholder="Search" defaultValue="cards" disabled />
    </section>

    <section aria-label="Loading lanes" style={{ display: 'flex', gap: 12, alignItems: 'start' }}>
      <Swimlane data-testid="lane-loaded" title="To do" count={3} headerStyle="dot" collapsible><p>Card</p></Swimlane>
      <Swimlane data-testid="lane-loading" loading headerStyle="dot" collapsible><p>Placeholder</p></Swimlane>
      <Swimlane data-testid="lane-loaded-tag" title="Doing" count={2}><p>Card</p></Swimlane>
      <Swimlane data-testid="lane-loading-tag" loading><p>Placeholder</p></Swimlane>
      <Swimlane data-testid="lane-loading-titled" title="In review" loading>{null}</Swimlane>
    </section>

    <section aria-label="Lanes" style={{ display: 'flex', gap: 12 }}>
      <Swimlane data-testid="lane-warning" title="Waiting" tone="warning" emptyContent={<EmptyState icon={Bot} title="No cards" description="" />}>{null}</Swimlane>
      <div data-testid="plain-empty"><EmptyState icon={Bot} title="Nothing yet" description="" /></div>
    </section>
  </main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Fixture /></StrictMode>);
