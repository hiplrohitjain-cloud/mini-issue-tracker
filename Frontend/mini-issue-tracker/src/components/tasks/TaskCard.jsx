import { Draggable } from "@hello-pangea/dnd";
import { CalendarDays, Eye, Pencil, Trash2 } from "lucide-react";
import { formatDate, isTaskOverdue } from "../../utils/taskHelpers";

export default function TaskCard({ task, index, onView, onEdit, onDelete }) {
  const overdue = isTaskOverdue(task);

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          className={`task-card ${snapshot.isDragging ? "dragging" : ""}`}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
        >
          <div className="task-card-top">
            <div className="task-badges">
              <span className={`priority priority-${task.priority.toLowerCase()}`}>
                {task.priority}
              </span>
              {task.position != null && (
                <span className="task-pos-badge">#{task.position}</span>
              )}
              {overdue && <span className="task-overdue">Overdue</span>}
            </div>

            <div className="task-actions">
              <button
                type="button"
                title="View task details"
                onClick={(event) => {
                  event.stopPropagation();
                  onView(task);
                }}
              >
                <Eye size={15} />
              </button>

              <button
                type="button"
                title="Edit task"
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit(task);
                }}
              >
                <Pencil size={15} />
              </button>

              <button
                type="button"
                title="Delete task"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(task.id);
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>

          <h4>{task.title}</h4>
          <p className="task-description">
            {task.description || "No description provided"}
          </p>

          <div className={`task-due-date ${overdue ? "overdue-text" : ""}`}>
            <CalendarDays size={15} />
            <span>{formatDate(task.dueDate)}</span>
          </div>
        </div>
      )}
    </Draggable>
  );
}
