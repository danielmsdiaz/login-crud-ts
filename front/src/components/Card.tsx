import React from "react";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/20/solid";

type CardProps = {
  title: string;
  subtitle: string;
  description: string;
  className?: string;
  status: string;
};

const Card = ({ title, subtitle, description, className = "", status }: CardProps) => {
  const isFinished = status === "finished";
  const Icon = isFinished ? CheckCircleIcon : XCircleIcon;

  return (
    <div className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{subtitle}</p>
        </div>
        <span
          className={`rounded-lg p-2 ${
            isFinished ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
          }`}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
};

export default Card;
