import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface GlassSelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface GlassSelectGroup {
  label: string;
  options: GlassSelectOption[];
}

interface GlassSelectProps {
  value: string | number;
  onChange: (value: string) => void;
  options?: GlassSelectOption[];
  groups?: GlassSelectGroup[];
  placeholder?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  id?: string;
  name?: string;
  ariaLabel?: string;
  className?: string;
  triggerClassName?: string;
}

interface FlattenedOption {
  flatIdx: number;
  valueStr: string;
  label: string;
  disabled: boolean;
  groupLabel?: string;
}

interface RenderGroupSection {
  label: string;
  items: FlattenedOption[];
}

interface MenuCoords {
  left: number;
  top?: number;
  bottom?: number;
  minWidth: number;
  maxWidth: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

const TRANSITION_MS = 150;

/**
 * Accessible, portal-rendered dark glassmorphism dropdown for PlantWise AI.
 * Supports grouped/flat options, viewport-aware positioning, keyboard navigation,
 * typeahead search, disabled states, and clipping prevention over cards/maps/modals.
 */
export const GlassSelect: React.FC<GlassSelectProps> = ({
  value,
  onChange,
  options = [],
  groups = [],
  placeholder = 'Select an option',
  disabled = false,
  size = 'md',
  id,
  name,
  ariaLabel,
  className = '',
  triggerClassName = '',
}) => {
  const generatedId = useId();
  const listboxId = `${generatedId}-listbox`;
  const triggerId = id || `${generatedId}-trigger`;

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typeaheadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typeaheadRef = useRef<string>('');
  const lastPointerPosRef = useRef<{ x: number; y: number } | null>(null);

  const [menuState, setMenuState] = useState<'closed' | 'entering' | 'open' | 'closing'>('closed');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const normalizedValue = value === null || value === undefined ? '' : String(value);

  const { flattenedOptions, ungroupedItems, groupedSections } = useMemo(() => {
    const items: FlattenedOption[] = [];
    const ungrouped: FlattenedOption[] = [];
    const sections: RenderGroupSection[] = [];

    for (const opt of options) {
      const entry: FlattenedOption = {
        flatIdx: items.length,
        valueStr: String(opt.value),
        label: opt.label,
        disabled: Boolean(opt.disabled),
      };
      items.push(entry);
      ungrouped.push(entry);
    }

    for (const group of groups) {
      const groupItems: FlattenedOption[] = [];
      for (const opt of group.options) {
        const entry: FlattenedOption = {
          flatIdx: items.length,
          valueStr: String(opt.value),
          label: opt.label,
          disabled: Boolean(opt.disabled),
          groupLabel: group.label,
        };
        items.push(entry);
        groupItems.push(entry);
      }
      sections.push({ label: group.label, items: groupItems });
    }

    return {
      flattenedOptions: items,
      ungroupedItems: ungrouped,
      groupedSections: sections,
    };
  }, [options, groups]);

  const selectedIndex = useMemo(
    () => flattenedOptions.findIndex((item) => item.valueStr === normalizedValue),
    [flattenedOptions, normalizedValue]
  );

  const selectedOption = selectedIndex >= 0 ? flattenedOptions[selectedIndex] : null;
  const isMounted = menuState !== 'closed';
  const isOpen = menuState === 'entering' || menuState === 'open';

  const computeMenuCoords = useCallback((): MenuCoords | null => {
    const el = triggerRef.current;
    if (!el) return null;

    const rect = el.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const gap = 6;
    const viewportMargin = 8;

    const spaceBelow = viewportH - rect.bottom - gap - viewportMargin;
    const spaceAbove = rect.top - gap - viewportMargin;
    const openUpward = spaceBelow < 210 && spaceAbove > spaceBelow;

    const availableVertical = openUpward ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(140, Math.min(320, availableVertical));

    const maxAllowedWidth = Math.max(180, viewportW - viewportMargin * 2);
    const minWidth = Math.min(Math.max(rect.width, 220), maxAllowedWidth);
    const maxWidth = Math.min(Math.max(minWidth, 300), maxAllowedWidth);

    let left = rect.left;
    if (left + minWidth > viewportW - viewportMargin) {
      left = Math.max(viewportMargin, viewportW - viewportMargin - minWidth);
    }
    left = Math.max(viewportMargin, left);

    if (openUpward) {
      return {
        left,
        bottom: viewportH - rect.top + gap,
        minWidth,
        maxWidth,
        maxHeight,
        placement: 'top',
      };
    }

    return {
      left,
      top: rect.bottom + gap,
      minWidth,
      maxWidth,
      maxHeight,
      placement: 'bottom',
    };
  }, []);

  const findNextEnabledIndex = useCallback(
    (startIndex: number, step: 1 | -1): number => {
      if (flattenedOptions.length === 0) return -1;
      let idx = startIndex;
      for (let count = 0; count < flattenedOptions.length; count += 1) {
        idx = (idx + step + flattenedOptions.length) % flattenedOptions.length;
        if (!flattenedOptions[idx].disabled) return idx;
      }
      return -1;
    },
    [flattenedOptions]
  );

  const findEdgeEnabledIndex = useCallback(
    (fromStart: boolean): number => {
      if (flattenedOptions.length === 0) return -1;
      const start = fromStart ? 0 : flattenedOptions.length - 1;
      const step = fromStart ? 1 : -1;
      for (let i = start; i >= 0 && i < flattenedOptions.length; i += step) {
        if (!flattenedOptions[i].disabled) return i;
      }
      return -1;
    },
    [flattenedOptions]
  );

  const closeMenu = useCallback((restoreFocus = false) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    setMenuState((prev) => (prev === 'closed' ? 'closed' : 'closing'));
    closeTimerRef.current = setTimeout(() => {
      setMenuState('closed');
    }, TRANSITION_MS);

    if (restoreFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, []);

  const openMenu = useCallback(
    (initialHighlight?: number) => {
      if (disabled || flattenedOptions.length === 0) return;
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      const nextCoords = computeMenuCoords();
      if (nextCoords) setCoords(nextCoords);

      const defaultHighlight =
        initialHighlight !== undefined && initialHighlight >= 0
          ? initialHighlight
          : selectedIndex >= 0 && !flattenedOptions[selectedIndex]?.disabled
            ? selectedIndex
            : findEdgeEnabledIndex(true);

      setHighlightedIndex(defaultHighlight);
      setMenuState('entering');

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setMenuState((curr) => (curr === 'entering' ? 'open' : curr));
        });
      });
    },
    [disabled, flattenedOptions, computeMenuCoords, selectedIndex, findEdgeEnabledIndex]
  );

  const handleSelectOption = useCallback(
    (opt: FlattenedOption) => {
      if (opt.disabled) return;
      if (opt.valueStr !== normalizedValue) {
        onChange(opt.valueStr);
      }
      closeMenu(true);
    },
    [normalizedValue, onChange, closeMenu]
  );

  // Scroll highlighted option into view cleanly when menu opens or keyboard moves
  useEffect(() => {
    if (!isOpen || highlightedIndex < 0) return;
    const optionEl = optionRefs.current[highlightedIndex];
    if (optionEl) {
      optionEl.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, highlightedIndex]);

  // Adjust menu horizontal overflow after portal width resolves & keep anchored during scroll/resize
  useEffect(() => {
    if (!isMounted) return undefined;

    const adjustHorizontalBounds = () => {
      const menuEl = menuRef.current;
      const trigEl = triggerRef.current;
      if (!menuEl || !trigEl) return;

      const next = computeMenuCoords();
      if (!next) return;

      const menuWidth = menuEl.getBoundingClientRect().width;
      const viewportW = window.innerWidth;
      const margin = 8;
      let nextLeft = next.left;
      if (nextLeft + menuWidth > viewportW - margin) {
        nextLeft = Math.max(margin, viewportW - margin - menuWidth);
      }
      setCoords({ ...next, left: nextLeft });
    };

    const rafId = requestAnimationFrame(adjustHorizontalBounds);

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu(false);
    };

    const handleViewportChange = (event?: Event) => {
      if (event && event.type === 'scroll' && menuRef.current) {
        const target = event.target as Node | null;
        if (target && (target === menuRef.current || menuRef.current.contains(target))) {
          return;
        }
      }
      adjustHorizontalBounds();
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && triggerRef.current) {
      resizeObserver = new ResizeObserver(() => adjustHorizontalBounds());
      resizeObserver.observe(triggerRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [isMounted, computeMenuCoords, closeMenu]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (typeaheadTimerRef.current) clearTimeout(typeaheadTimerRef.current);
    };
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!isOpen) {
          openMenu(
            selectedIndex >= 0 && !flattenedOptions[selectedIndex]?.disabled
              ? selectedIndex
              : findEdgeEnabledIndex(true)
          );
        } else {
          setHighlightedIndex((prev) =>
            prev < 0 ? findEdgeEnabledIndex(true) : findNextEnabledIndex(prev, 1)
          );
        }
        return;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!isOpen) {
          openMenu(
            selectedIndex >= 0 && !flattenedOptions[selectedIndex]?.disabled
              ? selectedIndex
              : findEdgeEnabledIndex(false)
          );
        } else {
          setHighlightedIndex((prev) =>
            prev < 0 ? findEdgeEnabledIndex(false) : findNextEnabledIndex(prev, -1)
          );
        }
        return;
      }
      case 'Home': {
        if (!isOpen) return;
        event.preventDefault();
        setHighlightedIndex(findEdgeEnabledIndex(true));
        return;
      }
      case 'End': {
        if (!isOpen) return;
        event.preventDefault();
        setHighlightedIndex(findEdgeEnabledIndex(false));
        return;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!isOpen) {
          openMenu();
        } else if (highlightedIndex >= 0 && flattenedOptions[highlightedIndex]) {
          handleSelectOption(flattenedOptions[highlightedIndex]);
        }
        return;
      }
      case 'Escape': {
        if (isOpen) {
          event.preventDefault();
          event.stopPropagation();
          closeMenu(true);
        }
        return;
      }
      case 'Tab': {
        if (isOpen) {
          closeMenu(false);
        }
        return;
      }
      default: {
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          const char = event.key.toLowerCase();
          if (typeaheadTimerRef.current) clearTimeout(typeaheadTimerRef.current);
          typeaheadRef.current += char;
          const query = typeaheadRef.current;

          typeaheadTimerRef.current = setTimeout(() => {
            typeaheadRef.current = '';
          }, 600);

          const startIdx = isOpen ? Math.max(highlightedIndex, 0) : Math.max(selectedIndex, -1);
          const total = flattenedOptions.length;
          for (let offset = 1; offset <= total; offset += 1) {
            const candidateIdx = (startIdx + offset) % total;
            const candidate = flattenedOptions[candidateIdx];
            if (!candidate.disabled && candidate.label.toLowerCase().startsWith(query)) {
              if (!isOpen) {
                openMenu(candidateIdx);
              } else {
                setHighlightedIndex(candidateIdx);
              }
              return;
            }
          }
        }
      }
    }
  };

  const renderOptionButton = (item: FlattenedOption) => {
    const isSelected = item.valueStr === normalizedValue;
    const isHighlighted = item.flatIdx === highlightedIndex;
    return (
      <button
        key={`${item.flatIdx}-${item.valueStr}`}
        ref={(el) => {
          optionRefs.current[item.flatIdx] = el;
        }}
        id={`${listboxId}-opt-${item.flatIdx}`}
        type="button"
        role="option"
        aria-selected={isSelected}
        disabled={item.disabled}
        data-selected={isSelected ? 'true' : 'false'}
        data-highlighted={isHighlighted ? 'true' : 'false'}
        onMouseMove={(e) => {
          if (item.disabled) return;
          const prev = lastPointerPosRef.current;
          if (prev && prev.x === e.clientX && prev.y === e.clientY) return;
          lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
          if (highlightedIndex !== item.flatIdx) {
            setHighlightedIndex(item.flatIdx);
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          handleSelectOption(item);
        }}
        className="pw-select-option"
      >
        <span className="leading-snug text-left">{item.label}</span>
        {isSelected && (
          <Check className="w-3.5 h-3.5 text-[#63ae7c] shrink-0" aria-hidden="true" />
        )}
      </button>
    );
  };

  return (
    <div className={`relative min-w-0 ${className}`}>
      {name && <input type="hidden" name={name} value={normalizedValue} />}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-activedescendant={
          isOpen && highlightedIndex >= 0 ? `${listboxId}-opt-${highlightedIndex}` : undefined
        }
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          if (isOpen) {
            closeMenu(false);
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleKeyDown}
        className={`pw-select-trigger pw-select-trigger--${size} ${triggerClassName}`}
      >
        <span className={`min-w-0 flex-1 truncate ${selectedOption ? 'text-[#edf3ee]' : 'text-[#97a69b]'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className="pw-select-chevron" aria-hidden="true" />
      </button>

      {isMounted &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            data-state={menuState}
            data-placement={coords.placement}
            className="pw-select-portal-menu"
            style={{
              left: `${coords.left}px`,
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              minWidth: `${coords.minWidth}px`,
              maxWidth: `${coords.maxWidth}px`,
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              className="pw-select-scroll"
              style={{ maxHeight: `${coords.maxHeight}px` }}
            >
              {ungroupedItems.map(renderOptionButton)}

              {groupedSections.map((group, groupIdx) => {
                const isFirstGroup = groupIdx === 0 && ungroupedItems.length === 0;
                return (
                  <div key={group.label} role="group" aria-label={group.label}>
                    <div
                      className={`pw-select-group-label ${
                        isFirstGroup ? 'pw-select-group-label--first' : ''
                      }`}
                    >
                      {group.label}
                    </div>
                    {group.items.map(renderOptionButton)}
                  </div>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
