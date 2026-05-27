import React from "react";
import PreviewRating from "@/components/PreviewRating";
import { UserCircleIcon } from "@heroicons/react/24/solid";

type PersonalCardProps = {
  contract: any;
};

const PersonalCard = ({ contract }: PersonalCardProps) => {
  const personal = contract?.personal;
  const hasPersonal = Boolean(personal?.name);
  const contractDate = contract?.updatedAt
    ? new Date(contract.updatedAt).toLocaleDateString("pt-BR")
    : "";

  return (
    <section className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-4 ring-slate-50">
          {hasPersonal ? (
            <img
              className="h-full w-full object-cover"
              src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
              alt="Personal"
            />
          ) : (
            <UserCircleIcon className="h-full w-full text-slate-300" aria-hidden="true" />
          )}
          {hasPersonal && <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">Personal atual</p>
          <h2 className="mt-1 truncate text-xl font-bold text-slate-950">
            {hasPersonal ? `${personal.name} ${personal.lastName || ""}` : "Nenhum personal contratado"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {hasPersonal ? personal.cargo || "Personal trainer" : "Escolha um profissional para iniciar seu acompanhamento."}
          </p>
        </div>
      </div>

      {hasPersonal && (
        <>
          {personal.bio && <p className="mt-5 text-sm leading-6 text-slate-600">{personal.bio}</p>}

          <dl className="mt-6 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Status</dt>
              <dd className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Ativo
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Contratado desde</dt>
              <dd className="font-medium text-slate-700">{contractDate}</dd>
            </div>
          </dl>

          <div className="mt-6 flex justify-center">
            <PreviewRating />
          </div>
        </>
      )}
    </section>
  );
};

export default PersonalCard;
