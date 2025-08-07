import React, { useMemo } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { TemplateId } from '../types';
import GalleryHeader from './GalleryHeader';
import { PREMA_TEMPLATE_IMG, TASYA_TEMPLATE_IMG, SHAWN_TEMPLATE_IMG } from './templateImages';

interface TemplateGalleryViewProps {
    onSelectTemplate: (templateId: TemplateId) => void;
}

type TemplateConfig = {
    id: TemplateId;
    nameKey: 'modernTemplate' | 'professionalTemplate' | 'corporateTemplate';
    imageSrc: string;
};

const TemplateCard: React.FC<{ template: TemplateConfig; onSelect: () => void; }> = ({ template, onSelect }) => {
    const { t } = useLanguage();
    return (
        <button
            onClick={onSelect}
            className="w-full text-left bg-gray-800 rounded-xl border border-gray-700 shadow-2xl overflow-hidden flex flex-col group transition-all duration-300 hover:scale-105 hover:shadow-sky-500/20 hover:border-sky-500 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-sky-500"
        >
            {/* Image Preview */}
            <div className="aspect-[3/4] bg-gray-700 overflow-hidden">
                <img src={template.imageSrc} alt={t(template.nameKey)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            {/* Card Content - using flex-grow to push button to the bottom */}
            <div className="p-4 text-center flex-grow flex flex-col justify-end">
                <h3 className="text-lg md:text-xl font-semibold text-white mb-3 md:mb-4">{t(template.nameKey)}</h3>
                {/* Visual Button - no longer a real button */}
                <div
                    aria-hidden="true" // Not interactive, just for show
                    className="w-full bg-sky-600 text-white font-bold py-2 md:py-3 px-4 rounded-lg text-sm md:text-base group-hover:bg-sky-700 transition-colors duration-200"
                >
                    {t('useThisTemplate')}
                </div>
            </div>
        </button>
    );
};


const TemplateGalleryView: React.FC<TemplateGalleryViewProps> = ({ onSelectTemplate }) => {
    const templates = useMemo((): TemplateConfig[] => [
        { id: 'prema', nameKey: 'corporateTemplate', imageSrc: PREMA_TEMPLATE_IMG },
        { id: 'tasya', nameKey: 'modernTemplate', imageSrc: TASYA_TEMPLATE_IMG },
        { id: 'shawn', nameKey: 'professionalTemplate', imageSrc: SHAWN_TEMPLATE_IMG },
    ], []);

    if (templates.length === 0) {
        return <div className="flex items-center justify-center h-full text-white">Loading templates...</div>;
    }

    return (
        <div className="w-full h-full bg-gray-900 flex flex-col text-white">
            <GalleryHeader />
            <main className="flex-grow overflow-y-auto custom-scrollbar">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {templates.map((template) => (
                            <TemplateCard 
                                key={template.id} 
                                template={template} 
                                onSelect={() => onSelectTemplate(template.id)} 
                            />
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default TemplateGalleryView;