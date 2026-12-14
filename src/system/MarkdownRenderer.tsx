import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, CSSProperties, FocusEvent, SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import Markdown, { defaultUrlTransform } from 'react-markdown';
import type { Components, ExtraProps } from 'react-markdown';
import type { Parent, Root } from 'mdast';
import remarkGfm from 'remark-gfm';
import { Check, Code, Copy, Maximize2, Scan, Workflow, ZoomIn, ZoomOut } from 'lucide-react';
import { Button, Dialog, IconButton, Skeleton } from './components';
import { useMermaidDiagram } from './mermaid-diagram';
import { Text } from './Text';
import type { TextProps } from './Text';
import './markdown-renderer.css';

export interface MarkdownRendererProps {
  children: string;
  className?: string;
  /**
   * Clamps the content to this many lines, with a fade at the edge and a toggle that appears only
   * when the content overflows. Focusing a link past the edge expands it.
   */
  maxLines?: number;
  /** Text of the toggle that shows the rest. Defaults to 'Show more'. */
  expandLabel?: string;
  /** Text of the toggle that clamps the content again. Defaults to 'Show less'. */
  collapseLabel?: string;
  /** Take the surrounding text's color, font size, weight, and line height instead of the 14px body style. Defaults to false. */
  inherit?: boolean;
  /**
   * Classes for a link, from its destination, title, and text, such as a chip style for links to comments. Return
   * undefined for the default link. Chartreuse still renders the link, with its safe URL and new-tab handling.
   */
  linkClassName?: (link: MarkdownLinkInfo) => string | undefined;
}

/** What linkClassName receives for each link. */
export interface MarkdownLinkInfo {
  href: string;
  title?: string;
  /** The link's visible text. */
  text: string;
}

function nodeText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  if ('value' in node && typeof node.value === 'string') return node.value;
  return 'children' in node && Array.isArray(node.children) ? node.children.map(nodeText).join('') : '';
}

/** The same drawing with its IDs renamed, so a second copy on the page keeps its own styles and arrowheads. */
function renameDiagramIds(svg: string, suffix: string) {
  const id = /^<svg\b[^>]*?\sid="([^"]+)"/.exec(svg)?.[1];
  return id ? svg.replace(new RegExp(`${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![0-9])`, 'g'), `${id}-${suffix}`) : svg;
}

const stop = (event: SyntheticEvent) => event.stopPropagation();
const keepEventsInside = { onClick: stop, onKeyDown: stop, onPointerDown: stop, onMouseDown: stop, onFocus: stop, onBlur: stop };

/** The zoom levels the buttons and keys step through, as multiples of the diagram's own size. */
const zoomLevels = [.25, .33, .5, .67, .75, .9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5, 6, 8];
/** A step skips a level closer than this ratio, so every press changes the size visibly. */
const zoomStep = 1.05;

type Size = { width: number; height: number };

/** Where the drawing sits on screen. At fit, the SVG keeps its proportions inside a larger box. */
function drawingBox(image: SVGSVGElement) {
  const matrix = image.getScreenCTM();
  const box = image.viewBox.baseVal;
  if (!matrix || !box?.width || !box.height) return image.getBoundingClientRect();
  return { left: matrix.e + box.x * matrix.a, top: matrix.f + box.y * matrix.d, width: box.width * matrix.a, height: box.height * matrix.d };
}

/** Shows a drawn diagram on its own in a modal dialog the size of the page: fitted at first, then zoomed and panned. */
function DiagramDialog({ svg, language, host, onClose }: { svg: string; language: string; host: HTMLElement; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => renameDiagramIds(svg, 'full'), [svg]);
  const [drawing, setDrawing] = useState<Size | null>(null);
  const [room, setRoom] = useState<Size | null>(null);
  // null fits the diagram to the panel and follows the panel's size; a number is a zoom the reader chose.
  const [zoom, setZoom] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const anchor = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null);
  const drag = useRef<{ pointer: number; x: number; y: number; left: number; top: number } | null>(null);

  const fit = drawing && room ? Math.max(Math.min(room.width / drawing.width, room.height / drawing.height), .01) : 1;
  const max = Math.max(zoomLevels[zoomLevels.length - 1], fit * 2);
  const zoomed = drawing !== null && zoom !== null && zoom > fit * 1.001;
  const scale = zoomed ? zoom : fit;
  // Wheel events can arrive faster than renders, so each one builds on the zoom the last one asked for.
  const latest = useRef(scale);
  latest.current = scale;

  // Mermaid caps the drawing at its own width; here it scales to the dialog, up or down, keeping its proportions.
  useLayoutEffect(() => {
    const image = panel.current?.querySelector('svg');
    if (!image) return;
    image.style.maxWidth = 'none';
    image.removeAttribute('width');
    image.removeAttribute('height');
    const box = image.viewBox.baseVal;
    setDrawing(box?.width && box.height ? { width: box.width, height: box.height } : null);
  }, [markup]);

  useLayoutEffect(() => {
    const element = panel.current;
    const view = element?.ownerDocument.defaultView;
    if (!element || !view) return;
    const measure = () => {
      const style = view.getComputedStyle(element);
      const width = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const height = element.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      setRoom(current => current?.width === width && current.height === height ? current : { width, height });
    };
    measure();
    const observer = new view.ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // A zoomed drawing takes its size in pixels, and the point that was under the pointer stays under it. Along a side
  // where the drawing is still smaller than the panel, it stays centred instead.
  useLayoutEffect(() => {
    const element = panel.current;
    const image = element?.querySelector('svg');
    if (!element || !image || !drawing) return;
    image.style.width = zoomed ? `${drawing.width * scale}px` : '';
    image.style.height = zoomed ? `${drawing.height * scale}px` : '';
    const point = anchor.current;
    anchor.current = null;
    if (!point) return;
    const box = drawingBox(image);
    element.scrollLeft += box.left + point.fx * box.width - point.x;
    element.scrollTop += box.top + point.fy * box.height - point.y;
  }, [markup, drawing, zoomed, scale]);

  /** Zooms to a scale between fit and the maximum, about a point on screen or the middle of the panel. */
  const zoomTo = (next: number, point?: { x: number; y: number }) => {
    const element = panel.current;
    const image = element?.querySelector('svg');
    if (!element || !image || !drawing) return;
    const target = Math.min(Math.max(next, fit), max);
    if (Math.abs(target - latest.current) < 1e-4) return;
    const view = element.getBoundingClientRect();
    const x = point?.x ?? view.left + element.clientLeft + element.clientWidth / 2;
    const y = point?.y ?? view.top + element.clientTop + element.clientHeight / 2;
    const box = drawingBox(image);
    anchor.current = { x, y, fx: (x - box.left) / box.width, fy: (y - box.top) / box.height };
    latest.current = target;
    setZoom(target > fit * 1.001 ? target : null);
  };
  const zoomIn = () => zoomTo(zoomLevels.find(level => level > scale * zoomStep) ?? max);
  const zoomOut = () => {
    const level = zoomLevels.filter(level => level < scale / zoomStep).pop();
    zoomTo(level !== undefined && level > fit * zoomStep ? level : fit);
  };
  const zoomAt = useRef(zoomTo);
  zoomAt.current = zoomTo;

  // Ctrl or Cmd with the wheel, and a trackpad pinch, zoom about the pointer instead of zooming the page.
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const delta = Math.max(-25, Math.min(25, event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY));
      zoomAt.current(latest.current * 2 ** (-delta / 50), { x: event.clientX, y: event.clientY });
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, []);

  const endDrag = () => { drag.current = null; setDragging(false); };
  // The dialog sits outside the Markdown so its styles stay its own. Its events stay with it too: React would otherwise
  // pass them to the components around the Markdown, such as a docked Drawer that closes on Escape.
  return createPortal(<div {...keepEventsInside}>
    <Dialog open onOpenChange={open => { if (!open) onClose(); }} title={`${language[0].toUpperCase()}${language.slice(1)} diagram`} className="cr-markdown-diagram-dialog">
      <div className="cr-markdown-diagram-viewer">
        <div className="cr-markdown-code-bar"><span>{language}</span>
          {drawing && <>
            <IconButton size="sm" icon={ZoomOut} label="Zoom out" className="cr-markdown-zoom-out" aria-disabled={!zoomed || undefined} onClick={zoomOut} />
            <span role="status" aria-atomic="true" className="cr-markdown-zoom-level"><span className="cr-sr-only">Zoom </span>{Math.round(scale * 100)}%</span>
            <IconButton size="sm" icon={ZoomIn} label="Zoom in" aria-disabled={scale >= max * .999 || undefined} onClick={zoomIn} />
            <IconButton size="sm" icon={Scan} label="Fit diagram" aria-disabled={!zoomed || undefined} onClick={() => zoomTo(fit)} />
          </>}
        </div>
        <div ref={panel} className="cr-markdown-diagram-full" tabIndex={0} role="region" aria-label={`${language} diagram`}
          data-zoomed={zoomed || undefined} data-dragging={dragging || undefined} dangerouslySetInnerHTML={{ __html: markup }}
          onKeyDown={event => {
            if (event.altKey || event.ctrlKey || event.metaKey || !drawing) return;
            if (event.key === '+' || event.key === '=') zoomIn();
            else if (event.key === '-') zoomOut();
            else if (event.key === '0') zoomTo(fit);
            else return;
            event.preventDefault();
          }}
          // Dragging with the mouse pans a zoomed diagram. Touch scrolls it natively, and the scrollbars keep their own drag.
          onPointerDown={event => {
            const element = event.currentTarget;
            const box = element.getBoundingClientRect();
            if (!zoomed || event.button !== 0 || event.pointerType !== 'mouse'
              || event.clientX - box.left - element.clientLeft >= element.clientWidth
              || event.clientY - box.top - element.clientTop >= element.clientHeight) return;
            element.setPointerCapture(event.pointerId);
            drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, left: element.scrollLeft, top: element.scrollTop };
            setDragging(true);
          }}
          onPointerMove={event => {
            const start = drag.current;
            if (start?.pointer !== event.pointerId) return;
            event.currentTarget.scrollLeft = start.left - (event.clientX - start.x);
            event.currentTarget.scrollTop = start.top - (event.clientY - start.y);
          }}
          onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} />
      </div>
    </Dialog>
  </div>, host);
}

function MarkdownCodeBlock({ node, children, ...props }: ComponentPropsWithoutRef<'pre'> & ExtraProps) {
  const text = nodeText(node);
  const codeNode = node?.children.find(child => child.type === 'element' && child.tagName === 'code');
  const classes = codeNode?.type === 'element' ? codeNode.properties.className : undefined;
  const language = /language-([^\s]+)/.exec(Array.isArray(classes) ? classes.join(' ') : String(classes || ''))?.[1] || 'text';
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');
  const [block, setBlock] = useState<HTMLDivElement | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { svg, drawing } = useMermaidDiagram(language === 'mermaid' ? text : null, block);
  const diagram = useRef<HTMLDivElement>(null);
  useEffect(() => { setCopied(false); setStatus(''); }, [text]);
  // Mermaid scales a diagram down to fit its box. At its own size the labels stay readable, and a wide diagram
  // scrolls sideways like a wide code block.
  useLayoutEffect(() => {
    const image = diagram.current?.querySelector('svg');
    if (!image?.style.maxWidth) return;
    image.style.inlineSize = image.style.maxWidth;
    image.style.maxWidth = 'none';
    image.removeAttribute('width');
  }, [svg, showCode]);

  const body = svg && !showCode
    ? <div ref={diagram} className="cr-markdown-diagram" tabIndex={0} role="region" aria-label={`${language} diagram`} dangerouslySetInnerHTML={{ __html: svg }} />
    : drawing && !showCode
      ? <div className="cr-markdown-diagram" aria-busy="true"><Skeleton className="cr-markdown-diagram-skeleton" /><span className="cr-sr-only">Drawing diagram</span></div>
      : <pre {...props} tabIndex={0} role="region" aria-label={`${language} code block`}>{children}</pre>;
  return <div ref={setBlock} className="cr-markdown-code-block"><div className="cr-markdown-code-bar"><span>{language}</span><span role="status" aria-atomic="true" className="cr-markdown-copy-status">{status}</span>
    {svg && <IconButton size="sm" icon={Maximize2} label={`Expand ${language} diagram`} aria-haspopup="dialog" onClick={() => setExpanded(true)} />}
    {svg && expanded && block && <DiagramDialog svg={svg} language={language} host={block.ownerDocument.body} onClose={() => setExpanded(false)} />}
    {svg && <IconButton size="sm" icon={showCode ? Workflow : Code} label={showCode ? `Show ${language} diagram` : `Show ${language} code`} onClick={() => setShowCode(!showCode)} />}
    <IconButton size="sm" icon={copied ? Check : Copy} label={`Copy ${language} code`} onClick={async () => {
      try { await navigator.clipboard.writeText(text); setCopied(true); setStatus('Copied'); }
      catch { setStatus('Select the code to copy it.'); }
    }} /></div>{body}</div>;
}

function MarkdownLink({ node, href, children, footnoteLabelId, linkClassName, ...props }: ComponentPropsWithoutRef<'a'> & ExtraProps & { footnoteLabelId: string; linkClassName?: (link: MarkdownLinkInfo) => string | undefined }) {
  // A rejected protocol is displayed as ordinary text, never as an empty link.
  if (!href) return <span className="cr-markdown-unavailable-link">{children}</span>;
  const external = /^(?:https?:)?\/\//i.test(href);
  const describedBy = props['aria-describedby']?.split(' ').map(id => id === 'footnote-label' ? footnoteLabelId : id).join(' ');
  const extra = linkClassName?.({ href, title: props.title, text: nodeText(node) });
  const className = [props.className, extra].filter(Boolean).join(' ') || undefined;
  return <a {...props} className={className} href={href} aria-describedby={describedBy} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{children}</a>;
}

function markdownText(format: Pick<TextProps, 'size' | 'bold' | 'italic' | 'strikethrough'>) {
  return function MarkdownText({ node: _node, ...props }: ComponentPropsWithoutRef<'span'> & ExtraProps) {
    return <Text {...props} {...format} />;
  };
}

const baseComponents: Components = {
  h1: markdownText({ size: 'heading-1' }),
  h3: markdownText({ size: 'heading-3' }),
  p: markdownText({ size: 'body' }),
  strong: markdownText({ bold: true }),
  em: markdownText({ italic: true }),
  del: markdownText({ strikethrough: true }),
  pre: MarkdownCodeBlock,
  table: ({ node: _node, ...props }) => <div className="cr-markdown-table" tabIndex={0} role="region" aria-label="Markdown table"><table {...props} /></div>,
  img: ({ node: _node, src, alt, ...props }) => src ? <img {...props} src={src} alt={alt || ''} loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : <span className="cr-markdown-unavailable-image">{alt || 'Image unavailable'}</span>,
};

function useOverflow(content: HTMLDivElement | null, maxLines: number | undefined, source: string) {
  const [overflowing, setOverflowing] = useState(false);
  useLayoutEffect(() => {
    const view = content?.ownerDocument.defaultView;
    if (!content || !view || !maxLines) { setOverflowing(false); return; }
    // Compared with the clamp height rather than the box, so it holds while expanded too.
    const measure = () => {
      const lineHeight = parseFloat(view.getComputedStyle(content).lineHeight) || 24;
      setOverflowing(content.scrollHeight > Math.ceil(maxLines * lineHeight) + 1);
    };
    measure();
    const observer = new view.ResizeObserver(measure);
    observer.observe(content);
    for (const child of Array.from(content.children)) observer.observe(child);
    content.addEventListener('load', measure, true);
    return () => {
      observer.disconnect();
      content.removeEventListener('load', measure, true);
    };
  }, [content, maxLines, source]);
  return overflowing;
}

const tableBreaks = new Set(['<br>', '<br/>', '<br />']);

// Convert only parsed HTML nodes inside GFM cells. Code and escaped tags stay literal,
// and skipHtml still filters every other raw HTML node.
function remarkTableBreaks() {
  function visit(parent: Parent, inCell: boolean) {
    parent.children.forEach((child, index) => {
      if (inCell && child.type === 'html' && tableBreaks.has(child.value)) {
        parent.children[index] = { type: 'break', position: child.position };
      } else if ('children' in child) {
        visit(child, inCell || child.type === 'tableCell');
      }
    });
  }
  return (tree: Root) => visit(tree, false);
}

/** Renders CommonMark and GFM with explicit table breaks, raw HTML skipped and URL schemes filtered. */
export function MarkdownRenderer({ children, className, maxLines, expandLabel = 'Show more', collapseLabel = 'Show less', inherit = false, linkClassName }: MarkdownRendererProps) {
  const id = useId();
  const prefix = `cr-markdown-${id.replace(/[^a-zA-Z0-9_-]/g, '')}-`;
  const footnoteLabelId = `${prefix}footnotes`;
  const clamp = maxLines !== undefined && maxLines > 0 ? Math.floor(maxLines) : undefined;
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const overflowing = useOverflow(content, clamp, children);
  const markdown = renderMarkdown(children, className, prefix, footnoteLabelId, { inherit, linkClassName }, clamp ? {
    ref: setContent,
    id: `${prefix}content`,
    'data-clamped': overflowing && !expanded ? '' : undefined,
    style: { '--cr-markdown-max-lines': clamp } as CSSProperties,
    onFocus: (event: FocusEvent<HTMLDivElement>) => {
      if (expanded || !overflowing) return;
      // Focus scrolls the clipped box, so measure from its content top rather than its visible edge.
      const box = event.currentTarget;
      const bottom = event.target.getBoundingClientRect().bottom - box.getBoundingClientRect().top + box.scrollTop;
      if (bottom > box.clientHeight + 1) setExpanded(true);
      box.scrollTop = 0;
    },
  } : undefined);
  if (!clamp) return markdown;
  return <div className="cr-markdown-clamp" data-expanded={expanded || undefined}>
    {markdown}
    {overflowing && <Button ref={toggle} variant="link" size="sm" className="cr-markdown-toggle" aria-expanded={expanded} aria-controls={`${prefix}content`}
      onClick={() => {
        setExpanded(!expanded);
        // Collapsing can leave the reader below the shortened content.
        if (expanded) requestAnimationFrame(() => toggle.current?.scrollIntoView({ block: 'nearest' }));
      }}>{expanded ? collapseLabel : expandLabel}</Button>}
  </div>;
}

function renderMarkdown(children: string, className: string | undefined, prefix: string, footnoteLabelId: string,
  options: { inherit: boolean; linkClassName?: (link: MarkdownLinkInfo) => string | undefined },
  clampProps?: { ref: (element: HTMLDivElement | null) => void; id: string; style: CSSProperties; onFocus: (event: FocusEvent<HTMLDivElement>) => void; 'data-clamped'?: string }) {
  return <div {...clampProps} className={['cr-markdown', className].filter(Boolean).join(' ')} data-inherit={options.inherit || undefined}><Markdown
    remarkPlugins={[remarkGfm, remarkTableBreaks]}
    remarkRehypeOptions={{ clobberPrefix: prefix, footnoteLabelProperties: { className: ['cr-sr-only'] } }}
    skipHtml
    urlTransform={url => defaultUrlTransform(url) || undefined}
    components={{
      ...baseComponents,
      a: props => <MarkdownLink {...props} footnoteLabelId={footnoteLabelId} linkClassName={options.linkClassName} />,
      h2: ({ node: _node, id: headingId, ...props }) => <Text {...props} size="heading-2" id={headingId === 'footnote-label' ? footnoteLabelId : headingId} />,
    }}
  >{children}</Markdown></div>;
}
