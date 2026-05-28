type WorkoutType = {
    id?: number
    title: string,
    description: string,
    personalId?: number | null,
    selectedAluno?: number | null,
    exercises: {
        name: string,
        reps: string
    }[],
    aluno?:any
    alunoId?: number
}

export default WorkoutType;
