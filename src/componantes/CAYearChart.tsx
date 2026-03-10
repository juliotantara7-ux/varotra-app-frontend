import { LineChart } from "@mui/x-charts/LineChart";
import type { CaAnnuelItem } from "../features/states/statsApi";


interface Props {
  data: CaAnnuelItem[];
}

export default function CAYearChart({ data }: Props) {

  const years: number[] = data.map((y) => y.annee);
  const values: number[] = data.map((y) => y.ca);

  return (
    <div>
      <h3>Chiffre d'affaire annuel</h3>

      <LineChart
        xAxis={[{ data: years }]}
        series={[{ data: values }]}
        width={500}
        height={300}
      />
    </div>
  );
}