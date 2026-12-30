export const islands = [
  [-10, 0, 3.2, 2.75],
  [-6.8, 0.7, -3.2, 2.35],
  [-1.2, 0, 3.6, 2.35],
  [-1, 1.7, -8.2, 2.05],
  [5.4, 1, -3.8, 2.35],
  [10.2, 0, 3.2, 2.95],
];
export const WINDOW = 12,
  COOLDOWN = 4;
export function game() {
  return {
    current: 0,
    echo: null,
    until: 0,
    next: 0,
    crystals: [],
    moves: 0,
    won: false,
    journey: null,
  };
}
export function available(s, i) {
  if (s.won || s.journey || s.current === 3 || s.current === i || !islands[i])
    return false;
  const [x, y, z] = islands[s.current],
    [a, b, c] = islands[i];
  return (
    (i !== 5 || s.crystals.length === 4) &&
    Math.hypot(x - a, y - b, z - c) < 10.4
  );
}
export function jump(s, i, now) {
  if (now < s.next || !available(s, i)) return false;
  s.echo = s.current;
  s.until = now + WINDOW;
  s.next = now + COOLDOWN;
  s.journey = { start: now, from: s.current, to: i, span: 1.12 };
  s.moves++;
  return true;
}
export function recall(s, now) {
  if (s.won || s.journey || s.echo === null || now >= s.until) return false;
  s.journey = {
    start: now,
    from: s.current,
    to: s.echo,
    span: 0.63,
    returning: true,
  };
  s.echo = null;
  return true;
}
export function tick(s, now) {
  const flight = s.journey;
  if (flight && now >= flight.start + flight.span) {
    s.current = flight.to;
    s.journey = null;
    if (s.current === 5) {
      s.won = true;
      return "win";
    }
    if (s.current > 0 && !s.crystals.includes(s.current)) {
      s.crystals.push(s.current);
      return "gem";
    }
    return "land";
  }
  if (s.echo !== null && now >= s.until) {
    if (s.current === 3) {
      s.current = s.echo;
      s.echo = null;
      s.crystals = s.crystals.filter((x) => x !== 3);
      return "timeout";
    }
    s.echo = null;
  }
}
