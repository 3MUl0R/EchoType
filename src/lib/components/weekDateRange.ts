export function getWeekDateRange(): { from: string; to: string } {
  const monday = new Date();
  // Local calendar days can be 23 or 25 hours across a clock change.
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fmt = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  };
  return { from: fmt(monday), to: fmt(sunday) };
}
