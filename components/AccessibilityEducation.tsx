import { User, Activity, Heart, Eye, Ear, Hand, Brain } from 'lucide-react';

interface AccessibilityEducationProps {
    details: {
        userImpact: string;
        affectedDisabilities: string[];
    }
}

const DisabilityIcon = ({ group }: { group: string }) => {
    const iconClass = "w-4 h-4";
    const lowerGroup = group.toLowerCase();

    if (lowerGroup.includes('visual') || lowerGroup.includes('blind') || lowerGroup.includes('color')) return <Eye className={iconClass} />;
    if (lowerGroup.includes('auditory') || lowerGroup.includes('deaf') || lowerGroup.includes('hearing')) return <Ear className={iconClass} />;
    if (lowerGroup.includes('motor')) return <Hand className={iconClass} />;
    if (lowerGroup.includes('cognitive')) return <Brain className={iconClass} />;
    return <User className={iconClass} />;
};

export function AccessibilityEducation({ details }: AccessibilityEducationProps) {
    if (!details) return null;

    const disabilities = details.affectedDisabilities || [];
    const hasDisabilities = disabilities.length > 0;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
            {/* User Impact Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 border border-blue-100/60 rounded-xl p-4 relative overflow-hidden group hover:border-blue-200 transition-colors">
                <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Heart className="w-16 h-16 text-blue-600" />
                </div>

                <div className="flex items-center gap-2 mb-2 relative z-10">
                    <div className="p-1.5 bg-blue-100/50 rounded-lg text-blue-600">
                        <User className="w-4 h-4" />
                    </div>
                    <h6 className="text-xs font-bold text-blue-800 uppercase tracking-wider">User Experience Impact</h6>
                </div>

                <p className="text-sm text-blue-900/80 leading-relaxed relative z-10">
                    {details.userImpact || "No impact details available."}
                </p>
            </div>

            {/* Affected Disabilities Card */}
            <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50/50 border border-purple-100/60 rounded-xl p-4 relative overflow-hidden group hover:border-purple-200 transition-colors">
                <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Activity className="w-16 h-16 text-purple-600" />
                </div>

                <div className="flex items-center gap-2 mb-2 relative z-10">
                    <div className="p-1.5 bg-purple-100/50 rounded-lg text-purple-600">
                        <Activity className="w-4 h-4" />
                    </div>
                    <h6 className="text-xs font-bold text-purple-800 uppercase tracking-wider">Affected Disabilities</h6>
                </div>

                <div className="flex flex-wrap gap-2 relative z-10">
                    {hasDisabilities ? disabilities.map((disability) => (
                        <span
                            key={disability}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white/60 border border-purple-100 text-purple-700 shadow-sm"
                        >
                            <DisabilityIcon group={disability} />
                            {disability}
                        </span>
                    )) : (
                        <span className="text-sm text-purple-800/60 italic">
                            General accessibility impact
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
