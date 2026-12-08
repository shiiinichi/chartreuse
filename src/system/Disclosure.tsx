import { useState } from 'react';
import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import './disclosure.css';

type DisclosureBase = Omit<ComponentPropsWithRef<'details'>, 'title' | 'children' | 'open' | 'onToggle' | 'name'> & {
  title: ReactNode;
  children: ReactNode;
  /** Keep the summary surface highlighted while open, or in both states. */
  headerHighlight?: 'hover' | 'open' | 'always';
  /**
   * 'aligned' indents the content past the chevron so it lines up with the title. 'even' gives the content the
   * summary's 20px start padding on both inline sides. Defaults to 'aligned'.
   */
  contentInset?: 'aligned' | 'even';
  /**
   * Content at the end of the summary row, beside the title, such as a Badge or a Switch. It stays visible while closed.
   * Clicking or pressing keys on a control in it uses the control and leaves the row open or closed as it was; a click
   * elsewhere in it toggles the row like the rest of the summary.
   */
  trailing?: ReactNode;
  /** Summary title weight: 'medium' (550) or 'semibold' (600), to match nearby headings. Defaults to 'medium'. */
  titleWeight?: 'medium' | 'semibold';
  /**
   * 'outline' draws a bordered surface. 'plain' has no border or background, a 4px summary padding with a rounded hover,
   * and content flush with the summary's edges below a 4px gap, for a section inside a sidebar or list.
   * contentInset does not apply to 'plain'. Defaults to 'outline'.
   */
  variant?: 'outline' | 'plain';
};

/** Controls a click in the trailing slot reaches without toggling the row. */
const trailingControl = 'a[href], button, input, select, textarea, label, summary, [tabindex], [contenteditable=""], [contenteditable="true"]';

/** True when the event comes from a control in the trailing slot, which must not toggle the row. */
function fromTrailingControl(event: MouseEvent<HTMLElement>) {
  const target = event.target as Element | null;
  const trailing = target?.closest?.('.cr-disclosure-trailing');
  if (!trailing || !event.currentTarget.contains(trailing)) return false;
  const control = target!.closest(trailingControl);
  return Boolean(control && trailing.contains(control));
}

export type DisclosureProps = DisclosureBase & (
  | { open: boolean; onOpenChange: (open: boolean) => void; defaultOpen?: never; name?: never }
  | { open?: undefined; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; name?: string }
);

/** A native disclosure. Shared names opt uncontrolled items into an exclusive group. */
export function Disclosure({ title, children, open, defaultOpen = false, onOpenChange, name, headerHighlight = 'hover', contentInset = 'aligned',
  trailing, titleWeight = 'medium', variant = 'outline', className, ...props }: DisclosureProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const expanded = open ?? internalOpen;
  return <details {...props} name={name} open={expanded} data-header-highlight={headerHighlight} data-content-inset={contentInset}
    data-title-weight={titleWeight === 'semibold' ? 'semibold' : undefined} data-variant={variant === 'plain' ? 'plain' : undefined} className={['cr-disclosure', className].filter(Boolean).join(' ')} onToggle={event => {
    const next = event.currentTarget.open;
    if (open !== undefined) {
      // Native find-in-page can reveal a closed item. Request the new state
      // while keeping the DOM consistent until its owner accepts the change.
      if (next !== open) { event.currentTarget.open = open; onOpenChange?.(next); }
    } else if (next !== internalOpen) {
      setInternalOpen(next); onOpenChange?.(next);
    }
  }}>
    <summary className="cr-disclosure-summary" onClick={event => {
      if (fromTrailingControl(event)) {
        // A native control's own activation runs instead of the summary's. Other focusable elements, such as a span
        // with tabindex, have none, so the summary would toggle; cancel its default for those.
        const target = event.target as Element;
        if (!target.closest('a[href], button, input, select, textarea, label')) event.preventDefault();
        return;
      }
      if (open === undefined) return;
      event.preventDefault(); onOpenChange?.(!open);
    }}><ChevronDown className="cr-disclosure-chevron" size={16} aria-hidden="true" /><span className="cr-disclosure-title">{title}</span>
      {trailing !== undefined && trailing !== null && trailing !== false && <span className="cr-disclosure-trailing">{trailing}</span>}</summary>
    <div className="cr-disclosure-content">{children}</div>
  </details>;
}
