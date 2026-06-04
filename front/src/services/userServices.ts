import axios from 'axios';
import { PersonalProfileForm, GymMemberProfileForm } from '@/types/ProfileForm';

type AuthPayload = {
  name?: string;
  email: string;
  password: string;
  userType?: number;
}

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api`, 
  headers: { 'Content-Type': 'application/json' }
});

const apiService = {
    getPersonals: async (endpoint: string, type: number) => {
      try {
        const response = await api.get(`${endpoint}/${type}`);
        return response.data;
      } catch (error) {
        console.error('Erro ao fazer requisição GET:', error);
        throw error;
      }
    },

    postData: async (endpoint: string, data: AuthPayload) => {
      try {
        const response = await api.post(endpoint, data);
        return response.data;
      } catch (error) {
        console.error('Erro ao fazer requisição POST:', error);
        throw error;
      }
    },

    getLoggedUser: async (endpoint: string, id: number) => {
      try {
        const response = await api.get(`${endpoint}/${id}`);
        return response.data;
      } catch (error) {
        console.error('Erro ao fazer requisição DELETE:', error);
        throw error;
      }
    },

    getPersonalRating: async (personalId: number, alunoId?: number) => {
      try {
        const query = alunoId ? `?alunoId=${alunoId}` : "";
        const response = await api.get(`personals/${personalId}/rating${query}`);
        return response.data;
      } catch (error) {
        console.error('Erro ao fazer requisição GET:', error);
        throw error;
      }
    },

    ratePersonal: async (personalId: number, data: { alunoId: number; rating: number }) => {
      try {
        const response = await api.post(`personals/${personalId}/rating`, data);
        return response.data;
      } catch (error) {
        console.error('Erro ao fazer requisição POST:', error);
        throw error;
      }
    },

    updateProfile: async (endpoint: string, id: number, type: number, data: PersonalProfileForm | GymMemberProfileForm) => {
      try {
        const response = await api.put(`${endpoint}/${type}/${id}`, data);
        return response.data;
      } catch (error) {
        console.error('Erro ao fazer requisição POST:', error);
        throw error;
      }
    },

  };
  
  export default apiService;
