import React, { useState } from 'react';
import { createTask } from '@/lib/api';
import { Priority } from '@/types/app';

interface TaskCreatorProps {
    projectId: number;
    onTaskCreated: () => void;
    prefilledTitle: string;
    prefilledPriority: Priority;
    onClearPrefill: () => void;
}

const TaskCreator: React.FC<TaskCreatorProps> = ({ 
    projectId, 
    onTaskCreated, 
    prefilledTitle, 
    prefilledPriority, 
    onClearPrefill 
}) => {
    const [title, setTitle] = useState(prefilledTitle);
    const [priority, setPriority] = useState<Priority>(prefilledPriority);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Sync state when prefilled props change
    React.useEffect(() => {
        setTitle(prefilledTitle);
        setPriority(prefilledPriority);
    }, [prefilledTitle, prefilledPriority]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            await createTask(projectId, { title, priority });

            setTitle('');
            setPriority("low");   // <-- fixed: no Priority.low usage
            onClearPrefill();
            onTaskCreated(); 
        } catch (err) {
            setError('Failed to create task.');
        } finally {
            setIsLoading(false);
        }
    };
    
    // Determine if the form is prefilled
    const isPrefilled = prefilledTitle !== '' || prefilledPriority !== "low"; // <-- fixed

    return (
        <div className="bg-white p-4 shadow-lg rounded-lg">
            <h3 className="text-lg font-semibold mb-3">✏️ Create New Task</h3>
            
            {isPrefilled && (
                <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-800 p-3 mb-3 text-sm flex justify-between items-center">
                    <p>✨ Prefilled by Smart Intake. Review before creating.</p>
                    <button 
                        onClick={onClearPrefill} 
                        className="text-blue-600 hover:text-blue-800 font-medium ml-4"
                        disabled={isLoading}
                    >
                        Clear
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
                <input
                    type="text"
                    placeholder="Task Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    required
                    disabled={isLoading}
                />
                
                <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    disabled={isLoading}
                >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                </select>
                
                {error && <p className="text-red-500 text-sm">{error}</p>}

                <button
                    type="submit"
                    className="w-full py-2 px-4 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition disabled:bg-gray-400"
                    disabled={isLoading || title.trim().length === 0}
                >
                    {isLoading ? 'Creating...' : 'Create Task'}
                </button>
            </form>
        </div>
    );
};

export default TaskCreator;
