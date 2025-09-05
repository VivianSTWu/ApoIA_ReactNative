// app/enviar-dados.tsx
import { useEffect } from 'react';
import { View, Button, Alert, StyleSheet, Text } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useRouter } from 'expo-router';

export default function EnviarDados() {
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) router.replace('/login');
    });
    return unsubscribe;
  }, []);

  const enviarDados = () => {
    // Aqui envia os dados (ex: via fetch)
    Alert.alert('Dados enviados com sucesso!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Envio de Dados</Text>

      <Text style={styles.texto}>
        🚧 Página em construção 🚧
      </Text>

      <Text style={styles.texto}>
        Envio ainda não funcional.
      </Text>

      <Text style={styles.texto}>
        Ao enviar seus dados, você ajuda o sistema a identificar prioridades em situações de emergência com maior precisão e, assim, gerar sugestões mais eficazes para momento.
      </Text>

      <View style={styles.botaoContainer}>
        <Button title="Enviar meus dados" color="#F54130" onPress={enviarDados} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'flex-start',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    marginTop: 12,
    color: '#333',
  },
  texto: {
    fontSize: 16,
    color: '#333',
    marginBottom: 30,
  },
  botaoContainer: {
    marginTop: 10,
  },
});
