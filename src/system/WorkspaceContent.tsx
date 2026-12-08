import type { ComponentPropsWithRef } from 'react';
import './workspace-content.css';

export interface WorkspaceContentProps extends ComponentPropsWithRef<'main'> {
  as?: 'main' | 'section';
  width?: 'comfortable' | 'full';
  /**
   * Lay the content out as a column that fills the region's height, for a page whose parts scroll inside it, such as a
   * list beside a conversation. true fills it exactly, so give the child that scrolls flex: 1 and min-block-size: 0;
   * 'grow' fills it at least and grows with taller content. Needs a region with a definite height, such as a
   * WorkspaceLayout in a full-height shell. Defaults to false.
   */
  fill?: boolean | 'grow';
}

/** The content region of a workspace with a configurable inner width. */
export function WorkspaceContent({ as: Element = 'main', width = 'comfortable', fill = false, children, className, ...props }: WorkspaceContentProps) {
  return (
    <Element {...props} className={['cr-workspace-content', className].filter(Boolean).join(' ')} data-width={width}
      data-fill={fill === 'grow' ? 'grow' : fill ? 'true' : undefined}>
      <div className="cr-workspace-content-inner">{children}</div>
    </Element>
  );
}
