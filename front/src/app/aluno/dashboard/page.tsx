"use client"

import Header from "@/components/Header";
import Card from "@/components/Card";
import PersonalCard from "@/components/PersonalCard";
import CalendarComponent from "@/components/Calendar";
import Loader from "@/components/Loader";
import { getUserId } from "@/helpers/jwtUtils";
import apiService from "@/services/contractServices";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [contract, setContract] = useState<any>();
  const [loading, setLoading] = useState<boolean>(true);
  const [refresh, setRefresh] = useState<boolean>(false);

  const hasPersonal = Boolean(contract?.personal?.name);

  const fetchAlunos = async () => {
    try {
      const alunoId = getUserId();

      if (!alunoId) {
        setContract(undefined);
        return;
      }

      const data = await apiService.getActiveContracts("get", 0, alunoId);
      setContract(data || undefined);
    } catch (error) {
      console.error("Erro ao buscar contratos:", error);
      toast.error("Não foi possível carregar seu dashboard.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelContract = async () => {
    if (!contract) return;

    const data = {
      personalId: contract.personalId as number,
      loggedUserId: contract.alunoId,
      id: contract.id,
      action: "finish" as const,
    };

    try {
      const response = await apiService.deleteContract("delete", data);

      if (!response) {
        toast.error("Erro ao cancelar o contrato.");
        return;
      }

      toast.success("Contrato cancelado com sucesso.");
      setRefresh((prev) => !prev);
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível cancelar o contrato.");
    }
  };

  useEffect(() => {
    fetchAlunos();
  }, [refresh]);

  const personalName = useMemo(() => {
    if (!hasPersonal) return "Sem personal ativo";
    return `${contract.personal.name} ${contract.personal.lastName || ""}`;
  }, [contract, hasPersonal]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <Header />

      {loading ? (
        <Loader />
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <section className="mb-8 rounded-lg border border-slate-200 bg-white px-6 py-7 shadow-sm sm:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
                  Área do aluno
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                  Meus treinos
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
                  Acompanhe seu personal, sua agenda e o resumo da sua rotina de treinos.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Acompanhamento
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-950">{personalName}</p>
              </div>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[360px_1fr] xl:grid-cols-[390px_1fr]">
            <aside className="space-y-4">
              <PersonalCard contract={contract} />
              {hasPersonal && (
                <button
                  onClick={handleCancelContract}
                  className="w-full rounded-lg border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 focus:outline-none focus:ring-4 focus:ring-rose-100"
                >
                  Finalizar contrato
                </button>
              )}
            </aside>

            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Card
                  status="finished"
                  title="Treinos finalizados"
                  subtitle="20"
                  description="Treinos concluídos nos últimos 30 dias."
                />
                <Card
                  status="lost"
                  title="Treinos perdidos"
                  subtitle="10"
                  description="Treinos não realizados nos últimos 30 dias."
                />
              </div>

              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">Agenda</h2>
                    <p className="text-sm text-slate-500">Visualize seus dias de treino.</p>
                  </div>
                </div>
                <CalendarComponent />
              </section>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
