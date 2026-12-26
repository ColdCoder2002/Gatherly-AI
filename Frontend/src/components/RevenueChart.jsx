import SalesChart from "./SalesChart";
import { formatMoney } from "../utils/format";

function RevenueChart({ data }) {
  return <SalesChart title="Revenue per day" data={data} dataKey="revenue" formatValue={formatMoney} />;
}

export default RevenueChart;
