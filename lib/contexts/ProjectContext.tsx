"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useUser } from "@clerk/nextjs";

interface Project {
    id: string;
    name: string;
    domain: string;
    standards?: string[];
    // Add other fields as necessary
}

interface ProjectContextType {
    projects: Project[];
    selectedProjectId: string | null;
    setSelectedProjectId: (id: string) => void;
    refreshProjects: () => Promise<void>;
    isLoading: boolean;
    selectedProject: Project | undefined;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
    const { user, isLoaded } = useUser();
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectIdState] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchProjects = async () => {
        if (!user) {
            setProjects([]);
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/projects');
            if (res.ok) {
                const data = await res.json();
                setProjects(data);

                // Handle selection logic
                if (data.length > 0) {
                    const savedId = localStorage.getItem('activeProjectId');
                    const projectExists = data.find((p: Project) => p.id === savedId);

                    if (savedId && projectExists) {
                        setSelectedProjectIdState(savedId);
                    } else if (!selectedProjectId) {
                        setSelectedProjectIdState(data[0].id);
                    }
                }
            }
        } catch (error) {
            console.error("Failed to fetch projects", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isLoaded) {
            fetchProjects();
        }
    }, [isLoaded, user]);

    const setSelectedProjectId = (id: string) => {
        setSelectedProjectIdState(id);
        localStorage.setItem('activeProjectId', id);
    };

    const selectedProject = projects.find(p => p.id === selectedProjectId);

    return (
        <ProjectContext.Provider value={{
            projects,
            selectedProjectId,
            setSelectedProjectId,
            refreshProjects: fetchProjects,
            isLoading,
            selectedProject
        }}>
            {children}
        </ProjectContext.Provider>
    );
}

export function useProject() {
    const context = useContext(ProjectContext);
    if (context === undefined) {
        throw new Error("useProject must be used within a ProjectProvider");
    }
    return context;
}
