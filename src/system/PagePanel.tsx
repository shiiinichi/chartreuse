import { useId } from 'react';
import type { ComponentPropsWithRef, CSSProperties, FocusEvent, ReactNode } from 'react';
import { Text } from './Text';
import './page-panel.css';

export interface PagePanelProps extends Omit<ComponentPropsWithRef<'section'>, 'title' | 'children'> {
  title: string;
  description?: ReactNode;
  leading?: ReactNode;
  headerActions?: ReactNode;
  navigation?: ReactNode;
  footer?: ReactNode;
  stickyFooter?: boolean;
  /**
   * 'fill' fills the host and scrolls the body inside. 'content' makes the panel as tall as its content so the page
   * scrolls instead; a sticky footer then docks on the scrolling container's bottom edge, over its bottom padding.
   * Defaults to 'fill'.
   */
  height?: 'fill' | 'content';
  /** Inline padding of the header, body, and footer, such as a page gutter. Numbers are pixels; strings are CSS lengths. Defaults to 24px. */
  gutter?: number | string;
  /** Block padding of the header. Numbers are pixels; strings are CSS lengths. Defaults to 24px. */
  headerPadding?: number | string;
  /** Padding of the body as a CSS padding value, such as 0 for content that sets its own insets. Replaces the gutter there. Numbers are pixels. */
  bodyPadding?: number | string;
  /** Block padding of the footer. Numbers are pixels; strings are CSS lengths. Defaults to 24px. */
  footerPadding?: number | string;
  /** 'lg' draws a page-level title (27px, weight 650) and lets the description span the header. Defaults to 'md'. */
  headingSize?: 'md' | 'lg';
  children: ReactNode;
}

const panelLength = (value: number | string | undefined) => typeof value === 'number' ? `${value}px` : value;

const minimumStickyFooterViewportHeight = 480;

function observeFooterEdge(edge: HTMLSpanElement | null) {
  const footer = edge?.parentElement;
  const view = edge?.ownerDocument.defaultView;
  if (!edge || !footer || !view?.IntersectionObserver) return;

  const document = edge.ownerDocument;
  let scrollport: HTMLElement | null = null;
  for (let ancestor = footer.parentElement; ancestor && ancestor !== document.documentElement; ancestor = ancestor.parentElement) {
    const { display, overflowY } = view.getComputedStyle(ancestor);
    if (display === 'contents' || overflowY === 'visible' || overflowY === 'clip') continue;
    // The body's overflow can be propagated to the document viewport.
    if (ancestor !== document.body || view.getComputedStyle(document.documentElement).overflow !== 'visible') scrollport = ancestor;
    break;
  }

  // Inset the observer by one pixel so the edge leaves it as the footer docks.
  const observer = new view.IntersectionObserver(([entry]) => {
    if (entry.rootBounds && footer.hasAttribute('data-sticky')) {
      footer.toggleAttribute('data-stuck', entry.boundingClientRect.bottom > entry.rootBounds.bottom);
    }
  }, { root: scrollport ?? document, rootMargin: '0px 0px -1px' });

  const updateSticky = () => {
    // A content-height panel's footer docks on the scrolling container's edge, over its bottom padding.
    const dockOver = footer.parentElement?.getAttribute('data-height') === 'content' && scrollport
      ? view.getComputedStyle(scrollport).paddingBottom : '';
    if (dockOver) footer.style.setProperty('--_cr-page-panel-dock-padding', dockOver);
    else footer.style.removeProperty('--_cr-page-panel-dock-padding');
    const viewportHeight = document.documentElement.clientHeight;
    const availableHeight = Math.min(viewportHeight, scrollport?.clientHeight ?? viewportHeight);
    const sticky = availableHeight >= minimumStickyFooterViewportHeight;
    if (footer.hasAttribute('data-sticky') === sticky) return;

    footer.toggleAttribute('data-sticky', sticky);
    if (sticky) {
      observer.observe(edge);
    } else {
      observer.unobserve(edge);
      footer.removeAttribute('data-stuck');
    }
  };

  const resize = scrollport ? new view.ResizeObserver(updateSticky) : null;
  if (scrollport) resize?.observe(scrollport);
  view.addEventListener('resize', updateSticky);
  updateSticky();

  return () => {
    observer.disconnect();
    resize?.disconnect();
    view.removeEventListener('resize', updateSticky);
    footer.style.removeProperty('--_cr-page-panel-dock-padding');
    footer.removeAttribute('data-sticky');
    footer.removeAttribute('data-stuck');
  };
}

function revealFocusedControl({ currentTarget: body, target }: FocusEvent<HTMLDivElement>) {
  const footer = body.nextElementSibling;
  if (body === target || !footer?.hasAttribute('data-sticky')) return;

  // Let the browser scroll the focused control into view before checking for overlap.
  body.ownerDocument.defaultView?.requestAnimationFrame(() => {
    if (body.ownerDocument.activeElement !== target || !footer.hasAttribute('data-sticky')) return;
    const footerBounds = footer.getBoundingClientRect();
    if (body.getBoundingClientRect().bottom <= footerBounds.top) return;

    const controlTop = target.getBoundingClientRect().top;
    if (controlTop >= footerBounds.top && controlTop < footerBounds.bottom) {
      target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    }
  });
}

/** A full-height layout surface with one scrolling body and a separate action footer. */
export function PagePanel({ title, description, leading, headerActions, navigation, footer, stickyFooter = true, height = 'fill', gutter, headerPadding, bodyPadding, footerPadding, headingSize = 'md',
  children, className, style, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, ...props }: PagePanelProps) {
  const id = useId();
  const hasDescription = description !== undefined && description !== null && description !== false;
  const spacing: Record<string, string | undefined> = {
    '--cr-page-panel-gutter': panelLength(gutter), '--cr-page-panel-header-padding': panelLength(headerPadding),
    '--cr-page-panel-body-padding': panelLength(bodyPadding), '--cr-page-panel-footer-padding': panelLength(footerPadding),
  };
  const spaced = Object.values(spacing).some(value => value !== undefined);
  return <section {...props} style={spaced ? { ...spacing, ...style } as CSSProperties : style}
    data-height={height === 'content' ? 'content' : undefined} data-heading-size={headingSize === 'lg' ? 'lg' : undefined}
    data-gutter={gutter === undefined ? undefined : ''} data-header-padding={headerPadding === undefined ? undefined : ''}
    data-body-padding={bodyPadding === undefined ? undefined : ''} data-footer-padding={footerPadding === undefined ? undefined : ''}
    className={['cr-page-panel', className].filter(Boolean).join(' ')} aria-labelledby={labelledBy || `${id}-title`} aria-describedby={[describedBy, hasDescription && `${id}-description`].filter(Boolean).join(' ') || undefined}>
    <header className="cr-page-panel-header">{leading && <div className="cr-page-panel-leading">{leading}</div>}<div className="cr-page-panel-heading"><Text size="heading-2" id={`${id}-title`}>{title}</Text>{hasDescription && <div id={`${id}-description`} className="cr-page-panel-description">{description}</div>}</div>{headerActions && <div className="cr-page-panel-header-actions">{headerActions}</div>}</header>
    {navigation && <div className="cr-page-panel-navigation">{navigation}</div>}
    <div className="cr-page-panel-body" role="region" aria-label={`${title} content`} tabIndex={0} onFocusCapture={stickyFooter && footer ? revealFocusedControl : undefined}>{children}</div>
    {footer && <footer className="cr-page-panel-footer">{footer}{stickyFooter && <span className="cr-page-panel-footer-edge" ref={observeFooterEdge} aria-hidden="true" />}</footer>}
  </section>;
}
