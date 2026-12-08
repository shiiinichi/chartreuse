import { useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from './components';
import type { ButtonProps } from './components';
import { ButtonSelectCore } from './button-select-core';
import type { ButtonSelectControls, ButtonSelectOption, ButtonSelectPanelPadding } from './button-select-core';
import type { IconSource } from './icons';
import './split-button.css';

export interface SplitButtonProps extends Omit<ButtonProps,
  'variant' | 'value' | 'defaultValue' | 'content' | 'popover' | 'popoverTarget' | 'popoverTargetAction' | 'command' | 'commandFor' | 'compact'
> {
  /** Visual emphasis shared by both segments. Defaults to 'primary'. */
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger';
  /** Accessible name of the menu segment, such as "Agent for this request: Claude · Opus". Also its default tooltip. */
  menuLabel: string;
  /** Tooltip on the menu segment. Defaults to menuLabel. */
  menuTitle?: string;
  /** Disables the menu segment and closes its popover. The action segment follows disabled instead. */
  menuDisabled?: boolean;
  /** Icon on the menu segment. Defaults to ChevronDown. */
  menuIcon?: IconSource;
  /** Draws a line between the segments. Set false for a seamless control, such as ghost breadcrumb items. Defaults to true. */
  divider?: boolean;
  /** Accessible name of the group. Defaults to the action segment's text. */
  groupLabel?: string;
  /**
   * Shows only the action segment's icon, keeping its text as the accessible name and tooltip.
   * 'narrow' does so when the nearest size container is under 360px wide, such as a MessageComposer
   * footer in a narrow pane. Needs an icon. Defaults to false.
   */
  iconOnly?: boolean | 'narrow';
  /**
   * Keep the action segment's text on one line and end it with an ellipsis when the control is narrower than its text,
   * such as a breadcrumb item that gives way to the rest of a navbar. Its icon keeps its size. Set the space it may
   * take on the control or its container. Defaults to false.
   */
  truncate?: boolean;
  /** Choices displayed in the built-in popover. */
  options?: readonly ButtonSelectOption[];
  /** Controlled option ID in the built-in popover. */
  value?: string;
  /** Initial option ID for an uncontrolled built-in popover. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Show the standard checkmark or a custom icon beside the selected built-in option. Hidden by default. */
  checkmark?: boolean | IconSource;
  emptyMessage?: string;
  /** Custom popover content, or a renderer that can close the panel after an interaction. */
  content?: ReactNode | ((controls: ButtonSelectControls) => ReactNode);
  /** Keep the popover at the whole control's width, within the viewport. Defaults to false. */
  matchTriggerWidth?: boolean;
  /** Padding of the custom content popover, as a spacing step (8px by default). */
  panelPadding?: ButtonSelectPanelPadding;
  /** Width of the custom content popover, such as a form that needs a definite width. Numbers are pixels. */
  panelWidth?: number | string;
  panelClassName?: string;
}

/** A primary action Button joined to a menu segment that opens choices or custom content. */
export function SplitButton({ children, variant = 'primary', size = 'md', menuLabel, menuTitle, menuDisabled, menuIcon = ChevronDown,
  divider = true, groupLabel, iconOnly = false, truncate = false, options, value, defaultValue, onValueChange, checkmark, emptyMessage, content, matchTriggerWidth, panelPadding, panelWidth, panelClassName,
  fullWidth = false, className, id, title, ...props }: SplitButtonProps) {
  const generatedId = useId();
  const actionId = id ?? `${generatedId}-action`;
  const group = useRef<HTMLDivElement>(null);
  return <div ref={group} role="group" className={['cr-split-button', className].filter(Boolean).join(' ')}
    aria-label={groupLabel} aria-labelledby={groupLabel ? undefined : actionId}
    data-variant={variant} data-size={size} data-divider={divider ? undefined : 'false'} data-full-width={fullWidth || undefined}
    data-icon-only={iconOnly === true ? 'true' : iconOnly === 'narrow' ? 'narrow' : undefined} data-truncate={truncate || undefined}>
    <Button {...props} id={actionId} variant={variant} size={size} className="cr-split-button-action"
      title={title ?? (iconOnly && (typeof children === 'string' || typeof children === 'number') ? String(children) : undefined)}>
      {iconOnly || truncate ? <span className="cr-split-button-text">{children}</span> : children}
    </Button>
    <ButtonSelectCore anchor={group} variant={variant} size={size} className="cr-split-button-menu" iconRight={menuIcon}
      aria-label={menuLabel} title={menuTitle ?? menuLabel} disabled={menuDisabled}
      options={options} value={value} defaultValue={defaultValue} onValueChange={onValueChange} checkmark={checkmark}
      onKeyDown={content === undefined ? undefined : event => {
        // Built-in options already open on ArrowDown; custom content follows the same key.
        if (event.key !== 'ArrowDown' || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        if (event.currentTarget.getAttribute('aria-expanded') !== 'true') event.currentTarget.click();
      }}
      emptyMessage={emptyMessage} content={content} matchTriggerWidth={matchTriggerWidth} panelPadding={panelPadding} panelWidth={panelWidth}
      panelClassName={panelClassName}>{''}</ButtonSelectCore>
  </div>;
}
