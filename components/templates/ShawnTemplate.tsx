import React from 'react';
import { CVData } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatDatePreview } from '../CVPreview';

interface TemplateProps {
  cvData: CVData;
  themeColor?: string;
}

const ShawnTemplate = React.forwardRef<HTMLDivElement, TemplateProps>(({ cvData, themeColor = '#334155' }, ref) => {
    const { personalData, education, workExperience } = cvData;
    const { t } = useLanguage();

    const SectionTitle: React.FC<{title: string}> = ({title}) => (
        <h2 className="text-sm font-bold uppercase tracking-widest pb-1 mb-3" style={{ color: themeColor }}>{title}</h2>
    );

    return (
        <div ref={ref} className="cv-preview-area bg-white shadow-xl max-w-4xl mx-auto font-['Montserrat'] flex" style={{ width: '21cm', minHeight: '29.7cm' }}>
            {/* Left Sidebar */}
            <div className="w-[38%] bg-gray-800 text-white p-6 flex flex-col">
                 <div className="mt-6">
                    <SectionTitle title="Pendidikan"/>
                     <ul className="text-xs space-y-2 text-gray-300">
                       {education.filter(e => e.isFormal).map(edu => (
                           <li key={edu.id}>
                               <p className="font-bold text-gray-100">{edu.degree}</p>
                               <p className="text-gray-400">{edu.institutionName} - {edu.graduationYear}</p>
                           </li>
                       ))}
                     </ul>
                </div>
            </div>

            {/* Right Main Content */}
            <div className="w-[62%] p-8 bg-gray-50 text-gray-700">
                 <header className="text-left mb-8">
                    <h1 className="text-4xl font-extrabold text-gray-800">{personalData.fullName || t('unfilledName')}</h1>
                    <p className="text-lg mt-1 font-medium" style={{ color: themeColor }}>{personalData.proposedPosition || t('unfilledPosition')}</p>
                </header>
                
                <section className="mb-6">
                    <h2 className="text-xl font-bold border-b-2 border-gray-200 pb-1 mb-4">Pengalaman Kerja</h2>
                    {workExperience.map(exp => (
                        <div key={exp.id} className="mb-4 relative pl-4">
                             <div className="absolute left-0 h-full w-0.5" style={{backgroundColor: themeColor}}></div>
                            <p className="font-bold text-md text-gray-800">{exp.jobTitle}</p>
                            <div className="flex justify-between items-baseline">
                                <p className="text-sm text-gray-700 font-semibold">{exp.companyName}</p>
                                <p className="text-xs text-gray-500">{formatDatePreview(exp.startDate, t, 'month')} - {formatDatePreview(exp.endDate, t, 'month')}</p>
                            </div>
                            <ul className="list-disc list-inside text-xs text-gray-600 space-y-1 mt-1 marker:text-gray-400">
                                {exp.responsibilities.map((r, i) => r && <li key={i}>{r}</li>)}
                            </ul>
                        </div>
                    ))}
                    {workExperience.length === 0 && <p className="text-sm text-gray-500">{t('noWorkExperience')}</p>}
                </section>

                <section className="mb-6">
                    <h2 className="text-xl font-bold border-b-2 border-gray-200 pb-1 mb-4">Pendidikan</h2>
                    {education.filter(e => e.isFormal).map(edu => (
                        <div key={edu.id} className="mb-3 relative pl-4">
                             <div className="absolute left-0 h-full w-0.5" style={{backgroundColor: themeColor}}></div>
                            <p className="font-bold text-md text-gray-800">{edu.degree}</p>
                            <p className="text-sm text-gray-600">{edu.institutionName}</p>
                            <p className="text-xs text-gray-500">{edu.graduationYear}</p>
                        </div>
                    ))}
                    {education.filter(e => e.isFormal).length === 0 && <p className="text-sm text-gray-500">{t('noFormalEducation')}</p>}
                </section>

            </div>
        </div>
    );
});

export default ShawnTemplate;