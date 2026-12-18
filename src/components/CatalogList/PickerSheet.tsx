import { Check } from 'lucide-react';
import { Sheet } from '../Sheet/Sheet';
import { cx } from '../../lib/format';
import styles from './CatalogList.module.css';

export interface PickerOption<T extends string> {
  value: T;
  label: string;
  description: string;
}

interface PickerSheetProps<T extends string> {
  open: boolean;
  title: string;
  caption?: string;
  value: T;
  options: Array<PickerOption<T>>;
  onSelect: (value: T) => void;
  onClose: () => void;
}

/** Нижний лист выбора одного значения из списка (сортировка, фильтр). */
export function PickerSheet<T extends string>({
  open,
  title,
  caption,
  value,
  options,
  onSelect,
  onClose,
}: PickerSheetProps<T>) {
  return (
    <Sheet open={open} onClose={onClose} ariaLabel={title}>
      <div className={styles.picker}>
        <h2 className={styles.pickerTitle}>{title}</h2>
        {caption ? <p className={styles.pickerCaption}>{caption}</p> : null}
        <ul className={styles.pickerList} role="listbox" aria-label={title}>
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={cx(styles.pickerOption, selected && styles.pickerSelected)}
                  onClick={() => {
                    onSelect(option.value);
                    onClose();
                  }}
                >
                  <span className={styles.pickerText}>
                    <span className={styles.pickerLabel}>{option.label}</span>
                    <span className={styles.pickerDescription}>{option.description}</span>
                  </span>
                  <span className={cx(styles.pickerMark, selected && styles.pickerMarkOn)} aria-hidden="true">
                    {selected ? <Check size={15} strokeWidth={3} /> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Sheet>
  );
}
