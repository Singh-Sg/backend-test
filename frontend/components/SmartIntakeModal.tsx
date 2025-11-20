import React, { useState } from 'react';
import { smartIntake } from '@/lib/api';
import { Priority } from '@/types/app';

interface SmartIntakeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onIntakeSuccess: (title: string, priority: Priority) => void;
}

const SmartIntakeModal: React.FC<SmartIntakeModalProps> = ({ isOpen, onClose, onIntakeSuccess }) => {
    const [text, setText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const result = await smartIntake(text);
            onIntakeSuccess(result.title, result.priority);
            setText('');
            onClose();
        } catch (err) {
            setError('Failed to process smart intake. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">🧠 Smart Task Intake</h3>
                <p className="text-sm text-gray-500 mb-4">Describe your task and the AI will predict the title and priority.</p>
                
                <form onSubmit={handleSubmit}>
                    <textarea
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        rows={5}
                        placeholder="e.g., I need to review the backend code and fix the urgent bug in the auth service ASAP."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        disabled={isLoading}
                        required
                    />
                    
                    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

                    <div className="flex justify-end space-x-2 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition"
                            disabled={isLoading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition disabled:bg-indigo-400"
                            disabled={isLoading || text.trim().length === 0}
                        >
                            {isLoading ? 'Analyzing...' : 'Analyze & Prefill'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SmartIntakeModal;