import type { ComponentTokenDoc, RuntimeVariableDefinition, TokenDefinition } from './types';

const systemFile = (name: string) => `src/system/${name}`;
const globals = (...groups: readonly string[][]) => [...new Set(groups.flat())].sort();
const names = (value: string) => [...new Set(value.trim().split(/\s+/).map(name => `--cr-${name}`))];
const fieldGlobals = names('font-sans color-text color-muted color-danger color-surface color-input-border color-focus radius-md');
// IconButton defaults to Button's ghost variant. Primary/accent/danger button
// palettes and the primary-button hover shadow are not active for that variant.
const ghostButtonGlobals = names('font-sans color-text color-subtle radius-md duration-fast');
const primaryButtonGlobals = names('font-sans color-text radius-md duration-fast color-primary color-on-primary shadow-sm');
const markdownGlobals = globals(names('color-text color-muted color-success color-success-bg color-border color-subtle color-canvas color-active font-sans font-mono radius-md radius-md'), ghostButtonGlobals);
const gridGapGlobals = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map(step => `--cr-space-${step}`);
const tiers = ['base', 'sm', 'md', 'lg', 'xl'] as const;

function responsiveVariables(prefix: string, owner: string, purpose: string): RuntimeVariableDefinition[] {
  return tiers.map(tier => ({
    name: `--cr-${prefix}-${tier}`,
    description: `${purpose} at the ${tier} container tier.`,
    source: { file: systemFile('Grid.tsx'), detail: `variables('${prefix}', …) creates the five exact tier names; ${owner} supplies these inline.` },
    notes: ['Use the documented responsive props. These values are controlled by the layout implementation and are not independent design tokens.'],
  }));
}
const gridRuntime: RuntimeVariableDefinition[] = [
  ...responsiveVariables('grid-columns', 'Grid.columns', 'Normalized column count'),
  ...responsiveVariables('grid-row-gap', 'Grid.gap/rowGap', 'Resolved shared-space row gap'),
  ...responsiveVariables('grid-column-gap', 'Grid.gap/columnGap', 'Resolved shared-space column gap'),
  ...responsiveVariables('grid-align', 'Grid.align', 'Item block-axis alignment'),
  ...responsiveVariables('grid-justify', 'Grid.justify', 'Item inline-axis alignment'),
  ...['columns', 'row-gap', 'column-gap'].map(name => ({
    name: `--cr-grid-${name}`,
    description: `The active ${name} value selected by the current container breakpoint.`,
    source: { file: systemFile('grid.css'), selector: '.cr-grid-layout', detail: 'Base and 480/768/1024/1280px container-query rules select their corresponding inline tier values.' },
    notes: ['Owned by the grid’s responsive layout; configure columns/gap/rowGap/columnGap instead.'],
  })),
];
const gridItemRuntime: RuntimeVariableDefinition[] = [
  ...responsiveVariables('grid-item-span', 'GridItem.span', 'Column span'),
  ...responsiveVariables('grid-item-rows', 'GridItem.rowSpan', 'Row span'),
  ...responsiveVariables('grid-item-align', 'GridItem.align', 'Item block-axis self-alignment'),
  ...responsiveVariables('grid-item-justify', 'GridItem.justify', 'Item inline-axis self-alignment'),
  ...['span', 'rows'].map(name => ({
    name: `--cr-grid-item-${name}`,
    description: `The active item ${name} selected at the current parent Grid container tier.`,
    source: { file: systemFile('grid.css'), selector: '.cr-grid-item', detail: 'Base and responsive rules select the corresponding GridItem inline value.' },
    notes: ['Use span/rowSpan. Column spans also consume the parent-owned --cr-grid-columns and are clamped to its actual track count.'],
  })),
];

const gridSpacerRuntime: RuntimeVariableDefinition[] = [
  ...gridItemRuntime,
  ...responsiveVariables('grid-spacer-display', 'GridSpacer.visible', 'Whether the cell uses block or none display'),
];

const calloutPalette: TokenDefinition[] = [
  {
    name: '--cr-color-text', description: 'Local text palette available to content and action descendants.', type: 'color', defaultValue: 'var(--cr-paper)',
    source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' },
    sources: [{ file: systemFile('callout-banner.css'), selector: '.cr-callout-banner-action', detail: 'The action scope reassigns this name to var(--cr-chartreuse).' }],
    references: ['--cr-paper', '--cr-chartreuse'],
    notes: ['This local declaration shadows the root token with the same name. The action wrapper has a second local assignment, so override that scope separately when needed.'],
  },
  { name: '--cr-color-muted', description: 'Supporting text on the evergreen banner.', type: 'color', defaultValue: '#fffdf6c2', source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' }, notes: ['A fixed translucent paper literal; it is not an alias of the root muted semantic color.'] },
  { name: '--cr-color-primary', description: 'Local primary color for components supplied in a banner slot.', type: 'color', defaultValue: 'var(--cr-chartreuse)', source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' }, references: ['--cr-chartreuse'] },
  { name: '--cr-color-on-primary', description: 'Foreground for a primary action supplied in the banner.', type: 'color', defaultValue: 'var(--cr-evergreen)', source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' }, references: ['--cr-evergreen'] },
  { name: '--cr-color-surface', description: 'Local surface color inherited by supplied child components.', type: 'color', defaultValue: 'var(--cr-evergreen)', source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' }, references: ['--cr-evergreen'] },
  { name: '--cr-color-subtle', description: 'Local subtle surface used by supplied controls, including ghost action hover.', type: 'color', defaultValue: '#14534a', source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' } },
  { name: '--cr-color-border', description: 'Local border color inherited by supplied content.', type: 'color', defaultValue: '#48766b', source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' } },
  { name: '--cr-color-input-border', description: 'Local input/secondary-control border color for supplied content.', type: 'color', defaultValue: '#b9d29f', source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' } },
  { name: '--cr-color-focus', description: 'Inherited override for the supplied content’s active field styling.', type: 'color', defaultValue: 'var(--cr-chartreuse)', source: { file: systemFile('callout-banner.css'), selector: '.cr-callout-banner' }, references: ['--cr-chartreuse'] },
];

const sliderHooks: TokenDefinition[] = [
  {
    name: '--cr-slider-track-size', description: 'Track thickness and the thumb’s centering calculation.', type: 'length', defaultValue: '6px',
    source: { file: systemFile('slider.css'), selector: '.cr-slider-input', detail: 'Used by WebKit and Firefox track/progress rules and the WebKit thumb offset.' },
    notes: ['Assigned on the native input. Override the input itself (including its forwarded style prop), not only an ancestor.'],
  },
  {
    name: '--cr-slider-thumb-size', description: 'Thumb width and height in both supported range-control engines.', type: 'length', defaultValue: '20px',
    source: { file: systemFile('slider.css'), selector: '.cr-slider-input' },
    sources: [{ file: systemFile('slider.css'), selector: '.cr-slider-input', detail: '@media (pointer: coarse) assigns 24px.' }],
    responsive: '24px for coarse pointers; 20px otherwise.',
    notes: ['The range target’s 40px/44px block size is a separate literal CSS value, not this token.'],
  },
  {
    name: '--cr-slider-fill', description: 'Filled track and thumb color.', type: 'color', defaultValue: 'var(--cr-color-active)',
    source: { file: systemFile('slider.css'), selector: '.cr-slider-input' },
    sources: [{ file: systemFile('slider.css'), selector: ".cr-slider-input[aria-invalid='true']", detail: 'Validation assigns var(--cr-color-danger).' }, { file: systemFile('slider.css'), selector: '.cr-slider-input', detail: '@media (forced-colors: active) assigns Highlight; native thumb overrides use ButtonText.' }],
    references: ['--cr-color-active', '--cr-color-danger'],
    notes: ['This is a stateful local alias. Preserve the invalid-state distinction when overriding it. Forced-colors rules also replace the track/thumb paint directly.'],
  },
  {
    name: '--cr-slider-track', description: 'Unfilled track color.', type: 'color', defaultValue: 'var(--cr-color-subtle)',
    source: { file: systemFile('slider.css'), selector: '.cr-slider-input' },
    sources: [{ file: systemFile('slider.css'), selector: '.cr-slider-input', detail: '@media (forced-colors: active) assigns Canvas and directly replaces the track background.' }],
    references: ['--cr-color-subtle'],
    notes: ['The shared input-border token independently supplies the track’s inset outline.'],
  },
];

function toneAccentAliases(file: string, selector: string): TokenDefinition[] {
  const cats = Array.from({ length: 8 }, (_, index) => `cat-${index + 1}`);
  return (['fg', 'bg'] as const).map(part => ({
    name: `--tone-${part}`, type: 'color',
    defaultValue: part === 'fg' ? 'var(--cr-color-muted)' : 'Not assigned for neutral tone',
    description: `Local ${part === 'fg' ? 'dot and fill' : 'tinted surface'} color selected by tone or accent.`,
    source: part === 'fg' ? { file: systemFile(file), selector: `:where(${selector})` } : { file: systemFile('styles.css'), selector: "[data-accent='cat-1']" },
    sources: cats.map(cat => ({ file: systemFile('styles.css'), selector: `[data-accent='${cat}']`, detail: `var(--cr-color-${cat}${part === 'bg' ? '-bg' : ''})` })),
    references: part === 'fg' ? ['--cr-color-muted'] : cats.map(cat => `--cr-color-${cat}-bg`),
    notes: ['Use tone or accent. accent overrides tone for color only.'],
  }));
}

const segmentSelector = ".cr-navbar-item-group[data-variant='segmented']";
const evergreenSegmentSelector = ":where(.cr-navbar:is([data-surface='evergreen'], [data-variant='dark-green']:not([data-surface]))) .cr-navbar-item-group[data-variant='segmented']";
const segmentHook = (name: string, type: string, defaultValue: string, evergreen: string, description: string, references: string[], notes: string[] = []): TokenDefinition => ({
  name: `--cr-navbar-segment-${name}`, type, defaultValue, description,
  source: { file: systemFile('navbar.css'), selector: segmentSelector },
  sources: [{ file: systemFile('navbar.css'), selector: evergreenSegmentSelector, detail: `Evergreen Navbar: ${evergreen}.` }],
  references,
  notes: ['Declared on the segmented group, so set it on .cr-navbar-item-group[data-variant=\'segmented\'] or a class you add to the group, not on a wrapper or :root.', ...notes],
});
const navbarSegmentHooks: TokenDefinition[] = [
  segmentHook('radius', 'length', 'calc(var(--cr-radius-md) + 4px)', 'unchanged', 'Track corner radius: --cr-radius-md plus the 4px inset, so it stays parallel to the links, which use --cr-radius-md.', ['--cr-radius-md'], ['Overriding --cr-radius-md app-wide also rounds the track and its links.']),
  segmentHook('track-bg', 'color', 'var(--cr-color-subtle)', 'paper mixed at 8% with transparent', 'Track background.', ['--cr-color-subtle']),
  segmentHook('track-border', 'color', 'var(--cr-color-border)', 'transparent', 'Track border color.', ['--cr-color-border']),
  segmentHook('fg', 'color', 'var(--cr-color-muted)', 'paper mixed at 72% with transparent', 'Text and icon color of links that are not current.', ['--cr-color-muted']),
  segmentHook('hover-bg', 'color', 'var(--cr-color-surface)', 'paper mixed at 10% with transparent', 'Background of a hovered link that is not current.', ['--cr-color-surface']),
  segmentHook('hover-fg', 'color', 'var(--cr-color-text)', 'var(--cr-paper)', 'Text and icon color of a hovered link that is not current.', ['--cr-color-text']),
  segmentHook('current-bg', 'color', 'var(--cr-color-surface)', 'var(--cr-evergreen-light)', 'Fill of the link marked aria-current="page".', ['--cr-color-surface']),
  segmentHook('current-fg', 'color', 'var(--cr-color-text)', 'var(--cr-paper)', 'Text and icon color of the current link.', ['--cr-color-text']),
  segmentHook('current-shadow', 'box-shadow', 'var(--cr-shadow-sm)', 'none', 'Shadow under the current link.', ['--cr-shadow-sm']),
];

const swimlaneHooks: TokenDefinition[] = [
  {
    name: '--cr-swimlane-accent', description: 'Top border color for the lane.', type: 'color', defaultValue: 'var(--cr-color-muted)',
    source: { file: systemFile('swimlane.css'), selector: '.cr-swimlane' },
    sources: ['info', 'warning', 'success', 'danger'].map(tone => ({ file: systemFile('swimlane.css'), selector: `.cr-swimlane[data-tone='${tone}']`, detail: `Assigns var(--cr-color-${tone}).` })),
    references: names('color-muted color-info color-warning color-success color-danger'),
    notes: ['A local tone alias; use tone for the built-in palette, or accent for a categorical color (.cr-swimlane[data-accent] assigns var(--tone-fg)). Prefer accent over overriding this variable. The header Badge has its own tone aliases.'],
  },
  {
    name: '--cr-swimlane-tint', description: 'Tint mixed at 60% with the shared canvas color for the lane background.', type: 'color', defaultValue: 'var(--cr-color-subtle)',
    source: { file: systemFile('swimlane.css'), selector: '.cr-swimlane' },
    sources: ['info', 'warning', 'success', 'danger'].map(tone => ({ file: systemFile('swimlane.css'), selector: `.cr-swimlane[data-tone='${tone}']`, detail: `Assigns var(--cr-color-${tone}-bg).` })),
    references: names('color-subtle color-info-bg color-warning-bg color-success-bg color-danger-bg'),
    notes: ['accent assigns var(--tone-bg), the categorical -bg token, through .cr-swimlane[data-accent].', 'The 60% mix and 3px top-border width are literal CSS, not additional design-token hooks.'],
  },
  {
    name: '--cr-swimlane-header-padding-block-start', description: 'Top padding shared by the expanded header and the collapsed rail, so header actions line up across expanded and collapsed lanes.', type: 'length', defaultValue: '12px',
    source: { file: systemFile('swimlane.css'), selector: '.cr-swimlane' },
    sources: [
      { file: systemFile('swimlane.css'), selector: '.cr-swimlane-header', detail: 'Header top padding.' },
      { file: systemFile('swimlane.css'), selector: '.cr-swimlane-rail', detail: 'Rail top padding, plus 2px for the card variant so the 3px expanded and 1px collapsed top borders align.' },
    ],
    notes: ['Override on the lane, or on each lane in a group, to keep actions aligned.'],
  },
  {
    name: '--cr-swimlane-collapsed-size', description: 'Inline size of a collapsed lane rail.', type: 'length', defaultValue: '48px',
    source: { file: systemFile('swimlane.css'), selector: '.cr-swimlane' },
    sources: [{ file: systemFile('swimlane.css'), selector: ".cr-swimlane[data-collapsed='true']", detail: 'Fixes flex-basis and inline size while collapsed.' }],
  },
];

const statHooks: TokenDefinition[] = [
  { name: '--cr-stat-label-color', fallback: true, description: 'Statistic label color.', type: 'color', defaultValue: 'var(--cr-color-muted)', source: { file: systemFile('stat.css'), selector: '.cr-stat-label', detail: 'Consumed with an explicit fallback; no local declaration blocks inheritance.' }, references: ['--cr-color-muted'] },
  { name: '--cr-stat-value-color', fallback: true, description: 'Statistic value color, ahead of the tone-selected color.', type: 'color', defaultValue: 'var(--cr-stat-tone-color, var(--cr-color-text))', source: { file: systemFile('stat.css'), selector: '.cr-stat-value', detail: 'Consumed as var(--cr-stat-value-color, var(--cr-stat-tone-color, var(--cr-color-text))).' }, references: ['--cr-stat-tone-color', '--cr-color-text'], notes: ['The internal tone variable selects shared text/info/success/warning/danger colors. A value-color override takes precedence. Forced-colors mode paints the value with CanvasText.'] },
  { name: '--cr-stat-value-size', fallback: true, description: 'Font size of the main statistic value.', type: 'length', defaultValue: '2rem', source: { file: systemFile('stat.css'), selector: '.cr-stat-value', detail: 'Consumed as var(--cr-stat-value-size, 2rem); prefix/suffix size stays .625em relative to the value.' } },
  { name: '--cr-stat-description-color', fallback: true, description: 'Supporting description color.', type: 'color', defaultValue: 'var(--cr-color-muted)', source: { file: systemFile('stat.css'), selector: '.cr-stat-description', detail: 'Consumed with an explicit fallback; no local declaration blocks inheritance.' }, references: ['--cr-color-muted'] },
];

function sequenceHooks(component: 'Timeline' | 'Steps'): TokenDefinition[] {
  const timeline = component === 'Timeline';
  return [
    {
      name: '--cr-sequence-marker-size', description: 'Marker diameter and the matching grid/connector geometry.', type: 'length', defaultValue: timeline ? 'var(--cr-space-4)' : 'var(--cr-space-8)',
      source: { file: systemFile(timeline ? 'timeline.css' : 'sequence.css'), selector: timeline ? '.cr-sequence.cr-timeline' : '.cr-sequence' },
      sources: [{ file: systemFile('sequence.css'), selector: '.cr-sequence-item', detail: 'Used by grid tracks, marker centering, title minimum height, and vertical/horizontal connector coordinates.' }],
      references: [timeline ? '--cr-space-4' : '--cr-space-8'],
      notes: [timeline ? 'Timeline locally overrides the shared 32px/space-8 default with 16px/space-4; the space-8 default is not effective for Timeline.' : 'The shared default is 32px at a 16px root. Steps does not add a marker-size override.', 'Locally assigned on the sequence root; override that same component element rather than only an ancestor.'],
    },
    {
      name: '--cr-sequence-gap', description: 'Space between entries and the connector length across that space.', type: 'length', defaultValue: 'var(--cr-space-6)',
      source: { file: systemFile('sequence.css'), selector: '.cr-sequence' },
      sources: [{ file: systemFile('sequence.css'), selector: '.cr-sequence-item', detail: 'Used as vertical item end padding; horizontal sequence rules consume it as flex gap and connector width.' }],
      references: ['--cr-space-6'],
      notes: ['The final vertical entry removes its end padding. Horizontal marker-to-content spacing within an item is a separate literal 12px gap.'],
    },
    {
      name: '--cr-sequence-column-gap', description: 'Gap between marker/date/content columns in vertical layouts.', type: 'length', defaultValue: 'var(--cr-space-4)',
      source: { file: systemFile('sequence.css'), selector: '.cr-sequence' },
      sources: [{ file: systemFile('sequence.css'), selector: '.cr-sequence-item', detail: 'Consumed by column-gap.' }, ...(timeline ? [{ file: systemFile('timeline.css'), selector: ".cr-timeline[data-date-placement='column'][data-align='start'] > .cr-sequence-item::after", detail: 'Date-column connector positioning also uses this gap; the end-aligned counterpart does likewise.' }] : [])],
      references: ['--cr-space-4'],
      notes: ['Horizontal items switch to flex layout; horizontal entry separation uses --cr-sequence-gap instead.'],
    },
    {
      name: '--cr-sequence-line-color', description: 'Connecting rule color between entries.', type: 'color', defaultValue: 'var(--cr-color-border)',
      source: { file: systemFile('sequence.css'), selector: '.cr-sequence' },
      sources: [{ file: systemFile('sequence.css'), selector: '.cr-sequence-item:not(:last-child)::after', detail: 'Vertical rules consume the token; horizontal rules use it for border-block-start.' }, { file: systemFile('sequence.css'), selector: '.cr-sequence-marker, .cr-sequence-item::after', detail: 'Forced-colors mode directly replaces border paint with CanvasText, without reassigning the token.' }],
      references: ['--cr-color-border'],
      notes: ['Marker colors are independently selected from item tone/status. The rule’s 1px thickness is a literal style.'],
    },
    ...(timeline ? [{
      name: '--cr-timeline-date-width', description: 'Dedicated date track width in vertical column-date layouts.', type: 'length', defaultValue: '150px',
      source: { file: systemFile('timeline.css'), selector: '.cr-sequence.cr-timeline' },
      sources: [{ file: systemFile('timeline.css'), selector: ".cr-timeline[data-date-placement='column'][data-align='start'] > .cr-sequence-item", detail: 'Used in grid-template-columns; the end-aligned track and both connector coordinates consume the same value.' }],
      responsive: 'Below a 560px sequence container width, column dates collapse above content; the custom-property value remains unchanged but no longer constrains a date track.',
      notes: ['Consumed only for vertical datePlacement=column with start/end alignment. Horizontal and alternate layouts use inline dates.'],
    }] : []),
  ];
}

function sequenceRuntime(component: 'Timeline' | 'Steps'): RuntimeVariableDefinition[] {
  const timeline = component === 'Timeline';
  return [
    {
      name: '--_cr-sequence-color', description: 'Internal per-entry marker border/fill/foreground color derived from tone or step status.',
      source: { file: systemFile(timeline ? 'sequence.css' : 'steps.css'), selector: timeline ? '.cr-sequence-item' : '.cr-steps > .cr-sequence-item', detail: timeline ? 'Base/neutral Timeline entries use --cr-color-primary. timeline.css success/info/warning/danger entries use matching semantic colors; pending entries use muted.' : 'Steps defaults to muted. Complete, current, and error selectors use success, active, and danger colors respectively.' },
      notes: [timeline ? 'Use item.tone for built-in marker states. Pending state is component-owned.' : 'Use current or item.status for the process state. The complete outline marker also consumes the shared success background.', 'The leading underscore marks an implementation variable; public geometry/line hooks do not replace this state mapping.'],
    },
    {
      name: '--_cr-sequence-marker-offset', description: 'Internal vertical centering offset derived from the marker diameter.',
      source: { file: systemFile('sequence.css'), selector: '.cr-sequence-item', detail: 'Computed as max(0px, calc((24px - var(--cr-sequence-marker-size)) / 2)); horizontal items assign 0px.' },
      notes: ['The marker margin and connecting-rule endpoints consume this derived offset. Change the public marker-size hook rather than the derived centering variable.'],
    },
  ];
}

/** Extended exports: every row is backed by a CSS declaration/consumption or a TSX recipe. */
export const extendedTokenDocs: ComponentTokenDoc[] = [
  {
    component: 'Autocomplete', componentTokens: [],
    globalTokens: globals(fieldGlobals, names('color-subtle color-active color-on-active color-active-border radius-md radius-md shadow-lg')),
    notes: ['autocomplete.css styles the field actions. Autocomplete, ButtonSelect, and Select share the panel and option styles in option-list.css.', 'Input size presets share Button minimum heights. The clear and dropdown actions fit inside the field at each size.', 'The popup uses the shared radius and large shadow. The active option uses the solid evergreen highlight and its paired foreground.'],
  },
  {
    component: 'MessageComposer', componentTokens: [
      {
        name: '--cr-message-composer-gap', fallback: true, description: 'Column gap between the footer’s controls, hint, actions, and send button.', type: 'length', defaultValue: '10px',
        source: { file: systemFile('message-composer.css'), selector: '.cr-message-composer-footer', detail: 'Consumed as gap: 6px var(--cr-message-composer-gap, 10px).' },
        notes: ['Set it on a wrapper to match the gap between your own controls, for example 4px when the controls are a Flex with gap={1}.'],
      },
    ],
    runtimeVariables: [
      { name: '--cr-message-composer-max-height', description: 'The maxHeight prop as a CSS length.', source: { file: systemFile('MessageComposer.tsx'), detail: 'The form inline style assigns it, with data-max-height, when maxHeight is set.' }, notes: ['message-composer.css uses it as the field’s max-block-size. Use the maxHeight prop.'] },
    ],
    globalTokens: globals(primaryButtonGlobals, names('color-input-border radius-md color-surface color-danger color-muted color-focus')),
    notes: ['message-composer.css reads the --cr-message-composer-gap hook and otherwise consumes shared colors, radii, font, and fast motion; the built-in primary Button adds its primary/on-primary palette and hover shadow.', 'The textarea’s 13px size, coarse-pointer 16px size, padding, and send/error gap are literal CSS. Reduced-motion removes the wrapper transition.'],
  },
  {
    component: 'Drawer', componentTokens: [],
    globalTokens: globals(ghostButtonGlobals, names('color-surface color-border color-muted space-6 shadow-lg')),
    runtimeVariables: [
      { name: '--cr-drawer-width', description: 'Sanitized width prop serialized inline in pixels.', source: { file: systemFile('Drawer.tsx'), detail: 'The root inline style assigns safeWidth; drawer.css uses a 380px fallback.' }, notes: ['Use width rather than overriding the internal sizing recipe.'] },
      { name: '--cr-drawer-max-width', description: 'Sanitized maxWidth prop serialized inline in pixels.', source: { file: systemFile('Drawer.tsx'), detail: 'The root inline style assigns safeMaxWidth; drawer.css uses a 520px fallback.' }, notes: ['Use maxWidth; docked/modal viewport limits still apply.'] },
      { name: '--cr-drawer-offset', description: 'Side-dependent entry-animation translation.', source: { file: systemFile('drawer.css'), selector: ".cr-drawer[data-mode='modal'][data-side='left']", detail: 'Reduced-motion:no-preference rule assigns -24px for the left side; cr-drawer-in reads a 24px fallback for the right side.' }, notes: ['This direction/animation state is internal; use side and the system motion preference.'] },
    ],
    notes: ['No component styling hooks are declared. Header/body/footer padding uses --cr-space-6; the modal shadow uses --cr-shadow-lg. The built-in close IconButton is the ghost variant and contributes the shared control font, radius, and motion tokens.', 'The backdrop color/blur, header type sizes, 180ms entry duration, and viewport insets are literals. The fixed duration does not consume --cr-duration-normal.'],
  },
  {
    component: 'MarkdownRenderer', componentTokens: [], globalTokens: markdownGlobals,
    notes: ['markdown-renderer.css uses semantic colors, fonts, small and medium radii, and the active color for GFM checkboxes. The code-copy IconButton uses the shared ghost Button palette.', 'Heading sizes, paragraph rhythm, table/code padding, and maximum heights remain literal CSS. Markdown code typography consumes --cr-font-mono directly.'],
  },
  {
    component: 'Disclosure', componentTokens: [],
    globalTokens: names('color-border radius-md color-surface color-text font-sans space-3 space-4 space-5 color-subtle color-muted duration-fast space-2 color-primary radius-md font-mono').sort(),
    notes: ['No component-local CSS variables are declared. disclosure.css consumes the shared 8/12/16/20px spacing steps for the summary, body indentation, paragraph spacing, and lists. The same stylesheet’s optional .cr-disclosure-group framing uses these same globals.', 'headerHighlight reuses --cr-color-subtle for the summary on hover, while open, or in both states. The disclosure body retains its normal --cr-color-surface background.', 'contentInset="aligned" indents the content by --cr-space-5 + --cr-space-4 + --cr-space-3 (48px) so it lines up with the title; contentInset="even" uses --cr-space-5 (20px) on both inline sides. Both keep --cr-space-3 above and --cr-space-5 below the content.', 'The 56px trigger height, 72ch reading measure, type sizes, and link/code padding are literal CSS. Reduced-motion removes chevron/hover transitions; forced-colors mode substitutes system colors.'],
  },
  {
    component: 'Fieldset', componentTokens: [], globalTokens: names('space-6 color-border radius-md color-surface color-text font-sans color-muted color-canvas').sort(),
    notes: ['No component-owned CSS variables are declared. fieldset.css consumes --cr-space-6 for the group’s inline/bottom padding and uses canvas for disabled groups.', 'The top padding, legend sizing, header gaps, and hint spacing are literals. Actions and child fields are supplied content and retain their own component token contracts.'],
  },
  {
    component: 'FilePicker', componentTokens: [],
    globalTokens: globals(ghostButtonGlobals, names('color-muted color-input-border color-surface color-danger color-border color-success-bg color-canvas font-mono')),
    notes: ['No component-owned styling variables are declared. file-picker.css styles the native selector button, selection summary, and errors; the optional clear IconButton contributes ghost Button states. Shared .cr-required in styles.css supplies required-marker danger color.', 'File path text consumes --cr-font-mono. Selection text sizes and picker dimensions are literal CSS, including the coarse-pointer adjustments.'],
  },
  {
    component: 'PagePanel', componentTokens: [], globalTokens: names('color-border radius-md color-surface color-text font-sans space-4 space-6 color-muted space-2 space-3 color-subtle').sort(),
    runtimeVariables: [
      ...['gutter', 'header-padding', 'body-padding', 'footer-padding'].map(name => ({
        name: `--cr-page-panel-${name}`, description: `The ${name.replace('-', ' ')} prop as a CSS value.`,
        source: { file: systemFile('PagePanel.tsx'), detail: `The root inline style assigns it, with data-${name}, when the prop is set.` },
        notes: [`page-panel.css reads it only under .cr-page-panel[data-${name}]. Use the prop.`],
      })),
      { name: '--_cr-page-panel-dock-padding', description: 'The bottom padding of the scrolling container a content-height panel’s sticky footer docks in.', source: { file: systemFile('PagePanel.tsx'), detail: 'The footer edge observer assigns it on the footer when height is content and the scroller is an element.' }, notes: ['The docked footer’s bottom inset is its negative, so the footer meets the scroller’s edge.'] },
    ],
    notes: ['No component-owned CSS variables are declared. page-panel.css consumes shared spacing for header/body/footer and the large panel radius; its footer uses the subtle surface.', 'The heading size and description spacing are literals. Navigation, leading content, header actions, and footer actions are slots; their child components have separate token contracts.'],
  },
  {
    component: 'CalloutBanner', componentTokens: calloutPalette,
    globalTokens: names('paper evergreen chartreuse font-sans radius-md color-muted').sort(),
    notes: ['callout-banner.css intentionally creates a local evergreen palette with the same semantic names used globally. These assignments shadow inherited root values in both light and dark themes; override the banner/action scope or a consumed primitive when changing it.', 'The banner background/title use the evergreen/paper primitives directly, and artwork/actions use chartreuse. Only --cr-color-muted is consumed directly by banner copy; the other local semantic aliases prepare optional supplied child controls.', 'The eyebrow alpha color, 32px/40px padding, 28px/25px heading sizes, artwork sizes, and the 600px container threshold are literal CSS. The built-in BrandMark consumes currentColor, not additional global tokens.'],
  },
  {
    component: 'PathSelector', componentTokens: [],
    globalTokens: globals(ghostButtonGlobals, names('color-muted color-input-border color-surface color-danger color-border')),
    notes: ['No component-owned styling variables are declared. path-selector.css consumes shared field colors/radius/motion; clear and browse actions use IconButton/Button ghost variants, with their shared hover colors.', 'The path uses the shared sans font rather than a separate monospace token. Heights, font sizes, padding, and split-button corner values remain literal CSS.'],
  },
  {
    component: 'Grid', componentTokens: [], globalTokens: gridGapGlobals, runtimeVariables: gridRuntime,
    notes: ['No component styling hooks are declared for Grid. Grid.tsx gapValue serializes the documented gap step into var(--cr-space-N, N×4px); gap 0 serializes 0px. The default gap=4 consumes --cr-space-4.', 'Column counts, alignments, responsive tiers, and generated --cr-grid-* values are controlled by props. grid.css selects them with 480/768/1024/1280px container queries and bounds gaps to the available width.', 'gridBreakpoints and gridDefaultColumns are exported JavaScript constants, not CSS custom properties. The breakpoint numbers and one-track minimum are fixed layout values.'],
  },
  {
    component: 'GridItem', componentTokens: [], globalTokens: [], runtimeVariables: gridItemRuntime,
    notes: ['GridItem has no direct shared global token consumption or component styling hooks. Grid.tsx serializes span/rowSpan/alignment props, and grid.css consumes those values with the parent’s --cr-grid-columns.', 'Spacing belongs to the parent Grid; a child component inside GridItem consumes its own tokens. This page does not attribute arbitrary child styling to GridItem.'],
  },
  {
    component: 'GridSpacer', componentTokens: [], globalTokens: [], runtimeVariables: gridSpacerRuntime,
    notes: ['GridSpacer delegates span/rowSpan to GridItem and serializes visible into five container-tier display recipes. Its empty cell has no direct global-token consumption or additional theme hooks.', 'GridItem’s automatic alignment values are retained internally. Configure span, rowSpan, and visible through the spacer API; use the parent Grid gap for ordinary input spacing.', 'The examples add their own outline/background to make empty cells visible. Those documentation styles are not built-in spacer tokens.'],
  },
  {
    component: 'Blockquote', componentTokens: [], globalTokens: names('space-1 space-3 space-4 color-border color-text font-sans color-muted color-success color-subtle color-info color-info-bg color-success-bg color-warning color-warning-bg color-danger color-danger-bg').sort(),
    notes: ['No component-owned custom properties are declared. content-blocks.css uses shared spacing for the left rule inset, paragraphs, attribution, and filled padding, with shared link colors.', 'Neutral filled quotes use --cr-color-subtle for the surface and --cr-color-success for the rule. The info, success, warning, and danger tones use their corresponding shared foreground and background tokens; these adapt to the active color scheme. Quoted text keeps --cr-color-text and attribution keeps --cr-color-muted.', 'The plain rule is a literal 2px; the filled rule is a literal 3px. Body/attribution sizes and link radius are also literals. ActivityItem-only spacing in the shared file is not attributed to Blockquote.'],
  },
  {
    component: 'List', componentTokens: [], globalTokens: names('space-1 space-2 space-3 color-text font-sans color-border color-muted radius-full color-success').sort(),
    runtimeVariables: [
      { name: '--cr-list-bleed', description: 'The bleed prop as a CSS length.', source: { file: systemFile('List.tsx'), detail: 'The list inline style assigns it, with data-bleed, for a divided default list.' }, notes: ['list.css uses it as each row’s negative inline margin and its padding. Use the bleed prop.'] },
    ],
    notes: ['No component-owned custom properties are declared. list.css uses shared spacing for item gaps and divided padding, --cr-color-border for dividers, --cr-color-muted for markers and descriptions, and shared link colors.', 'Item tones color the bullet, number, or icon through the shared data-tone foreground colors (--cr-color-success, --cr-color-info, --cr-color-warning, --cr-color-danger). Text keeps --cr-color-text.', 'Type sizes, the 5px bullet, and marker widths are literal CSS. Trailing Badge or Button content keeps its own component token contract.'],
  },
  {
    component: 'ActivityItem', componentTokens: [], globalTokens: names('space-1 space-2 space-3 space-4 color-border color-text font-sans color-muted color-success').sort(),
    notes: ['No component-owned CSS variables are declared. The activity-specific and shared left-rule rules in content-blocks.css consume shared spacing, text/border colors, and link colors.', 'Identifier, title, metadata, and footer type sizes are literal CSS. Supplied metadata badges/actions retain their own component token contracts.'],
  },
  {
    component: 'Tree', componentTokens: [], globalTokens: names('color-text font-sans color-border radius-md radius-md color-surface color-subtle color-active color-on-active color-active-border color-muted color-input-border').sort(),
    runtimeVariables: [{ name: '--cr-tree-closed-rotation', description: 'Chevron angle for a closed branch in the current text direction.', source: { file: systemFile('tree.css'), selector: '.cr-tree:dir(rtl)', detail: 'RTL assigns 90deg; .cr-tree-toggle > svg consumes a -90deg fallback. Expanded branches use a direct 0deg rule.' }, notes: ['Internal direction state. Set dir/use inherited document direction rather than overriding the angle.'] }],
    notes: ['No component styling hooks are declared for Tree. tree.css uses shared neutral/selected colors and the input-border color for branch connectors.', 'Node gaps/padding, line widths, indentation, type size, 400px container adjustment, and coarse-pointer sizes are literal CSS, not shared spacing tokens. Custom node content retains its own tokens.'],
  },
  {
    component: 'AgentActivity', componentTokens: [
      {
        name: '--cr-agent-activity-inset', fallback: true, description: 'Inline inset of a group heading. The group’s line, branches, and list footer move with it, so they stay under the heading’s icon; set 0px for a heading flush with the content around it.', type: 'length', defaultValue: 'var(--cr-space-2)',
        source: { file: systemFile('agent-activity.css'), selector: '.cr-agent-activity-summary', detail: 'Consumed as the summary’s padding-inline-start.' },
        sources: [
          { file: systemFile('agent-activity.css'), selector: '.cr-agent-activity-content', detail: 'margin-inline-start: calc(15px - var(--cr-space-2) + var(--cr-agent-activity-inset, var(--cr-space-2))).' },
          { file: systemFile('agent-activity.css'), selector: '.cr-agent-activity-list-footer', detail: 'padding-inline-start.' },
        ],
        references: ['--cr-space-2'],
        notes: ['Set it on an element around the group, not on the group itself. AgentActivityBranches puts its child groups back at the 8px inset, and a Conversation activity slot draws its groups flush.'],
      },
    ], globalTokens: names('color-text font-sans space-2 radius-md color-subtle color-muted color-info color-danger duration-fast space-3 color-border space-1 color-success radius-md font-mono').sort(),
    notes: ['No component-owned CSS variables are declared. agent-activity.css consumes shared status colors and 4/8/12px spacing steps, with monospace output and fast chevron transitions.', 'The 1s running spin, 440px container breakpoint, row heights, output height, and margins expressed in pixels are literal CSS. Coarse-pointer and reduced-motion rules adjust those styles without additional tokens.'],
  },
  {
    component: 'AgentActivityBranches', componentTokens: [], globalTokens: names('space-1 space-2 space-3 color-border radius-md').sort(),
    runtimeVariables: [
      { name: '--_cr-agent-activity-branch-line', description: 'Inline offset of the branch line from each child: the container’s 12px padding plus its 1px edge.', source: { file: systemFile('agent-activity.css'), selector: '.cr-agent-activity-branches' } },
    ],
    notes: ['The line and each L use --cr-color-border and the L’s corner --cr-radius-md. The container’s offset follows --cr-agent-activity-inset, documented on AgentActivity.'],
  },
  {
    component: 'SegmentedControl', componentTokens: [
      {
        name: '--cr-segmented-radius', fallback: true, description: 'Corner radius of the track. Each option nests 4px inside it, the track’s 3px padding plus its 1px border, at this radius minus 4px, so the corners stay concentric.', type: 'length', defaultValue: 'calc(var(--cr-radius-md) + 4px)',
        source: { file: systemFile('segmented-control.css'), selector: '.cr-segmented-track', detail: 'Consumed as var(--cr-segmented-radius, calc(var(--cr-radius-md) + 4px)).' },
        sources: [{ file: systemFile('segmented-control.css'), selector: '.cr-segmented-label', detail: 'Consumed as max(0px, calc(var(--cr-segmented-radius, calc(var(--cr-radius-md) + 4px)) - 4px)).' }],
        references: ['--cr-radius-md'],
        notes: ['Set it on a wrapper or :root to round the track less, for example var(--cr-radius-md) for an 8px track with 4px options. Below 4px the options become square.'],
      },
    ], globalTokens: names('color-text font-sans space-2 space-1 color-border color-subtle radius-md space-3 radius-md color-muted color-surface color-active color-on-active color-active-border shadow-sm color-danger').sort(),
    notes: ['The selected segment uses the raised surface with an evergreen outline in the outline variant. The solid variant uses an evergreen fill with its paired foreground. The required marker uses the danger color.', 'The segment sizes, track inset, optical error-icon adjustment, and coarse-pointer height are literal CSS. Selection uses native radio state.'],
  },
  {
    component: 'Slider', componentTokens: sliderHooks,
    globalTokens: globals(names('space-2 space-3 color-muted color-active color-active-border color-subtle radius-md radius-full color-input-border'), names('font-sans color-text color-danger')),
    runtimeVariables: [
      { name: '--cr-slider-progress', description: 'The normalized percentage of the current range value.', source: { file: systemFile('Slider.tsx'), detail: 'The native input inline style assigns the current progress percentage after consumer style values.' }, notes: ['Owned by value/min/max; use the range props and onValueChange rather than overriding its fill percentage.'] },
      { name: '--cr-slider-direction', description: 'Gradient direction matching the input’s text direction.', source: { file: systemFile('slider.css'), selector: '.cr-slider-input', detail: 'Default to right; :dir(rtl) assigns to left.' }, notes: ['Internal direction value; use dir or the document direction.'] },
    ],
    notes: ['The four input-scoped CSS variables are styling hooks; progress and direction are documented separately as values controlled by state. Slider also renders shared .cr-field/.cr-field-error classes from styles.css for typography and validation.', 'The 13px/11px typography, 40px/44px range target height, and outline widths are literal styles. Local slider-variable assignments require input-level overrides; the style prop targets that native input.'],
  },
  {
    component: 'Navbar', componentTokens: [],
    globalTokens: names('layout-content-max layout-gutter font-sans evergreen evergreen-light color-surface color-text color-muted color-subtle color-border color-active color-on-active color-active-border radius-md radius-full space-1 space-2 space-3 space-4 space-6').sort(),
    runtimeVariables: [
      { name: '--_cr-navbar-item-height', description: 'Minimum item height set by Navbar size.', source: { file: systemFile('navbar.css'), selector: '.cr-navbar' }, notes: ['Medium uses 2.5rem and Large uses 3rem.'] },
    ],
    notes: ['navbar.css uses the shared content cap for Comfortable mode. Both widths use the shared gutter, reduced when the bar is inside a narrow parent.', 'Medium uses space-2 for vertical padding and Large uses space-3.', 'The evergreen surface uses --cr-evergreen and resolves the shared colors in the dark scheme inside the Navbar. The white surface uses #fff and the light scheme.'],
  },
  {
    component: 'NavbarItem', componentTokens: [
      { name: '--cr-navbar-row-padding', fallback: true, description: 'Padding of a row.', type: 'length', defaultValue: 'var(--cr-space-2) var(--cr-space-3)', source: { file: systemFile('navbar.css'), selector: ".cr-navbar-item[data-variant='row']", detail: 'Read with a var(--cr-space-2) var(--cr-space-3) fallback.' }, references: ['--cr-space-2', '--cr-space-3'] },
      { name: '--cr-navbar-row-radius', fallback: true, description: 'Corner radius of a row, its hover fill, and its current fill.', type: 'length', defaultValue: 'var(--cr-radius-md)', source: { file: systemFile('navbar.css'), selector: ".cr-navbar-item[data-variant='row']", detail: 'Read with a var(--cr-radius-md) fallback.' }, references: ['--cr-radius-md'] },
      { name: '--cr-navbar-row-color', fallback: true, description: 'Text color of a row at rest and on hover.', type: 'color', defaultValue: 'var(--cr-color-text)', source: { file: systemFile('navbar.css'), selector: ".cr-navbar-item[data-variant='row']", detail: 'Read with a var(--cr-color-text) fallback.' }, references: ['--cr-color-text'] },
      { name: '--cr-navbar-row-weight', fallback: true, description: 'Font weight of a row, the current one included.', type: 'number', defaultValue: '400', source: { file: systemFile('navbar.css'), selector: ".cr-navbar-item[data-variant='row']", detail: 'Read with a 400 fallback.' } },
      { name: '--cr-navbar-row-divider', fallback: true, description: 'Border above a row, such as a faint rule between rows in a card.', type: 'border', defaultValue: 'none', source: { file: systemFile('navbar.css'), selector: ".cr-navbar-item[data-variant='row']", detail: 'Read with a none fallback.' } },
      { name: '--cr-navbar-row-marker-inset', fallback: true, description: 'Inset of the current row’s chartreuse bar from its top and bottom.', type: 'length', defaultValue: '8px', source: { file: systemFile('navbar.css'), selector: ".cr-navbar-item[data-variant='row'][aria-current='page']::before", detail: 'Read with a 8px fallback.' } },
    ],
    globalTokens: names('evergreen-light color-text color-muted color-subtle color-active color-on-active color-active-border radius-md space-2 space-3').sort(),
    notes: ['A current row (variant="row" with aria-current="page") is an evergreen surface like CalloutBanner: it redeclares --cr-color-text, --cr-color-muted, --cr-color-border, --cr-color-info, and --cr-color-success so content on it, such as a count or a status, stays readable.', 'NavbarItem links use the shared subtle fill on hover. The current page uses Evergreen by default and Light Evergreen on an evergreen Navbar. Content items use the shared spacing token to separate their children.'],
  },
  {
    component: 'NavbarItemGroup', componentTokens: navbarSegmentHooks,
    globalTokens: names('color-subtle color-border color-muted color-surface color-text color-focus shadow-sm radius-md paper evergreen-light space-1 space-2 space-3').sort(),
    runtimeVariables: [
      { name: '--_cr-navbar-segment-inset', description: 'Space between the segmented track edge and its links: 3px padding plus the 1px border.', source: { file: systemFile('navbar.css'), selector: segmentSelector } },
    ],
    notes: ['The default variant is a wrapping row of items with --cr-space-1 between them. The segmented track is as tall as a Navbar item (40px at md, 48px at lg) and its links are 8px shorter (32px and 40px), growing to 44px on coarse pointers.', 'Segmented links draw a 2px --cr-color-focus outline on :focus-visible.'],
  },
  {
    component: 'Sidebar', componentTokens: [], globalTokens: names('color-border color-surface color-text font-sans radius-md shadow-sm space-4 color-input-border color-active color-on-active color-active-border').sort(),
    runtimeVariables: [
      { name: '--cr-sidebar-width', description: 'Positive width prop serialized as pixels on the sidebar root.', source: { file: systemFile('Sidebar.tsx'), detail: 'sizing assigns the width recipe inline, with 280px fallback in sidebar.css.' }, notes: ['Use width. The native style prop is merged after the sizing recipe, but the variable remains part of layout implementation rather than a palette/spacing token.'] },
      { name: '--cr-sidebar-max-width', description: 'Positive maxWidth prop in pixels, otherwise 100%.', source: { file: systemFile('Sidebar.tsx'), detail: 'sizing assigns the cap inline; sidebar.css also constrains it to available width.' }, notes: ['Use maxWidth for the supported sizing contract.'] },
    ],
    notes: ['No component styling hooks are declared. sidebar.css consumes shared colors/font, --cr-space-4 for header/footer padding, and --cr-radius-md/small-shadow globals in floating mode.', 'The body scrollbar uses --cr-color-input-border. Pressed ghost buttons use the shared active palette, and nested badge colors resolve in the dark scheme on that fill.', 'Root width/max-width are controlled by props; body content and supplied header/footer components retain their own tokens.'],
  },
  {
    component: 'WorkspaceContent', componentTokens: [],
    globalTokens: names('layout-content-max layout-gutter'),
    notes: ['workspace-content.css uses the shared cap for Comfortable. Both widths use the shared gutter, reduced in narrow containers.'],
  },
  {
    component: 'WorkspaceLayout', componentTokens: [], globalTokens: [],
    notes: ['workspace-layout.css uses flex wrapping and a preferred 24rem basis for WorkspaceContent. Set a gap or height through the native style prop or a class.'],
  },
  {
    component: 'Conversation', componentTokens: [], globalTokens: globals(markdownGlobals, names('space-8 space-6 space-4 space-2 space-3 radius-md')),
    notes: ['The user message card uses the shared subtle background, border, shared radius, and spacing tokens. conversation.css also consumes shared text, muted, font, and radius tokens.', 'MarkdownRenderer renders Markdown messages (agent messages by default), so its code/link/table/checkbox/copy-action globals are included transitively. Conversation overrides the Markdown root font to inherit its own 13px style; code still uses the mono token.', 'The activity slot is supplied content, not an automatically instantiated AgentActivity. Its arbitrary child tokens are not included here. Pending-spin duration and role-specific type sizes remain literal CSS.'],
  },
  {
    component: 'CommentThread', componentTokens: [],
    globalTokens: globals(markdownGlobals, names('color-border color-canvas color-subtle color-muted color-text color-surface color-focus color-danger color-danger-bg font-sans radius-md shadow-sm space-1 space-2 space-3 space-4')),
    notes: ['comment-thread.css draws the replies band on --cr-color-canvas below a --cr-color-border divider, and each reply\u2019s 2px start rule in --cr-color-border. It renders Card, so highlighted and footerTone use Card\u2019s --cr-color-focus ring and danger footer.', 'Markdown bodies use MarkdownRenderer with the font inherited from the 13px thread. Header gaps, the 28px row height, and the 360px narrow breakpoint are literal CSS.'],
  },
  {
    component: 'RunStatus', componentTokens: [],
    globalTokens: names('color-border color-surface color-text color-muted font-sans font-mono space-2').sort(),
    notes: ['The row is a --cr-color-surface box with a --cr-color-border outline; the spinner and elapsed time use --cr-color-muted. The Stop button is a secondary Button and inherits its tokens.', 'The 6px radius, 42px row height (the height of an inline MessageComposer with sm controls), and the 360px narrow breakpoint are literal CSS. Stop is a standard sm Button.'],
  },
  {
    component: 'Menu', componentTokens: [],
    globalTokens: names('color-text color-muted color-subtle color-border color-input-border color-surface color-danger color-danger-bg font-sans radius-md shadow-lg space-2').sort(),
    notes: ['The trigger is a Button (ghost by default) and inherits its tokens. The panel is the option-list popup surface shared with Select, Autocomplete, and ButtonSelect: a --cr-color-input-border outline and an outer radius of --cr-radius-md + 6px around --cr-radius-md rows. Hovered items use --cr-color-subtle, and danger items use --cr-color-danger on --cr-color-danger-bg. Like the rest of the library, Menu draws no focus styles.', 'Rows are 38px tall (44px on coarse pointers), the same as option rows. Padding and the 10rem minimum width are literal CSS.'],
  },
  {
    component: 'Swimlane', componentTokens: swimlaneHooks,
    globalTokens: names('color-muted color-subtle color-border radius-md color-canvas color-text font-sans color-info color-info-bg color-warning color-warning-bg color-success color-success-bg color-danger color-danger-bg radius-md color-surface color-input-border radius-md').sort(),
    notes: ['swimlane.css declares two lane-scoped tone aliases; use tone or accent rather than overriding them. Its instantiated Badge adds the shared shared radius/font/status palette.', 'Lane minimum heights, header/card gaps, count size, top-border width, and padding are literal CSS. Supplied cards/actions/empty content have independent component token contracts.'],
  },
  {
    component: 'SwimlaneGroup', componentTokens: [],
    globalTokens: names('color-border color-surface color-subtle radius-md').sort(),
    notes: ['The surface variant joins lanes on one bordered surface with 1px dividers and subtle headers; the separate variant spaces card lanes 12px apart.', 'Expanded lanes use flex: 1 0 168px and collapsed lanes take --cr-swimlane-collapsed-size. The row scrolls inside its own box when lanes do not fit.'],
  },
  {
    component: 'ToggleChip', componentTokens: toneAccentAliases('toggle-chip.css', '.cr-toggle-chip'),
    globalTokens: names('color-muted color-text color-subtle color-surface color-border color-input-border color-active-border radius-full font-sans color-cat-1 color-cat-1-bg color-cat-2 color-cat-2-bg color-cat-3 color-cat-3-bg color-cat-4 color-cat-4-bg color-cat-5 color-cat-5-bg color-cat-6 color-cat-6-bg color-cat-7 color-cat-7-bg color-cat-8 color-cat-8-bg').sort(),
    notes: ['Dot color comes from tone or accent. Neutral chips use the muted color.', 'Sizes are 32px (md) and 30px (sm), growing to 44px on coarse pointers. Pressed chips add an active border and inset ring, never color alone.'],
  },
  {
    component: 'Chip', componentTokens: [],
    globalTokens: names('color-border color-surface color-text color-muted color-subtle radius-md font-sans space-1 space-2 duration-fast').sort(),
    notes: [
      'The chip is a --cr-color-surface box with a 1px --cr-color-border outline and --cr-radius-md corners. The icon, detail, and remove icon use --cr-color-muted; hovering a link or button body shades the whole chip with --cr-color-subtle.',
      'The remove button is a ghost sm IconButton reduced to 24px. It sits 4px inside the outer edge on the top, end, and bottom, and its radius is --cr-radius-md minus 4px so the corners stay parallel.',
      'The 32px height (the sm control height), the 14px icon, the .375rem icon gap (the sm Button gap), and the .75rem/500 text are literal CSS. The body padding is --cr-space-2, or --cr-space-1 before the remove button.',
    ],
  },
  {
    component: 'ChipGroup', componentTokens: [], globalTokens: [],
    notes: ['A role=group wrapper with 4px row and 6px column gaps. Chip styling comes from Chip or ToggleChip.'],
  },
  {
    component: 'SegmentedProgress', componentTokens: toneAccentAliases('segmented-progress.css', '.cr-segmented-progress-segment'),
    globalTokens: names('color-subtle color-muted radius-full font-sans color-cat-1 color-cat-1-bg color-cat-2 color-cat-2-bg color-cat-3 color-cat-3-bg color-cat-4 color-cat-4-bg color-cat-5 color-cat-5-bg color-cat-6 color-cat-6-bg color-cat-7 color-cat-7-bg color-cat-8 color-cat-8-bg').sort(),
    notes: ['The track is 8px (md) or 6px (sm) with 2px gaps. Zero-value segments render no width but keep their legend chip.', 'The legend reuses ToggleChip styling.'],
  },
  {
    component: 'NumberInput', componentTokens: [], globalTokens: globals(fieldGlobals, names('color-border color-subtle duration-fast')),
    notes: ['No component-owned CSS variables are declared. NumberInput renders shared .cr-field/.cr-input/.cr-field-error/.cr-required classes; number-input.css adds the stepper surface, border, and motion styling.', 'Size presets share the Button minimum heights. On touch, each step button is 44px wide and follows the input height.', 'Hover redistributes the fixed rail height. Reduced motion disables transitions.'],
  },
  {
    component: 'Stat', componentTokens: statHooks,
    globalTokens: names('color-text font-sans space-2 color-muted space-1 space-3 space-4 color-info color-success color-warning color-danger color-border').sort(),
    runtimeVariables: [{ name: '--cr-stat-tone-color', description: 'Internal neutral/info/success/warning/danger color selected by the tone prop.', source: { file: systemFile('stat.css'), selector: ".cr-stat[data-tone='neutral']", detail: 'The neutral selector assigns --cr-color-text; additional data-tone=info/success/warning/danger selectors assign their matching shared semantic colors.' }, notes: ['Use tone, or the explicit public --cr-stat-value-color hook for a value-color override.'] }, { name: '--_cr-stat-tile-accent', description: 'Top edge and value color of a tile: the tone or accent color, or muted for a neutral tile.', source: { file: systemFile('stat.css'), selector: ".cr-stat[data-layout='tile']" }, notes: ['Set by layout, tone, and accent; use --cr-stat-value-color to recolor only the value.'] }, { name: '--_cr-stat-tile-tint', description: 'Fill of a tile: the tone or accent tint, or an 8% muted tint for a neutral tile.', source: { file: systemFile('stat.css'), selector: ".cr-stat[data-layout='tile']" }, notes: ['Set by layout, tone, and accent.'] }],
    notes: ['stat.css explicitly consumes four public styling hooks with fallbacks, so ancestor/Stat-root custom properties can flow into them without a local declaration. The value-color hook is checked before the internal tone-selected color.', 'The rendered Skeleton consumes --cr-color-border for its loading background and owns its literal pulse/reduced-motion behavior in styles.css. Stat’s prefix/suffix sizing and value typography beyond the size hook are literal CSS.'],
  },
  {
    component: 'StatGroup', componentTokens: [], globalTokens: gridGapGlobals, runtimeVariables: [...gridRuntime, ...gridItemRuntime],
    notes: ['StatGroup.tsx instantiates Grid and wraps children with GridItem. It has no stylesheet or independent token hooks; its default gap=6 consumes --cr-space-6 through Grid.tsx gapValue.', 'The relevant globals are Grid’s allowed shared gap steps. A child can be any React node, so Stat colors/fonts/hooks are not attributed to the group automatically.', 'Responsive columns, spans, and alignments are controlled by Grid/GridItem props. Configure the group’s inherited Grid props and explicit GridItem props rather than treating the internal variables as theme tokens.'],
  },
  {
    component: 'Timeline', componentTokens: sequenceHooks('Timeline'),
    globalTokens: names('space-3 space-4 space-6 color-border color-text font-sans color-primary radius-full color-surface color-on-primary color-muted color-success color-info color-warning color-danger').sort(),
    runtimeVariables: sequenceRuntime('Timeline'),
    notes: ['Timeline.tsx imports sequence.css and timeline.css. Four shared sequence hooks plus the date-width hook control marker/entry/connector geometry; Timeline’s local marker-size override makes space-4 effective instead of the shared space-8 default.', 'The shared hooks are assigned locally. Scope per-Timeline overrides to .cr-timeline or the compound .cr-sequence.cr-timeline root (or its inline style); assigning them only on :root does not override the local defaults.', 'Neutral markers use primary, optional tones select their corresponding semantic colors, and pending markers use muted. Solid markers use on-primary.', 'The 14px/13px/12px typography, 560px collapse threshold, title centering minimum, and pending 1s spin remain literal CSS. Supplied title/date/content nodes retain their own component token contracts.'],
  },
  {
    component: 'Steps', componentTokens: sequenceHooks('Steps'),
    globalTokens: names('space-3 space-4 space-6 space-8 color-border color-text font-sans color-active color-on-active color-active-border radius-full color-surface color-on-primary color-muted color-success color-danger color-success-bg font-mono').sort(),
    runtimeVariables: sequenceRuntime('Steps'),
    notes: ['Steps.tsx imports sequence.css and steps.css. It uses the four shared sequence hooks without Timeline’s marker-size/date-column overrides; default markers use space-8.', 'The shared hooks are assigned locally. Scope per-Steps overrides to .cr-steps or the compound .cr-sequence.cr-steps root (or its inline style); assigning them only on :root does not override the local defaults.', 'Upcoming, complete, current, and error markers use muted, success, active, and danger colors respectively. Complete outline markers use the success background and current solid markers use the active foreground. Numbered markers use the shared monospace font.', 'Marker numbers, status border widths, typography, and horizontal item widths are literal CSS. Icons use currentColor, and supplied content has its own independent styling contract.'],
  },
];
