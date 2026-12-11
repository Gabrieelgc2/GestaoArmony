import type { ChangeEvent } from "react";

export function DeadlineInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <input
      aria-label="Prazo em dias"
      type="number"
      min={1}
      max={730}
      value={value}
      onChange={handleChange}
      className="h-9 w-fit rounded-lg border border-slate-200 px-3"
    />
  );
}