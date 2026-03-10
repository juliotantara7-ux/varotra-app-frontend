import { BarChart } from "@mui/x-charts/BarChart";
import type { CaProduitItem } from "../features/states/statsApi";


interface Props {
  data: CaProduitItem[];
}

export default function CAProductChart({ data }: Props) {

  const names: string[] = data.map((p) => p.productName);
  const values: number[] = data.map((p) => p.ca);

  return (
    <div>
      <h3>CA par produit</h3>

      <BarChart
        xAxis={[{ scaleType: "band", data: names }]}
        series={[{ data: values }]}
        width={900}
        height={400}
      />
    </div>
  );
}