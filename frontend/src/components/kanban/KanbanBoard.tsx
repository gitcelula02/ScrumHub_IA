import React, { useState, useEffect, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import { taskService } from '../../services/taskService';
import { aiService } from '../../services/aiService';
import { Plus, MoreVertical, GripVertical, Sparkles, Loader2, X, Check } from 'lucide-react';
import type { Task } from '../../types/index';
import { systemLog } from '../../utils/logger';

const COLUMNS = [
  { id: 'todo',        title: 'To Do',       color: 'text-slate-400' },
  { id: 'in-progress', title: 'In Progress',  color: 'text-blue-400' },
  { id: 'done',        title: 'Done',         color: 'text-green-400' },
] as const;

type ColId = typeof COLUMNS[number]['id'];

interface AddTaskFormProps {
  colId: ColId;
  projectId: string;
  onAdd: (task: Task) => void;
  onCancel: () => void;
}

function AddTaskForm({ colId, projectId, onAdd, onCancel }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      const task = await taskService.create({
        title: title.trim(),
        projectId,
        statusId: colId,
        priority: 'medium',
        type: 'task',
      });
      systemLog(`Task "${title.trim()}" created in ${colId}`, 'kanban', 'success');
      onAdd(task);
      onCancel();
    } catch (err) {
      console.error('Failed to create task:', err);
      systemLog(`Failed to create task "${title.trim()}"`, 'system', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-editor-bg border border-accent/30 rounded p-2 space-y-2">
      <input
        autoFocus
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Task title..."
        className="w-full bg-activity-bar/30 border border-border text-sm px-2 py-1.5 text-white rounded focus:border-accent outline-none"
        disabled={loading}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!title.trim() || loading}
          className="flex items-center gap-1 px-3 py-1 bg-accent text-white text-xs rounded hover:bg-accent/90 disabled:opacity-40"
        >
          {loading ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
          Add
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1 px-3 py-1 bg-activity-bar text-text-main/60 text-xs rounded hover:text-white"
        >
          <X size={12} />
          Cancel
        </button>
      </div>
    </form>
  );
}

export const KanbanBoard: React.FC<{ projectId: string }> = ({ projectId }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [addingTo, setAddingTo] = useState<ColId | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      const data = await taskService.getByProject(projectId);
      setTasks(data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    }
  }, [projectId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleAiSuggest = async () => {
    if (aiLoading) return;
    setAiLoading(true);
    try {
      const suggested = await aiService.suggestTasks(projectId, 'Generate 5 critical engineering tasks for this project.');
      for (const t of suggested) {
        await taskService.create({ ...t, projectId, statusId: 'todo' });
      }
      systemLog(`AI Neural Core generated ${suggested.length} critical engineering tasks.`, 'ai', 'success');
      await loadTasks();
    } catch (error) {
      console.error('AI suggestion failed:', error);
      systemLog(`AI Neural Core failed to generate tasks.`, 'ai', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleTaskAdded = (task: Task) => {
    setTasks(prev => [...prev, task]);
  };

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    // Optimistic update
    setTasks(prev =>
      prev.map(t =>
        t._id === draggableId
          ? { ...t, statusId: destination.droppableId as ColId }
          : t
      )
    );

    try {
      await taskService.updateStatus(draggableId, destination.droppableId, destination.index);
      systemLog(`Task moved to ${destination.droppableId}`, 'kanban', 'info');
    } catch {
      systemLog(`Failed to move task. Reverting.`, 'system', 'error');
      await loadTasks(); // rollback
    }
  };

  const priorityStyles = {
    high:   'bg-red-500/10 text-red-400 border border-red-500/20',
    medium: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
    low:    'bg-green-500/10 text-green-400 border border-green-500/20',
    urgent: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  } as const;

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex justify-end px-2">
        <button
          onClick={handleAiSuggest}
          disabled={aiLoading}
          className="vsc-button flex items-center gap-2 px-4 py-1.5 bg-accent/20 hover:bg-accent/40 border border-accent/30 text-white text-sm"
        >
          {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {aiLoading ? 'AI Generating...' : 'Suggest Tasks with AI'}
        </button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 h-full overflow-x-auto pb-4 custom-scrollbar">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter(t => t.statusId === col.id);
            return (
              <div key={col.id} className="flex flex-col min-w-[300px] max-w-[300px] bg-activity-bar/20 rounded-lg border border-border">
                {/* Column Header */}
                <div className="p-3 flex items-center justify-between border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold uppercase tracking-wider ${col.color}`}>{col.title}</span>
                    <span className="bg-border/60 px-1.5 py-0.5 rounded text-[10px] font-bold text-text-main/60">
                      {colTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => setAddingTo(addingTo === col.id ? null : col.id)}
                    className="text-text-main/30 hover:text-accent transition-colors"
                    title={`Add task to ${col.title}`}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={`flex-1 p-2 space-y-2 overflow-y-auto min-h-[150px] custom-scrollbar transition-colors ${
                        snapshot.isDraggingOver ? 'bg-accent/5' : ''
                      }`}
                    >
                      {/* Inline add form */}
                      {addingTo === col.id && (
                        <AddTaskForm
                          colId={col.id}
                          projectId={projectId}
                          onAdd={handleTaskAdded}
                          onCancel={() => setAddingTo(null)}
                        />
                      )}

                      {colTasks.map((task, index) => (
                        <Draggable key={task._id} draggableId={task._id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`bg-side-bar border rounded p-3 shadow-sm transition-all group ${
                                snapshot.isDragging
                                  ? 'border-accent shadow-lg shadow-accent/10 rotate-1'
                                  : 'border-border hover:border-accent/40'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2 flex-1 min-w-0">
                                  <div
                                    {...provided.dragHandleProps}
                                    className="text-text-main/20 group-hover:text-text-main/40 cursor-grab active:cursor-grabbing mt-0.5 shrink-0"
                                  >
                                    <GripVertical size={13} />
                                  </div>
                                  <h4 className="text-sm font-medium text-text-bright leading-snug">{task.title}</h4>
                                </div>
                                <MoreVertical size={13} className="text-text-main/20 cursor-pointer shrink-0 mt-0.5" />
                              </div>

                              {task.description && (
                                <p className="text-xs text-text-main/40 mt-1.5 line-clamp-2 pl-5">{task.description}</p>
                              )}

                              <div className="mt-2.5 pl-5 flex items-center gap-2">
                                <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-bold ${
                                  priorityStyles[task.priority as keyof typeof priorityStyles] ?? priorityStyles.medium
                                }`}>
                                  {task.priority}
                                </span>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}

                      {provided.placeholder}

                      {colTasks.length === 0 && addingTo !== col.id && (
                        <div className="flex items-center justify-center h-20 text-text-main/15 text-xs border border-dashed border-border/50 rounded">
                          Drop here
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
};
