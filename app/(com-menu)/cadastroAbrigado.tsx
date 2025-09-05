import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import AbrigadoForm from '../../components/AbrigadoForm';

export default function CadastroAbrigado() {
  const router = useRouter();

  const handleSave = async () => {

  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Cadastro</Text>
      <AbrigadoForm onSave={handleSave} modo="cadastro" corBotao="#F54130" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFF',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    marginTop: 20,
  },
});
