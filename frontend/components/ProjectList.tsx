import React from 'react';
import { Project } from '@/lib/api';

interface ProjectListProps {
    projects: Project[];
    selectedProjectId: number | null;
    onSelectProject: (projectId: number) => void;
    isLoading: boolean;
}

const ProjectList: React.FC<ProjectListProps> = ({ 
    projects, 
    selectedProjectId, 
    onSelectProject, 
    isLoading 
}) => {
    return (
        <div className="bg-white shadow-lg rounded-lg p-4 h-full">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">📂 Projects</h2>
            {isLoading && <p className="text-indigo-600">Loading projects...</p>}
            
            {!isLoading && projects.length === 0 && (
                <p className="text-gray-500 italic">No projects found. Try seeding the database!</p>
            )}

            <ul className="space-y-2">
                {projects.map((project) => (
                    <li key={project.id}>
                        <button
                            onClick={() => onSelectProject(project.id)}
                            className={`w-full text-left p-3 rounded-md transition duration-150 ease-in-out ${
                                selectedProjectId === project.id
                                    ? 'bg-indigo-100 text-indigo-800 font-bold border-l-4 border-indigo-600'
                                    : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            {project.name}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default ProjectList;