"use client";

import {
  Calendar,
  CheckCircle2,
  Clock,
  LayoutGrid,
  LayoutList,
  ListChecks,
  Moon,
  MoreHorizontal,
  PackageOpen,
  Plus,
  Search,
  Sun,
  Trash2,
  Zap
} from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils'; // Assuming you have cn from shadcn setup

// --- Type Definitions ---

type Priority = 'low' | 'medium' | 'high';
type ViewMode = 'grid' | 'list';
type ActiveTab = 'all' | 'active' | 'completed';

interface Subtask {
  id: number;
  title: string;
  completed: boolean;
}

interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  category: string;
  dueDate: string; // ISO string format YYYY-MM-DD
  subtasks: Subtask[];
}

// --- Initial Data ---

const initialTasks: Task[] = [
  { id: 1, title: 'Complete project proposal', description: 'Write and submit Q4 proposal', completed: false, priority: 'high', category: 'Work', dueDate: '2025-11-20', subtasks: [{ id: 1, title: 'Research competitors', completed: true }, { id: 2, title: 'Draft document', completed: false }] },
  { id: 2, title: 'Buy groceries', description: 'Get essentials for the week', completed: false, priority: 'medium', category: 'Personal', dueDate: '2025-11-15', subtasks: [] },
  { id: 3, title: 'Review code PR', description: 'Check authentication feature', completed: true, priority: 'high', category: 'Work', dueDate: '2025-11-14', subtasks: [] },
  { id: 4, title: 'Morning jog', description: '3-mile run', completed: true, priority: 'low', category: 'Health', dueDate: '2025-11-15', subtasks: [] },
  { id: 5, title: 'Learn TypeScript generics', description: 'Read docs and build a small demo', completed: false, priority: 'medium', category: 'Learning', dueDate: '2025-11-18', subtasks: [{id: 3, title: 'Read handbook', completed: false}, {id: 4, title: 'Practice exercises', completed: false}] },
];

const initialCategories = ['Work', 'Personal', 'Shopping', 'Health', 'Learning'];

type NewTask = Omit<Task, 'id' | 'completed'>;
const defaultNewTask: NewTask = {
  title: '',
  description: '',
  priority: 'medium',
  category: 'Personal',
  dueDate: '',
  subtasks: [],
};

// --- Helper Functions ---

const isOverdue = (dueDate: string): boolean => {
  if (!dueDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to start of today
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0); // Set to start of due date
  return due < today;
};

const getPriorityBadgeVariant = (priority: Priority): "destructive" | "default" | "secondary" => {
  switch (priority) {
    case 'high': return 'destructive';
    case 'medium': return 'default';
    case 'low': return 'secondary';
  }
};

const getTodayDateString = () => new Date().toISOString().split('T')[0];

// --- TaskCard Component (Memoized) ---

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: number) => void;
  onDeleteTask: (id: number) => void;
  onToggleSubtask: (taskId: number, subtaskId: number) => void;
  onAddSubtask: (taskId: number, title: string) => void;
  onDeleteSubtask: (taskId: number, subtaskId: number) => void;
}

const TaskCard = React.memo(({ 
  task, 
  onToggleComplete, 
  onDeleteTask, 
  onToggleSubtask, 
  onAddSubtask,
  onDeleteSubtask
}: TaskCardProps) => {
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  const subtaskProgress = useMemo(() => {
    if (task.subtasks.length === 0) return 0;
    const completedSubtasks = task.subtasks.filter(st => st.completed).length;
    return Math.round((completedSubtasks / task.subtasks.length) * 100);
  }, [task.subtasks]);

  const handleAddSubtask = () => {
    if (newSubtaskText.trim()) {
      onAddSubtask(task.id, newSubtaskText.trim());
      setNewSubtaskText('');
    }
  };

  return (
    <Card className={cn(
      "transition-all duration-200 ease-in-out hover:shadow-xl hover:-translate-y-1",
      task.completed && "opacity-60 saturate-50"
    )}>
      <CardContent className="p-5">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Checkbox
              id={`task-${task.id}`}
              checked={task.completed}
              onCheckedChange={() => onToggleComplete(task.id)}
              className="mt-0.5"
            />
            <div className="flex-1 min-w-0 space-y-1">
              <h3 className={cn(
                "font-semibold text-base leading-tight",
                task.completed && "line-through text-muted-foreground"
              )}>
                {task.title}
              </h3>
              {task.description && (
                <p className="text-sm text-muted-foreground truncate">
                  {task.description}
                </p>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onToggleComplete(task.id)}>
                  {task.completed ? 'Mark as Active' : 'Mark as Completed'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowSubtasks(!showSubtasks)}>
                  {showSubtasks ? 'Hide' : 'Manage'} Subtasks
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={() => onDeleteTask(task.id)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Task
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant={getPriorityBadgeVariant(task.priority)}>
              {task.priority}
            </Badge>
            <Badge variant="outline">{task.category}</Badge>
            {task.dueDate && (
              <Badge variant={isOverdue(task.dueDate) && !task.completed ? 'destructive' : 'outline'}>
                <Calendar className="h-3 w-3 mr-1" />
                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Badge>
            )}
            {task.subtasks.length > 0 && (
              <Badge variant="secondary">
                <ListChecks className="h-3 w-3 mr-1" />
                {task.subtasks.filter(st => st.completed).length}/{task.subtasks.length}
              </Badge>
            )}
          </div>

          {task.subtasks.length > 0 && (
            <div className="space-y-2">
              <Progress value={subtaskProgress} className="h-2" />
            </div>
          )}

          {showSubtasks && (
            <div className="space-y-3 pt-3 border-t">
              <Label className="text-sm font-medium">Subtasks</Label>
              {task.subtasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-2">No subtasks yet</p>
              ) : (
                <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                  {task.subtasks.map(subtask => (
                    <div key={subtask.id} className="flex items-center gap-2 p-2 rounded-md hover:bg-accent">
                      <Checkbox
                        id={`subtask-${task.id}-${subtask.id}`}
                        checked={subtask.completed}
                        onCheckedChange={() => onToggleSubtask(task.id, subtask.id)}
                      />
                      <label 
                        htmlFor={`subtask-${task.id}-${subtask.id}`}
                        className={cn(
                          "text-sm flex-1 cursor-pointer",
                          subtask.completed && "line-through text-muted-foreground"
                        )}
                      >
                        {subtask.title}
                      </label>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => onDeleteSubtask(task.id, subtask.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <Input
                  value={newSubtaskText}
                  onChange={(e) => setNewSubtaskText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSubtask()}
                  placeholder="Add a subtask..."
                  className="text-sm h-9"
                />
                <Button size="sm" onClick={handleAddSubtask}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
});
TaskCard.displayName = 'TaskCard';


// --- Main App Component ---

const TodoApp = () => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [categories] = useState(initialCategories);
  const [view, setView] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [showNewTaskDialog, setShowNewTaskDialog] = useState(false);
  const [newTask, setNewTask] = useState<NewTask>(defaultNewTask);

  // Core Task Handlers (memoized) 

  const addTask = () => {
    if (!newTask.title.trim()) return;
    const task: Task = { 
      id: Date.now(), 
      ...newTask, 
      completed: false,
      dueDate: newTask.dueDate || getTodayDateString() 
    };
    setTasks([task, ...tasks]);
    setNewTask(defaultNewTask);
    setShowNewTaskDialog(false);
  };

  const toggleComplete = useCallback((id: number) => {
    setTasks(prevTasks =>
      prevTasks.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const deleteTask = useCallback((id: number) => {
    setTasks(prevTasks => prevTasks.filter(t => t.id !== id));
  }, []);

  const toggleSubtask = useCallback((taskId: number, subtaskId: number) => {
    setTasks(prevTasks =>
      prevTasks.map(t =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map(st =>
                st.id === subtaskId ? { ...st, completed: !st.completed } : st
              ),
            }
          : t
      )
    );
  }, []);

  const addSubtaskToTask = useCallback((taskId: number, title: string) => {
    setTasks(prevTasks =>
      prevTasks.map(t =>
        t.id === taskId
          ? {
              ...t,
              subtasks: [...t.subtasks, { id: Date.now(), title, completed: false }],
            }
          : t
      )
    );
  }, []);

  const deleteSubtask = useCallback((taskId: number, subtaskId: number) => {
    setTasks(prevTasks =>
      prevTasks.map(t =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.filter(st => st.id !== subtaskId) }
          : t
      )
    );
  }, []);

  //  Memoized Derived State

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            task.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTab = (activeTab === 'all') ||
                         (activeTab === 'active' && !task.completed) ||
                         (activeTab === 'completed' && task.completed);
      const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
      const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
      return matchesSearch && matchesTab && matchesCategory && matchesPriority;
    });
  }, [tasks, searchQuery, activeTab, filterCategory, filterPriority]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    const today = tasks.filter(
      t => !t.completed && t.dueDate === getTodayDateString()
    ).length;
    return { total, completed, active, today };
  }, [tasks]);



  // --- JSX ---

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <ListChecks className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Task Manager</h1>
                <p className="text-xs text-muted-foreground">Get things done, one task at a time.</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon">
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
              <Dialog open={showNewTaskDialog} onOpenChange={setShowNewTaskDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Task
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Create New Task</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={newTask.title}
                        onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                        placeholder="What needs to be done?"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description (Optional)</Label>
                      <Textarea
                        id="description"
                        value={newTask.description}
                        onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                        placeholder="Add more details..."
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="priority">Priority</Label>
                        <Select value={newTask.priority} onValueChange={(val: Priority) => setNewTask({ ...newTask, priority: val })}>
                          <SelectTrigger id="priority">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="category">Category</Label>
                        <Select value={newTask.category} onValueChange={(val) => setNewTask({ ...newTask, category: val })}>
                          <SelectTrigger id="category">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="due-date">Due Date</Label>
                        <Input
                          id="due-date"
                          type="date"
                          value={newTask.dueDate}
                          onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                          min={getTodayDateString()}
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowNewTaskDialog(false)}>Cancel</Button>
                    <Button onClick={addTask}>Create Task</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-7xl">
        
        {/* Stats Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <StatCard title="Total" value={stats.total} icon={LayoutGrid} color="blue" />
          <StatCard title="Done" value={stats.completed} icon={CheckCircle2} color="green" />
          <StatCard title="Active" value={stats.active} icon={Zap} color="orange" />
          <StatCard title="Today" value={stats.today} icon={Clock} color="purple" />
        </section>

        {/* Controls */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  className="pl-9"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterPriority} onValueChange={(val: Priority | 'all') => setFilterPriority(val)}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-1 border rounded-md p-1 bg-muted">
                <Button
                  variant={view === 'list' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setView('list')}
                  className="flex-1 sm:flex-none"
                >
                  <LayoutList className="h-4 w-4" />
                </Button>
                <Button
                  variant={view === 'grid' ? 'outline' : 'ghost'}
                  size="sm"
                  onClick={() => setView('grid')}
                  className="flex-1 sm:flex-none"
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as ActiveTab)} className="mb-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Tasks List/Grid */}
        {filteredTasks.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <PackageOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tasks found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery || filterCategory !== 'all' || filterPriority !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Create your first task to get started'}
              </p>
              {!showNewTaskDialog && !searchQuery && filterCategory === 'all' && filterPriority === 'all' && (
                <Button onClick={() => setShowNewTaskDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Task
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className={cn(
            view === 'grid' 
              ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-4' 
              : 'space-y-4'
          )}>
            {filteredTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={toggleComplete}
                onDeleteTask={deleteTask}
                onToggleSubtask={toggleSubtask}
                onAddSubtask={addSubtaskToTask}
                onDeleteSubtask={deleteSubtask}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

// --- StatCard Component ---

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'orange' | 'purple';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-600 dark:text-blue-400' },
    green: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-600 dark:text-green-400' },
    orange: { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-600 dark:text-orange-400' },
    purple: { bg: 'bg-purple-100 dark:bg-purple-900', text: 'text-purple-600 dark:text-purple-400' },
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            "h-10 w-10 rounded-lg flex items-center justify-center",
            colorClasses[color].bg
          )}>
            <Icon className={cn("h-5 w-5", colorClasses[color].text)} />
          </div>
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{title}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TodoApp;