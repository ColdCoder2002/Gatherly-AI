import { formatPrice, formatMoney } from "../utils/format";

function CheckinStats({ ticketTypes }) {
  return (
    <section className="card p-5">
      <h2 className="mb-4 text-lg">Ticket types</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-md text-left">
          <thead className="text-sm text-muted">
            <tr className="border-b border-line">
              <th className="py-2 pr-4 font-medium">Type</th>
              <th className="py-2 pr-4 font-medium">Sold</th>
              <th className="py-2 pr-4 font-medium">Checked in</th>
              <th className="py-2 text-right font-medium">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {ticketTypes.map((type) => (
              <tr key={type._id} className="border-b border-line last:border-0">
                <td className="py-3 pr-4 font-semibold">{type.name}<span className="block text-sm font-normal text-muted">{formatPrice(type.price)}</span></td>
                <td className="py-3 pr-4 tabular-nums">
                  {type.sold} of {type.capacity}
                  <span className="mt-1 block h-1.5 w-24 overflow-hidden rounded-full bg-brand-soft">
                    <span className="block h-full bg-brand" style={{ width: `${(type.sold / type.capacity) * 100}%` }} />
                  </span>
                </td>
                <td className="py-3 pr-4 tabular-nums">{type.checkedIn}</td>
                <td className="py-3 text-right tabular-nums">{formatMoney(type.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default CheckinStats;
