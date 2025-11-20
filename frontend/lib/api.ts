import { Priority, TaskStatus } from '@/types/app';

// Base URL for the API proxy in Next.js
const API_BASE_URL = '/api'; 

export interface Project {
    id: number;
    name: string;
    created_at: string;
}

export interface Task {
    id: number;
    project_id: number;
    title: string;
    priority: Priority;
    status: TaskStatus;
    created_at: string;
}

export interface SmartIntakeResponse {
    title: string;
    priority: Priority;
}

// --- Project API Calls ---

export async function fetchProjects(): Promise<Project[]> {
    const res = await fetch(`${API_BASE_URL}/projects`);
    if (!res.ok) {
        throw new Error('Failed to fetch projects');
    }
    return res.json();
}

// --- Task API Calls ---

export async function fetchTasks(projectId: number, statusFilter?: TaskStatus): Promise<Task[]> {
    let url = `${API_BASE_URL}/projects/${projectId}/tasks`;
    if (statusFilter) {
        url += `?status=${statusFilter}`;
    }
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error('Failed to fetch tasks');
    }
    return res.json();
}

export async function createTask(projectId: number, taskData: { title: string, priority: Priority }): Promise<Task> {
    const res = await fetch(`${API_BASE_URL}/projects/${projectId}/tasks`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
    });
    if (!res.ok) {
        throw new Error('Failed to create task');
    }
    return res.json();
}

export async function updateTaskStatus(taskId: number, newStatus: TaskStatus): Promise<Task> {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
    });
    if (!res.ok) {
        throw new Error('Failed to update task');
    }
    return res.json();
}

// --- AI Intake API Call ---

export async function smartIntake(text: string): Promise<SmartIntakeResponse> {
    const res = await fetch(`${API_BASE_URL}/ai/intake`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
    });
    if (!res.ok) {
        throw new Error('Smart Intake failed');
    }
    return res.json();
}