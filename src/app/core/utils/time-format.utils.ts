export function formatSeconds(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function formatMins(totalMins: number): string {
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${pad(h)}:${pad(m)}`;
}

export function formatElapsedHuman(totalSeconds: number): string {
  if (totalSeconds < 60) return 'You recorded less than a min';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  if (h === 0) return `You recorded ${m} min${m !== 1 ? 's' : ''}`;
  if (m === 0) return `You recorded ${h} hr${h !== 1 ? 's' : ''}`;
  return `You recorded ${h} hr${h !== 1 ? 's' : ''} ${m} min${m !== 1 ? 's' : ''}`;
}

export function parseDurationToMins(duration: string): number {
  const [h, m] = duration.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
