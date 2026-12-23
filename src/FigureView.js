import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Polygon, Text as SvgText } from 'react-native-svg';

import { triangleName } from './strings.js';

const HEIGHT = 140;
const PADDING = 18;

/**
 * Scale drawing of the triangles entered so far, with a letter in each triangle and the
 * typed length on each side. `layout` comes from layoutTriangles(). Tapping a triangle that
 * has more than one possible position calls onMove(id).
 */
export default function FigureView({ layout, onMove, theme, strings, lang }) {
  const [width, setWidth] = useState(0);

  const empty = layout.shapes.length === 0;
  const separate = layout.shapes.filter((s) => !s.joined).length;
  const movable = layout.shapes.some((s) => s.options > 1);

  // Fit the figure into the box, keeping its proportions, centred, with y flipped for the screen.
  const scale = empty
    ? 1
    : Math.min(
        (width - 2 * PADDING) / (layout.width || 1),
        (HEIGHT - 2 * PADDING) / (layout.height || 1)
      );
  const offsetX = (width - layout.width * scale) / 2;
  const offsetY = (HEIGHT - layout.height * scale) / 2;
  const toScreen = ([x, y]) => [offsetX + x * scale, HEIGHT - offsetY - y * scale];

  const polygons = [];
  const labels = [];
  if (!empty && width > 0) {
    for (const shape of layout.shapes) {
      const pts = shape.points.map(toScreen);
      polygons.push(
        <Polygon
          key={`p${shape.id}`}
          points={pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}
          fill={theme.figureFills[(shape.number - 1) % theme.figureFills.length]}
          stroke={theme.figureStroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
          onPress={shape.options > 1 ? () => onMove(shape.id) : undefined}
        />
      );
      labels.push(
        <SvgText
          key={`n${shape.id}`}
          x={(pts[0][0] + pts[1][0] + pts[2][0]) / 3}
          y={(pts[0][1] + pts[1][1] + pts[2][1]) / 3 + 5}
          fontSize={14}
          fontWeight="700"
          fill={theme.figureStroke}
          textAnchor="middle"
          pointerEvents="none"
        >
          {triangleName(shape.number - 1, lang)}
        </SvgText>
      );
      shape.lengths.forEach((text, i) => {
        if (shape.joined && i === 0) return; // shared edge, already labelled by its owner
        const p = pts[i];
        const q = pts[(i + 1) % 3];
        const common = {
          x: (p[0] + q[0]) / 2,
          y: (p[1] + q[1]) / 2 + 3.5,
          fontSize: 10,
          fontWeight: '600',
          textAnchor: 'middle',
          pointerEvents: 'none',
        };
        // Drawn twice: a thick outline in the card colour first, so the number stays readable
        // on top of the edge line.
        labels.push(
          <SvgText
            key={`h${shape.id}-${i}`}
            {...common}
            stroke={theme.card}
            strokeWidth={3.5}
            strokeLinejoin="round"
            fill={theme.card}
          >
            {text}
          </SvgText>,
          <SvgText key={`l${shape.id}-${i}`} {...common} fill={theme.text}>
            {text}
          </SvgText>
        );
      });
    }
  }

  return (
    <View
      style={[styles.box, { backgroundColor: theme.card }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={empty ? strings.figureEmpty : strings.figureLabel(layout.shapes.length)}
    >
      {empty ? (
        <Text style={[styles.placeholder, { color: theme.placeholder }]}>{strings.figureEmpty}</Text>
      ) : (
        width > 0 && (
          <Svg width={width} height={HEIGHT}>
            {polygons}
            {labels}
          </Svg>
        )
      )}
      {!empty && (movable || separate > 1) && (
        <Text style={[styles.note, { color: theme.muted }]}>
          {movable ? strings.figureMoveHint : strings.figureNote}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: HEIGHT, borderRadius: 12, justifyContent: 'center', overflow: 'hidden' },
  placeholder: { textAlign: 'center', fontSize: 13, paddingHorizontal: 24 },
  note: { fontSize: 11, textAlign: 'center', paddingHorizontal: 12, paddingBottom: 6 },
});
