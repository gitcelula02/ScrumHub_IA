import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import type { Epic, Task, ProjectDetails } from '@/services/projectService';
import { 
  Send, 
  Plus, 
  Clock,
  CheckCircle2,
  Circle,
  Sparkles,
  Terminal,
  Cpu,
  Code,
  Box,
  Zap,
  MoreHorizontal,
  X
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { cn } from '@/utils/cn';
import { Modal } from '@/components/ui/Modal';
import { useSocket } from '@/hooks/useSocket';

export const ProjectBoardView = ({ projectId }: { projectId: string }) => {
  const queryClient = useQueryClient();
  const socket = useSocket(projectId);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', content: string}[]>([]);
  const [report, setReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', epicId: '', status: 'todo' });
  const [errorMessage, setErrorMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectService.getProjectDetails(projectId),
  });

  // Socket listener for real-time updates
  useEffect(() => {
    if (!socket) return;

    const handleTaskUpdate = (updatedTask: Task) => {
      queryClient.setQueryData(['project', projectId], (oldData: ProjectDetails | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          epics: oldData.epics.map((epic: Epic) => ({
            ...epic,
            tasks: epic.tasks.map((task: Task) => 
              task.id === updatedTask.id ? updatedTask : task
            )
          }))
        };
      });
    };

    const handleTaskCreate = (newTask: Task) => {
      queryClient.setQueryData(['project', projectId], (oldData: ProjectDetails | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          epics: oldData.epics.map((epic: Epic) => {
            if (epic.id === newTask.epicId) {
              return { ...epic, tasks: [...epic.tasks, newTask] };
            }
            return epic;
          })
        };
      });
    };

    socket.on('task-updated', handleTaskUpdate);
    socket.on('task-created', handleTaskCreate);

    return () => {
      socket.off('task-updated', handleTaskUpdate);
      socket.off('task-created', handleTaskCreate);
    };
  }, [socket, projectId, queryClient]);

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string, status: string }) => 
      projectService.updateTaskStatus(taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    },
    onError: (err: { response?: { data?: { error?: string } }, message: string }) => {
      setErrorMessage('ERR_UPDATE_FAILED: ' + (err.response?.data?.error || err.message));
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: typeof newTask) => projectService.createTask(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setIsTaskModalOpen(false);
      setNewTask({ title: '', description: '', epicId: '', status: 'todo' });
    },
    onError: (err: { response?: { data?: { error?: string } }, message: string }) => {
      setErrorMessage('ERR_CREATE_FAILED: ' + (err.response?.data?.error || err.message));
    },
  });

  const chatMutation = useMutation({
    mutationFn: (msg: string) => projectService.chatWithProject(projectId, msg),
    onSuccess: (response) => {
      setChatHistory(prev => [...prev, { role: 'ai', content: response }]);
    },
    onError: () => {
      setChatHistory(prev => [...prev, { role: 'ai', content: 'ERR_AI_DISCONNECT: Connection to Copilot lost.' }]);
    },
  });

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    updateTaskMutation.mutate({ taskId: draggableId, status: destination.droppableId });
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    const msg = chatMessage;
    setChatHistory(prev => [...prev, { role: 'user', content: msg }]);
    setChatMessage('');
    chatMutation.mutate(msg);
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    try {
      const response = await projectService.getProjectReport(projectId);
      setReport(response.report);
    } catch (err) {
      console.error(err);
      setErrorMessage('ERR_REPORT_GEN: Failed to generate project analysis.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [chatHistory]);

  if (isLoading) return <div className="p-10 text-vscode-text opacity-50 font-mono text-xs animate-pulse">BOOTING PROJECT_ENV_{projectId.substring(0,6)}...</div>;
  if (!project) return <div className="p-10 text-vscode-text opacity-50 font-mono text-xs">ERR_NOT_FOUND: Project volume not mounted.</div>;

  const statuses = [
    { id: 'todo', label: 'BACKLOG', icon: Circle, color: 'text-vscode-text/40' },
    { id: 'in-progress', label: 'IN_DEVELOPMENT', icon: Zap, color: 'text-vscode-blue' },
    { id: 'done', label: 'PRODUCTION_READY', icon: CheckCircle2, color: 'text-accent-green' },
  ];

  const allTasks = project.epics?.flatMap((epic: Epic) => 
    epic.tasks.map((task: Task) => ({ ...task, epicName: epic.name }))
  ) || [];

  return (
    <div className="flex h-full overflow-hidden animate-fade-in font-mono">
      <div className="flex-1 flex flex-col min-w-0 border-r border-white/5 relative bg-vscode-bg">

        {errorMessage && (
          <div className="absolute top-0 left-0 right-0 z-50 bg-accent-red text-white p-3 flex items-center gap-2 text-[10px] font-bold tracking-widest backdrop-blur-md animate-slide-up">
            <Terminal size={14} />
            <span className="flex-1 uppercase">{errorMessage}</span>
            <button onClick={() => setErrorMessage('')} className="opacity-70 hover:opacity-100 px-2 font-black">×</button>
          </div>
        )}

        <header className="h-12 px-6 border-b border-white/5 flex justify-between items-center bg-vscode-activity-bar/50 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Box size={14} className="text-vscode-blue" />
              <h2 className="text-[11px] font-black text-white/80 tracking-tighter uppercase">{project.name}</h2>
            </div>
            <div className="h-4 w-px bg-white/10 mx-2" />
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-[9px] font-bold text-accent-green tracking-widest uppercase">
                <div className="w-1 h-1 bg-accent-green rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                STATUS: ACTIVE
              </span>
              <span className="text-[9px] text-vscode-text/40 font-bold flex items-center gap-1 uppercase tracking-wider">
                <Code size={10} /> REPO: v{project.id.substring(0,5)}
              </span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={handleGenerateReport}
              disabled={isGeneratingReport}
              className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[9px] font-bold text-vscode-text hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles size={12} className={isGeneratingReport ? 'animate-spin' : ''} />
              {isGeneratingReport ? 'ANALYZING...' : 'AI_REPORT'}
            </button>
            <button 
              onClick={() => setIsTaskModalOpen(true)}
              className="px-3 py-1 bg-vscode-blue hover:bg-vscode-blue/90 text-white border border-vscode-blue/20 rounded text-[9px] font-bold transition-all flex items-center gap-2 active:scale-95 shadow-lg shadow-vscode-blue/20"
            >
              <Plus size={12} />
              NEW_TASK
            </button>
          </div>
        </header>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex-1 overflow-x-auto p-6 flex gap-6 items-start bg-grid-pattern opacity-[0.98]">
            {statuses.map(status => (
              <div key={status.id} className="w-[320px] flex-shrink-0 flex flex-col max-h-full">
                <div className="flex items-center justify-between mb-4 px-2 group">
                  <div className="flex items-center gap-2">
                    <status.icon size={14} className={status.color} />
                    <span className="font-black text-[10px] tracking-widest text-vscode-text opacity-60 uppercase">{status.label}</span>
                    <span className="text-[9px] opacity-30 font-bold ml-2">[{allTasks.filter((t: Task) => t.status === status.id).length}]</span>
                  </div>
                </div>

                <Droppable droppableId={status.id}>
                  {(provided) => (
                    <div 
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="flex-1 overflow-y-auto space-y-2 pr-2 min-h-[200px] custom-scrollbar pb-10"
                    >
                      {allTasks.filter((t: Task) => t.status === status.id).map((task: Task & { epicName?: string }, index: number) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={cn(
                                "group bg-vscode-sidebar/40 border border-white/5 p-3 rounded hover:border-vscode-blue/30 transition-all cursor-pointer relative overflow-hidden",
                                snapshot.isDragging ? "rotate-1 scale-102 z-50 shadow-2xl bg-vscode-active/40 border-vscode-blue" : "hover:bg-vscode-hover/40"
                              )}
                            >
                              <div className="absolute top-0 left-0 w-0.5 h-full bg-vscode-blue opacity-0 group-hover:opacity-100 transition-opacity" />
                              
                              <div className="flex justify-between items-start mb-1">
                                <span className="text-[8px] font-black tracking-widest text-vscode-blue/60 uppercase">
                                  {task.epicName || 'ROOT'} / {task.id.substring(0, 4)}
                                </span>
                                <MoreHorizontal size={12} className="opacity-0 group-hover:opacity-40" />
                              </div>
                              
                              <h4 className="text-[11px] font-bold text-vscode-text-bright mb-1 leading-tight tracking-tight">
                                {task.title}
                              </h4>
                              
                              <p className="text-[10px] text-vscode-text/40 line-clamp-2 leading-relaxed font-medium mb-3">
                                {task.description}
                              </p>

                              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                                <div className="flex items-center gap-1.5 opacity-20 group-hover:opacity-100 transition-opacity">
                                  <div className="w-4 h-4 rounded bg-vscode-blue/20 flex items-center justify-center text-[7px] font-black">JD</div>
                                  <span className="text-[8px] font-bold uppercase">Assignee</span>
                                </div>
                                <div className="flex items-center gap-1 text-[8px] font-black opacity-20 group-hover:opacity-60 transition-opacity">
                                  <Clock size={10} />
                                  <span>24H_AGO</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      </div>

      <div className="w-80 bg-vscode-sidebar/30 backdrop-blur-xl flex flex-col border-l border-white/5 relative overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-vscode-activity-bar/30">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-accent-purple" />
            <span className="font-black text-[10px] tracking-widest text-white/80 uppercase">AI_COPILOT_V2</span>
          </div>
          <div className="w-1.5 h-1.5 bg-accent-green rounded-full shadow-[0_0_8px_rgba(34,197,94,0.3)]" />
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar text-[11px]">
          <div className="bg-vscode-blue/5 border border-vscode-blue/10 p-3 rounded text-vscode-text/60 leading-relaxed">
            <span className="text-vscode-blue font-black block mb-1 uppercase tracking-tighter">System Message</span>
            Project scope scanned. Use <code className="text-white bg-white/10 px-1 rounded">/analyze</code> to see performance bottlenecks.
          </div>
          
          {chatHistory.map((msg, i) => (
            <div key={i} className={cn(
              "p-3 rounded text-[11px] leading-relaxed transition-all animate-slide-up",
              msg.role === 'user' 
                ? "bg-vscode-blue/10 border border-vscode-blue/20 text-white ml-6" 
                : "bg-white/5 border border-white/5 text-vscode-text/80 mr-6"
            )}>
              <span className="block text-[8px] font-black opacity-40 mb-1 uppercase">
                {msg.role === 'user' ? 'Local_User' : 'AI_Engine'}
              </span>
              {msg.content}
            </div>
          ))}
          {chatMutation.isPending && (
            <div className="flex items-center gap-2 text-[10px] text-accent-purple font-bold tracking-widest animate-pulse ml-2">
              <Cpu size={12} className="animate-spin" /> RUNNING_INFERENCE...
            </div>
          )}
        </div>

        <form onSubmit={handleSendChat} className="p-4 border-t border-white/5 bg-vscode-activity-bar/20">
          <div className="relative">
            <input 
              type="text"
              placeholder="Ask Copilot..."
              className="w-full bg-vscode-bg border border-white/10 p-3 pr-10 rounded text-[11px] focus:border-vscode-blue/50 outline-none transition-all placeholder:text-vscode-text/20 font-mono"
              value={chatMessage}
              onChange={e => setChatMessage(e.target.value)}
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-vscode-text/40 hover:text-vscode-blue transition-colors">
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>

      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title="GENERATE_NEW_TASK.SYS"
      >
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            createTaskMutation.mutate(newTask);
          }} 
          className="space-y-4 font-mono p-2"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-[9px] font-black tracking-widest text-vscode-text/40 mb-1 uppercase">Task_Title</label>
              <input 
                required
                className="w-full bg-vscode-bg border border-white/10 p-3 rounded text-[12px] focus:border-vscode-blue/50 outline-none transition-all"
                value={newTask.title}
                onChange={e => setNewTask({...newTask, title: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[9px] font-black tracking-widest text-vscode-text/40 mb-1 uppercase">Description_Field</label>
              <textarea 
                className="w-full bg-vscode-bg border border-white/10 p-3 rounded text-[12px] focus:border-vscode-blue/50 outline-none transition-all min-h-[80px] resize-none"
                value={newTask.description}
                onChange={e => setNewTask({...newTask, description: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[9px] font-black tracking-widest text-vscode-text/40 mb-1 uppercase">Target_Epic</label>
              <select 
                className="w-full bg-vscode-bg border border-white/10 p-3 rounded text-[12px] focus:border-vscode-blue/50 outline-none transition-all appearance-none"
                value={newTask.epicId}
                onChange={e => setNewTask({...newTask, epicId: e.target.value})}
              >
                <option value="">NULL (Unassigned)</option>
                {project.epics?.map((epic: Epic) => (
                  <option key={epic.id} value={epic.id}>{epic.name.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsTaskModalOpen(false)} className="px-4 py-2 text-[10px] font-bold text-vscode-text/40 hover:text-white transition-colors">ABORT</button>
            <button 
              type="submit" 
              disabled={createTaskMutation.isPending}
              className="px-6 py-2 bg-vscode-blue text-white rounded text-[10px] font-black shadow-lg shadow-vscode-blue/20 active:scale-95 transition-all"
            >
              {createTaskMutation.isPending ? 'PROCESSING...' : 'COMMIT_TASK'}
            </button>
          </div>
        </form>
      </Modal>

      {report && (
        <div className="fixed inset-0 bg-vscode-bg/95 backdrop-blur-xl z-[100] flex items-center justify-center p-8 animate-fade-in font-mono">
          <div className="max-w-4xl w-full bg-vscode-sidebar border border-white/10 rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-slide-up">
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-vscode-activity-bar/50">
              <div className="flex items-center gap-3">
                <Sparkles size={18} className="text-vscode-blue" />
                <h3 className="text-[11px] font-black text-white tracking-widest uppercase">AI_STRATEGIC_DUMP_v1.0</h3>
              </div>
              <button onClick={() => setReport(null)} className="opacity-40 hover:opacity-100 transition-all">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-10 text-[12px] leading-relaxed text-vscode-text-bright whitespace-pre-wrap selection:bg-vscode-blue/30 custom-scrollbar">
              {report}
            </div>
            <div className="p-4 bg-vscode-activity-bar/50 border-t border-white/5 flex justify-end">
              <button onClick={() => setReport(null)} className="px-6 py-2 bg-vscode-blue text-white rounded text-[10px] font-black">EXIT_REPORT</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
