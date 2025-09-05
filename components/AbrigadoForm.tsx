// Este componente será usado para cadastro de novos abrigados com integração à API
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Checkbox } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { criarAbrigado, criarDoenca, login } from '../services/api';
import { router } from 'expo-router';

interface AbrigadoFormProps {
  onSave: (data: any) => Promise<void>;
  modo: 'cadastro';
  corBotao?: string; // <- novo
}


export default function AbrigadoForm({ onSave, modo, corBotao = '#F54130' }: AbrigadoFormProps) {
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [idade, setIdade] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [ferimentos, setFerimentos] = useState('Nenhum');
  const [querSerVoluntario, setQuerSerVoluntario] = useState(false);
  const [possuiCondicao, setPossuiCondicao] = useState(false);
  const [habilidades, setHabilidades] = useState<any>({});
  const [doencas, setDoencas] = useState<any>({});
  const [outraCondicaoTexto, setOutraCondicaoTexto] = useState('');
  const [capacidadeMotora, setCapacidadeMotora] = useState('');


  const toggleHabilidade = (key: string) => {
    setHabilidades((prev: any) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleDoenca = (key: string) => {
    setDoencas((prev: any) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    const carregarLocal = async () => {
      const localSalvo = await AsyncStorage.getItem('localId');
      if (!localSalvo) {
        Alert.alert('Erro', 'Nenhum local cadastrado. Por favor, inicie pelo menu principal.');
      }
    };
    carregarLocal();
  }, []);

  const handleSubmit = async () => {
    try {
      await login();

      const localId = await AsyncStorage.getItem('localId');
      const token = await AsyncStorage.getItem('token');

      if (!localId || !token) {
        Alert.alert('Erro', 'Local ou token não encontrado. Volte à tela inicial para cadastrar.');
        return;
      }

      // Conversão segura de campos numéricos
      const pesoNum = Number(peso);
      const idadeNum = Number(idade);
      const alturaNum = Number(altura);

      if (isNaN(pesoNum) || isNaN(idadeNum) || isNaN(alturaNum)) {
        Alert.alert('Erro', 'Preencha corretamente os campos de idade, peso e altura.');
        return;
      }

      // Mapeamento de habilidades
      const habilidadeIds: string[] = [];
      const mapaHabilidades: Record<string, string> = {
        prepararRefeicoes: '57a5fe1a-f924-4ad9-aa92-7078857308db',
        higienizarCozinha: 'c4a40374-eccd-43ba-bf07-1fdc44e2b226',
        cuidadosMedicos: '47fedfa5-efd7-4f5c-81de-e2885cee34f8',
        auxiliarEnfermaria: '05fedf76-c9f6-4430-86a9-9cc600eeb872',
        apoioEmocional: 'bb7f2aad-8adf-49da-aeb9-21b581e11172',
        acolhimentoInfantil: '5139576e-1356-4ea8-86f8-56e68a659e68',
        limpezaAmbientes: '5953898c-5442-46f3-9f14-f25c4d0af5b5',
        kitsHigiene: '45a4c73c-bd30-4d5d-a6f6-59bb58b3c893',
        apoioAdm: '798d0fd8-0352-4932-9e80-36fef819ab24',
        organizacaoEstoques: 'df992c05-cb9d-4971-931e-3d7b0696c8d7',
        organizacaoRoupas: '9fbc17c3-c7ea-4fea-9b0e-bbf3c72e22e8',
        trabalhoBracal: 'df6cec27-4802-437e-a8b4-1788a528e8c8',
      };

      Object.keys(habilidades).forEach((k) => {
        if (habilidades[k] && mapaHabilidades[k]) {
          habilidadeIds.push(mapaHabilidades[k]);
        }
      });

      // Mapeamento de doenças
      const doencaIds: string[] = [];
      const mapaDoencas: Record<string, string> = {
        diabetes: "6fd1bdba-6072-4ad3-9ef7-16c156533ea7",
        hipertensao: "79aaadc9-d5ab-4904-9f41-dba302074073",
        respiratoria: "d8bf3e34-2b5c-452f-b4da-bbb9031bf31c",
        epilepsia: "d16068c5-b5de-4bba-9af9-c5ee31b8ad5b",
        cardiaca: "48a799c5-94ce-4688-8e2f-9fe1ed693128",
        mobilidade: "f7da6f84-9852-47ff-846c-2eb5aa50558c",
        mental: "e169429a-8698-477b-9cf6-d54337bac36b",
        tea: "25fff658-2f8c-4899-be30-707445091333",
        hiv: "15e3c8bc-d9cd-415c-b3da-50d485e21e0a",
        fratura: "66c248db-e028-4d3b-aa27-e9cd54b90920",
        infeccao: "a19350bc-8746-4925-81f5-af8ed47393b2",
        gripe: "729c5af4-652b-44ab-a4c8-c7a613aa0cc1"
      };

      Object.entries(doencas).forEach(([k, v]) => {
        if (v && mapaDoencas[k]) doencaIds.push(mapaDoencas[k]);
      });

      if (doencas.outra && outraCondicaoTexto.trim()) {
        const novaDoenca = await criarDoenca({
          nome: outraCondicaoTexto.trim(),
          gravidade: 'LEVE',
        });
        doencaIds.push(novaDoenca.id);
      }

      // Montagem final do DTO (sem incluir capacidade_motora se não for voluntário)
      const abrigadoDTO: any = {
        nome,
        cpf,
        idade: idadeNum,
        peso: pesoNum,
        altura: alturaNum,
        ferimento: ferimentos,
        localId,
        voluntario: querSerVoluntario,
        doencaIds,
        habilidadeIds,
      };

      if (querSerVoluntario && capacidadeMotora.trim()) {
        abrigadoDTO.capacidade_motora = capacidadeMotora.trim();
      }

      console.log('[ENVIANDO] Abrigado DTO:', JSON.stringify(abrigadoDTO));

      await criarAbrigado(abrigadoDTO);

      Alert.alert('Sucesso', 'Abrigado cadastrado com sucesso!');
      await onSave(abrigadoDTO);
      router.push('/com-menu/listaAbrigados');


    } catch (e) {
      console.error('[ERRO] Falha ao cadastrar abrigado:', e);
      Alert.alert('Erro', 'Não foi possível cadastrar.');
    }
  };



  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Nome completo</Text>
      <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Digite seu nome" />

      <Text style={styles.label}>CPF</Text>
      <TextInput style={styles.input} value={cpf} onChangeText={setCpf} placeholder="Digite seu CPF" keyboardType="numeric" />

      <Text style={styles.label}>Idade</Text>
      <TextInput style={styles.input} value={idade} onChangeText={setIdade} placeholder="Digite sua idade" keyboardType="numeric" />

      <Text style={styles.label}>Peso (kg)</Text>
      <TextInput style={styles.input} value={peso} onChangeText={setPeso} placeholder="Digite seu peso" keyboardType="numeric" />

      <Text style={styles.label}>Altura (m)</Text>
      <TextInput style={styles.input} value={altura} onChangeText={setAltura} placeholder="Digite sua altura" keyboardType="numeric" />

      <Text style={styles.label}>Capacidade motora</Text>
      <Picker
        selectedValue={capacidadeMotora}
        onValueChange={(valor) => setCapacidadeMotora(valor)}
        style={styles.input}
      >
        <Picker.Item label="Plena" value="plena" />
        <Picker.Item label="Parcial" value="parcial" />
        <Picker.Item label="Limitada" value="limitada" />
        <Picker.Item label="Comprometida" value="comprometida" />
        <Picker.Item label="Sem Mobilidade" value="sem_mobilidade" />
      </Picker>


      <Text style={styles.label}>Ferimentos</Text>
      <Picker selectedValue={ferimentos} onValueChange={setFerimentos} style={styles.input}>
        <Picker.Item label="Nenhum" value="Nenhum" />
        <Picker.Item label="Leves" value="Leves" />
        <Picker.Item label="Graves" value="Graves" />
        <Picker.Item label="Muito Graves" value="Muito Graves" />
      </Picker>

      <View style={styles.checkboxLinha}>
        <Checkbox
          status={querSerVoluntario ? 'checked' : 'unchecked'}
          onPress={() => setQuerSerVoluntario(!querSerVoluntario)}
        />
        <Text style={styles.checkboxLabel}>Quero ser voluntário</Text>
      </View>

      {querSerVoluntario && (
        <>
          <Text style={styles.subtitulo}>🍲 Alimentação e Cozinha</Text>
          <Checkbox.Item label="Preparar refeições" status={habilidades.prepararRefeicoes ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('prepararRefeicoes')} />
          <Checkbox.Item label="Higienizar utensílios e cozinha" status={habilidades.higienizarCozinha ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('higienizarCozinha')} />

          <Text style={styles.subtitulo}>🏥 Cuidados com a Saúde</Text>
          <Checkbox.Item label="Cuidados médicos" status={habilidades.cuidadosMedicos ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('cuidadosMedicos')} />
          <Checkbox.Item label="Auxiliar na enfermaria" status={habilidades.auxiliarEnfermaria ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('auxiliarEnfermaria')} />

          <Text style={styles.subtitulo}>🧠 Apoio Emocional</Text>
          <Checkbox.Item label="Apoio psicológico básico" status={habilidades.apoioEmocional ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('apoioEmocional')} />
          <Checkbox.Item label="Acolhimento infantil" status={habilidades.acolhimentoInfantil ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('acolhimentoInfantil')} />

          <Text style={styles.subtitulo}>🧼 Higiene e Saneamento</Text>
          <Checkbox.Item label="Limpeza de ambientes" status={habilidades.limpezaAmbientes ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('limpezaAmbientes')} />
          <Checkbox.Item label="Organização de kits de higiene" status={habilidades.kitsHigiene ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('kitsHigiene')} />

          <Text style={styles.subtitulo}>📦 Logística e Organização</Text>
          <Checkbox.Item label="Apoio administrativo" status={habilidades.apoioAdm ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('apoioAdm')} />
          <Checkbox.Item label="Organizar estoques e doações" status={habilidades.organizacaoEstoques ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('organizacaoEstoques')} />
          <Checkbox.Item label="Organizar roupas e itens pessoais" status={habilidades.organizacaoRoupas ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('organizacaoRoupas')} />
          <Checkbox.Item label="Auxiliar em tarefas braçais (carregar e movimentar itens)" status={habilidades.trabalhoBracal ? 'checked' : 'unchecked'} onPress={() => toggleHabilidade('trabalhoBracal')} />
        </>
      )}

      <View style={styles.checkboxLinha}>
        <Checkbox
          status={possuiCondicao ? 'checked' : 'unchecked'}
          onPress={() => setPossuiCondicao(!possuiCondicao)}
        />
        <Text style={styles.checkboxLabel}>
          Possuo alguma condição médica que requer atenção especial
        </Text>
      </View>

      {possuiCondicao && (
        <>
          <Text style={styles.subtitulo}>🏥 Condições médicas específicas</Text>
          <Checkbox.Item label="Diabetes" status={doencas.diabetes ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('diabetes')} />
          <Checkbox.Item label="Hipertensão (pressão alta)" status={doencas.hipertensao ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('hipertensao')} />
          <Checkbox.Item label="Asma ou problema respiratório" status={doencas.respiratoria ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('respiratoria')} />
          <Checkbox.Item label="Epilepsia" status={doencas.epilepsia ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('epilepsia')} />
          <Checkbox.Item label="Doença cardíaca" status={doencas.cardiaca ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('cardiaca')} />
          <Checkbox.Item label="Deficiência motora ou mobilidade reduzida" status={doencas.mobilidade ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('mobilidade')} />
          <Checkbox.Item label="Transtorno mental ou emocional" status={doencas.mental ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('mental')} />
          <Checkbox.Item label="Transtorno do espectro autista (TEA)" status={doencas.tea ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('tea')} />
          <Checkbox.Item label="HIV/AIDS" status={doencas.hiv ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('hiv')} />
          <Checkbox.Item label="Outra condição relevante" status={doencas.outra ? 'checked' : 'unchecked'} onPress={() => toggleDoenca('outra')} />
          {doencas.outra && (
            <TextInput
              style={styles.input}
              placeholder="Descreva sua condição"
              value={outraCondicaoTexto}
              onChangeText={setOutraCondicaoTexto}
              multiline
            />
          )}
        </>
      )}

      <Button
        title={modo === 'cadastro' ? 'Cadastrar' : 'Salvar'}
        onPress={handleSubmit}
        color={corBotao || '#F54130'}
      />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    marginBottom: 15,
  },
  checkboxLinha: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  checkboxLabel: {
    fontSize: 16,
    lineHeight: 22,
    flex: 1,
    paddingTop: 7,
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 5,
  },
});
