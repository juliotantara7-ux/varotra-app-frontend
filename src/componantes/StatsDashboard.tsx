import { useEffect, useState } from "react";

import { Card, CardContent, Typography, Grid } from "@mui/material";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { getDailyRevenue, getMonthlyRevenue, getYearlyRevenue } from "../features/states/statsApi";

interface RevenueData {
  label: string;
  revenue: number;
}

const StatsDashboard = () => {
  const [data, setData] = useState<RevenueData[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const daily = await getDailyRevenue();
      const monthly = await getMonthlyRevenue();
      const yearly = await getYearlyRevenue();

      setData([
        { label: "Journalier", revenue: daily.revenue },
        { label: "Mensuel", revenue: monthly.revenue },
        { label: "Annuel", revenue: yearly.revenue },
      ]);
    };

    fetchData();
  }, []);

  return (
    <Grid container spacing={3} sx={{ mt: 4 }}>
      
        <Card sx={{ background: "linear-gradient(135deg, #1f1f2e, #2c3e50)", color: "#fff" }}>
          <CardContent>
            <Typography variant="h5" gutterBottom align="center" sx={{ color: "#f1c40f" }}>
              📊 Chiffre d’affaires
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data}>
                <XAxis dataKey="label" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip />
                <Bar dataKey="revenue" fill="#27ae60" barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      
    </Grid>
  );
};

export default StatsDashboard;
