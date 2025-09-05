import React, { useEffect, useState } from 'react';
import { View, FlatList, TextInput, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Checkbox } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import AbrigadoItem from '../../components/AbrigadoItem';
import { login, listarAbrigados } from '../../services/api';

const prioridade = {
  'Muito Graves': 3,
  Graves: 2,
  Leves: 1,
  Nenhum: 0,
};

const todasCondicoes = [
  'diabetes', 'epilepsia', 'hipertensao', 'respiratoria',
  'cardiaca', 'mobilidade', 'mental', 'tea', 'hiv'
];

export default function ListaAbrigados() {
  const [abrigados, setAbrigados] = useState<any[]>([]);
  const [busca, setBusca] = useState('');
  const [filtrosCondicoes, setFiltrosCondicoes] = useState<string[]>([]);
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const carregar = async () => {
      try {
        const token = await login();
        const dados = await listarAbrigados(token);
        setAbrigados(dados);
      } catch (err) {
        console.error("Erro ao carregar abrigados", err);
      }
    };

    carregar();
  }, []);

  const toggleCondicao = (cond: string) => {
    setFiltrosCondicoes((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );
  };

  const filtrados = abrigados.filter((a) => {
    const nomeMatch = a.nome?.toLowerCase().includes(busca.toLowerCase());

    const condicoesAtivas = a.doencaIds || [];
    const condicoesMatch =
      filtrosCondicoes.length === 0 ||
      condicoesAtivas.some((c: string) => filtrosCondicoes.includes(c));

    return nomeMatch && condicoesMatch;
  });

  const ordenados = filtrados.sort((a, b) => {
    const prioridadeA = prioridade[a.ferimentos || 'Nenhum'] || 0;
    const prioridadeB = prioridade[b.ferimentos || 'Nenhum'] || 0;
    return prioridadeB - prioridadeA;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Abrigados</Text>

      <TextInput
        placeholder="Buscar por nome"
        value={busca}
        onChangeText={setBusca}
        style={styles.input}
      />

      {/*       <TouchableOpacity style={styles.filtroBotao} onPress={() => setMostrarFiltros(!mostrarFiltros)}>
        <MaterialIcons name="filter-list" size={20} color="#333" />
        <Text style={styles.filtroTexto}>Filtros</Text>
      </TouchableOpacity>

      {mostrarFiltros && (
        <>
          <Text style={styles.subtitulo}>Filtrar por condições médicas:</Text>
          {todasCondicoes.map((cond) => (
            <Checkbox.Item
              key={cond}
              label={cond.charAt(0).toUpperCase() + cond.slice(1)}
              status={filtrosCondicoes.includes(cond) ? 'checked' : 'unchecked'}
              onPress={() => toggleCondicao(cond)}
            />
          ))}
        </>
      )} */}

      <FlatList
        data={ordenados}
        renderItem={({ item }) => (
          <AbrigadoItem
            abrigado={{
              id: item.id,
              nome: item.nome,
              ferimento: 'Nenhum', // valor temporário até vir da API
              condicoes: item.doencaIds || [],
            }}
          />
        )}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
    marginTop: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  subtitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 10,
  },
  filtroBotao: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  filtroTexto: {
    fontSize: 16,
  },
});
