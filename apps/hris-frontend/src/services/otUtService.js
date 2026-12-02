import api from "../api/axios";

export const getOtUtRecords = async () => {
  const res = await api.get("/api/ot-ut-records");
  return res.data.data;
};

export const approveOtUtRecord = async (id) => {
  const res = await api.put(
    `/api/ot-ut-records/${encodeURIComponent(id)}/approve`,
  );
  return res.data.data;
};
