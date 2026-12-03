import { Redirect, router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CardNines, CardSummary, type Card } from '@/components/ScorecardTable';
import { useStore } from '@/state/store';
import { colors, radius, type } from '@/theme';

export default function ScorecardScreen() {
  const { round, course, setHole, endRound } = useStore();
  if (!round) return <Redirect href="/" />;

  const card: Card = { format: round.format, players: round.players, holes: course.holes, scores: round.scores, startHole: round.startHole };
  const anyScores = round.scores.some((row) => row.some((s) => s != null));

  const me = round.players.findIndex((p) => p.me);
  const myComplete = me >= 0 && round.scores[me].every((s) => s != null);
  const handicapNote =
    me < 0
      ? ''
      : !myComplete
        ? 'Only full 18-hole rounds count toward your handicap.'
        : !round.tee
          ? 'No course rating or slope was set for this course, so this round can’t count toward your handicap.'
          : 'Your score will be added to your handicap.';
  const message = anyScores
    ? `The scorecard will be saved in your profile. ${handicapNote}`.trim()
    : 'No scores have been entered, so there’s nothing to save.';

  const finish = () =>
    Alert.alert('Finish round?', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Finish',
        onPress: () => {
          endRound(true);
          router.replace(anyScores ? '/profile?from=home' : '/');
        },
      },
    ]);

  const open = (i: number) => {
    setHole(i);
    router.navigate('/hole');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={{ gap: 4 }}>
          <Text style={type.title}>Scorecard</Text>
          <Text style={type.small}>{course.name}</Text>
        </View>

        <CardSummary card={card} />
        <CardNines card={card} current={round.hole} onOpen={open} />

        <Pressable onPress={finish} style={styles.finish}>
          <Text style={styles.finishText}>Finish round</Text>
        </Pressable>
        <Text style={styles.credit}>Course map © {course.source}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32, gap: 20 },
  finish: { height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  finishText: { color: colors.danger, fontSize: 16, fontWeight: '600' },
  credit: { color: colors.muted, fontSize: 11, textAlign: 'center' },
});
