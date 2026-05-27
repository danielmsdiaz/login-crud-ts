// components/Radio.tsx
import React from 'react';
import { FieldValues, useController, UseControllerProps } from 'react-hook-form';

interface RadioProps<T extends FieldValues> extends UseControllerProps<T> {
  options: { value: string, label: string }[];
}

const Radio = <T extends FieldValues>({ options, ...props }: RadioProps<T>) => {
  const { field } = useController(props);

  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((option) => (
        <label
          key={option.value}
          htmlFor={option.value}
          className={`flex cursor-pointer items-center justify-center rounded-lg border px-4 py-3 text-sm font-medium transition ${
            field.value === option.value
              ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-4 ring-indigo-100"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
          }`}
        >
          <input
            type="radio"
            id={option.value}
            value={option.value}
            checked={field.value === option.value}
            onChange={() => field.onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
};

export default Radio;
