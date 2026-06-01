"use client";

import { useEffect, useState } from "react";
import { EnvelopeIcon, UserCircleIcon, XMarkIcon } from "@heroicons/react/20/solid";
import toast from "react-hot-toast";
import { getUserId } from "@/helpers/jwtUtils";
import apiService from "@/services/contractServices";

type StudentContract = {
  id: number;
  alunoId: number;
  aluno: {
    id: number;
    name: string;
    lastName?: string | null;
    email: string;
  };
};

const getInitials = (name: string, lastName?: string | null) => {
  const first = name?.trim().charAt(0) || "";
  const last = lastName?.trim().charAt(0) || "";
  return `${first}${last}`.toUpperCase() || "AL";
};

const AlunosCards = () => {
  const [contracts, setContracts] = useState<StudentContract[]>([]);
  const [loading, setLoading] = useState(true);
  const [finishingId, setFinishingId] = useState<number | null>(null);

  const fetchAlunos = async () => {
    try {
      setLoading(true);
      const personalId = getUserId();
      const data = await apiService.getActiveContracts("get", 1, personalId as number);
      setContracts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao buscar contratos:", error);
      toast.error("Não foi possível carregar seus alunos.");
    } finally {
      setLoading(false);
    }
  };

  const handleFinishContract = async (contract: StudentContract) => {
    const personalId = getUserId();

    try {
      setFinishingId(contract.id);
      await apiService.deleteContract("delete", {
        personalId: personalId as number,
        loggedUserId: personalId as number,
        id: contract.id,
        action: "finish",
      });

      toast.success("Contrato finalizado com sucesso.");
      fetchAlunos();
    } catch (error: any) {
      console.error("Erro ao finalizar contrato:", error);
      toast.error(error?.response?.data?.error || "Não foi possível finalizar o contrato.");
    } finally {
      setFinishingId(null);
    }
  };

  useEffect(() => {
    fetchAlunos();
  }, []);

  return (
    <section className="w-full rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
        <div>
          <p className="text-sm font-medium text-slate-500">Alunos ativos</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">Minha carteira</h2>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
          {contracts.length}
        </span>
      </div>

      <div className="p-3">
        {loading ? (
          <div className="space-y-3 p-2">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex animate-pulse items-center gap-3 rounded-lg border border-slate-100 p-3">
                <div className="h-11 w-11 rounded-full bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                  <div className="h-3 w-3/4 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : contracts.length ? (
          <ul className="space-y-2">
            {contracts.map((contract) => {
              const studentName = `${contract.aluno.name || ""} ${contract.aluno.lastName || ""}`.trim();
              const isFinishing = finishingId === contract.id;

              return (
                <li
                  key={contract.id}
                  className="rounded-lg border border-slate-100 bg-white p-3 transition hover:border-indigo-100 hover:bg-slate-50"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-bold text-white">
                      {getInitials(contract.aluno.name, contract.aluno.lastName)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-950">{studentName}</p>
                          <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-slate-500">
                            <EnvelopeIcon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                            {contract.aluno.email}
                          </p>
                        </div>

                        <span className="w-fit rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Ativo
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <UserCircleIcon className="h-4 w-4" aria-hidden="true" />
                          Contrato #{contract.id}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleFinishContract(contract)}
                          disabled={isFinishing}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                        >
                          <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                          {isFinishing ? "Finalizando..." : "Finalizar"}
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
            <UserCircleIcon className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-semibold text-slate-950">Nenhum aluno ativo</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Quando um contrato for aceito, o aluno aparecerá nesta lista.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default AlunosCards;
