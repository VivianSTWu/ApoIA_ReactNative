import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const sugestoesMock = [
  {
    nome: 'José Costa',
    habilidades: ['Preparar refeições'],
    alocacao: 'Cozinha',
  },
/*   {
    nome: 'Tânia Teles',
    habilidades: ['Preparar refeições', 'Organização de kits'],
    alocacao: 'Organização',
  },
  {
    nome: 'Robson Soares',
    habilidades: ['Preparar refeições', 'Apoio psicológico'],
    alocacao: 'Cozinha',
  }, */
  {
    nome: 'Renata Pereira',
    habilidades: ['Preparar refeições', 'Limpeza de ambientes', "Apoio administrativo", "Apoio psicológico"],
    alocacao: 'Limpeza',
  },
  {
    nome: 'Tulio Silva',
    habilidades: ['Preparar refeições', 'Limpeza de ambientes', "Tarefas braçais"],
    alocacao: 'Logística',
  },
];

export default function Sugestoes() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Sugestões IA</Text>
      {sugestoesMock.map((item, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.nome}>{item.nome}</Text>
          <Text style={styles.habilidade}>
            🛠 {item.habilidades.join(', ')}
          </Text>
          <Text style={styles.alocacao}>Alocação: {item.alocacao}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#FFF',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  nome: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  habilidade: {
    fontSize: 16,
    marginBottom: 4,
  },
  alocacao: {
    fontSize: 14,
    color: '#F54130',
  },
});
