import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard";
import { STATUS_COLUMNS } from "../../utils/taskHelpers";

export default function KanbanBoard({
  tasks,
  onMove,
  onView,
  onEdit,
  onDelete,
}) {
  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    onMove({
      taskId: draggableId,
      status: destination.droppableId,
      // Backend positions are 1-based
      position: destination.index + 1,
      sourceStatus: source.droppableId,
    });
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="kanban-board">
        {STATUS_COLUMNS.map((column) => {
          const columnTasks = tasks
            .filter((task) => task.status === column.id)
            .sort((a, b) => a.position - b.position);

          return (
            <div className="kanban-column" key={column.id}>
              <div className="column-heading">
                <h3>{column.title}</h3>
                <span>{columnTasks.length}</span>
              </div>

              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    className={`column-content ${
                      snapshot.isDraggingOver ? "drag-over" : ""
                    }`}
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    {columnTasks.map((task, index) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        index={index}
                        onView={onView}
                        onEdit={onEdit}
                        onDelete={onDelete}
                      />
                    ))}

                    {provided.placeholder}

                    {columnTasks.length === 0 && (
                      <p className="empty-column">
                        Drop a task here
                      </p>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
