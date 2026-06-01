import axios from 'axios';
import WorkoutType from '@/types/Workout';

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/personal`,
  headers: { 'Content-Type': 'application/json' }
});

const apiService = {
  getWorkouts: async (endpoint: string, personalId: number) => {
    try {
      const response = await api.get(`${endpoint}/${personalId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição GET:', error);
      throw error;
    }
  },

  getAlunoWorkouts: async (endpoint: string, alunoId: number) => {
    try {
      const response = await api.get(`${endpoint}/aluno/${alunoId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição GET:', error);
      throw error;
    }
  },

  postWorkout: async (endpoint: string, data: WorkoutType) => {
    try {
      const response = await api.post(endpoint, data);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição POST:', error);
      throw error;
    }
  },

  deleteWorkout: async (endpoint: string, workoutId: number) => {
    try {
      const response = await api.delete(`${endpoint}/${workoutId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição DELETE:', error);
      throw error;
    }
  },

  editWorkout: async (endpoint: string, workoutId: number, data: WorkoutType) => {
    try {
      const response = await api.put(`${endpoint}/${workoutId}`, data);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição DELETE:', error);
      throw error;
    }
  },

  completeWorkout: async (endpoint: string, workoutId: number) => {
    try {
      const response = await api.patch(`${endpoint}/${workoutId}/complete`);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição PATCH:', error);
      throw error;
    }
  },

  getAlunos: async (endpoint: string, personalId: number) => {
    try {
      const response = await api.get(`${endpoint}/${personalId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição GET:', error);
      throw error;
    }
  },

};

export default apiService;
