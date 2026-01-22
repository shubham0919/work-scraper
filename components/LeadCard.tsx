import React, { useState } from 'react';
import { Lead } from '../types';
import { TwitterIcon, LinkedinIcon, GlobeIcon, SparklesIcon } from './Icons';
import { generateOutreach } from '../services/geminiService';

interface LeadCardProps {
  lead: Lead;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [outreachMessage, setOutreachMessage] = useState<string | null>(null);

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Twitter': return <TwitterIcon className="w-5 h-5 text-sky-400" />;
      case 'LinkedIn': return <LinkedinIcon className="w-5 h-5 text-blue-600" />;
      default: return <GlobeIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  const handleGenerateOutreach = async () => {
    if (outreachMessage) {
        setOutreachMessage(null); // Toggle off if already showing
        return;
    }
    setIsGenerating(true);
    try {
      const msg = await generateOutreach(lead);
      setOutreachMessage(msg);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="glass-panel rounded-xl p-6 hover:border-sky-500/30 transition-all duration-300 relative group overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-50">
        {getPlatformIcon(lead.platform)}
      </div>

      <div className="flex flex-col h-full">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-900/40 text-sky-200 border border-sky-800">
                {lead.confidenceScore > 80 ? 'High Match' : 'Possible Match'}
            </span>
            <span className="text-xs text-gray-400">{lead.postedDate}</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-1 truncate">{lead.clientName}</h3>
          <p className="text-sm text-sky-300 font-medium mb-2">{lead.role}</p>
        </div>

        <p className="text-gray-300 text-sm mb-4 line-clamp-3 flex-grow">
          {lead.description}
        </p>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-700/50">
          <div className="text-sm font-medium text-emerald-400">
            {lead.budget}
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={handleGenerateOutreach}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors flex items-center gap-1 text-xs"
              title="Generate Cold DM"
            >
              <SparklesIcon className={`w-4 h-4 ${isGenerating ? 'animate-pulse text-yellow-400' : ''}`} />
              {isGenerating ? 'Drafting...' : 'Draft DM'}
            </button>
            <a 
              href={lead.sourceUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors text-xs font-medium"
            >
              View Source
            </a>
          </div>
        </div>

        {outreachMessage && (
          <div className="mt-4 p-3 bg-gray-900/80 rounded-lg border border-gray-700 text-sm text-gray-300 animate-in fade-in slide-in-from-top-2">
            <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-gray-500 uppercase">AI Draft</span>
                <button 
                    onClick={() => navigator.clipboard.writeText(outreachMessage)}
                    className="text-xs text-sky-400 hover:text-sky-300"
                >
                    Copy
                </button>
            </div>
            <p className="whitespace-pre-wrap">{outreachMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadCard;
