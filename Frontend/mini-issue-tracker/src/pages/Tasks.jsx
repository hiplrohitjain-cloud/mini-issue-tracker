import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CalendarDays, Pencil, Plus, Search, Trash2, X } from "lucide-react";

import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from "../api/task.api";
import { getApiErrorMessage } from "../api/axios";

import KanbanBoard from "../components/tasks/KanbanBoard";
import TaskForm from "../components/tasks/TaskForm";
import Loader from "../components/common/Loader";
import {
  formatDateTime,
  getTasksFromResponse,
  SORT_OPTIONS,
} from "../utils/taskHelpers";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getTasks({
        search: search || undefined,
        status: status || undefined,
        priority: priority || undefined,
        page: 1,
        limit: 100,
        sortBy,
        order,
      });

      setTasks(getTasksFromResponse(response));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to load tasks"));
    } finally {
      setLoading(false);
    }
  }, [search, status, priority, sortBy, order]);

  useEffect(() => {
    const timer = setTimeout(fetchTasks, 300);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleSubmit = async (formData) => {
    try {
      setSaving(true);

      if (editingTask) {
        await updateTask(editingTask.id, formData);
        toast.success("Task updated successfully");
      } else {
        await createTask(formData);
        toast.success("Task created successfully");
      }

      setShowForm(false);
      setEditingTask(null);
      await fetchTasks();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to save task"));
    } finally {
      setSaving(false);
    }
  };

  const handleView = async (task) => {
    setViewingTask(task);

    try {
      setLoadingDetails(true);
      const response = await getTaskById(task.id);
      const freshTask = response.data?.data?.task ?? response.data?.data;
      if (freshTask) {
        setViewingTask(freshTask);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to load task details"));
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await deleteTask(id);
      toast.success("Task deleted successfully");
      if (viewingTask?.id === id) {
        setViewingTask(null);
      }
      await fetchTasks();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to delete task"));
    }
  };

  const handleMove = async ({ taskId, status: targetStatus, position }) => {
    const previousTasks = [...tasks];

    setTasks((currentTasks) => {
      const movedTask = currentTasks.find((task) => task.id === taskId);

      if (!movedTask) return currentTasks;

      const remaining = currentTasks.filter((task) => task.id !== taskId);

      const destinationTasks = remaining
        .filter((task) => task.status === targetStatus)
        .sort((a, b) => a.position - b.position);

      destinationTasks.splice(position - 1, 0, {
        ...movedTask,
        status: targetStatus,
      });

      const updatedDestination = destinationTasks.map((task, index) => ({
        ...task,
        position: index + 1,
      }));

      return [
        ...remaining.filter((task) => task.status !== targetStatus),
        ...updatedDestination,
      ];
    });

    try {
      await updateTask(taskId, { status: targetStatus, position });
      await fetchTasks();
    } catch (error) {
      setTasks(previousTasks);
      toast.error(getApiErrorMessage(error, "Unable to move task"));
    }
  };

  const hasFilters = Boolean(search || status || priority);

  if (loading && tasks.length === 0) {
    return <Loader />;
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>My Tasks</h1>
          <p>Organize and track your tasks using the Kanban board.</p>
        </div>

        <button
          onClick={() => {
            setEditingTask(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Create Task
        </button>
      </div>

      <div className="filters">
        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Search tasks..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="TODO">Todo</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>

        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              Sort: {option.label}
            </option>
          ))}
        </select>

        <select
          value={order}
          onChange={(event) => setOrder(event.target.value)}
        >
          <option value="desc">Newest / Desc</option>
          <option value="asc">Oldest / Asc</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            className="button-secondary"
            onClick={() => {
              setSearch("");
              setStatus("");
              setPriority("");
            }}
          >
            Clear
          </button>
        )}
      </div>

      <KanbanBoard
        tasks={tasks}
        onMove={handleMove}
        onView={handleView}
        onEdit={(task) => {
          setEditingTask(task);
          setShowForm(true);
        }}
        onDelete={handleDelete}
      />

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal">
            <TaskForm
              key={editingTask?.id || "new"}
              task={editingTask}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingTask(null);
              }}
              saving={saving}
            />
          </div>
        </div>
      )}

      {viewingTask && (
        <div className="modal-backdrop" onClick={() => setViewingTask(null)}>
          <div
            className="modal task-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="task-detail-header">
              <div className="task-badges">
                <span
                  className={`priority priority-${viewingTask.priority.toLowerCase()}`}
                >
                  {viewingTask.priority}
                </span>
                <span className="task-pos-badge">
                  {viewingTask.status.replace("_", " ")} • #{viewingTask.position}
                </span>
              </div>

              <button
                type="button"
                className="button-secondary inline-btn"
                onClick={() => setViewingTask(null)}
                aria-label="Close details"
              >
                <X size={16} />
              </button>
            </div>

            <h2>{viewingTask.title}</h2>
            <p className="task-detail-desc">
              {viewingTask.description || "No description provided."}
            </p>

            <div className="task-detail-meta">
              <div>
                <span>Due Date</span>
                <strong>
                  <CalendarDays size={14} />{" "}
                  {formatDateTime(viewingTask.dueDate)}
                </strong>
              </div>
              <div>
                <span>Created</span>
                <strong>{formatDateTime(viewingTask.createdAt)}</strong>
              </div>
              <div>
                <span>Last Updated</span>
                <strong>{formatDateTime(viewingTask.updatedAt)}</strong>
              </div>
            </div>

            {loadingDetails && <p className="detail-sync">Refreshing...</p>}

            <div className="form-actions">
              <button
                type="button"
                className="button-danger"
                onClick={() => handleDelete(viewingTask.id)}
              >
                <Trash2 size={15} />
                Delete
              </button>

              <button
                type="button"
                onClick={() => {
                  const taskToEdit = viewingTask;
                  setViewingTask(null);
                  setEditingTask(taskToEdit);
                  setShowForm(true);
                }}
              >
                <Pencil size={15} />
                Edit Task
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
