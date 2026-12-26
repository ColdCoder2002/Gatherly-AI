import SalesChart from "./SalesChart";

function RegistrationChart({ data }) {
  return (
    <SalesChart
      title="Tickets booked per day"
      data={data}
      dataKey="tickets"
      formatValue={(value) => `${value} ${value === 1 ? "ticket" : "tickets"}`}
    />
  );
}

export default RegistrationChart;
