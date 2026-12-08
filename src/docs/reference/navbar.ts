import type { ComponentReference } from './types';

export const siteNavbarExample = {
  importCode: "import { BrandMark, Flex, Navbar, NavbarItem } from '@chartreuse/ui';\nimport '@chartreuse/ui/styles.css';",
  usageCode: `export function SiteNavbar() {
  // Set width="full" to use the full available width.
  return (
    <Navbar
      size="lg"
      width="comfortable"
      surface="evergreen"
      aria-label="Workspace"
      brand={<a href="/"><BrandMark /><span>Workspace</span></a>}
      actions={<a href="/account">Account</a>}
    >
      <Flex align="center" wrap gap={2}>
        <NavbarItem href="/projects" aria-current="page">Projects</NavbarItem>
        <NavbarItem href="/activity">Activity</NavbarItem>
        <NavbarItem href="/settings">Settings</NavbarItem>
      </Flex>
    </Navbar>
  );
}`,
};

export const workspaceNavbarExample = {
  importCode: "import { useState } from 'react';\nimport { Badge, Checkbox, Flex, Navbar, NavbarItem, Progress, Text, WorkspaceContent } from '@chartreuse/ui';\nimport '@chartreuse/ui/styles.css';",
  usageCode: `export function ReleaseWorkspace() {
  const [verified, setVerified] = useState(false);

  return (
    <Navbar
      variant="workspace"
      surface="evergreen"
      aria-label="Release workspace"
      brand={<Text bold>Chartreuse</Text>}
      workspaceProps={{ style: { blockSize: '32rem' } }}
      leftSidebar={{
        label: 'Releases',
        width: 206,
        defaultOpen: true,
        storageKey: 'release-workspace:releases',
        children: <nav aria-label="Release versions">
          <Flex direction="column" gap={1}>
            <NavbarItem href="/releases/1.8.0" aria-current="page">Workspace navigation</NavbarItem>
            <NavbarItem href="/releases/1.7.0">Activity details</NavbarItem>
          </Flex>
        </nav>,
      }}
      rightSidebar={{
        label: 'Activity',
        width: 224,
        defaultOpen: true,
        children: <ul><li>Maya approved the keyboard flow.</li><li>Tomas checked the mobile layout.</li></ul>,
      }}
      workspaceContent={
        <WorkspaceContent as="section">
          <Text size="small">v1.8.0</Text>
          <Text size="heading-3">Workspace navigation</Text>
          <Badge tone="warning" dot>In review</Badge>
          <Progress label="Release checks" value={verified ? 1 : 0} max={1} showLabel />
          <Checkbox label="Keyboard flow" checked={verified} onChange={event => setVerified(event.currentTarget.checked)} />
        </WorkspaceContent>
      }
    />
  );
}`,
};

export const navbarItemGroupExample = {
  importCode: "import { Bot, LayoutDashboard, Settings } from 'lucide-react';\nimport { Navbar, NavbarItem, NavbarItemGroup } from '@chartreuse/ui';\nimport '@chartreuse/ui/styles.css';",
  usageCode: `export function PageSwitcher({ page, compact }: { page: string; compact: boolean }) {
  const current = (id: string) => (page === id ? 'page' : undefined);
  return (
    <Navbar surface="evergreen" aria-label="Dashboard">
      <NavbarItemGroup variant="segmented" iconOnly={compact} aria-label="Pages">
        <NavbarItem href="/board" icon={LayoutDashboard} aria-current={current('board')}>Board</NavbarItem>
        <NavbarItem href="/agents" icon={Bot} aria-current={current('agents')}>Agents</NavbarItem>
        <NavbarItem href="/settings" icon={Settings} aria-current={current('settings')}>Settings</NavbarItem>
      </NavbarItemGroup>
    </Navbar>
  );
}`,
};

export const navbarReferences: ComponentReference[] = [{
  name: 'Navbar', slug: 'navbar',
  summary: 'A responsive navigation bar with selectable surfaces and a workspace variant with full-height collapsible sidebars.',
  importCode: "import { useState } from 'react';\nimport { Badge, BrandMark, Checkbox, Flex, Navbar, NavbarItem, Progress, Text, WorkspaceContent } from '@chartreuse/ui';\nimport '@chartreuse/ui/styles.css';",
  usageCode: `${siteNavbarExample.usageCode}\n\n${workspaceNavbarExample.usageCode}`,
  nativeElement: 'nav',
  nativeProps: 'Native attributes, events, className, style, and the React 19 ref target the nav element.',
  props: [
    { name: 'size', type: "'md' | 'lg'", defaultValue: "'md'", description: 'Large adds vertical padding, taller link targets, and larger text.' },
    { name: 'width', type: "'comfortable' | 'full'", defaultValue: "'comfortable'", description: 'Comfortable centers the content within the shared width cap. Full lets the content span the available parent width. Both retain responsive gutters.' },
    { name: 'variant', type: "'default' | 'workspace'", defaultValue: "'default'", description: 'Default renders the navigation bar. Workspace places the bar above the central content, with optional full-height sidebars on either side.' },
    { name: 'surface', type: "'white' | 'evergreen'", description: 'Select the Navbar background and its foreground palette independently of its layout. Omit to use the variant’s default palette.' },
    { name: 'wrap', type: 'boolean', defaultValue: 'true', description: 'Set false to keep the bar on one line at every width. The links and actions keep their width at the end of the bar, and the brand gives way first: it shrinks and clips what no longer fits, so give long brand content its own ellipsis. Pair it with NavbarItemGroup iconOnly to keep the links narrow. By default the content wraps onto a second row when space runs out.' },
    { name: 'brand', type: 'ReactNode', description: 'Content at the start of the bar, typically a home link with a wordmark.' },
    { name: 'children', type: 'ReactNode', description: 'Navbar items and other content. Use Flex to group items and set their alignment, gaps, and wrapping.' },
    { name: 'actions', type: 'ReactNode', description: 'Content at the end of the bar, such as an account link or action button.' },
    { name: 'leftSidebar', type: 'NavbarSidebarProps', description: 'Workspace sidebar and toggle at the start of the layout. Supply label and children. See the leftSidebar fields below.' },
    { name: 'rightSidebar', type: 'NavbarSidebarProps', description: 'Workspace sidebar and toggle at the end of the layout. Accepts the same fields as leftSidebar, listed below.' },
    { name: 'leftSidebar.label', type: 'string', required: true, description: 'Accessible name for the sidebar and its toggle, and the default header text.' },
    { name: 'leftSidebar.children', type: 'ReactNode', required: true, description: 'Sidebar body content.' },
    { name: 'leftSidebar.toggleIcon', type: 'IconSource', defaultValue: "Menu (left), PanelRight (right)", description: 'Toggle icon in the Navbar: a hamburger menu icon by default for the left sidebar and a PanelRight sidebar icon for the right sidebar. Accepts a Lucide icon, a custom React SVG component, or an inline SVG element. Shown in both states unless openToggleIcon is set.' },
    { name: 'leftSidebar.openToggleIcon', type: 'IconSource', defaultValue: 'toggleIcon', description: 'Toggle icon while the sidebar is open, such as X or PanelLeftClose.' },
    { name: 'leftSidebar.defaultOpen', type: 'boolean', defaultValue: 'false', description: 'Initial open state when uncontrolled.' },
    { name: 'leftSidebar.open', type: 'boolean', description: 'Controlled open state. Use with onOpenChange.' },
    { name: 'leftSidebar.onOpenChange', type: '(open: boolean) => void', description: 'Called when the toggle opens or closes the sidebar.' },
    { name: 'leftSidebar.storageKey', type: 'string', description: 'Remembers the uncontrolled open state in localStorage under this key.' },
    { name: 'leftSidebar.header', type: 'ReactNode', description: 'Header content. Defaults to label.' },
    { name: 'leftSidebar.footer', type: 'ReactNode', description: 'Footer content below the scrolling body.' },
    { name: 'leftSidebar.width', type: 'number', defaultValue: '280', description: 'Sidebar width in pixels.' },
    { name: 'leftSidebar.maxWidth', type: 'number', description: 'Maximum sidebar width in pixels.' },
    { name: 'leftSidebar.minWidth', type: 'number', description: 'Width in pixels the sidebar keeps instead of narrowing to leave the center room, up to the workspace width. Set it to width to keep the sidebar at a fixed width.' },
    { name: 'leftSidebar.variant', type: "'flush' | 'floating'", defaultValue: "'flush'", description: 'Sidebar surface style.' },
    { name: 'leftSidebar.contentLabel', type: 'string', defaultValue: "'Sidebar content'", description: 'Accessible name for the scrolling body.' },
    { name: 'workspaceContent', type: 'ReactNode', description: 'Content below the bar in the center column. The bar and content expand into the space freed by closed sidebars.' },
    { name: 'workspaceProps', type: "Omit<ComponentPropsWithRef<'div'>, 'children' | 'dangerouslySetInnerHTML'>", description: 'Native props for the workspace shell. Set style.blockSize to use a height within an enclosing layout.' },
    { name: 'aria-label', type: 'string', defaultValue: "'Primary'", description: 'Accessible name for the navigation landmark.' },
  ],
  notes: [
    'Large can be combined with every variant. The workspace bar fills the center column.',
    'The bar surface spans the parent. The width setting applies to the inner row of links, branding, and actions.',
    'Current links use a solid evergreen highlight by default. The evergreen surface uses Light Evergreen for current links. Use native style to supply a custom background and colorScheme.',
    'The deprecated dark-green variant is an alias for the default layout with the evergreen surface. Existing callers can migrate to surface="evergreen".',
    'NavbarItem links retain their styles inside Flex. Direct native anchors and router links also receive the navbar link styles. Mark the current route with aria-current="page".',
    'Content wraps in reading order when space is limited. Give each navigation landmark a distinct name when a page contains multiple navigations.',
    'The workspace shell fills the viewport height by default. Each open sidebar spans the shell from top to bottom alongside both the bar and content. Its body scrolls between its header and footer. Each sidebar header is at least as tall as the Navbar and grows when its content needs more space.',
    'Each sidebar starts closed. Use defaultOpen to set its initial state, or open with onOpenChange to control it. Set storageKey to remember the uncontrolled open state in localStorage across visits. Server rendering uses defaultOpen and the stored state applies after hydration.',
    'Provide a distinctive label for each sidebar. Each toggle is a ghost icon button that looks the same open or closed; aria-expanded reports its state. Each toggle sits as far from its side edge as from the top and bottom of the Navbar, so its icon has an even inset. Use toggleIcon to replace the default icon (Menu on the left, PanelRight on the right) with a Lucide icon, a custom React SVG component, or an inline SVG element. Add openToggleIcon to show a different icon while the sidebar is open.',
    'A sidebar stays open while you work in the center. Only its Navbar toggle closes and reopens it. When a sidebar closes with focus inside it, focus returns to its toggle.',
  ],
}, {
  name: 'NavbarItem', slug: 'navbar-item',
  summary: 'A navbar item for a navigation link, a control, or custom display content.',
  importCode: "import { Badge, Flex, Navbar, NavbarItem } from '@chartreuse/ui';\nimport '@chartreuse/ui/styles.css';",
  usageCode: `export function WorkspaceLinks() {
  return (
    <Navbar size="lg" aria-label="Workspace">
      <Flex align="center" wrap gap={2}>
        <NavbarItem href="/projects" aria-current="page">Projects</NavbarItem>
        <NavbarItem href="/activity">Activity</NavbarItem>
        <NavbarItem><Badge tone="info">Read only</Badge></NavbarItem>
      </Flex>
    </Navbar>
  );
}`,
  nativeElement: 'a or div',
  nativeProps: 'With href, native anchor props and the ref target the link. Omit href to pass div props and a ref to a content container.',
  props: [
    { name: 'href', type: 'string', description: 'Destination URL. Set this to render a native link.' },
    { name: 'children', type: 'ReactNode', description: 'A link label, control, status badge, or other React content.' },
    { name: 'aria-current', type: "AriaAttributes['aria-current']", description: 'Mark a link to the current destination with "page".' },
    { name: 'icon', type: 'IconSource', description: 'Decorative icon before the label: a Lucide icon, a custom React SVG component, or an inline SVG element. Inside an iconOnly NavbarItemGroup the label is visually hidden and stays the accessible name.' },
    { name: 'variant', type: "'default' | 'row' | 'plain'", defaultValue: "'default'", description: 'row draws a full-width sidebar row: leading content, a label that ends in an ellipsis, and trailing content, 8px 12px padding, a 4% hover fill, and an evergreen current row (aria-current="page") marked by a 3px chartreuse bar, with the text, muted, border, info, and success colors recolored for the evergreen. plain is a link that reads as the text around it, with no padding, fill, or current style, such as a card title with a stretched hit area. Row hooks: --cr-navbar-row-padding, --cr-navbar-row-radius, --cr-navbar-row-color, --cr-navbar-row-weight, --cr-navbar-row-divider (a border above the row), and --cr-navbar-row-marker-inset.' },
    { name: 'leading', type: 'ReactNode', description: 'With variant="row": content before the label, such as an ID in code or a status icon, laid out in a row with 8px gaps.' },
    { name: 'trailing', type: 'ReactNode', description: 'With variant="row": content after the label, such as a count. It keeps its width while the label shrinks.' },
  ],
  notes: [
    'Omit href to place controls or display content in the navbar. Interactive children use their own semantics and focus behavior.',
    'Group related page links in NavbarItemGroup. Its segmented variant draws them as a page switcher.',
    'NavbarItem gets its minimum height from the surrounding Navbar size.',
    'The current link uses a solid highlight and stronger text weight.',
  ],
}, {
  name: 'NavbarItemGroup', slug: 'navbar-item-group',
  summary: 'A row of related NavbarItem links, optionally drawn as a segmented page switcher with the current page filled.',
  importCode: navbarItemGroupExample.importCode,
  usageCode: navbarItemGroupExample.usageCode,
  nativeElement: 'div',
  nativeProps: 'Native div attributes, className, style, and the React 19 ref target the group. With aria-label or aria-labelledby the group gets role="group" unless you pass another role.',
  props: [
    { name: 'variant', type: "'default' | 'segmented'", defaultValue: "'default'", description: 'Default lays the items out in a wrapping row. Segmented draws a rounded track; the link marked aria-current="page" is filled and the others are muted until hovered.' },
    { name: 'iconOnly', type: 'boolean', defaultValue: 'false', description: 'Visually hides the labels of items that have an icon, for narrow navbars. Each label stays the link\u2019s accessible name, and a string label also becomes its title tooltip.' },
    { name: 'weight', type: "'regular' | 'medium'", defaultValue: "'medium'", description: 'Link text weight. medium keeps 550, and 650 for the current link in the default variant. regular sets every link, the current one included, to 400, for a bar where the filled current item already shows the page.' },
    { name: 'children', type: 'ReactNode', required: true, description: 'NavbarItem links. Direct native anchors and router links also receive the segmented styles.' },
    { name: 'aria-label', type: 'string', description: 'Names the group, such as "Pages". Optional inside a named Navbar.' },
  ],
  notes: [
    'Items stay native links: they open in a new tab, follow the normal Tab order, and keep their own click handlers. Mark the current page with aria-current="page". This is not a radio group; use SegmentedControl to choose a value in a form.',
    'The segmented track is as tall as a Navbar item: 40px in a md Navbar and 48px in a lg Navbar, with links 32px and 40px tall. On coarse pointers links grow to 44px.',
    'On the evergreen surface the track is translucent paper, the current link uses Light Evergreen with paper text, and the others use muted paper text. On the white and theme surfaces the track is subtle and the current link sits on the surface color with a small shadow.',
    'Each link uses --cr-radius-md, like every Chartreuse corner, and the track adds its 4px inset so the curves stay parallel. Override --cr-navbar-segment-* on the group to restyle it; chartreuse token NavbarItemGroup lists them.',
    'Segmented links draw a focus ring on :focus-visible. The segmented track does not wrap; set iconOnly when the Navbar is narrow.',
  ],
}];
