import Svg, { Circle, Path, Polygon } from 'react-native-svg';

// The sun and moon emblems of the flag of Nepal, drawn on a 24 x 24 grid.

/** Points of a star with `rays` tips, alternating between the outer and inner radius. */
function starPoints(cx, cy, outer, inner, rays) {
  const points = [];
  for (let i = 0; i < rays * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI * i) / rays - Math.PI / 2;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(' ');
}

const SUN = starPoints(12, 12, 10.5, 6.6, 12);
const MOON_RAYS = starPoints(12, 11.5, 6, 3.4, 16);
// Crescent with its horns pointing up: outer edge, then the shallower inner edge back.
const CRESCENT = 'M2.5,10.5 A9.5,9.5 0 0 0 21.5,10.5 A12.5,12.5 0 0 1 2.5,10.5 Z';

/** The flag's twelve-rayed sun. */
export function SunIcon({ size = 20, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polygon points={SUN} fill={color} />
    </Svg>
  );
}

/** The flag's crescent moon with rays rising out of it. */
export function MoonIcon({ size = 20, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polygon points={MOON_RAYS} fill={color} />
      <Circle cx={12} cy={11.5} r={4} fill={color} />
      <Path d={CRESCENT} fill={color} />
    </Svg>
  );
}
