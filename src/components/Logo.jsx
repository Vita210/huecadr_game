import { hsl } from '../lib/color.js';

// Logo: 3x3 kotak warna dengan hue bergeser.
export default function Logo({ size = 24 }) {
  const tiles = [];
  for (let i = 0; i < 9; i++) {
    const x = i % 3, y = Math.floor(i / 3);
    tiles.push(<rect key={i} x={x * 8} y={y * 8} width="7" height="7" rx="1.6" fill={hsl(330 + x * 45 + y * 30, 85, 62)} />);
  }
  return <svg width={size} height={size} viewBox="0 0 23 23" aria-hidden="true">{tiles}</svg>;
}
