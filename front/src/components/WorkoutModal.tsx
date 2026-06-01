import React, { useEffect, useMemo, useState } from "react";
import { PlusIcon, TrashIcon, XMarkIcon } from "@heroicons/react/20/solid";
import toast from "react-hot-toast";
import apiService from "@/services/personalServices";
import { getUserId } from "@/helpers/jwtUtils";
import WorkoutType from "@/types/Workout";
import WorkoutDropdown from "./WorkoutDropdown";

type Exercise = {
  name: string;
  reps: string;
};

type ModalProps = {
  toggleModal: () => void;
  fetchWorkouts: () => void;
  isEdit?: boolean;
  workout?: WorkoutType;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  personalId: number;
};

type FormErrors = {
  title?: string;
  selectedAluno?: string;
  scheduledDate?: string;
  exercises?: string;
};

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
const labelClass = "text-sm font-medium text-slate-700";
const errorClass = "mt-1 text-sm text-red-600";

const emptyExercise = { name: "", reps: "" };

const toDateInputValue = (date?: string | null) => {
  if (!date) return "";
  return date.slice(0, 10);
};

const WorkoutModal = ({ fetchWorkouts, toggleModal, isEdit = false, workout, setOpen, personalId }: ModalProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [exercises, setExercises] = useState<Exercise[]>([emptyExercise]);
  const [alunos, setAlunos] = useState<{ name: string; id: number | null }[]>([]);
  const [selectedAluno, setSelectedAluno] = useState<number | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const modalTitle = isEdit ? "Editar treino" : "Novo treino";
  const actionLabel = isEdit ? "Salvar alterações" : "Criar treino";

  const fetchAlunos = async () => {
    try {
      const data = await apiService.getAlunos("alunos", personalId);

      if (Array.isArray(data)) {
        const uniqueAlunos = data
          .map((aluno) => ({ name: `${aluno.name} ${aluno.lastName || ""}`.trim(), id: aluno.id }))
          .filter((aluno, index, self) => index === self.findIndex((item) => item.id === aluno.id));

        setAlunos(uniqueAlunos);
      } else {
        setAlunos([]);
      }
    } catch (error) {
      console.error("Erro ao buscar alunos:", error);
      toast.error("Não foi possível carregar seus alunos.");
    }
  };

  useEffect(() => {
    if (workout) {
      setTitle(workout.title || "");
      setDescription(workout.description || "");
      setScheduledDate(toDateInputValue(workout.scheduledDate));
      setExercises(workout.exercises?.length ? workout.exercises : [emptyExercise]);
      setSelectedAluno(workout.alunoId || workout.aluno?.id || null);
    }
  }, [workout]);

  useEffect(() => {
    fetchAlunos();
  }, []);

  const validExercises = useMemo(() => {
    return exercises.filter((exercise) => exercise.name.trim() && Number(exercise.reps) > 0);
  }, [exercises]);

  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!title.trim()) {
      nextErrors.title = "Informe o título do treino.";
    }

    if (!selectedAluno) {
      nextErrors.selectedAluno = "Selecione um aluno.";
    }

    if (!scheduledDate) {
      nextErrors.scheduledDate = "Informe a data do treino.";
    }

    if (!validExercises.length || validExercises.length !== exercises.length) {
      nextErrors.exercises = "Preencha nome e repetições de todos os exercícios.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAddExercise = () => {
    setExercises((prev) => [...prev, { ...emptyExercise }]);
  };

  const handleRemoveExercise = (index: number) => {
    setExercises((prev) => (prev.length === 1 ? prev : prev.filter((_, itemIndex) => itemIndex !== index)));
  };

  const handleExerciseChange = (index: number, field: keyof Exercise, value: string) => {
    setExercises((prev) =>
      prev.map((exercise, itemIndex) =>
        itemIndex === index ? { ...exercise, [field]: value } : exercise
      )
    );
  };

  const handleAlunoChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    setSelectedAluno(value ? Number(value) : null);
  };

  const closeModal = () => {
    toggleModal();
    if (setOpen) {
      setOpen(false);
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const loggedPersonalId = getUserId();
      const data = {
        title: title.trim(),
        description: description.trim(),
        scheduledDate,
        exercises: validExercises,
        personalId: loggedPersonalId,
        selectedAluno,
      };

      await apiService.postWorkout("workout", data);
      toast.success("Treino criado com sucesso.");
      fetchWorkouts();
      closeModal();
    } catch (error: any) {
      console.error("Erro ao criar treino:", error);
      toast.error(error?.response?.data?.error || "Não foi possível criar o treino.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!workout || !validate()) return;

    const updatedFields: Partial<WorkoutType> & { aluno?: number | null } = {};

    if (title.trim() !== workout.title) updatedFields.title = title.trim();
    if (description.trim() !== (workout.description || "")) updatedFields.description = description.trim();
    if (scheduledDate !== toDateInputValue(workout.scheduledDate)) updatedFields.scheduledDate = scheduledDate;
    if (selectedAluno !== (workout.aluno?.id || workout.alunoId || null)) updatedFields.aluno = selectedAluno;
    if (JSON.stringify(validExercises) !== JSON.stringify(workout.exercises)) updatedFields.exercises = validExercises;

    if (!Object.keys(updatedFields).length) {
      toast("Nenhuma alteração para salvar.");
      return;
    }

    try {
      setIsSubmitting(true);
      await apiService.editWorkout("workout", workout.id as number, updatedFields as WorkoutType);
      toast.success("Treino atualizado com sucesso.");
      fetchWorkouts();
      closeModal();
    } catch (error: any) {
      console.error("Erro ao editar treino:", error);
      toast.error(error?.response?.data?.error || "Não foi possível editar o treino.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={closeModal} />

      <div className="relative flex min-h-full items-center justify-center p-4">
        <section className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl">
          <div className="flex items-start justify-between border-b border-slate-100 p-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Treinos</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">{modalTitle}</h2>
              <p className="mt-2 text-sm text-slate-500">
                Monte uma sessão com aluno, descrição e exercícios planejados.
              </p>
            </div>
            <button
              type="button"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              onClick={closeModal}
            >
              <span className="sr-only">Fechar</span>
              <XMarkIcon className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            <div className="grid gap-5 lg:grid-cols-[1fr_220px_220px]">
              <div className="space-y-2">
                <label className={labelClass}>Título do treino</label>
                <input
                  type="text"
                  className={fieldClass}
                  placeholder="Ex: Pernas e mobilidade"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
                {errors.title && <p className={errorClass}>{errors.title}</p>}
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Aluno</label>
                <WorkoutDropdown selectedAluno={selectedAluno} onChange={handleAlunoChange} listAlunos={alunos} />
                {errors.selectedAluno && <p className={errorClass}>{errors.selectedAluno}</p>}
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Data do treino</label>
                <input
                  type="date"
                  className={fieldClass}
                  value={scheduledDate}
                  onChange={(event) => setScheduledDate(event.target.value)}
                />
                {errors.scheduledDate && <p className={errorClass}>{errors.scheduledDate}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Descrição</label>
              <textarea
                className={`${fieldClass} min-h-24 resize-none`}
                placeholder="Objetivo, observações e cuidados deste treino"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-950">Exercícios</h3>
                  <p className="mt-1 text-sm text-slate-500">Adicione cada exercício com o número de repetições.</p>
                </div>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
                  onClick={handleAddExercise}
                >
                  <PlusIcon className="h-4 w-4" aria-hidden="true" />
                  Adicionar
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {exercises.map((exercise, index) => (
                  <div key={index} className="grid gap-3 rounded-lg bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-[1fr_140px_40px]">
                    <input
                      type="text"
                      placeholder="Nome do exercício"
                      className={fieldClass}
                      value={exercise.name}
                      onChange={(event) => handleExerciseChange(index, "name", event.target.value)}
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Reps"
                      className={fieldClass}
                      value={exercise.reps}
                      onChange={(event) => handleExerciseChange(index, "reps", event.target.value)}
                    />
                    <button
                      type="button"
                      className="flex h-11 items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                      onClick={() => handleRemoveExercise(index)}
                      disabled={exercises.length === 1}
                    >
                      <span className="sr-only">Remover exercício</span>
                      <TrashIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {errors.exercises && <p className={errorClass}>{errors.exercises}</p>}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              onClick={closeModal}
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
              onClick={isEdit ? handleEdit : handleSubmit}
            >
              {isSubmitting ? "Salvando..." : actionLabel}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default WorkoutModal;
