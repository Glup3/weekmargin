import { Field, FieldLabel } from "@ui-sdk/react/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";

export function ChoiceField<T extends string>({
  label,
  options,
  value,
  disabled,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  disabled?: boolean;
  onChange: (value: T) => void;
}) {
  return (
    <Field className="grid min-w-0 content-start gap-1.5 text-sm font-semibold">
      <FieldLabel>{label}</FieldLabel>
      <Select<T>
        items={options.map((option) => ({ value: option, label: option }))}
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          if (next !== null) onChange(next);
        }}
      >
        <SelectTrigger className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-control bg-surface px-2 text-left text-base font-normal text-ink disabled:cursor-default disabled:opacity-65">
          <SelectValue />
          <span
            aria-hidden="true"
            className="size-1.5 -translate-y-0.5 rotate-45 border-r border-b"
          />
        </SelectTrigger>
        <SelectContent
          sideOffset={4}
          className="max-h-(--available-height) min-w-(--anchor-width) overflow-auto rounded-lg border border-control bg-surface p-1 text-sm font-normal text-ink shadow-lg"
        >
          {options.map((option) => (
            <SelectItem
              key={option}
              value={option}
              className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-md px-2 data-highlighted:bg-canvas data-selected:font-semibold"
            >
              {option}
              <SelectItemIndicator aria-hidden="true">✓</SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
