import React from 'react';

type DropdownProps = {
  listAlunos: { name: string, id: number | null  }[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  selectedAluno: number | null;
};

const WorkoutDropdown = ({ listAlunos, onChange, selectedAluno }: DropdownProps) => {
  return (
    <select
      className="block w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-400"
      name="selectedAluno"
      aria-label="Selecione um aluno"
      onChange={onChange}
      value={selectedAluno ?? ""}
      disabled={!listAlunos.length}
    >
      <option value="" disabled>Selecione um aluno</option>
      {listAlunos.map((aluno) => (
        <option key={aluno.id} value={aluno.id as number}>
          {aluno.name}
        </option>
      ))}
    </select>
  );
};

export default WorkoutDropdown;
