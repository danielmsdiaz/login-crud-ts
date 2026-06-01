type WorkoutType = {
    id?: number
    title: string,
    description: string,
    personalId?: number | null,
    selectedAluno?: number | null,
    scheduledDate?: string | null,
    status?: "pending" | "completed" | "missed",
    completedAt?: string | null,
    exercises: {
        name: string,
        reps: string
    }[],
    aluno?:any
    alunoId?: number
    personal?: any
}

export default WorkoutType;
