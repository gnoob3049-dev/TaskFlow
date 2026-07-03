"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { TaskRow } from "@/components/tasks/TaskRow";
import type { Task } from "@/lib/types";

interface SortableTaskListProps {
  tasks: Task[];
  allTasks: Task[];
  onReorder: (orderedIds: string[]) => void;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onDuplicate: (task: Task) => void;
  onArchive: (id: string) => void;
  onOpenDetail: (task: Task) => void;
  onTagClick: (tag: string) => void;
  activeTag: string | null;
  selectMode: boolean;
  selectedIds: Set<string>;
  onSelectToggle: (id: string) => void;
  onTimerToggle: (task: Task) => void;
}

export function SortableTaskList({
  tasks,
  allTasks,
  onReorder,
  onToggle,
  onEdit,
  onDelete,
  onDuplicate,
  onArchive,
  onOpenDetail,
  onTagClick,
  activeTag,
  selectMode,
  selectedIds,
  onSelectToggle,
  onTimerToggle,
}: SortableTaskListProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const oldIndex = tasks.findIndex((t) => t.id === active.id);
    const newIndex = tasks.findIndex((t) => t.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newOrder = arrayMove(tasks, oldIndex, newIndex);
    onReorder(newOrder.map((t) => t.id));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(e) => setActiveId(String(e.active.id))}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-4">
          {tasks.map((task) => (
            <SortableTaskRow
              key={task.id}
              task={task}
              allTasks={allTasks}
              subtaskCount={allTasks.filter((t) => t.parentId === task.id).length}
              subtaskDone={allTasks.filter((t) => t.parentId === task.id && t.done).length}
              isDragging={activeId === task.id}
              onToggle={() => onToggle(task)}
              onEdit={() => onEdit(task)}
              onDelete={() => onDelete(task)}
              onDuplicate={() => onDuplicate(task)}
              onArchive={() => onArchive(task.id)}
              onOpenDetail={() => onOpenDetail(task)}
              onTagClick={onTagClick}
              activeTag={activeTag}
              selectMode={selectMode}
              selected={selectedIds.has(task.id)}
              onSelectToggle={() => onSelectToggle(task.id)}
              onTimerToggle={() => onTimerToggle(task)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function SortableTaskRow({
  task,
  isDragging,
  subtaskCount,
  subtaskDone,
  ...props
}: {
  task: Task;
  isDragging: boolean;
  subtaskCount: number;
  subtaskDone: number;
  allTasks: Task[];
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
  onOpenDetail: () => void;
  onTagClick: (tag: string) => void;
  activeTag: string | null;
  selectMode: boolean;
  selected: boolean;
  onSelectToggle: () => void;
  onTimerToggle: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <TaskRow
        task={task}
        isDragging={isDragging}
        subtaskCount={subtaskCount}
        subtaskDone={subtaskDone}
        dragHandleProps={{
          ref: setActivatorNodeRef,
          ...attributes,
          ...listeners,
        }}
        onToggle={props.onToggle}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        onDuplicate={props.onDuplicate}
        onArchive={props.onArchive}
        onOpenDetail={props.onOpenDetail}
        onTagClick={props.onTagClick}
        activeTag={props.activeTag}
        selectMode={props.selectMode}
        selected={props.selected}
        onSelectToggle={props.onSelectToggle}
        onTimerToggle={props.onTimerToggle}
        allTasks={props.allTasks}
      />
    </div>
  );
}
