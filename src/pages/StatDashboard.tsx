import { useEffect } from "react";


import "../styles/StatDashboard.css";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import { fetchStatsCA } from "../features/states/statsSlice";
import CAOverview from "../componantes/CAOverview";
import CAMonthChart from "../componantes/CAMonthChart";
import CAYearChart from "../componantes/CAYearChart";
import CAProductChart from "../componantes/CAProductChart";

export default function StatDashboard() {
 const dispatch = useDispatch<AppDispatch>();

  const { data, loading } = useSelector((state: RootState) => state.stats);

  useEffect(() => {
    dispatch(fetchStatsCA());
  }, [dispatch]);

  if (loading || !data) {
    return <p>Chargement...</p>;
  }

  return (
    <div className="dashboard">

      <CAOverview caGlobal={data.caGlobal} />

      <div className="dashboard-charts">
        <CAMonthChart data={data.caMensuel} />
        <CAYearChart data={data.caAnnuel} />
      </div>

      <CAProductChart data={data.caParProduit} />

    </div>
  );
}