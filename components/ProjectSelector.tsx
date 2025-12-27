"use client";

import { useState } from "react";
import { Folder, ChevronDown, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useProject } from "@/lib/contexts/ProjectContext";
import { ProjectCreationModal } from "@/components/ProjectCreationModal";

export function ProjectSelector() {
    const { projects, selectedProject, setSelectedProjectId, refreshProjects } = useProject();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

    const handleProjectCreated = async (newProject: any) => {
        await refreshProjects();
        setSelectedProjectId(newProject.id);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-background/50 hover:bg-background/80 rounded-lg transition-all shadow-sm border border-border/50 backdrop-blur-md"
            >
                <Folder className="w-4 h-4 text-primary" />
                <span className="font-medium text-sm text-foreground max-w-[150px] truncate">
                    {selectedProject ? selectedProject.name : 'Select Project'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[9998] bg-transparent"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsDropdownOpen(false);
                        }}
                    />
                    <div className="absolute top-full left-0 mt-2 w-60 bg-white/95 backdrop-blur-xl rounded-xl overflow-hidden z-[9999] animate-in fade-in zoom-in-95 duration-200 border border-black/10 shadow-xl ring-1 ring-black/5">
                        <div className="p-2 max-h-80 overflow-y-auto">
                            {projects.map(project => (
                                <button
                                    key={project.id}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setSelectedProjectId(project.id);
                                        setIsDropdownOpen(false);
                                    }}
                                    className={cn(
                                        "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between",
                                        selectedProject?.id === project.id
                                            ? "bg-primary/10 text-primary"
                                            : "hover:bg-muted text-foreground"
                                    )}
                                >
                                    <span className="truncate">{project.name}</span>
                                    {selectedProject?.id === project.id && (
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 ml-2" />
                                    )}
                                </button>
                            ))}
                            <div className="h-px bg-border my-2" />
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setIsDropdownOpen(false);
                                    setTimeout(() => setIsProjectModalOpen(true), 0);
                                }}
                                className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-muted text-primary flex items-center gap-2 cursor-pointer font-medium"
                            >
                                <Plus className="w-4 h-4" /> Create New Project
                            </button>
                        </div>
                    </div>
                </>
            )}

            <ProjectCreationModal
                isOpen={isProjectModalOpen}
                onClose={() => setIsProjectModalOpen(false)}
                onProjectCreated={handleProjectCreated}
            />
        </div>
    );
}
