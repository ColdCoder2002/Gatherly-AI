import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const formatDay = (day) => shortDate.format(new Date(day));

function ChartTooltip({ active, payload, label, formatValue }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm">
      <p className="text-muted">{formatDay(label)}</p>
      <p className="font-bold">{formatValue(payload[0].value)}</p>
    </div>
  );
}

// Shared bar chart for daily numbers. Colours come from CSS variables, so the
// chart follows the light and dark theme by itself.
function SalesChart({ title, data, dataKey, formatValue }) {
  const isEmpty = data.every((day) => day[dataKey] === 0);

  return (
    <section className="card p-5">
      <h2 className="text-lg">{title}</h2>
      <p className="mb-4 text-sm text-muted">Last {data.length} days</p>
      {isEmpty ? (
        <p className="flex h-56 items-center justify-center text-muted">No sales in this period yet.</p>
      ) : (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="day" tickFormatter={formatDay} tick={{ fill: "var(--muted)", fontSize: 12 }} tickLine={false} axisLine={{ stroke: "var(--line)" }} minTickGap={32} />
              <YAxis width={48} allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => new Intl.NumberFormat("en-IN", { notation: "compact" }).format(value)} />
              <Tooltip cursor={{ fill: "var(--brand-soft)" }} content={<ChartTooltip formatValue={formatValue} />} />
              <Bar dataKey={dataKey} fill="var(--brand)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default SalesChart;
