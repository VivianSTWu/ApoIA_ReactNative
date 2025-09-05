import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  login,
  listarAbrigadoPorId,
  listarTodasDoencas,
  deletarAbrigado,
} from '../../services/api';
import axios from 'axios';

export default function AbrigadoDetalhe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [abrigado, setAbrigado] = useState<any | null>(null);
  const [condicoes, setCondicoes] = useState<any | null>(null);
  const [todasDoencas, setTodasDoencas] = useState<any[]>([]);
  const [habilidades, setHabilidades] = useState<string[]>([]);

  const habilidadesMap: Record<string, string> = {
    "57a5fe1a-f924-4ad9-aa92-7078857308db": "Preparar refeições",
    "c4a40374-eccd-43ba-bf07-1fdc44e2b226": "Higienizar cozinha",
    "47fedfa5-efd7-4f5c-81de-e2885cee34f8": "Cuidados médicos",
    "05fedf76-c9f6-4430-86a9-9cc600eeb872": "Auxiliar na enfermaria",
    "bb7f2aad-8adf-49da-aeb9-21b581e11172": "Apoio psicológico",
    "5139576e-1356-4ea8-86f8-56e68a659e68": "Acolhimento infantil",
    "5953898c-5442-46f3-9f14-f25c4d0af5b5": "Limpeza de ambientes",
    "45a4c73c-bd30-4d5d-a6f6-59bb58b3c893": "Organização de kits",
    "798d0fd8-0352-4932-9e80-36fef819ab24": "Apoio administrativo",
    "df992c05-cb9d-4971-931e-3d7b0696c8d7": "Organizar estoques",
    "9fbc17c3-c7ea-4fea-9b0e-bbf3c72e22e8": "Organizar roupas",
    "df6cec27-4802-437e-a8b4-1788a528e8c8": "Tarefas braçais",
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        await login();
        const dados = await listarAbrigadoPorId(id as string);
        setAbrigado(dados);
        setCondicoes({ doencaIds: dados.doencaIds || [], outraDescricao: dados.outraDescricao || '' });

        const lista = await listarTodasDoencas();
        setTodasDoencas(lista);

        // Puxa habilidades do endpoint /voluntario
        const resposta = await axios.get('https://apo-ia.azurewebsites.net/voluntario');
        const voluntario = resposta.data.find((v: any) => v.abrigadoId === id);
        if (voluntario?.habilidadeIds) {
          setHabilidades(voluntario.habilidadeIds);
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        Alert.alert('Erro', 'Não foi possível carregar os dados.');
        router.back();
      }
    };

    if (id) fetchData();
  }, [id]);

  const excluirAbrigado = async () => {
    console.log("Excluindo abrigado com ID:", id);
    Alert.alert(
      "Confirmação",
      "Tem certeza que deseja excluir este abrigado?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deletarAbrigado(id as string);
              Alert.alert("Sucesso", "Abrigado excluído com sucesso.");
              router.back();
            } catch (error) {
              Alert.alert("Erro", "Não foi possível excluir o abrigado.");
            }
          },
        },
      ]
    );
  };

  if (!abrigado) return null;

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#F54130', marginBottom: 12 }}>
        Detalhes do Abrigado
      </Text>

      <View style={{ backgroundColor: '#fff', padding: 16, borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, marginBottom: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{abrigado.nome}</Text>
        <Text>CPF: {abrigado.cpf}</Text>
        <Text>Idade: {abrigado.idade}</Text>
        <Text>Peso: {abrigado.peso} kg</Text>
        <Text>Altura: {abrigado.altura} m</Text>
        <Text>Ferimentos: {abrigado.ferimento}</Text>
      </View>

      {habilidades.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontWeight: 'bold', color: '#F54130', marginBottom: 4 }}>
            Habilidades como voluntário:
          </Text>
          {habilidades.map((id: string) => (
            <Text key={id}>• {habilidadesMap[id] || 'Habilidade desconhecida'}</Text>
          ))}
        </View>
      )}

      {condicoes?.doencaIds?.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontWeight: 'bold', color: '#F54130', marginBottom: 4 }}>
            Condições médicas:
          </Text>
          {condicoes.doencaIds.map((id: string) => {
            const doenca = todasDoencas.find(d => d.id === id);
            return <Text key={id}>• {doenca?.nome || 'Doença desconhecida'}</Text>;
          })}
        </View>
      )}

      {condicoes?.outraDescricao?.trim() && (
        <Text>• Outra: {condicoes.outraDescricao}</Text>
      )}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 30 }}>
        <TouchableOpacity
          style={{
            backgroundColor: '#F54130',
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 8,
            flex: 1,
            marginRight: 10
          }}
          onPress={() => router.push({
            pathname: 'edit-abrigado',
            params: { id: abrigado.id },
          })}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', textAlign: 'center' }}>Editar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: '#ddd',
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 8,
            flex: 1,
            marginLeft: 10
          }}
          onPress={excluirAbrigado}
        >
          <Text style={{ color: '#333', fontWeight: 'bold', textAlign: 'center' }}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </ScrollView >
  );
}
