import { lazy, Suspense } from 'react';
import { ActivityItemDemo, BlockquoteDemo } from './ContentBlocksDemo';
import { AgentActivityBranchesDemo, AgentActivityDemo } from './AgentActivityDemo';
import { ButtonSelectDemo } from './ButtonSelectDemo';
import { SplitButtonDemo } from './SplitButtonDemo';
import { MenuDemo } from './MenuDemo';
import { CommentThreadDemo } from './CommentThreadDemo';
import { RunStatusDemo } from './RunStatusDemo';
import { DisclosurePage } from './DisclosurePage';
import { FieldsetPage } from './FieldsetPage';
import { GridDemo } from './GridDemo';
import { GridSpacerDemo } from './GridSpacerDemo';
import { MasonryDemo, MasonryItemDemo, MasonrySpacerDemo } from './MasonryDemo';
import { FlexDemo } from './FlexDemo';
import { FormDemo, FormLayoutDemo } from './FormDemo';
import { TooltipDemo } from './TooltipDemo';
import { ModalsPage } from './ModalsPage';
import { NavbarDemo, NavbarItemDemo, NavbarItemGroupDemo } from './NavbarDemo';
import { NumberInputDemo } from './NumberInputDemo';
import { PathSelectorDemo } from './PathSelectorDemo';
import { SegmentedControlDemo } from './SegmentedControlDemo';
import { SidebarDemo } from './SidebarDemo';
import { SliderDemo } from './SliderDemo';
import { StatDemo, StatGroupDemo } from './StatDemo';
import { SwimlaneDemo } from './SwimlaneDemo';
import { ChipGroupDemo, SegmentedProgressDemo, SwimlaneGroupDemo, ToggleChipDemo } from './BoardRecipesDemo';
import { ChipDemo } from './ChipDemo';
import { TextDemo } from './TextDemo';
import { TreeDemo } from './TreeDemo';
import { WorkspaceContentDemo } from './WorkspaceContentDemo';
import { Showcase } from './shared';
import { componentReferences } from './reference';
import { Text } from '../system';

const CoreScenarios = lazy(() => import('./CoreScenarios').then(module => ({ default: module.CoreScenarios })));
const FormScenarios = lazy(() => import('./FormScenarios').then(module => ({ default: module.FormScenarios })));
const LayoutScenarios = lazy(() => import('./LayoutScenarios').then(module => ({ default: module.LayoutScenarios })));
const MarkdownPage = lazy(() => import('./MarkdownPage').then(module => ({ default: module.MarkdownPage })));
const ConversationDemo = lazy(() => import('./ConversationDemo').then(module => ({ default: module.ConversationDemo })));
const PaginationDemo = lazy(() => import('./PaginationDemo').then(module => ({ default: module.PaginationDemo })));
const TableDemo = lazy(() => import('./TableDemo').then(module => ({ default: module.TableDemo })));
const TimelineDemo = lazy(() => import('./TimelineDemo').then(module => ({ default: module.TimelineDemo })));
const ListDemo = lazy(() => import('./ListDemo').then(module => ({ default: module.ListDemo })));
const StepsDemo = lazy(() => import('./StepsDemo').then(module => ({ default: module.StepsDemo })));

const demosWithOwnShowcases = new Set([
  'ActivityItem', 'AgentActivity', 'AgentActivityBranches', 'AgentCard', 'Alert', 'Autocomplete', 'Avatar',
  'AvatarGroup', 'Badge', 'Blockquote', 'BrandMark', 'Breadcrumbs', 'Button', 'ButtonSelect',
  'CalloutBanner', 'Card', 'Checkbox', 'Chip', 'CommentThread', 'Conversation', 'Dialog', 'Disclosure',
  'Divider', 'Drawer', 'EmptyState', 'Fieldset', 'FilePicker', 'Flex', 'Form', 'FormLayout', 'Grid', 'GridItem', 'GridSpacer',
  'Masonry', 'MasonryItem', 'MasonrySpacer',
  'IconButton', 'List', 'MarkdownRenderer', 'MessageComposer', 'Navbar', 'NumberInput', 'PagePanel', 'Pagination',
  'PathSelector', 'Progress', 'SegmentedControl', 'Select', 'Sidebar', 'Skeleton',
  'Menu', 'RunStatus', 'Slider', 'Spinner', 'SplitButton', 'Stat', 'StatGroup', 'Swimlane', 'SwimlaneGroup', 'Switch', 'Table', 'Tabs', 'TaskCard',
  'Steps', 'Text', 'TextArea', 'TextField', 'Timeline', 'ToastProvider', 'Tooltip', 'Tree', 'WorkspaceContent', 'WorkspaceLayout',
]);

/** Scenario galleries own their frames; new simple playgrounds get a shared fallback. */
export function ComponentPlayground({ name, code }: { name: string; code?: string }) {
  if (demosWithOwnShowcases.has(name)) return <ComponentPlaygroundContent name={name} />;
  const reference = componentReferences.find(item => item.name === name);
  const source = code ?? [reference?.importCode, reference?.usageCode].filter(Boolean).join('\n\n');
  const title = `${name.replace(/([a-z0-9])([A-Z])/g, '$1 $2')} example`;
  return <Showcase title={title} description="Interactive example and React usage." code={source}><ComponentPlaygroundContent name={name} /></Showcase>;
}

function ComponentPlaygroundContent({ name }: { name: string }) {
  switch (name) {
    case 'Button':
    case 'Badge':
    case 'Avatar':
    case 'AvatarGroup':
    case 'IconButton':
    case 'Card':
    case 'Alert':
    case 'Progress':
    case 'Skeleton':
    case 'Spinner':
    case 'EmptyState':
    case 'Tabs':
    case 'Breadcrumbs':
    case 'BrandMark':
    case 'Divider':
    case 'ToastProvider':
      return <Suspense fallback={<Text size="body" className="muted">Loading examples…</Text>}><CoreScenarios name={name} /></Suspense>;
    case 'TextField':
    case 'TextArea':
    case 'Select':
    case 'Checkbox':
    case 'Radio':
    case 'Switch':
    case 'Autocomplete':
    case 'FilePicker':
    case 'MessageComposer':
      return <Suspense fallback={<Text size="body" className="muted">Loading examples…</Text>}><FormScenarios name={name} /></Suspense>;
    case 'AgentCard':
    case 'CalloutBanner':
    case 'TaskCard':
    case 'Drawer':
    case 'PagePanel':
    case 'GridItem':
      return <Suspense fallback={<Text size="body" className="muted">Loading examples…</Text>}><LayoutScenarios name={name} /></Suspense>;
    case 'ActivityItem': return <ActivityItemDemo />;
    case 'AgentActivity': return <AgentActivityDemo />;
    case 'AgentActivityBranches': return <AgentActivityBranchesDemo />;
    case 'Blockquote': return <BlockquoteDemo />;
    case 'ButtonSelect': return <ButtonSelectDemo />;
    case 'SplitButton': return <SplitButtonDemo />;
    case 'Menu': return <MenuDemo />;
    case 'CommentThread': return <CommentThreadDemo />;
    case 'RunStatus': return <RunStatusDemo />;
    case 'Conversation': return <Suspense fallback={<Text size="body" className="muted">Loading conversation example…</Text>}><ConversationDemo /></Suspense>;
    case 'Dialog': return <ModalsPage showGuidance={false} />;
    case 'Disclosure': return <DisclosurePage showGuidance={false} />;
    case 'Fieldset': return <FieldsetPage showGuidance={false} />;
    case 'Form': return <FormDemo />;
    case 'FormLayout': return <FormLayoutDemo />;
    case 'Flex': return <FlexDemo />;
    case 'Grid': return <GridDemo />;
    case 'GridSpacer': return <GridSpacerDemo />;
    case 'Masonry': return <MasonryDemo />;
    case 'MasonryItem': return <MasonryItemDemo />;
    case 'MasonrySpacer': return <MasonrySpacerDemo />;
    case 'List': return <Suspense fallback={<Text size="body" className="muted">Loading examples…</Text>}><ListDemo /></Suspense>;
    case 'MarkdownRenderer': return <Suspense fallback={<Text size="body" className="muted">Loading Markdown example…</Text>}><MarkdownPage /></Suspense>;
    case 'Navbar': return <NavbarDemo />;
    case 'NavbarItem': return <NavbarItemDemo />;
    case 'NavbarItemGroup': return <NavbarItemGroupDemo />;
    case 'NumberInput': return <NumberInputDemo />;
    case 'Pagination': return <Suspense fallback={<Text size="body" className="muted">Loading examples…</Text>}><PaginationDemo /></Suspense>;
    case 'PathSelector': return <PathSelectorDemo />;
    case 'SegmentedControl': return <SegmentedControlDemo />;
    case 'Sidebar': return <SidebarDemo />;
    case 'Slider': return <SliderDemo />;
    case 'Stat': return <StatDemo />;
    case 'StatGroup': return <StatGroupDemo />;
    case 'Steps': return <Suspense fallback={<Text size="body" className="muted">Loading examples…</Text>}><StepsDemo /></Suspense>;
    case 'Swimlane': return <SwimlaneDemo />;
    case 'SwimlaneGroup': return <SwimlaneGroupDemo />;
    case 'ToggleChip': return <ToggleChipDemo />;
    case 'Chip': return <ChipDemo />;
    case 'ChipGroup': return <ChipGroupDemo />;
    case 'SegmentedProgress': return <SegmentedProgressDemo />;
    case 'Table': return <Suspense fallback={<Text size="body" className="muted">Loading examples…</Text>}><TableDemo /></Suspense>;
    case 'Text': return <TextDemo />;
    case 'Timeline': return <Suspense fallback={<Text size="body" className="muted">Loading examples…</Text>}><TimelineDemo /></Suspense>;
    case 'Tree': return <TreeDemo />;
    case 'Tooltip': return <TooltipDemo />;
    case 'WorkspaceContent': return <WorkspaceContentDemo />;
    case 'WorkspaceLayout': return <WorkspaceContentDemo page="workspace-layout" />;
    default: throw new Error(`No live example registered for ${name}.`);
  }
}
