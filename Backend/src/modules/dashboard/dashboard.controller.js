
import { getDashboardStats } from "./dashboard.service.js";

export const getStats = async (req, res) => {
  try {
    const stats = await getDashboardStats(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      data: { stats }
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics"
    });
  }
};
    