import { getLocales } from 'expo-localization';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import {
  combineFeetInches,
  convertArea,
  feetInchesLabel,
  totalArea,
  triangleArea,
} from './src/area';
import FigureView from './src/FigureView';
import { MoonIcon, SunIcon } from './src/FlagIcons';
import { layoutTriangles } from './src/layout';
import { STRINGS, triangleName } from './src/strings';
import { THEMES } from './src/theme';

const SIDES = ['a', 'b', 'c'];
const INCH = { a: 'ai', b: 'bi', c: 'ci' }; // field holding the inches part of each side
const BLANK = { a: '', b: '', c: '', ai: '', bi: '', ci: '' };

/** Nepali if that is the phone's first language, otherwise English. */
function deviceLanguage() {
  try {
    return getLocales()[0]?.languageCode === 'ne' ? 'ne' : 'en';
  } catch {
    return 'en';
  }
}

const fmt = (n, digits = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export default function App() {
  const nextId = useRef(2);
  const systemScheme = useColorScheme();
  // Theme and language follow the phone until the user picks one with the buttons.
  const [modeChoice, setMode] = useState(null);
  const mode = modeChoice ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const [lang, setLang] = useState(deviceLanguage);
  const [unit, setUnit] = useState('ft');
  const [triangles, setTriangles] = useState([{ id: 1, ...BLANK }]);

  const theme = THEMES[mode];
  const t = STRINGS[lang];
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // What the maths works from. In feet, each side is a feet box plus an inches box, joined
  // here into decimal feet; the figure prints them the way they were typed.
  const measured = useMemo(
    () =>
      unit === 'm'
        ? triangles
        : triangles.map((tri) => ({
            id: tri.id,
            place: tri.place,
            a: combineFeetInches(tri.a, tri.ai),
            b: combineFeetInches(tri.b, tri.bi),
            c: combineFeetInches(tri.c, tri.ci),
            labels: SIDES.map((side) => feetInchesLabel(tri[side], tri[INCH[side]])),
          })),
    [triangles, unit]
  );

  // The instructions disappear once anything has been typed in any side.
  const started = triangles.some((tri) =>
    SIDES.some((side) => tri[side] !== '' || tri[INCH[side]] !== '')
  );

  const summary = useMemo(() => totalArea(measured), [measured]);
  const result = useMemo(() => convertArea(summary.total, unit), [summary.total, unit]);
  const layout = useMemo(() => layoutTriangles(measured), [measured]);
  const units = [
    { key: 'ft', label: t.feet },
    { key: 'm', label: t.metres },
  ];
  const square = unit === 'm' ? t.sqMShort : t.sqFtShort;

  const addTriangle = () => {
    const id = nextId.current++;
    setTriangles((list) => [...list, { id, ...BLANK }]);
  };

  const removeTriangle = (id) => setTriangles((list) => list.filter((tri) => tri.id !== id));

  const updateSide = (id, side, text) =>
    setTriangles((list) => list.map((tri) => (tri.id === id ? { ...tri, [side]: text } : tri)));

  // Moves a triangle to its next possible position in the figure.
  const moveTriangle = (id) =>
    setTriangles((list) =>
      list.map((tri) => (tri.id === id ? { ...tri, place: (tri.place || 0) + 1 } : tri))
    );

  const reset = () => {
    nextId.current = 2;
    setTriangles([{ id: 1, ...BLANK }]);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={1}>
                {t.title}
              </Text>
              <Pressable
                style={styles.chip}
                onPress={() => setLang(lang === 'en' ? 'ne' : 'en')}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={t.switchLanguageLabel}
              >
                <Text style={styles.chipText}>{t.switchLanguage}</Text>
              </Pressable>
              <Pressable
                style={[styles.chip, styles.iconChip]}
                onPress={() => setMode(theme.dark ? 'light' : 'dark')}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={theme.dark ? t.lightMode : t.darkMode}
              >
                {theme.dark ? <SunIcon color={theme.text} /> : <MoonIcon color={theme.text} />}
              </Pressable>
            </View>
            <FigureView
              layout={layout}
              onMove={moveTriangle}
              theme={theme}
              strings={t}
              lang={lang}
            />
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            {!started && (
              <Text style={styles.subtitle}>
                {t.subtitle}
                {unit === 'ft' ? ` ${t.feetHint}` : ''}
              </Text>
            )}

            <View style={styles.unitRow}>
              {units.map((u) => (
                <Pressable
                  key={u.key}
                  onPress={() => setUnit(u.key)}
                  style={[styles.unitButton, unit === u.key && styles.unitButtonActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: unit === u.key }}
                >
                  <Text style={[styles.unitText, unit === u.key && styles.unitTextActive]}>
                    {u.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {triangles.map((tri, index) => {
              const m = measured[index];
              const r = triangleArea(m.a, m.b, m.c);
              const name = `${t.triangle} ${triangleName(index, lang)}`;
              const shape = layout.shapes.find((sh) => sh.id === tri.id);
              return (
                <View key={tri.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{name}</Text>
                    {r.status === 'ok' && (
                      <Text style={styles.cardArea}>
                        {fmt(r.area)} {square}
                      </Text>
                    )}
                    {shape && shape.options > 1 && (
                      <Pressable
                        style={styles.moveButton}
                        onPress={() => moveTriangle(tri.id)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`${t.move}: ${name}`}
                      >
                        <Text style={styles.moveText}>
                          ↻ {shape.option}/{shape.options}
                        </Text>
                      </Pressable>
                    )}
                    {triangles.length > 1 && (
                      <Pressable
                        onPress={() => removeTriangle(tri.id)}
                        hitSlop={12}
                        accessibilityRole="button"
                        accessibilityLabel={`${t.remove}: ${name}`}
                      >
                        <Text style={styles.remove}>✕</Text>
                      </Pressable>
                    )}
                  </View>

                  <View style={styles.sideRow}>
                    {SIDES.map((side, i) => {
                      const sideName = `${name}, ${t.side} ${i + 1}`;
                      const common = {
                        keyboardType: 'decimal-pad',
                        keyboardAppearance: theme.dark ? 'dark' : 'light',
                        placeholderTextColor: theme.placeholder,
                        maxLength: 10,
                      };
                      if (unit === 'm') {
                        return (
                          <TextInput
                            key={side}
                            {...common}
                            style={[styles.sideBox, styles.input]}
                            value={tri[side]}
                            onChangeText={(text) => updateSide(tri.id, side, text)}
                            placeholder={`${t.side} ${i + 1}`}
                            accessibilityLabel={sideName}
                          />
                        );
                      }
                      // Feet: one box split in two, feet on the left and inches on the right.
                      return (
                        <View key={side} style={[styles.sideBox, styles.splitBox]}>
                          <TextInput
                            {...common}
                            style={[styles.input, styles.splitInput]}
                            value={tri[side]}
                            onChangeText={(text) => updateSide(tri.id, side, text)}
                            placeholder={t.ftBox}
                            accessibilityLabel={`${sideName}, ${t.feetWord}`}
                          />
                          <View style={styles.splitLine} />
                          <TextInput
                            {...common}
                            style={[styles.input, styles.splitInput, styles.inchInput]}
                            value={tri[INCH[side]]}
                            onChangeText={(text) => updateSide(tri.id, INCH[side], text)}
                            placeholder={t.inBox}
                            maxLength={5}
                            accessibilityLabel={`${sideName}, ${t.inchesWord}`}
                          />
                        </View>
                      );
                    })}
                  </View>

                  {r.status === 'invalid' && <Text style={styles.cardError}>{t.invalid}</Text>}
                </View>
              );
            })}

            <Pressable style={styles.addButton} onPress={addTriangle} accessibilityRole="button">
              <Text style={styles.addButtonText}>{t.addTriangle}</Text>
            </Pressable>

            <View style={styles.resultCard}>
              <Text style={styles.resultHeading}>
                {t.totalArea} ({t.counted(summary.counted, triangles.length)})
              </Text>
              {summary.invalid > 0 && (
                <Text style={styles.resultWarning}>{t.invalidCount(summary.invalid)}</Text>
              )}

              <ResultRow styles={styles} label={t.sqFt} value={fmt(result.sqFt)} />
              <ResultRow styles={styles} label={t.sqM} value={fmt(result.sqM)} />
              <ResultRow
                styles={styles}
                label={t.ropani}
                value={`${result.ropani}-${result.aana}-${result.paisa}-${fmt(result.daam)}`}
              />
              <ResultRow
                styles={styles}
                label={t.bigha}
                value={`${result.bigha}-${result.kattha}-${fmt(result.dhur)}`}
              />
            </View>

            <Pressable style={styles.resetButton} onPress={reset} accessibilityRole="button">
              <Text style={styles.resetText}>{t.clearAll}</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function ResultRow({ styles, label, value }) {
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultLabel}>{label}</Text>
      <Text style={styles.resultValue}>{value}</Text>
    </View>
  );
}

const makeStyles = (c) =>
  StyleSheet.create({
    flex: { flex: 1 },
    screen: { flex: 1, backgroundColor: c.bg },
    header: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    title: { flex: 1, fontSize: 22, fontWeight: '700', color: c.text },
    chip: {
      minWidth: 40,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 16,
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
    },
    iconChip: { paddingVertical: 5 },
    chipText: { fontSize: 14, color: c.text, fontWeight: '600' },

    content: { paddingHorizontal: 16, paddingTop: 2, paddingBottom: 40 },
    subtitle: { fontSize: 14, color: c.muted, marginBottom: 10 },

    unitRow: {
      flexDirection: 'row',
      backgroundColor: c.segmentBg,
      borderRadius: 10,
      padding: 3,
      marginBottom: 10,
    },
    unitButton: { flex: 1, paddingVertical: 7, borderRadius: 8, alignItems: 'center' },
    unitButtonActive: { backgroundColor: c.segmentActive },
    unitText: { fontSize: 14, color: c.muted, fontWeight: '500' },
    unitTextActive: { color: c.text, fontWeight: '700' },

    card: { backgroundColor: c.card, borderRadius: 10, padding: 10, marginBottom: 8 },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
    cardTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: c.text },
    cardArea: { fontSize: 14, color: c.accent, fontWeight: '600' },
    moveButton: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.border,
    },
    moveText: { fontSize: 13, color: c.text, fontWeight: '600' },
    remove: { fontSize: 15, color: c.danger, fontWeight: '700', paddingHorizontal: 2 },
    sideRow: { flexDirection: 'row', gap: 8 },
    sideBox: {
      flex: 1,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 8,
      backgroundColor: c.inputBg,
    },
    input: { paddingHorizontal: 8, paddingVertical: 7, fontSize: 16, color: c.text },
    splitBox: { flexDirection: 'row', overflow: 'hidden' },
    splitInput: { flex: 3, minWidth: 0, paddingHorizontal: 6, fontSize: 15 },
    inchInput: { flex: 2 },
    splitLine: { width: 1, backgroundColor: c.border },
    cardError: { marginTop: 6, fontSize: 12, color: c.danger },

    addButton: {
      borderWidth: 1.5,
      borderColor: c.accent,
      borderStyle: 'dashed',
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
      marginTop: 2,
      marginBottom: 14,
    },
    addButtonText: { fontSize: 15, color: c.accent, fontWeight: '600' },

    resultCard: { backgroundColor: c.resultBg, borderRadius: 12, padding: 14 },
    resultHeading: { fontSize: 14, color: c.resultMuted, fontWeight: '600', marginBottom: 4 },
    resultWarning: { fontSize: 12, color: c.resultWarning, marginBottom: 4 },
    resultRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      paddingVertical: 5,
      gap: 12,
    },
    resultLabel: { fontSize: 13, color: c.resultMuted, flexShrink: 1 },
    resultValue: { fontSize: 17, color: c.resultText, fontWeight: '700' },

    resetButton: { alignItems: 'center', paddingVertical: 14 },
    resetText: { fontSize: 14, color: c.muted, fontWeight: '500' },
  });
