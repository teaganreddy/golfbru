import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatName, matchState, stablefordPoints, standings, strokesTable, type CardHole, type Format } from '@/lib/scoring';
import type { Player } from '@/state/store';
import { colors, radius, type } from '@/theme';

/** Everything needed to draw a scorecard: a round in progress or a saved one. */
export type Card = {
  format: Format;
  players: Player[];
  holes: CardHole[];
  scores: (number | null)[][]; // [player][hole]
  startHole: number; // 0 = hole 1, 9 = hole 10
};

/** Hole indexes in the order they were played. */
export const cardOrder = (c: Pick<Card, 'holes' | 'startHole'>) => c.holes.map((_, i) => (c.startHole + i) % c.holes.length);

const cardStrokes = (c: Card) => strokesTable(c.format, c.players.map((p) => p.handicap), c.holes);

/** One line for a list: the match result, or the winner's (or your) score. */
export function cardResult(c: Card): string {
  if (c.format === 'match') return matchState(c.players.map((p) => p.name), c.scores, c.holes, cardStrokes(c), cardOrder(c)).summary;
  const top = standings(c.format, c.scores, c.holes, cardStrokes(c))[0];
  if (!top?.thru) return 'No scores';
  const value = c.format === 'stableford' ? `${top.value} pts` : c.format === 'medal' ? `${top.value} net` : `${top.value}`;
  return c.players.length === 1 ? value : `${c.players[top.player].name} ${value}`;
}

/** Leaderboard (or match status) for the card's format. */
export function CardSummary({ card }: { card: Card }) {
  const r = card;
  const strokes = cardStrokes(r);

  if (r.format === 'match') {
    const m = matchState(r.players.map((p) => p.name), r.scores, r.holes, strokes, cardOrder(r));
    const won = [0, 1].map((p) => m.results.filter((x) => x === p).length);
    const halved = m.results.filter((x) => x === null).length;
    return (
      <View style={styles.summary}>
        <Text style={type.label}>Match play</Text>
        <Text style={styles.matchSummary}>{m.summary}</Text>
        <Text style={type.small}>
          Holes won: {r.players[0].name} {won[0]} · {r.players[1].name} {won[1]} · halved {halved}
        </Text>
        {strokes.some((row) => row.some((x) => x > 0)) && (
          <Text style={type.small}>
            {r.players[strokes[0].some((x) => x > 0) ? 0 : 1].name} gets{' '}
            {strokes.flat().reduce((a, b) => a + b, 0)} shots (holes marked •)
          </Text>
        )}
      </View>
    );
  }

  const rows = standings(r.format, r.scores, r.holes, strokes);
  const unit = r.format === 'stableford' ? 'pts' : r.format === 'medal' ? 'net' : '';
  return (
    <View style={styles.summary}>
      <Text style={type.label}>{formatName(r.format)}</Text>
      {rows.map((x, rank) => (
        <View key={x.player} style={styles.totalRow}>
          {r.players.length > 1 && <Text style={styles.rank}>{x.thru ? rank + 1 : '–'}</Text>}
          <View style={{ flex: 1 }}>
            <Text style={styles.totalName} numberOfLines={1}>
              {r.players[x.player].name}
            </Text>
            <Text style={type.small}>
              {x.thru ? `Thru ${x.thru}` : 'Not started'}
              {r.format !== 'stroke' && r.players[x.player].handicap ? ` · hcp ${r.players[x.player].handicap}` : ''}
            </Text>
          </View>
          <Text style={styles.totalGross}>
            {x.thru ? x.value : '–'}
            {x.thru && unit ? <Text style={type.small}> {unit}</Text> : null}
          </Text>
          {r.format !== 'stableford' && (
            <Text style={[styles.totalToPar, { color: x.toPar < 0 ? colors.accent : colors.muted }]}>
              {x.thru ? formatToPar(x.toPar) : ''}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

/** Both nines, the one you started on first. Pass onOpen to make holes tappable. */
export function CardNines({ card, current, onOpen }: { card: Card; current?: number; onOpen?: (i: number) => void }) {
  const strokes = cardStrokes(card);
  const winners =
    card.format === 'match' ? matchState(card.players.map((p) => p.name), card.scores, card.holes, strokes, cardOrder(card)).results : null;
  const nines = [
    { title: 'Out', start: 0 },
    { title: 'In', start: 9 },
  ];
  if (card.startHole === 9) nines.reverse();

  return (
    <>
      {nines.map((n) => (
        <Nine
          key={n.title}
          title={n.title}
          holes={card.holes.slice(n.start, n.start + 9)}
          offset={n.start}
          players={card.players}
          scores={card.scores}
          current={current}
          onOpen={onOpen}
          strokes={strokes}
          points={card.format === 'stableford'}
          winners={winners}
        />
      ))}
    </>
  );
}

function Nine(props: {
  title: string;
  holes: CardHole[];
  offset: number;
  players: Player[];
  scores: (number | null)[][];
  current?: number;
  onOpen?: (i: number) => void;
  strokes: number[][]; // handicap shots per player per hole for this format
  points: boolean; // show Stableford points
  winners: (0 | 1 | null | undefined)[] | null; // match play hole winners
}) {
  const par = props.holes.reduce((s, h) => s + h.par, 0);
  const slice = props.scores.map((row) => row.slice(props.offset, props.offset + props.holes.length));
  const { onOpen } = props;

  return (
    <View style={styles.table}>
      <View style={[styles.row, styles.headRow]}>
        <Text style={[styles.cell, styles.holeCell, styles.head]}>Hole</Text>
        <Text style={[styles.cell, styles.head]}>Par</Text>
        {props.players.map((p, i) => (
          <Text key={i} style={[styles.cell, styles.head]} numberOfLines={1}>
            {initials(p.name)}
          </Text>
        ))}
      </View>
      {props.holes.map((h, i) => {
        const idx = props.offset + i;
        return (
          <Pressable
            key={h.number}
            onPress={onOpen ? () => onOpen(idx) : undefined}
            disabled={!onOpen}
            style={[styles.row, idx === props.current && styles.current]}
          >
            <Text style={[styles.cell, styles.holeCell]}>
              {h.number}
              <Text style={styles.si}>
                {'  '}SI {h.strokeIndex}
                {props.strokes.some((row) => row[idx] > 0) ? ' •' : ''}
              </Text>
            </Text>
            <Text style={[styles.cell, { color: colors.muted }]}>{h.par}</Text>
            {props.players.map((p, j) => {
              const sc = slice[j][i];
              const pts = props.points && sc != null ? stablefordPoints(sc, h.par, props.strokes[j][idx]) : null;
              return <ScoreCell key={j} score={sc} par={h.par} points={pts} won={props.winners?.[idx] === j} />;
            })}
          </Pressable>
        );
      })}
      <View style={[styles.row, styles.footRow]}>
        <Text style={[styles.cell, styles.holeCell, styles.foot]}>{props.title}</Text>
        <Text style={[styles.cell, styles.foot]}>{par}</Text>
        {slice.map((row, j) => (
          <Text key={j} style={[styles.cell, styles.foot]}>
            {row.some((s) => s != null) ? row.reduce<number>((s, v) => s + (v ?? 0), 0) : '–'}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** Circle for birdie or better, square for bogey or worse, like a paper card. */
function ScoreCell({ score, par, points, won }: { score: number | null; par: number; points: number | null; won: boolean }) {
  if (score == null) return <Text style={[styles.cell, { color: colors.line }]}>–</Text>;
  const diff = score - par;
  return (
    <View style={styles.cellWrap}>
      <View style={[styles.mark, diff < 0 && styles.under, diff > 0 && styles.over]}>
        <Text style={[styles.markText, diff < 0 && { color: colors.onPrimary }]}>{score}</Text>
      </View>
      {points != null && <Text style={styles.cellPts}>{points}</Text>}
      {won && <View style={styles.wonDot} />}
    </View>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 2) || '?';

function formatToPar(n: number) {
  return n === 0 ? 'E' : n > 0 ? `+${n}` : String(n);
}

const styles = StyleSheet.create({
  summary: { backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4, gap: 2 },
  matchSummary: { fontSize: 24, fontWeight: '700', color: colors.text, letterSpacing: -0.5, marginTop: 2 },
  rank: { fontSize: 15, fontWeight: '700', color: colors.muted, width: 18 },
  cellPts: { position: 'absolute', right: 2, bottom: -2, fontSize: 9, fontWeight: '700', color: colors.accent },
  wonDot: { position: 'absolute', bottom: -3, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.accent },
  totalRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  totalName: { fontSize: 16, fontWeight: '600', color: colors.text },
  totalGross: { fontSize: 24, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
  totalToPar: { fontSize: 15, fontWeight: '600', minWidth: 32, textAlign: 'right' },
  table: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', height: 44, paddingHorizontal: 12 },
  headRow: { backgroundColor: colors.surface, height: 36 },
  footRow: { backgroundColor: colors.surface },
  current: { backgroundColor: '#F0FAF4' },
  cell: { flex: 1, fontSize: 15, color: colors.text, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cellWrap: { flex: 1, alignItems: 'center' },
  holeCell: { flex: 1.6, textAlign: 'left', fontWeight: '600' },
  si: { fontSize: 11, fontWeight: '400', color: colors.muted },
  head: { fontSize: 12, fontWeight: '600', color: colors.muted },
  foot: { fontWeight: '700' },
  mark: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  under: { backgroundColor: colors.accent, borderRadius: 15 },
  over: { borderWidth: 1.5, borderColor: colors.text, borderRadius: 4 },
  markText: { fontSize: 15, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
});
