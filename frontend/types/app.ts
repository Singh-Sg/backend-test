// This should match backend enum values

export type Priority = "low" | "medium" | "high";

export interface Task {
  id: number;
  title: string;
  priority: Priority;
  status: string;
  project_id: number;
}

export interface Project {
  id: number;
  name: string;
}
