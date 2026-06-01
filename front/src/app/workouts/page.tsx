"use client"

import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import { useState, useEffect, useMemo } from "react";
import apiService from "@/services/personalServices";
import { getUserId } from "@/helpers/jwtUtils";
import WorkoutType from "@/types/Workout";
import WorkoutModal from "@/components/WorkoutModal";
import Loader from "@/components/Loader";
import Overview from "@/components/WorkoutOverview";
import { ArrowPathIcon, CalendarDaysIcon, MagnifyingGlassIcon, PlusIcon, UserIcon } from "@heroicons/react/20/solid";

const dateFormatter = new Intl.DateTimeFormat("pt-BR");
const getStatusMeta = (status?: WorkoutType["status"]) => {
  if (status === "completed") return { label: "Concluído", className: "bg-emerald-50 text-emerald-700" };
  if (status === "missed") return { label: "Perdido", className: "bg-rose-50 text-rose-700" };
  return { label: "Pendente", className: "bg-amber-50 text-amber-700" };
};

export default function Workouts() {
  const personalId = getUserId();
  const [workouts, setWorkouts] = useState<WorkoutType[]>([]);
  const [workout, setWorkout] = useState<WorkoutType>();
  const [openModal, setOpenModal] = useState(false);
  const [openOverview, setOpenOverview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [noRecord, setNoRecord] = useState(false);
  const [aluno, setAluno] = useState<number>();
  const [filteredWord, setFilteredWord] = useState("");
  const [filteredWorkouts, setFilteredWorkouts] = useState<WorkoutType[]>([]);
  const [limit, setLimit] = useState(8);

  const visibleWorkouts = filteredWorkouts.length ? filteredWorkouts : noRecord ? [] : workouts;
  const visibleLimitedWorkouts = visibleWorkouts.slice(0, limit);

  const alunoOptions = useMemo(() => {
    return workouts
      .filter((workout, index, self) => index === self.findIndex((item) => item.alunoId === workout.alunoId))
      .map((workout) => ({
        id: workout.alunoId,
        name: `${workout.aluno?.name || ""} ${workout.aluno?.lastName || ""}`.trim(),
      }));
  }, [workouts]);

  const toggleModal = () => {
    setOpenModal((prev) => !prev);
  };

  const toggleOverview = (selectedWorkout: WorkoutType) => {
    setWorkout(selectedWorkout);
    setTimeout(() => setOpenOverview(true), 0);
  };

  const handleFilter = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilteredWord(event.target.value);
  };

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    setAluno(selectedValue ? Number(selectedValue) : undefined);
  };

  const handleBtnSubmit = () => {
    const normalizedSearch = filteredWord.trim().toLowerCase();

    if (!aluno && !normalizedSearch) {
      setFilteredWorkouts([]);
      setNoRecord(false);
      return;
    }

    const filtered = workouts.filter((workout) => {
      const matchAluno = aluno ? workout.alunoId === aluno : true;
      const matchTitle = normalizedSearch ? workout.title.toLowerCase().includes(normalizedSearch) : true;
      return matchAluno && matchTitle;
    });

    setNoRecord(!filtered.length);
    setFilteredWorkouts(filtered);
    setLimit(8);
  };

  const handleLimitBtn = () => {
    setLimit((prevLimit) => Math.min(prevLimit + 8, visibleWorkouts.length));
  };

  const handleRefreshBtn = () => {
    setFilteredWord("");
    setAluno(undefined);
    setFilteredWorkouts([]);
    setNoRecord(false);
    setLimit(8);
  };

  const fetchWorkouts = async () => {
    try {
      const data = await apiService.getWorkouts("workout", personalId as number);
      if (Array.isArray(data)) {
        setWorkouts(data);
        setFilteredWorkouts([]);
        setNoRecord(false);
        setLimit(8);
      } else {
        setWorkouts([]);
        setFilteredWorkouts([]);
        setNoRecord(false);
      }
    } catch (error) {
      console.error("Erro ao buscar treinos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, [personalId]);

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Treinos</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Treinos criados</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Gerencie os treinos dos seus alunos, revise exercícios e crie novos planos.
            </p>
          </div>

          {workouts.length > 0 && (
            <button
              type="button"
              onClick={toggleModal}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              <PlusIcon className="h-5 w-5" aria-hidden="true" />
              Novo treino
            </button>
          )}
        </div>

        {loading ? (
          <Loader />
        ) : workouts.length > 0 ? (
          <>
            <section className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-3 md:grid-cols-[220px_1fr_auto_auto]">
                <select
                  value={aluno ?? ""}
                  onChange={handleSelectChange}
                  name="aluno"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                >
                  <option value="">Todos os alunos</option>
                  {alunoOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    className="h-full min-h-11 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pl-10 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                    type="text"
                    placeholder="Buscar por título do treino"
                    onChange={handleFilter}
                    value={filteredWord}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") handleBtnSubmit();
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleBtnSubmit}
                  className="rounded-lg bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  Buscar
                </button>

                <button
                  type="button"
                  onClick={handleRefreshBtn}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-950"
                >
                  <span className="sr-only">Limpar filtros</span>
                  <ArrowPathIcon className="h-5 w-5" />
                </button>
              </div>
            </section>

            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                <span className="font-semibold text-slate-950">{visibleWorkouts.length}</span> treinos encontrados
              </p>
            </div>

            {visibleLimitedWorkouts.length ? (
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleLimitedWorkouts.map((workout) => (
                  (() => {
                    const status = getStatusMeta(workout.status);

                    return (
                      <article
                        onClick={() => toggleOverview(workout)}
                        key={workout.id}
                        className="group cursor-pointer rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h2 className="truncate text-base font-bold capitalize text-slate-950">{workout.title}</h2>
                            {workout.description && (
                              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{workout.description}</p>
                            )}
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}>
                            {status.label}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                          <CalendarDaysIcon className="h-4 w-4 text-indigo-500" />
                          {workout.scheduledDate ? dateFormatter.format(new Date(workout.scheduledDate)) : "Sem data definida"}
                        </div>

                        <div className="mt-5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            {workout.exercises.length} exercícios
                          </p>
                          <ul className="mt-2 space-y-2">
                            {workout.exercises.slice(0, 3).map((exercise, index) => (
                              <li key={index} className="flex items-center justify-between gap-3 text-sm">
                                <span className="truncate text-slate-700">{exercise.name}</span>
                                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                  {exercise.reps} reps
                                </span>
                              </li>
                            ))}
                          </ul>
                          {workout.exercises.length > 3 && (
                            <p className="mt-2 text-xs text-slate-400">+ {workout.exercises.length - 3} exercícios</p>
                          )}
                        </div>

                        <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                          <UserIcon className="h-4 w-4 text-indigo-500" />
                          <span className="truncate">
                            {`${workout.aluno?.name || ""} ${workout.aluno?.lastName || ""}`.trim() || "Aluno não informado"}
                          </span>
                        </div>
                      </article>
                    );
                  })()
                ))}
              </section>
            ) : (
              <section className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
                <h2 className="text-lg font-semibold text-slate-950">Nenhum treino encontrado</h2>
                <p className="mt-2 text-sm text-slate-500">Limpe os filtros ou tente buscar por outro título.</p>
              </section>
            )}

            {workout && (
              <Overview
                personalId={personalId as number}
                fetchWorkouts={fetchWorkouts}
                workout={workout}
                open={openOverview}
                setOpen={setOpenOverview}
              />
            )}

            {openModal && (
              <WorkoutModal personalId={personalId as number} fetchWorkouts={fetchWorkouts} toggleModal={toggleModal} />
            )}

            {limit < visibleWorkouts.length && (
              <button
                onClick={handleLimitBtn}
                className="mx-auto mt-6 flex w-full max-w-md items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Ver mais
              </button>
            )}
          </>
        ) : (
          <HeroSection personalId={personalId as number} fetchWorkouts={fetchWorkouts} />
        )}
      </main>
    </div>
  );
}
