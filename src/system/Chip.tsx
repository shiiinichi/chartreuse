import { X } from 'lucide-react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { IconButton } from './components';
import { renderIcon } from './icons';
import type { IconSource } from './icons';
import './chip.css';

const cx = (...names: (string | undefined | false)[]) => names.filter(Boolean).join(' ');
const plainText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number' ? String(node) : undefined;

export interface ChipProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'onClick' | 'title'> {
  /** Visible label. It stays on one line and truncates with an ellipsis. */
  children: ReactNode;
  /** Leading icon, such as a Lucide Code, File, or Folder icon. Drawn at 14px in the muted color and hidden from assistive technology. */
  icon?: IconSource;
  /** Muted text right after the label, such as ':319–330'. It keeps its width while the label truncates; include any separator. */
  detail?: ReactNode;
  /** Full text shown on hover as a native title on the body; on a link or button it is also the accessible description. Defaults to the label and detail when both are text. Pass '' for none. */
  title?: string;
  /** Makes the chip body a link to this URL. */
  href?: string;
  /** Makes the chip body a button. With href, it runs on the link click. */
  onClick?: () => void;
  /** Accessible name of the body link or button. Defaults to its visible text; when set, include that text, such as 'Open chat.py:319–330'. */
  label?: string;
  /** Shows a trailing remove button that calls this when pressed. */
  onRemove?: () => void;
  /** Accessible name and title of the remove button. Defaults to "Remove" followed by the label and detail text. */
  removeLabel?: string;
  /** Disables the body button or link and the remove button. Defaults to false. */
  disabled?: boolean;
}

/** A compact item, such as a reference to code, a file, or a folder: static, a link or button, removable, or both. */
export function Chip({
  children, icon, detail, title, href, onClick, label, onRemove, removeLabel, disabled = false, className, ...props
}: ChipProps) {
  const labelText = plainText(children);
  const detailText = detail === undefined || detail === null || detail === false ? '' : plainText(detail);
  const text = labelText !== undefined && detailText !== undefined ? `${labelText}${detailText}` : undefined;
  const interactive = href !== undefined || onClick !== undefined;
  // On a link or button the title is the accessible description, so the name stays the visible text.
  const tip = title === undefined ? text : title || undefined;
  // The label and detail are flex items, which browsers join with a space when they name a link or button from its content.
  const name = label ?? (detailText ? text : undefined);
  const content = <>
    {renderIcon(icon, { size: 14, className: 'cr-chip-icon' })}
    <span className="cr-chip-text">
      <span className="cr-chip-label">{children}</span>
      {detailText !== '' && <span className="cr-chip-detail">{detail}</span>}
    </span>
  </>;

  let body;
  if (href !== undefined) {
    body = disabled
      ? <a className="cr-chip-body" role="link" aria-disabled="true" aria-label={name} title={tip}>{content}</a>
      : <a className="cr-chip-body" href={href} onClick={onClick} aria-label={name} title={tip}>{content}</a>;
  } else if (onClick !== undefined) {
    body = <button type="button" className="cr-chip-body" onClick={onClick} disabled={disabled} aria-label={name} title={tip}>{content}</button>;
  } else {
    body = <span className="cr-chip-body" title={tip}>{content}</span>;
  }

  return <span
    {...props}
    className={cx('cr-chip', className)}
    data-interactive={interactive || undefined}
    data-removable={onRemove ? true : undefined}
    data-disabled={disabled || undefined}
  >
    {body}
    {onRemove && <IconButton
      className="cr-chip-remove"
      size="sm"
      icon={X}
      label={removeLabel ?? (text ? `Remove ${text}` : 'Remove')}
      disabled={disabled}
      onClick={onRemove}
    />}
  </span>;
}
