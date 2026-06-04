"use client"

import Header from "@/components/Header";
import Card from "@/components/Card";
import CalendarComponent from "@/components/Calendar";
import AlunosCards from "@/components/AlunosCards";
import Overview from "@/components/WorkoutOverview";
import PreviewRating from "@/components/PreviewRating";
import { getUserId } from "@/helpers/jwtUtils";
import workoutService from "@/services/personalServices";
import userService from "@/services/userServices";
import WorkoutType from "@/types/Workout";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { PlusIcon } from "@heroicons/react/20/solid";

const studentPalette = ["#4f46e5", "#059669", "#dc2626", "#ca8a04", "#0891b2", "#9333ea", "#ea580c", "#0f766e"];

const getStudentColor = (id?: number | null) => {
  if (!id) return studentPalette[0];
  return studentPalette[Math.abs(Number(id)) % studentPalette.length];
};

export default function Dashboard() {
  const personalId = getUserId();
  const [workouts, setWorkouts] = useState<WorkoutType[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutType>();
  const [openWorkout, setOpenWorkout] = useState(false);
  const [rating, setRating] = useState({ average: 0, total: 0 });

  const fetchWorkouts = async () => {
    try {
      if (!personalId) {
        setWorkouts([]);
        return;
      }

      const data = await workoutService.getWorkouts("workout", personalId);
      setWorkouts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erro ao buscar treinos:", error);
      toast.error("Não foi possível carregar a agenda de treinos.");
    }
  };

  const fetchRating = async () => {
    try {
      if (!personalId) {
        setRating({ average: 0, total: 0 });
        return;
      }

      const data = await userService.getPersonalRating(personalId);
      setRating({
        average: Number(data.average || 0),
        total: Number(data.total || 0),
      });
    } catch (error) {
      console.error("Erro ao buscar avaliação:", error);
    }
  };

  useEffect(() => {
    fetchWorkouts();
    fetchRating();
  }, [personalId]);

  const completedWorkouts = useMemo(() => (
    workouts.filter((workout) => workout.status === "completed").length
  ), [workouts]);

  const missedWorkouts = useMemo(() => (
    workouts.filter((workout) => workout.status === "missed").length
  ), [workouts]);

  const studentLegend = useMemo(() => {
    return workouts
      .filter((workout, index, self) => workout.alunoId && index === self.findIndex((item) => item.alunoId === workout.alunoId))
      .map((workout) => ({
        id: workout.alunoId,
        name: `${workout.aluno?.name || ""} ${workout.aluno?.lastName || ""}`.trim() || "Aluno sem nome",
        color: getStudentColor(workout.alunoId),
      }));
  }, [workouts]);

  const openWorkoutDetails = (workout: WorkoutType) => {
    setSelectedWorkout(workout);
    setOpenWorkout(true);
  };

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Área do personal</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Painel de acompanhamento</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Acompanhe seus alunos ativos, revise agenda e gerencie os treinos criados.
            </p>
          </div>

          <Link
            href="/workouts"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            <PlusIcon className="h-5 w-5" aria-hidden="true" />
            Gerenciar treinos
          </Link>
        </section>

        <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
          <div className="space-y-4">
            <AlunosCards />

            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Minha avaliação</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-3xl font-bold tracking-tight text-slate-950">
                  {rating.total ? rating.average.toFixed(1) : "0.0"}
                </span>
                <PreviewRating value={rating.average} />
              </div>
              <p className="mt-2 text-sm text-slate-500">
                {rating.total ? `${rating.total} avaliações recebidas` : "Nenhuma avaliação recebida"}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Card
                className="min-h-[154px]"
                status="finished"
                title="Treinos finalizados"
                subtitle={String(completedWorkouts)}
                description="Sessões marcadas como concluídas pelos alunos."
              />
              <Card
                className="min-h-[154px]"
                status="lost"
                title="Treinos perdidos"
                subtitle={String(missedWorkouts)}
                description="Treinos vencidos sem conclusão até o dia seguinte."
              />
            </div>

            <section>
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">Agenda dos alunos</h2>
                  <p className="text-sm text-slate-500">Cada cor representa um aluno com treino agendado.</p>
                </div>

                {studentLegend.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {studentLegend.map((student) => (
                      <span
                        key={student.id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200"
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: student.color }} />
                        {student.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <CalendarComponent workouts={workouts} colorMode="student" onWorkoutSelect={openWorkoutDetails} />
            </section>
          </div>
        </section>

        {selectedWorkout && (
          <Overview
            personalId={personalId as number}
            fetchWorkouts={fetchWorkouts}
            workout={selectedWorkout}
            open={openWorkout}
            setOpen={setOpenWorkout}
          />
        )}
      </main>
    </div>
  );
}
