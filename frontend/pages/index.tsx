import React, { useState, useEffect, useCallback } from 'react';
import Layout from '@/components/Layout';
import ProjectList from '@/components/ProjectList';
import TaskList from '@/components/TaskList';
import TaskCreator from '@/components/TaskCreator';
import SmartIntakeModal from '@/components/SmartIntakeModal';
import { fetchProjects, fetchTasks, Project, Task } from '@/lib/api';
import { TaskStatus, Priority } from '@/types/app';

// Define the types used across the application
declare module '@/types/app' {
    export enum Priority {
        low = "low",
        medium = "medium",
        high = "high"
    }

    export enum TaskStatus {
        todo = "todo",
        in_progress = "in_progress",
        done = "done"
    }
}

const HomePage: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
    const [statusFilter, setStatusFilter] = useState<TaskStatus | null>(null);

    const [isProjectsLoading, setIsProjectsLoading] = useState(false);
    const [isTasksLoading, setIsTasksLoading] = useState(false);
    const [tasksError, setTasksError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [prefilledTitle, setPrefilledTitle] = useState<string>('');
    const [prefilledPriority, setPrefilledPriority] = useState<Priority>(Priority.low);

    const loadProjects = useCallback(async () => {
        setIsProjectsLoading(true);
        try {
            const fetchedProjects = await fetchProjects();
            setProjects(fetchedProjects);
            if (fetchedProjects.length > 0 && selectedProjectId === null) {
                setSelectedProjectId(fetchedProjects[0].id);
            }
        } catch (e) {
            console.error('Project fetch error:', e);
        } finally {
            setIsProjectsLoading(false);
        }
    }, [selectedProjectId]);

    const loadTasks = useCallback(async () => {
        if (selectedProjectId === null) {
            setTasks([]);
            return;
        }

        setIsTasksLoading(true);
        setTasksError(null);
        try {
            const fetchedTasks = await fetchTasks(selectedProjectId, statusFilter || undefined);
            setTasks(fetchedTasks);
        } catch (e) {
            setTasksError('Failed to load tasks for this project.');
        } finally {
            setIsTasksLoading(false);
        }
    }, [selectedProjectId, statusFilter]);

    useEffect(() => {
        loadProjects();
    }, [loadProjects]);

    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    const handleProjectSelect = (projectId: number) => {
        setSelectedProjectId(projectId);
        setStatusFilter(null);
    };

    const handleTaskUpdated = () => {
        loadTasks();
    };

    const handleSmartIntakeSuccess = (title: string, priority: Priority) => {
        setPrefilledTitle(title);
        setPrefilledPriority(priority);
    };

    const handleClearPrefill = () => {
        setPrefilledTitle('');
        setPrefilledPriority(Priority.low);
    };

    const projectSelected = selectedProjectId !== null;

    return (
        <Layout>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="col-span-1">
                    <ProjectList
                        projects={projects}
                        selectedProjectId={selectedProjectId}
                        onSelectProject={handleProjectSelect}
                        isLoading={isProjectsLoading}
                    />
                </div>

                <div className="col-span-3 space-y-6">
                    {projectSelected ? (
                        <>
                            <div className="flex space-x-4">
                                <div className="flex-1">
                                    <TaskCreator
                                        projectId={selectedProjectId}
                                        onTaskCreated={handleTaskUpdated}
                                        prefilledTitle={prefilledTitle}
                                        prefilledPriority={prefilledPriority}
                                        onClearPrefill={handleClearPrefill}
                                    />
                                </div>
                                <div className="w-1/4">
                                    <button
                                        onClick={() => setIsModalOpen(true)}
                                        className="w-full h-full py-2 px-4 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition shadow-lg"
                                    >
                                        🤖 Smart Intake
                                    </button>
                                </div>
                            </div>

                            <TaskList
                                tasks={tasks}
                                statusFilter={statusFilter}
                                onStatusFilterChange={setStatusFilter}
                                onTaskUpdated={handleTaskUpdated}
                                isLoading={isTasksLoading}
                                error={tasksError}
                            />
                        </>
                    ) : (
                        <div className="p-10 bg-white shadow-lg rounded-lg text-center text-gray-500">
                            Select a project to view and manage tasks.
                        </div>
                    )}
                </div>
            </div>

            <SmartIntakeModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onIntakeSuccess={handleSmartIntakeSuccess}
            />
        </Layout>
    );
};

export default HomePage;