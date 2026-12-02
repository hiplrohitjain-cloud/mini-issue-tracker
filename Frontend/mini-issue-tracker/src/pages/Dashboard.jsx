import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Clock3,
  ListTodo,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

import { getDashboardStats } from "../api/dashboard.api";
import { getApiErrorMessage } from "../api/axios";
import Loader from "../components/common/Loader";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);

      const response = await getDashboardStats();
      const data = response.data?.data;

      setStats(data?.stats || data);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to load dashboard"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getDashboardStats()
      .then((response) => {
        if (!active) return;
        const data = response.data?.data;
        setStats(data?.stats || data);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(getApiErrorMessage(error, "Unable to load dashboard"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader />;

  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const cards = [
    {
      title: "Total Tasks",
      value: total,
      icon: ListTodo,
      className: "stat-blue",
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle2,
      className: "stat-green",
    },
    {
      title: "Pending",
      value: stats?.pending ?? 0,
      icon: Clock3,
      className: "stat-orange",
    },
    {
      title: "In Progress",
      value: stats?.inProgress ?? 0,
      icon: RefreshCw,
      className: "stat-purple",
    },
    {
      title: "Overdue",
      value: stats?.overdue ?? 0,
      icon: AlertTriangle,
      className: "stat-red",
    },
  ];

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here's an overview of your tasks.</p>
        </div>

        <div className="heading-actions">
          <button className="button-secondary" onClick={fetchStats}>
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link className="button-link inline-link" to="/tasks">
            View Board
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="stat-card" key={card.title}>
              <div className={`stat-icon ${card.className}`}>
                <Icon size={22} />
              </div>

              <div>
                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-progress">
        <div className="progress-header">
          <div>
            <h3>Completion Progress</h3>
            <p>
              {completed} of {total} tasks completed
            </p>
          </div>
          <strong>{completionRate}%</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>
    </section>
  );
}
