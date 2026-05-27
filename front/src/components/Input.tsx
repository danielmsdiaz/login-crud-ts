import React from 'react'
import { FieldValues, UseControllerProps, useController } from 'react-hook-form'

interface InputProps<T extends FieldValues> extends UseControllerProps<T> {
  placeHolder: string
  type?: React.HTMLInputTypeAttribute
}

const Input = <T extends FieldValues>(props: InputProps<T>) => {
  const { field, fieldState } = useController(props)
  const inputType = props.type ?? (field.name === "password" || field.name === "confirmation" ? "password" : "text")

  return (
    <input
      {...field}
      id={field.name}
      type={inputType}
      placeholder={props.placeHolder}
      aria-invalid={fieldState.invalid}
      className="block w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:border-red-500 aria-[invalid=true]:focus:ring-red-100"
    />
  )
}

export default Input
