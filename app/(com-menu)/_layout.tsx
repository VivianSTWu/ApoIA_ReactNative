import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function MenuLayout() {
  const router = useRouter();
  const segments = useSegments();

  const rawSegment = segments.length > 0 ? segments[segments.length - 1] : '';
  const current = typeof rawSegment === 'string' ? rawSegment : '';

  const noBackButtonPages = [];
  const showBackButton = !noBackButtonPages.includes(current);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.side}>
          {showBackButton && (
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#F54130" />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.side} />
      </View>

      {/* Conteúdo principal */}
      <View style={styles.content}>
        <Slot />
      </View>

      {/* Menu inferior */}
      <View style={styles.menu}>
        <TouchableOpacity onPress={() => router.push('/(com-menu)/cadastroAbrigado')}>
          <Ionicons
            name="person-add-outline"
            size={26}
            color={current === 'cadastroAbrigado' ? '#F54130' : '#888'}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/(com-menu)/listaAbrigados')}>
          <Ionicons
            name="list-outline"
            size={26}
            color={current === 'listaAbrigados' ? '#F54130' : '#888'}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/(com-menu)/sugestoes')}>
          <Ionicons
            name="bulb-outline"
            size={26}
            color={current === 'sugestoes' ? '#F54130' : '#888'}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/(com-menu)/enviarDados')}>
          <Ionicons
            name="cloud-upload-outline"
            size={26}
            color={current === 'enviarDados' ? '#F54130' : '#888'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    backgroundColor: '#fff',
  },
  side: {
    width: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginTop: 10,
  },
  content: {
    flex: 1,
    paddingBottom: 60,
  },
  menu: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    backgroundColor: '#fff',
  },
});
