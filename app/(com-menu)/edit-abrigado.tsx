import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { Checkbox } from 'react-native-paper';
import {
  login,
  listarVoluntarioPorAbrigadoId,
  listarTodasDoencas,
  atualizarAbrigado,
  listarAbrigadoPorId,
  atualizarVoluntario,
  criarVoluntario,
} from '../../services/api';

export default function EditAbrigado() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [dados, setDados] = useState<any | null>(null);
  const [todasDoencas, setTodasDoencas] = useState<any[]>([]);
  const [voluntarioId, setVoluntarioId] = useState<string | null>(null);

  const habilidadesMap: Record<string, string> = {
    '05fedf76-c9f6-4430-86a9-9cc600eeb872': 'Auxiliar na enfermaria',
    '45a4c73c-bd30-4d5d-a6f6-59bb58b3c893': 'Organização de kits de higiene',
    '47fedfa5-efd7-4f5c-81de-e2885cee34f8': 'Cuidados médicos',
    '5139576e-1356-4ea8-86f8-56e68a659e68': 'Acolhimento infantil',
    '57a5fe1a-f924-4ad9-aa92-7078857308db': 'Preparar refeições',
    '5953898c-5442-46f3-9f14-f25c4d0af5b5': 'Limpeza de ambientes',
    '798d0fd8-0352-4932-9e80-36fef819ab24': 'Apoio administrativo',
    '9fbc17c3-c7ea-4fea-9b0e-bbf3c72e22e8': 'Organizar roupas e itens pessoais',
    'bb7f2aad-8adf-49da-aeb9-21b581e11172': 'Apoio psicológico basico',
    'c4a40374-eccd-43ba-bf07-1fdc44e2b226': 'Higienizar utensílios e cozinha',
    'df6cec27-4802-437e-a8b4-1788a528e8c8': 'Auxiliar em tarefas braçais (carregar e movimentar itens)',
    'df992c05-cb9d-4971-931e-3d7b0696c8d7': 'Organizar estoques e doações',
  };

  useEffect(() => {
    const carregarDados = async () => {
      await login();

      const abrigado = await listarAbrigadoPorId(id as string); // Correto: buscar o abrigado
      let habilidades: string[] = [];

      const voluntario = await listarVoluntarioPorAbrigadoId(id as string);
      if (voluntario) {
        habilidades = voluntario.habilidadeIds || [];
        setVoluntarioId(voluntario.id);
      }

      setDados({ ...abrigado, habilidadeIds: habilidades });

      const lista = await listarTodasDoencas();
      setTodasDoencas(lista);
    };

    if (id) carregarDados();
  }, [id]);

  const toggleHabilidade = (habilidadeId: string) => {
    const atual = dados?.habilidadeIds || [];
    const existe = atual.includes(habilidadeId);
    const novaLista = existe
      ? atual.filter((id: string) => id !== habilidadeId)
      : [...atual, habilidadeId];
    setDados({ ...dados, habilidadeIds: novaLista });
  };

  const salvar = async () => {
    try {
      console.log('[SALVAR] Dados abrigado:', dados);
      await atualizarAbrigado(id as string, dados);

      if (dados.voluntario) {
        const payload = {
          alocacao: 'indisponível',
          capacidade_motora: 'plena',
          habilidadeIds: dados.habilidadeIds || [],
        };

        console.log('[SALVAR] Payload voluntário:', payload);

        if (voluntarioId) {
          await atualizarVoluntario(voluntarioId, payload);
        } else {
          await criarVoluntario({ ...payload, abrigadoId: id });
        }
      }

      Alert.alert('Sucesso', 'Dados atualizados');
      router.back();
    } catch (err) {
      console.error('Erro ao salvar:', err);
      Alert.alert('Erro', 'Não foi possível salvar');
    }
  };

  if (!dados) return null;

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#F54130', marginBottom: 12 }}>
        Editar Abrigado
      </Text>

      <TextInput value={dados.nome} onChangeText={(nome) => setDados({ ...dados, nome })} placeholder="Nome" style={{ borderBottomWidth: 1, marginBottom: 10 }} />
      <TextInput value={dados.cpf} onChangeText={(cpf) => setDados({ ...dados, cpf })} placeholder="CPF" style={{ borderBottomWidth: 1, marginBottom: 10 }} />
      <TextInput value={String(dados.idade)} keyboardType="numeric" onChangeText={(idade) => setDados({ ...dados, idade: Number(idade) })} placeholder="Idade" style={{ borderBottomWidth: 1, marginBottom: 10 }} />
      <TextInput value={String(dados.peso)} keyboardType="numeric" onChangeText={(peso) => setDados({ ...dados, peso: Number(peso) })} placeholder="Peso" style={{ borderBottomWidth: 1, marginBottom: 10 }} />
      <TextInput value={String(dados.altura)} keyboardType="numeric" onChangeText={(altura) => setDados({ ...dados, altura: Number(altura) })} placeholder="Altura" style={{ borderBottomWidth: 1, marginBottom: 10 }} />

      <Text style={{ marginTop: 10, fontWeight: 'bold' }}>Ferimentos:</Text>
      <Picker selectedValue={dados.ferimento} onValueChange={(ferimento) => setDados({ ...dados, ferimento })}>
        <Picker.Item label="Nenhum" value="Nenhum" />
        <Picker.Item label="Leves" value="Leves" />
        <Picker.Item label="Graves" value="Graves" />
        <Picker.Item label="Muito Graves" value="Muito Graves" />
      </Picker>

      <Text style={{ marginTop: 20, fontWeight: 'bold' }}>Voluntário:</Text>
      <Checkbox
        status={dados.voluntario ? 'checked' : 'unchecked'}
        onPress={() => setDados({ ...dados, voluntario: !dados.voluntario })}
      />

      {dados.voluntario && (
        <View style={{ marginTop: 20 }}>
          <Text style={{ fontWeight: 'bold' }}>Habilidades:</Text>
          {Object.entries(habilidadesMap).map(([id, nome]) => (
            <View key={id} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Checkbox
                status={dados.habilidadeIds?.includes(id) ? 'checked' : 'unchecked'}
                onPress={() => toggleHabilidade(id)}
              />
              <Text>{nome}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={{ backgroundColor: '#F54130', padding: 14, marginTop: 30, borderRadius: 6 }}
        onPress={salvar}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>Salvar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
