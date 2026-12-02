import { useState } from "react";
import { toLocalDateInputValue } from "../../utils/taskHelpers";

const buildInitialForm = (task) => {
  if (!task) {
    return {
      title: "",
      description: "",
      status: "TODO",
      priority: "MEDIUM",
      dueDate: "",
      position: "",
    };
  }

  return {
    title: task.title || "",
    description: task.description || "",
    status: task.status || "TODO",
    priority: task.priority || "MEDIUM",
    dueDate: toLocalDateInputValue(task.dueDate),
    position: task.position ? String(task.position) : "",
  };
};

export default function TaskForm({
  task,
  onSubmit,
  onCancel,
  saving,
}) {
  const [form, setForm] = useState(() => buildInitialForm(task));
  const [minDate] = useState(() =>
    task?.createdAt
      ? toLocalDateInputValue(task.createdAt)
      : toLocalDateInputValue(new Date())
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() ? form.description.trim() : null,
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate
        ? new Date(`${form.dueDate}T23:59:59`).toISOString()
        : null,
    };

    if (form.position !== "") {
      payload.position = Number(form.position);
    }

    onSubmit(payload);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <h2>{task ? "Edit Task" : "Create New Task"}</h2>

      <label>Title</label>
      <input
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="Enter task title"
        maxLength={200}
        required
      />

      <label>Description</label>
      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        placeholder="Describe your task"
        maxLength={5000}
        rows={4}
      />

      <div className="form-row">
        <div>
          <label>Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="TODO">Todo</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        <div>
          <label>Priority</label>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div>
          <label>Due Date</label>
          <input
            type="date"
            name="dueDate"
            min={minDate}
            value={form.dueDate}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Position (Optional, 1+)</label>
          <input
            type="number"
            name="position"
            min={1}
            step={1}
            value={form.position}
            onChange={handleChange}
            placeholder="Auto"
          />
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="button-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : task ? "Update Task" : "Create Task"}
        </button>
      </div>
    </form>
  );
}
