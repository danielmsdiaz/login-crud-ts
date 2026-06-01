"use client"

import Header from "@/components/Header";
import Card from "@/components/Card";
import PersonalCard from "@/components/PersonalCard";
import CalendarComponent from "@/components/Calendar";
import Loader from "@/components/Loader";
import Overview from "@/components/WorkoutOverview";
import { getUserId } from "@/helpers/jwtUtils";
import apiService from "@/services/contractServices";
import workoutService from "@/services/personalServices";
import WorkoutType from "@/types/Workout";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [contract, setContract] = useState<any>();
  const [workouts, setWorkouts] = useState<WorkoutType[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutType>();
  const [openWorkout, setOpenWorkout] = useState(false);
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

  const fetchWorkouts = async () => {
    try {
      const alunoId = getUserId();

      if (!alunoId) {
        setWorkouts([]);
        return;
      }

      const data = await workoutService.getAlunoWorkouts("workout", alunoId);
      setWorkouts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao buscar treinos:", error);
      toast.error("Não foi possível carregar seus treinos.");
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
    fetchWorkouts();
  }, [refresh]);

  const personalName = useMemo(() => {
    if (!hasPersonal) return "Sem personal ativo";
    return `${contract.personal.name} ${contract.personal.lastName || ""}`;
  }, [contract, hasPersonal]);

  const completedWorkouts = useMemo(() => (
    workouts.filter((workout) => workout.status === "completed").length
  ), [workouts]);

  const missedWorkouts = useMemo(() => (
    workouts.filter((workout) => workout.status === "missed").length
  ), [workouts]);

  const nextWorkouts = useMemo(() => (
    workouts
      .filter((workout) => workout.status === "pending")
      .slice(0, 4)
  ), [workouts]);

  const openWorkoutDetails = (workout: WorkoutType) => {
    setSelectedWorkout(workout);
    setOpenWorkout(true);
  };

  const handleCompleteWorkout = async (workout: WorkoutType) => {
    await workoutService.completeWorkout("workout", workout.id as number);
    toast.success("Treino marcado como concluído.");
    await fetchWorkouts();
  };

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
                  subtitle={String(completedWorkouts)}
                  description="Treinos concluídos por você."
                />
                <Card
                  status="lost"
                  title="Treinos perdidos"
                  subtitle={String(missedWorkouts)}
                  description="Treinos vencidos sem conclusão até o dia seguinte."
                />
              </div>

              <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">Próximos treinos</h2>
                    <p className="text-sm text-slate-500">Clique em um treino para ver detalhes.</p>
                  </div>
                </div>

                {nextWorkouts.length ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    {nextWorkouts.map((workout) => (
                      <button
                        key={workout.id}
                        type="button"
                        onClick={() => openWorkoutDetails(workout)}
                        className="rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:bg-slate-50"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold capitalize text-slate-950">{workout.title}</p>
                            <p className="mt-1 text-sm text-slate-500">
                              {workout.scheduledDate
                                ? new Intl.DateTimeFormat("pt-BR").format(new Date(workout.scheduledDate))
                                : "Sem data definida"}
                            </p>
                          </div>
                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Pendente
                          </span>
                        </div>
                        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                          {workout.description || "Sem descrição cadastrada."}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                    <h3 className="text-sm font-semibold text-slate-950">Nenhum treino pendente</h3>
                    <p className="mt-1 text-sm text-slate-500">Quando seu personal agendar um treino, ele aparecerá aqui.</p>
                  </div>
                )}
              </section>

              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">Agenda</h2>
                    <p className="text-sm text-slate-500">Dias coloridos possuem treino agendado.</p>
                  </div>
                </div>
                <CalendarComponent workouts={workouts} onWorkoutSelect={openWorkoutDetails} />
              </section>
            </div>
          </section>

          {selectedWorkout && (
            <Overview
              fetchWorkouts={fetchWorkouts}
              workout={selectedWorkout}
              open={openWorkout}
              setOpen={setOpenWorkout}
              allowManage={false}
              allowComplete
              onComplete={handleCompleteWorkout}
            />
          )}
        </main>
      )}
    </div>
  );
}
