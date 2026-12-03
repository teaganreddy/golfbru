import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polygon, Polyline, type Camera } from 'react-native-maps';

import type { Hole, LatLng } from '@/data/course';
import { bearing, distance } from '@/lib/geo';
import { colors } from '@/theme';

const pt = ([latitude, longitude]: LatLng) => ({ latitude, longitude });

/** Satellite view turned so the tee is at the bottom and the green at the top. */
function holeCamera(hole: Hole): Camera {
  const [a, b] = [hole.tee, hole.green.middle];
  const length = distance(a, b);
  return {
    // nudge the centre slightly towards the green so the flag clears the header
    center: pt([a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55]),
    heading: bearing(a, b),
    pitch: 0,
    altitude: Math.max(320, length * 1.9),
  };
}

const toLatLng = (c: { latitude: number; longitude: number }): LatLng => [c.latitude, c.longitude];

type Props = {
  hole: Hole;
  origin: LatLng; // where distances are measured from: your last fix, or the tee
  showPlayer: boolean; // false until there's a GPS fix on this hole
  flagMetres: number; // distance on the flag tag: from the target if set, otherwise from origin
  target: LatLng | null;
  targetMetres: number;
  onSetTarget: (at: LatLng) => void;
  onDragTarget: (at: LatLng) => void;
};

export function HoleMap({ hole, origin, showPlayer, flagMetres, target, targetMetres, onSetTarget, onDragTarget }: Props) {
  const map = useRef<MapView>(null);

  useEffect(() => {
    map.current?.animateCamera(holeCamera(hole), { duration: 600 });
  }, [hole]);

  return (
    <>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        mapType="satellite"
        initialCamera={holeCamera(hole)}
        pitchEnabled={false}
        showsCompass={false}
        showsPointsOfInterests={false}
        toolbarEnabled={false}
        // The hole screen's bottom sheet overlaps the map by 20. Padding the map (its layout
        // margins) lifts Apple's logo and Legal link above it; legalLabelInsets only moved the link.
        mapPadding={{ top: 0, left: 0, bottom: 20, right: 0 }}
        onPress={(e) => {
          if (e.nativeEvent.action !== 'marker-press') onSetTarget(toLatLng(e.nativeEvent.coordinate));
        }}
      >
        {hole.fairways.map((f, i) => (
          <Polygon key={`fw${i}`} coordinates={f.map(pt)} fillColor="rgba(140,230,140,0.22)" strokeColor="rgba(255,255,255,0.55)" strokeWidth={1} />
        ))}
        {hole.teeBoxes.map((t, i) => (
          <Polygon key={`tee${i}`} coordinates={t.map(pt)} fillColor="rgba(255,255,255,0.35)" strokeColor="#FFFFFF" strokeWidth={1.5} />
        ))}
        {hole.hazards.map((h, i) => (
          <Polygon
            key={`hz${i}`}
            coordinates={h.polygon.map(pt)}
            strokeColor={h.kind === 'water' ? colors.water : colors.sand}
            fillColor={h.kind === 'water' ? 'rgba(47,125,246,0.18)' : 'rgba(217,164,65,0.22)'}
            strokeWidth={1.5}
          />
        ))}
        <Polygon coordinates={hole.green.polygon.map(pt)} strokeColor="#FFFFFF" fillColor="rgba(18,161,80,0.45)" strokeWidth={2.5} />

        {/* line of play, tee to green */}
        <Polyline coordinates={hole.path.map(pt)} strokeColor="rgba(255,255,255,0.75)" strokeWidth={2} />

        <Marker coordinate={pt(hole.tee)} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
          <View style={styles.teeLabel}>
            <Text style={styles.teeText}>TEE</Text>
          </View>
        </Marker>

        {(showPlayer || target) && (
          <Polyline
            coordinates={[origin, ...(target ? [target] : []), hole.green.middle].map(pt)}
            strokeColor={colors.water}
            strokeWidth={2.5}
            lineDashPattern={[6, 6]}
          />
        )}
        {showPlayer && (
          <Marker coordinate={pt(origin)} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
            <View style={styles.player} />
          </Marker>
        )}

        {target && (
          <>
            <Marker coordinate={pt(target)} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
              <View style={styles.crosshair}>
                <View style={styles.crossH} />
                <View style={styles.crossV} />
              </View>
            </Marker>
            <Marker coordinate={pt(target)} anchor={{ x: 0.5, y: 1 }}>
              <View style={[styles.flag, styles.targetTag]}>
                <Text style={styles.flagText}>{targetMetres} m</Text>
              </View>
            </Marker>
          </>
        )}

        <Marker coordinate={pt(hole.green.middle)} anchor={{ x: 0.5, y: 1 }}>
          <View style={styles.flag}>
            <Ionicons name="flag" size={13} color={colors.accent} />
            <Text style={styles.flagText}>{flagMetres} m</Text>
          </View>
        </Marker>
      </MapView>
      {target && <TargetDragLayer map={map} target={target} onSetTarget={onSetTarget} onDragTarget={onDragTarget} />}
    </>
  );
}

type DragProps = {
  map: RefObject<MapView | null>;
  target: LatLng;
  onSetTarget: (at: LatLng) => void;
  onDragTarget: (at: LatLng) => void;
};

const TAP_SLOP = 6;

// While a target is set this sits over the map and takes every touch, so a finger moves the
// crosshair and never the map. Dragging is relative, so the finger doesn't cover the crosshair;
// a tap jumps it there. The responder is created once and reads the latest props through a
// ref at gesture time, which the React Compiler's refs rule can't follow.
/* eslint-disable react-hooks/refs */
function TargetDragLayer(props: DragProps) {
  const latest = useRef(null as DragProps | null);
  useEffect(() => {
    latest.current = props;
  });
  const size = useRef({ width: 0, height: 0 });

  const [pan] = useState(() => {
    let touch = { x: 0, y: 0 };
    let start: { x: number; y: number } | null = null;
    let seq = 0;

    const clampToMap = (x: number, y: number) => ({
      x: Math.max(0, Math.min(size.current.width, x)),
      y: Math.max(0, Math.min(size.current.height, y)),
    });
    const moveTo = async (point: { x: number; y: number }, done: boolean) => {
      const me = ++seq;
      const c = await latest.current?.map.current?.coordinateForPoint(point);
      if (!c || me !== seq) return; // a newer move has overtaken this one
      if (done) latest.current?.onSetTarget(toLatLng(c));
      else latest.current?.onDragTarget(toLatLng(c));
    };
    const finish = (dx: number, dy: number) => {
      const moved = Math.abs(dx) > TAP_SLOP || Math.abs(dy) > TAP_SLOP;
      if (!moved) moveTo(touch, true);
      else if (start) moveTo(clampToMap(start.x + dx, start.y + dy), true);
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        touch = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
        start = null;
        const current = latest.current;
        current?.map.current?.pointForCoordinate(pt(current.target)).then((p) => (start = p));
      },
      onPanResponderMove: (_, g) => {
        if (start && (Math.abs(g.dx) > TAP_SLOP || Math.abs(g.dy) > TAP_SLOP)) {
          moveTo(clampToMap(start.x + g.dx, start.y + g.dy), false);
        }
      },
      onPanResponderRelease: (_, g) => finish(g.dx, g.dy),
      onPanResponderTerminate: (_, g) => finish(g.dx, g.dy),
    });
  });

  return (
    <View
      {...pan.panHandlers}
      style={StyleSheet.absoluteFill}
      onLayout={(e) => (size.current = e.nativeEvent.layout)}
    />
  );
}
/* eslint-enable react-hooks/refs */

const styles = StyleSheet.create({
  player: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.water,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  crosshair: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(10,10,11,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  crossH: { position: 'absolute', width: 14, height: 2, backgroundColor: '#FFFFFF' },
  crossV: { position: 'absolute', width: 2, height: 14, backgroundColor: '#FFFFFF' },
  targetTag: { marginBottom: 24 },
  teeLabel: { backgroundColor: colors.text, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  teeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  flag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 6,
  },
  flagText: { color: colors.text, fontWeight: '700', fontSize: 13 },
});
