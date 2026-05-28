import axios from 'axios';
import ContractType from '@/types/Contract';

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/contract`,
  headers: { 'Content-Type': 'application/json' }
});

const apiService = {
  postContract: async (endpoint: string, data: ContractType) => {
    try {
      const response = await api.post(endpoint, data);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição POST:', error);
      throw error;
    }
  },

  putContract: async (endpoint: string, data: ContractType) => {
    try {
      const response = await api.put(endpoint, data);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição POST:', error);
      throw error;
    }
  },

  deleteContract: async (endpoint: string, data: ContractType) => {
    try {
      const response = await api.delete(endpoint, {
        data
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição DELETE:', error);
      throw error;
    }
  },

  getContracts: async (endpoint: string, type: number, userId: number) => {
    try {
      const response = await api.get(`${endpoint}/${type}/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição GET:', error);
      throw error;
    }
  },

  getActiveContracts: async (endpoint: string, type: number, userId: number, status: ContractType['status'] = 'accepted') => {
    try {
      const response = await api.get(`${endpoint}/${type}/${userId}/${status}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao fazer requisição GET:', error);
      throw error;
    }
  },

};

export default apiService;
