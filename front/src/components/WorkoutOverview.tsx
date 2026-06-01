"use client"

import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import { CalendarDaysIcon, CheckCircleIcon, PencilIcon, TrashIcon, UserIcon, XMarkIcon } from "@heroicons/react/20/solid";
import WorkoutType from "@/types/Workout";
import apiService from "@/services/personalServices";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import WorkoutModal from "./WorkoutModal";

type OverviewProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  workout: WorkoutType;
  fetchWorkouts: () => void;
  personalId?: number;
  allowManage?: boolean;
  allowComplete?: boolean;
  onComplete?: (workout: WorkoutType) => Promise<void> | void;
};

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

export default function Overview({
  fetchWorkouts,
  workout,
  open,
  setOpen,
  personalId,
  allowManage = true,
  allowComplete = false,
  onComplete,
}: OverviewProps) {
  const [openModal, setOpenModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const studentName = `${workout.aluno?.name || ""} ${workout.aluno?.lastName || ""}`.trim();
  const personalName = `${workout.personal?.name || ""} ${workout.personal?.lastName || ""}`.trim();
  const ownerName = studentName || personalName || "Responsável não informado";
  const scheduledDate = workout.scheduledDate ? dateFormatter.format(new Date(workout.scheduledDate)) : "Sem data definida";
  const isCompleted = workout.status === "completed";
  const isMissed = workout.status === "missed";
  const statusLabel = isCompleted ? "Concluído" : isMissed ? "Perdido" : "Pendente";
  const statusClass = isCompleted
    ? "bg-emerald-50 text-emerald-700"
    : isMissed
      ? "bg-rose-50 text-rose-700"
      : "bg-amber-50 text-amber-700";

  useEffect(() => {
    setConfirmDelete(false);
  }, [open, workout.id]);

  const handleClose = () => {
    setConfirmDelete(false);
    setOpen(false);
  };

  const deleteWorkout = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    try {
      setIsDeleting(true);
      await apiService.deleteWorkout("workout", workout.id as number);
      toast.success("Treino excluído com sucesso.");
      handleClose();
      fetchWorkouts();
    } catch (error: any) {
      console.error("Erro ao excluir treino:", error);
      toast.error(error?.response?.data?.error || "Não foi possível excluir o treino.");
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleModal = () => {
    setOpenModal((prev) => !prev);
  };

  const completeWorkout = async () => {
    try {
      setIsCompleting(true);

      if (onComplete) {
        await onComplete(workout);
      } else {
        await apiService.completeWorkout("workout", workout.id as number);
        toast.success("Treino marcado como concluído.");
        fetchWorkouts();
      }

      handleClose();
    } catch (error: any) {
      console.error("Erro ao concluir treino:", error);
      toast.error(error?.response?.data?.error || "Não foi possível concluir o treino.");
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <>
      {!openModal && (
        <Dialog open={open} onClose={handleClose} className="relative z-50">
          <DialogBackdrop transition className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity data-[closed]:opacity-0" />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <DialogPanel transition className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl transition data-[closed]:scale-95 data-[closed]:opacity-0">
              <div className="flex items-start justify-between border-b border-slate-100 p-6">
                <div className="min-w-0">
                  <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Treino</p>
                  <h2 className="mt-1 truncate text-2xl font-bold capitalize tracking-tight text-slate-950">
                    {workout.title}
                  </h2>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <UserIcon className="h-4 w-4 text-indigo-500" />
                      {ownerName}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <CalendarDaysIcon className="h-4 w-4 text-indigo-500" />
                      {scheduledDate}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>
                      {statusLabel}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <span className="sr-only">Fechar</span>
                  <XMarkIcon aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-sm font-semibold text-slate-950">Descrição</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {workout.description || "Sem descrição cadastrada."}
                  </p>
                </section>

                <section className="mt-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Exercícios</h3>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      {workout.exercises.length} itens
                    </span>
                  </div>

                  <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
                    {workout.exercises.map((exercise, index) => (
                      <li key={`${exercise.name}-${index}`} className="flex items-center justify-between gap-4 px-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-950">{exercise.name}</p>
                          <p className="mt-1 text-xs text-slate-500">Exercício {index + 1}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                          {exercise.reps} reps
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
                {confirmDelete && allowManage && (
                  <p className="mb-3 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    Clique em excluir novamente para confirmar.
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  {allowManage && (
                    <>
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                        onClick={deleteWorkout}
                        disabled={isDeleting}
                      >
                        <TrashIcon className="h-4 w-4" aria-hidden="true" />
                        {isDeleting ? "Excluindo..." : "Excluir"}
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                        onClick={toggleModal}
                      >
                        <PencilIcon className="h-4 w-4" aria-hidden="true" />
                        Editar
                      </button>
                    </>
                  )}

                  {allowComplete && (
                    <button
                      type="button"
                      disabled={isCompleted || isMissed || isCompleting}
                      onClick={completeWorkout}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                    >
                      <CheckCircleIcon className="h-4 w-4" aria-hidden="true" />
                      {isCompleted
                        ? "Treino concluído"
                        : isMissed
                          ? "Treino perdido"
                          : isCompleting
                            ? "Concluindo..."
                            : "Marcar como concluído"}
                    </button>
                  )}
                </div>
              </div>
            </DialogPanel>
          </div>
        </Dialog>
      )}

      {openModal && (
        <WorkoutModal
          personalId={personalId as number}
          setOpen={setOpen}
          workout={workout}
          isEdit={true}
          fetchWorkouts={fetchWorkouts}
          toggleModal={toggleModal}
        />
      )}
    </>
  );
}
