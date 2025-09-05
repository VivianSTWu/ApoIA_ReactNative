import React, { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import axios from 'axios';

export type Abrigado = {
  id: string;
  nome: string;
  ferimento: 'Nenhum' | 'Leves' | 'Graves' | 'Muito Graves';
  condicoes: string[];     // IDs das doenças
};

// Mapeamento de doenças
const mapaDoencas: Record<string, string> = {
  "15e3c8bc-d9cd-415c-b3da-50d485e21e0a": "HIV/AIDS",
  "25fff658-2f8c-4899-be30-707445091333": "Transtorno do espectro autista (TEA)",
  "48a799c5-94ce-4688-8e2f-9fe1ed693128": "Doença Cardíaca",
  "66c248db-e028-4d3b-aa27-e9cd54b90920": "Fratura",
  "6fd1bdba-6072-4ad3-9ef7-16c156533ea7": "Diabetes",
  "729c5af4-652b-44ab-a4c8-c7a613aa0cc1": "Gripe",
  "79aaadc9-d5ab-4904-9f41-dba302074073": "Hipertensão",
  "a19350bc-8746-4925-81f5-af8ed47393b2": "Infecção",
  "d16068c5-b5de-4bba-9af9-c5ee31b8ad5b": "Epilepsia",
  "d8bf3e34-2b5c-452f-b4da-bbb9031bf31c": "Asma ou problema respiratório",
  "e169429a-8698-477b-9cf6-d54337bac36b": "Transtorno mental ou emocional",
  "f7da6f84-9852-47ff-846c-2eb5aa50558c": "Mobilidade reduzida",
};

// Mapeamento de habilidades
const mapaHabilidades: Record<string, string> = {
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

export default function AbrigadoItem({ abrigado }: { abrigado: Abrigado }) {
  const router = useRouter();
  const [habilidades, setHabilidades] = useState<string[]>([]);

  useEffect(() => {
    async function buscarHabilidades() {
      try {
        const resp = await axios.get(`https://apo-ia.azurewebsites.net/voluntario`);
        const voluntario = resp.data.find((v: any) => v.abrigadoId === abrigado.id);
        if (voluntario?.habilidadeIds) {
          setHabilidades(voluntario.habilidadeIds);
        }
      } catch (err) {
        console.warn('Erro ao buscar habilidades:', err);
      }
    }
    buscarHabilidades();
  }, [abrigado.id]);

  const nomesDoencas = abrigado.condicoes?.map(id => mapaDoencas[id]).filter(Boolean) || [];
  const nomesHabilidades = habilidades.map(id => mapaHabilidades[id]).filter(Boolean);
  const habilidadesVisiveis = nomesHabilidades.slice(0, 2);
  const restantes = nomesHabilidades.length - habilidadesVisiveis.length;

  return (
    <Pressable onPress={() => router.push({ pathname: "/abrigadoDetalhe", params: { id: abrigado.id } })}>
      <View style={{
        padding: 16,
        borderBottomWidth: 1,
        borderColor: '#eee',
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
      }}>
        <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#333' }}>{abrigado.nome}</Text>
        <Text style={{ color: '#F54130', fontWeight: '600' }}>Ferimentos: {abrigado.ferimento}</Text>

        {nomesDoencas.length > 0 ? (
          nomesDoencas.map((nome, i) => <Text key={i}>• {nome}</Text>)
        ) : (
          <Text>• Sem condições médicas</Text>
        )}

        {nomesHabilidades.length > 0 && (
          <Text style={{ marginTop: 6 }}>
            🛠 Habilidades: {habilidadesVisiveis.join(', ')}{restantes > 0 && ` +${restantes}`}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
