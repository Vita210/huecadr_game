import { useCountUp } from '../lib/useCountUp.js';

export default function Count({ to, ms }) {
  return <>{useCountUp(to, ms)}</>;
}
