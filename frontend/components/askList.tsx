import React from 'react';
import { Task, updateTaskStatus } from '@/lib/api';
import { TaskStatus } from '@/types/app';

interface TaskListProps {
    tasks: Task[];
    statusFilter: TaskStatus | null;
    onStatusFilterChange: (status: TaskStatus | null) => void;
    onTaskUpdated: () => void;
    isLoading: boolean;
    error: string | null;
}

const getStatusColor = (status: TaskStatus) => {
    switch (status) {
        case TaskStatus.todo: return 'bg-yellow-100 text-yellow-800 border-yellow-500';
        case TaskStatus.in_progress: return 'bg-blue-100 text-blue-800 border-blue-500';
        case TaskStatus.done: return 'bg-green-100 text-green-800 border-green-500';
        default: return 'bg-gray-100 text-gray-800 border-gray-500';
    }
}

const getPriorityClass = (priority: string) => {
    switch (priority) {
        case 'high': return 'bg-red-500';
        case 'medium': return 'bg-yellow-500';
        default: return 'bg-green-500';
    }
}

const TaskList: React.FC<TaskListProps> = ({ 
    tasks, 
    statusFilter, 
    onStatusFilterChange, 
    onTaskUpdated,
    isLoading,
    error 
}) => {

    const handleStatusChange = async (taskId: number, newStatus: TaskStatus) => {
        try {
            await updateTaskStatus(taskId, newStatus);
            onTaskUpdated(); // Refresh the list
        } catch (e) {
            alert('Failed to update task status.');
        }
    };

    const filterButtons = [
        { label: 'All', status: null },
        { label: 'To Do', status: TaskStatus.todo },
        { label: 'In Progress', status: TaskStatus.in_progress },
        { label: 'Done', status: TaskStatus.done },
    ];

    return (
        <div className="bg-white shadow-lg rounded-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex justify-between items-center">
                📋 Tasks
            </h2>

            {/* Status Filter */}
            <div className="mb-4 flex space-x-2 border-b pb-4">
                {filterButtons.map(({ label, status }) => (
                    <button
                        key={label}
                        onClick={() => onStatusFilterChange(status)}
                        className={`px-3 py-1 text-sm font-medium rounded-full transition ${
                            statusFilter === status
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {isLoading && <p className="text-indigo-600">Loading tasks...</p>}
            {error && <p className="text-red-500">Error: {error}</p>}

            {!isLoading && tasks.length === 0 && (
                <p className="text-gray-500 italic">No tasks found for this project/filter.</p>
            )}

            {/* Task List */}
            <ul className="space-y-3">
                {tasks.map((task) => (
                    <li key={task.id} className="border p-4 rounded-lg bg-gray-50 flex justify-between items-center">
                        <div className="flex-1 min-w-0 pr-4">
                            <p className="text-lg font-medium text-gray-900 truncate">{task.title}</p>
                            <span 
                                className={`inline-block mt-1 px-2 py-0.5 text-xs font-semibold rounded-full text-white ${getPriorityClass(task.priority)}`}
                            >
                                {task.priority.toUpperCase()}
                            </span>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                            {/* Status Display/Dropdown */}
                            <select
                                value={task.status}
                                onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                                className={`p-2 border rounded-md text-sm font-medium focus:ring-indigo-500 focus:border-indigo-500 ${getStatusColor(task.status)}`}
                            >
                                <option value={TaskStatus.todo}>To Do</option>
                                <option value={TaskStatus.in_progress}>In Progress</option>
                                <option value={TaskStatus.done}>Done</option>
                            </select>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default TaskList;