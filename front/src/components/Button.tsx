import React from 'react'

type ButtonProps = {
  children: string
  disabled?: boolean
}

const Button = (props: ButtonProps) => {
  return (
    <button
      type="submit"
      disabled={props.disabled}
      className="w-full rounded-lg bg-indigo-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
    >
      {props.children}
    </button>
  )
}

export default Button
