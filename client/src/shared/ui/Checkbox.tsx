import styles from './FormControls.module.css';

interface CheckboxProps {
    checked: boolean;
    id: string;
    label: string;
    onChange: (checked: boolean) => void;
}

export function Checkbox({ checked, id, label, onChange }: CheckboxProps) {
    return (
        <label className={styles.checkbox} htmlFor={id}>
            <input
                checked={checked}
                id={id}
                onChange={(event) => onChange(event.currentTarget.checked)}
                type="checkbox"
            />
            {label}
        </label>
    );
}
