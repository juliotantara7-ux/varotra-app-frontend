import { api } from "../interceptor/interceptor";

export const getDailyRevenue = async () => {
  const res = await api.get("/stats/daily");
  return res.data;
};

export const getMonthlyRevenue = async () => {
  const res = await api.get("/stats/monthly");
  return res.data;
};

export const getYearlyRevenue = async () => {
  const res = await api.get("/stats/yearly");
  return res.data;
};
