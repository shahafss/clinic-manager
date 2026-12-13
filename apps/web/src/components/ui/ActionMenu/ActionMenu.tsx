'use client';

import { useEffect, useId, useRef, useState, type JSX, type KeyboardEvent } from 'react';

import clsx from 'clsx';

import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import type { IconName } from '@/components/ui/Icon/iconPaths';

export interface ActionMenuItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: IconName;
  readonly danger?: boolean;
  /** Greyed and not activated; still reachable with the arrow keys. */
  readonly disabled?: boolean;
  readonly onSelect: () => void;
  /** Test hooks (`data-cy`) for the item. */
  readonly attrs?: Record<`data-${string}`, string>;
}

interface ActionMenuProps {
  /** The trigger's accessible name. */
  readonly label: string;
  readonly items: readonly ActionMenuItem[];
  /** Test hooks (`data-cy`) for the trigger. */
  readonly triggerAttrs?: Record<`data-${string}`, string>;
  /** A 1px inset edge around the trigger (the phone header). */
  readonly bordered?: boolean;
}

const ITEM_CLASSES =
  'flex h-[38px] max-[640px]:h-[44px] w-full cursor-pointer items-center gap-[10px] rounded-[7px] border-0 bg-transparent px-[10px] text-start font-pc text-[14.5px] font-medium transition-colors duration-150 ease-pc motion-reduce:transition-none focus-visible:bg-pc-fill';

export function ActionMenu({
  label,
  items,
  triggerAttrs,
  bordered = false,
}: ActionMenuProps): JSX.Element {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (open) itemRefs.current[0]?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event: PointerEvent): void => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const closeToTrigger = (): void => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const focusItem = (index: number): void => {
    const count = items.length;
    itemRefs.current[(index + count) % count]?.focus();
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    if (open) focusItem(0);
    else setOpen(true);
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const current = itemRefs.current.findIndex((node) => node === document.activeElement);
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusItem(current + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusItem(current - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusItem(0);
        break;
      case 'End':
        event.preventDefault();
        focusItem(items.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        closeToTrigger();
        break;
      case 'Tab':
        event.preventDefault();
        closeToTrigger();
        break;
      default:
        break;
    }
  };

  const select = (item: ActionMenuItem): void => {
    if (item.disabled) return;
    closeToTrigger();
    item.onSelect();
  };

  return (
    <div ref={rootRef} className="relative inline-flex">
      <Button
        {...triggerAttrs}
        ref={triggerRef}
        variant="quiet"
        iconOnly
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={handleTriggerKeyDown}
        className={bordered ? 'shadow-[inset_0_0_0_1px_var(--pc-line)]' : undefined}
      >
        <Icon name="more" size={20} />
      </Button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={handleMenuKeyDown}
          className="absolute end-0 top-full z-40 mt-[6px] min-w-[200px] rounded-pc-lg bg-white p-[6px] shadow-pc-pop"
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              {...item.attrs}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              aria-disabled={item.disabled ? 'true' : undefined}
              onClick={() => select(item)}
              className={clsx(
                ITEM_CLASSES,
                item.disabled
                  ? 'cursor-not-allowed text-pc-quiet'
                  : clsx(
                      'hover:bg-pc-fill active:bg-pc-fill-2',
                      item.danger ? 'text-pc-err' : 'text-pc-plum',
                    ),
              )}
            >
              {item.icon ? <Icon name={item.icon} size={18} /> : null}
              <span className="min-w-0 truncate">{item.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
