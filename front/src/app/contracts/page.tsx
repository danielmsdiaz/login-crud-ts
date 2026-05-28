"use client"

import Header from "@/components/Header";
import Loader from "@/components/Loader";
import { useEffect, useMemo, useState } from "react";
import apiService from "@/services/contractServices";
import { getUserId } from "@/helpers/jwtUtils";
import toast from "react-hot-toast";

type ContractStatus = "pending" | "accepted" | "rejected" | "cancelled" | "finished";

type Contract = {
  id: number;
  alunoId: number;
  personalId: number;
  status: ContractStatus;
  createdAt: string;
  updatedAt: string;
  aluno?: {
    id: number;
    name: string;
    lastName?: string;
    email: string;
    photoUrl?: string;
  };
};

const statusMeta: Record<ContractStatus, { label: string; badge: string; description: string }> = {
  pending: {
    label: "Pendente",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    description: "Aguardando sua resposta.",
  },
  accepted: {
    label: "Ativo",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    description: "Contrato aceito e em andamento.",
  },
  rejected: {
    label: "Recusado",
    badge: "bg-slate-100 text-slate-600 ring-slate-200",
    description: "Solicitação recusada.",
  },
  cancelled: {
    label: "Cancelado",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    description: "Solicitação cancelada pelo aluno.",
  },
  finished: {
    label: "Finalizado",
    badge: "bg-slate-100 text-slate-600 ring-slate-200",
    description: "Contrato encerrado.",
  },
};

const tabs: Array<{ label: string; statuses: ContractStatus[] }> = [
  { label: "Abertos", statuses: ["pending", "accepted"] },
  { label: "Histórico", statuses: ["rejected", "cancelled", "finished"] },
];

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function Contracts() {
  const [loading, setLoading] = useState(true);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selectedTab, setSelectedTab] = useState(tabs[0]);
  const [refresh, setRefresh] = useState(false);

  const fetchContracts = async () => {
    try {
      const personalId = getUserId();
      const data = await apiService.getContracts("get", 1, personalId as number);

      if (Array.isArray(data)) {
        setContracts(data);
      } else {
        setContracts([]);
      }
    } catch (error) {
      console.error("Erro ao buscar contratos:", error);
      toast.error("Não foi possível carregar os contratos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, [refresh]);

  const visibleContracts = useMemo(() => {
    return contracts.filter((contract) => selectedTab.statuses.includes(contract.status));
  }, [contracts, selectedTab]);

  const counts = useMemo(() => {
    return contracts.reduce<Record<ContractStatus, number>>(
      (acc, contract) => {
        acc[contract.status] += 1;
        return acc;
      },
      { pending: 0, accepted: 0, rejected: 0, cancelled: 0, finished: 0 }
    );
  }, [contracts]);

  const updateContract = async (contract: Contract, action: "accept" | "reject" | "finish") => {
    try {
      const payload = {
        id: contract.id,
        loggedUserId: contract.alunoId,
        personalId: contract.personalId,
        action,
      };

      if (action === "accept") {
        await apiService.putContract("put", payload);
      } else {
        await apiService.deleteContract("delete", payload);
      }

      const messages = {
        accept: "Contrato aceito com sucesso.",
        reject: "Contrato recusado com sucesso.",
        finish: "Contrato finalizado com sucesso.",
      };

      toast.success(messages[action]);
      setRefresh((prev) => !prev);
    } catch (error: any) {
      console.error("Erro ao atualizar contrato:", error);
      toast.error(error?.response?.data?.error || "Não foi possível atualizar o contrato.");
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <Header />

      {loading ? (
        <Loader />
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Gestão</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Contratos</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Acompanhe solicitações de alunos, aceite novos contratos e finalize acompanhamentos ativos.
            </p>
          </div>

          <section className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Pendentes</p>
              <p className="mt-2 text-3xl font-bold text-slate-950">{counts.pending}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Ativos</p>
              <p className="mt-2 text-3xl font-bold text-slate-950">{counts.accepted}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Histórico</p>
              <p className="mt-2 text-3xl font-bold text-slate-950">
                {counts.rejected + counts.cancelled + counts.finished}
              </p>
            </div>
          </section>

          <div className="mb-5 flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {tabs.map((tab) => {
              const selected = selectedTab.label === tab.label;

              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setSelectedTab(tab)}
                  className={`flex-1 rounded-md px-4 py-2 text-sm font-semibold transition ${
                    selected ? "bg-white text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-950"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
            {visibleContracts.length ? (
              <ul className="divide-y divide-slate-100">
                {visibleContracts.map((contract) => {
                  const meta = statusMeta[contract.status];
                  const alunoName = `${contract.aluno?.name || "Aluno"} ${contract.aluno?.lastName || ""}`.trim();

                  return (
                    <li key={contract.id} className="p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex min-w-0 gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
                            {alunoName.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="truncate text-base font-bold text-slate-950">{alunoName}</h2>
                              <span className={`rounded-full px-2 py-1 text-xs font-semibold ring-1 ${meta.badge}`}>
                                {meta.label}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-500">{contract.aluno?.email}</p>
                            <p className="mt-2 text-sm text-slate-500">
                              {meta.description} Atualizado em {formatDate(contract.updatedAt)}.
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 lg:justify-end">
                          {contract.status === "pending" && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateContract(contract, "reject")}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                              >
                                Recusar
                              </button>
                              <button
                                type="button"
                                onClick={() => updateContract(contract, "accept")}
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                              >
                                Aceitar
                              </button>
                            </>
                          )}

                          {contract.status === "accepted" && (
                            <button
                              type="button"
                              onClick={() => updateContract(contract, "finish")}
                              className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus:ring-4 focus:ring-rose-100"
                            >
                              Finalizar contrato
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="p-10 text-center">
                <h2 className="text-lg font-semibold text-slate-950">Nenhum contrato nesta categoria</h2>
                <p className="mt-2 text-sm text-slate-500">Novas solicitações aparecerão aqui automaticamente.</p>
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
}
