// src/services/activityFeedService.js
import api from "../api/axios";

// Everything created in the last `days` days: { days, total, items: [...] }
export const getActivityFeed = (days = 7) =>
  api.get("/api/activity-feed", { params: { days } }).then((r) => r.data);
