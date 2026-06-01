"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import WorkoutType from "@/types/Workout";

type CalendarProps = {
  workouts?: WorkoutType[];
  onWorkoutSelect?: (workout: WorkoutType) => void;
  colorMode?: "status" | "student";
};

const weekdays = ["D", "S", "T", "Q", "Q", "S", "S"];
const studentPalette = ["#4f46e5", "#059669", "#dc2626", "#ca8a04", "#0891b2", "#9333ea", "#ea580c", "#0f766e"];

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});

const dateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getWorkoutDateKey = (workout: WorkoutType) => {
  if (!workout.scheduledDate) return null;
  return dateKey(new Date(workout.scheduledDate));
};

const getStudentKey = (workout: WorkoutType) => workout.alunoId || workout.aluno?.id || 0;

const getStudentColor = (workout: WorkoutType) => {
  const key = getStudentKey(workout);
  return studentPalette[Math.abs(Number(key)) % studentPalette.length];
};

const getStatusClass = (workouts: WorkoutType[]) => {
  if (workouts.every((workout) => workout.status === "completed")) {
    return "bg-emerald-50 font-bold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100";
  }

  if (workouts.every((workout) => workout.status === "missed")) {
    return "bg-rose-50 font-bold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100";
  }

  if (workouts.some((workout) => workout.status === "missed")) {
    return "bg-amber-50 font-bold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100";
  }

  return "bg-indigo-600 font-bold text-white shadow-sm hover:bg-indigo-700";
};

const buildMonthDays = (monthDate: Date) => {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days: Date[] = [];

  for (let i = firstDay.getDay(); i > 0; i -= 1) {
    days.push(new Date(year, month, 1 - i));
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    days.push(new Date(year, month, day));
  }

  while (days.length % 7 !== 0) {
    const last = days[days.length - 1];
    days.push(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1));
  }

  return days;
};

const CalendarComponent = ({ workouts = [], onWorkoutSelect, colorMode = "status" }: CalendarProps) => {
  const [visibleMonths, setVisibleMonths] = useState(1);
  const [baseDate, setBaseDate] = useState(() => new Date());

  useEffect(() => {
    const updateVisibleMonths = () => {
      setVisibleMonths(window.innerWidth > 1200 ? 3 : window.innerWidth > 760 ? 2 : 1);
    };

    updateVisibleMonths();
    window.addEventListener("resize", updateVisibleMonths);

    return () => window.removeEventListener("resize", updateVisibleMonths);
  }, []);

  const workoutsByDate = useMemo(() => {
    return workouts.reduce<Record<string, WorkoutType[]>>((acc, workout) => {
      const key = getWorkoutDateKey(workout);
      if (!key) return acc;

      if (!acc[key]) acc[key] = [];
      acc[key].push(workout);
      return acc;
    }, {});
  }, [workouts]);

  const months = useMemo(() => {
    return Array.from({ length: visibleMonths }, (_, index) => (
      new Date(baseDate.getFullYear(), baseDate.getMonth() + index, 1)
    ));
  }, [baseDate, visibleMonths]);

  const handlePreviousMonth = () => {
    setBaseDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setBaseDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={handlePreviousMonth}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
        >
          <span className="sr-only">Mês anterior</span>
          <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
        </button>

        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Agenda de treinos
        </p>

        <button
          type="button"
          onClick={handleNextMonth}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
        >
          <span className="sr-only">Próximo mês</span>
          <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
        {months.map((monthDate) => {
          const monthDays = buildMonthDays(monthDate);
          const currentMonth = monthDate.getMonth();

          return (
            <div key={`${monthDate.getFullYear()}-${monthDate.getMonth()}`}>
              <h3 className="mb-3 text-center text-sm font-semibold capitalize text-slate-700">
                {monthFormatter.format(monthDate)}
              </h3>

              <div className="grid grid-cols-7 gap-1 text-center">
                {weekdays.map((weekday, index) => (
                  <div key={`${weekday}-${index}`} className="py-1 text-xs font-semibold text-slate-400">
                    {weekday}
                  </div>
                ))}

                {monthDays.map((day) => {
                  const key = dateKey(day);
                  const dayWorkouts = workoutsByDate[key] || [];
                  const hasWorkout = dayWorkouts.length > 0;
                  const isOutsideMonth = day.getMonth() !== currentMonth;
                  const studentColors = Array.from(new Set(dayWorkouts.map(getStudentColor))).slice(0, 4);
                  const studentModeStyle = colorMode === "student" && hasWorkout
                    ? {
                        borderColor: studentColors[0],
                        backgroundColor: `${studentColors[0]}12`,
                        color: "#0f172a",
                      }
                    : undefined;

                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={!hasWorkout}
                      onClick={() => onWorkoutSelect?.(dayWorkouts[0])}
                      style={studentModeStyle}
                      className={`relative flex aspect-square items-center justify-center rounded-lg text-sm transition ${
                        hasWorkout
                          ? colorMode === "student"
                            ? "border font-bold shadow-sm hover:bg-slate-50"
                            : getStatusClass(dayWorkouts)
                          : isOutsideMonth
                            ? "text-slate-300"
                            : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {day.getDate()}
                      {colorMode === "student" && studentColors.length > 0 && (
                        <span className="absolute bottom-1 flex max-w-[80%] gap-0.5">
                          {studentColors.map((color) => (
                            <span
                              key={color}
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </span>
                      )}
                      {dayWorkouts.length > 1 && (
                        <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-slate-950 px-1 text-[10px] font-bold text-white">
                          {dayWorkouts.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CalendarComponent;
