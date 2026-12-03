import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CardNines, CardSummary } from '@/components/ScorecardTable';
import { formatName } from '@/lib/scoring';
import { useStore } from '@/state/store';
import { colors, type } from '@/theme';

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });

/** A finished round's scorecard, read-only. */
export default function SavedRoundScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { savedRounds } = useStore();
  const card = savedRounds.find((r) => r.id === id);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.body}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </Pressable>

        {!card ? (
          <Text style={[type.small, { textAlign: 'center', paddingVertical: 24 }]}>This scorecard was deleted.</Text>
        ) : (
          <>
            <View style={{ gap: 4 }}>
              <Text style={type.title}>{card.courseName}</Text>
              <Text style={type.small}>
                {formatDate(card.date)} · {formatName(card.format)}
                {card.teeName ? ` · ${card.teeName} tees` : ''}
              </Text>
            </View>
            <CardSummary card={card} />
            <CardNines card={card} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, gap: 20 },
});
