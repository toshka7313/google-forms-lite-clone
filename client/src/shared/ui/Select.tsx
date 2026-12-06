import styles from './FormControls.module.css';

export interface SelectOption<T extends string = string> {
    value: T;
    label: string;
}

interface SelectProps<T extends string> {
    id: string;
    label: string;
    onChange: (value: T) => void;
    options: SelectOption<T>[];
    value: T;
}

export function Select<T extends string>({
    id,
    label,
    onChange,
    options,
    value,
}: SelectProps<T>) {
    return (
        <div className={styles.field}>
            <label className={styles.label} htmlFor={id}>
                {label}
            </label>
            <select
                className={styles.control}
                id={id}
                onChange={(event) => {
                    const selected = options.find(
                        (option) => option.value === event.currentTarget.value,
                    );
                    if (selected !== undefined) {
                        onChange(selected.value);
                    }
                }}
                value={value}
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );
}
