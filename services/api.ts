import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const BASE_URL = "https://apo-ia.azurewebsites.net";

// Credenciais padrão
const DEFAULT_CREDENTIALS = {
  email: "admin@email.com",
  senha: "admin",
};

// Instância do axios com URL base
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Login e armazenamento do token
export async function login() {
  const response = await api.post('/auth/login', DEFAULT_CREDENTIALS);

  const token = response.data; // <-- aqui está o token diretamente

  if (!token) throw new Error('Token ausente na resposta de login');

  await AsyncStorage.setItem('token', token);
  console.log('Token armazenado:', token);

  return token;
}


// Middleware para obter headers com token
async function getAuthHeaders() {
  const token = await AsyncStorage.getItem('token');
  if (!token) throw new Error('Token não disponível. Realize o login primeiro.');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

// -------------------- Local --------------------
export async function criarLocal(dados: any) {
  const headers = await getAuthHeaders();
  console.log('[criarLocal] Enviando dados:', dados);

  const response = await api.post('/local', dados, { headers });
  console.log('[criarLocal] Resposta:', response.data);
  return response.data;
}

// -------------------- Abrigados --------------------
export async function listarAbrigados(): Promise<any[]> {
  const headers = await getAuthHeaders();
  const response = await api.get('/abrigado', { headers });
  return response.data;
}

export async function listarAbrigadoPorId(id: string): Promise<any> {
  const headers = await getAuthHeaders();
  const response = await api.get(`/abrigado/${id}`, { headers });
  return response.data;
}

export async function criarAbrigado(abrigado: any): Promise<any> {
  const headers = await getAuthHeaders();
  const response = await api.post('/abrigado', abrigado, { headers });
  return response.data;
}

export async function atualizarAbrigado(id: string, abrigado: any): Promise<any> {
  const headers = await getAuthHeaders();
  const response = await api.put(`/abrigado/${id}`, abrigado, { headers });
  return response.data;
}

export async function deletarAbrigado(id: string): Promise<void> {
  const headers = await getAuthHeaders();
  await api.delete(`/abrigado/${id}`, { headers });
}

// -------------------- Doenças --------------------
export async function listarDoencas(): Promise<any[]> {
  const headers = await getAuthHeaders();
  const response = await api.get('/doenca', { headers });
  return response.data;
}

export async function criarDoenca(doenca: { nome: string; gravidade: string }): Promise<any> {
  const token = await AsyncStorage.getItem('token');
  if (!token) throw new Error("Token JWT não encontrado");

  const response = await api.post('/doenca', doenca, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function atualizarDoenca(id: string, doenca: any): Promise<any> {
  const headers = await getAuthHeaders();
  const response = await api.put(`/doenca/${id}`, doenca, { headers });
  return response.data;
}

export async function deletarDoenca(id: string): Promise<void> {
  const headers = await getAuthHeaders();
  await api.delete(`/doenca/${id}`, { headers });
}

// -------------------- Habilidades --------------------
export async function listarHabilidades(): Promise<any[]> {
  const headers = await getAuthHeaders();
  const response = await api.get('/habilidade', { headers });
  return response.data;
}

export async function criarHabilidade(habilidade: any): Promise<any> {
  const headers = await getAuthHeaders();
  const response = await api.post('/habilidade', habilidade, { headers });
  return response.data;
}

export async function atualizarHabilidade(id: string, habilidade: any): Promise<any> {
  const headers = await getAuthHeaders();
  const response = await api.put(`/habilidade/${id}`, habilidade, { headers });
  return response.data;
}

export async function deletarHabilidade(id: string): Promise<void> {
  const headers = await getAuthHeaders();
  await api.delete(`/habilidade/${id}`, { headers });
}

// -------------------- Voluntarios --------------------

export async function criarVoluntario(dados: { abrigadoId: string; alocacao: string; capacidade_motora: string; habilidadeIds: string[] }): Promise<void> {
  const headers = await getAuthHeaders();
  await api.post('/voluntario', dados, { headers });
}


export async function atualizarVoluntario(id: string, dados: { alocacao: string; capacidade_motora: string; habilidadeIds: string[] }): Promise<void> {
  const headers = await getAuthHeaders();
  await api.put(`/voluntario/${id}`, dados, { headers });
}


// -------------------- Relacionamentos --------------------
export async function listarVoluntarioPorAbrigadoId(abrigadoId: string): Promise<any | null> {
  const headers = await getAuthHeaders();
  const response = await api.get('/voluntario', { headers });
  const voluntarios = response.data;
  return voluntarios.find((v: any) => v.abrigadoId === abrigadoId) || null;
}

export async function listarVoluntarioPorId(id: string) {
  const { data } = await axios.get(`/voluntario/${id}`);
  return data;
}

export async function listarCondicoesPorAbrigadoId(abrigadoId: string): Promise<any[]> {
  const headers = await getAuthHeaders();
  const response = await api.get('/doenca', { headers });
  return response.data.filter((d: any) => d.abrigadoId === abrigadoId);
}

export async function listarTodasDoencas(): Promise<any[]> {
  const headers = await getAuthHeaders();
  const response = await api.get('/doenca', { headers });
  return response.data;
}

export { api };
