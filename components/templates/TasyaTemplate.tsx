import React from 'react';
import { CVData } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatDatePreview } from '../CVPreview';

interface TemplateProps {
  cvData: CVData;
  themeColor?: string;
}

const TasyaTemplate = React.forwardRef<HTMLDivElement, TemplateProps>(({ cvData, themeColor = '#2d5b91' }, ref) => {
    const { personalData, education, workExperience } = cvData;
    const { t } = useLanguage();

    const Section: React.FC<{ title: string, children: React.ReactNode, className?: string, titleClassName?: string }> = ({ title, children, className = "", titleClassName="" }) => (
        <div className={`mb-6 ${className}`}>
            <h2 className={`text-sm font-bold uppercase tracking-wider pb-2 border-b-2 ${titleClassName}`}>{title}</h2>
            <div className="mt-4">{children}</div>
        </div>
    );

    return (
        <div ref={ref} className="cv-preview-area bg-white shadow-xl max-w-4xl mx-auto font-['Poppins'] flex" style={{ width: '21cm', minHeight: '29.7cm' }}>
            {/* Left Sidebar */}
            <div className="w-1/3 text-white p-6" style={{ backgroundColor: themeColor }}>
                <div className="text-center mb-8 mt-6">
                    <h1 className="text-2xl font-bold">{personalData.fullName || t('unfilledName')}</h1>
                    <p className="text-md text-white/90">{personalData.proposedPosition || t('unfilledPosition')}</p>
                </div>

                <div className="space-y-6">
                    <div>
                        <h3 className="font-bold text-sm uppercase tracking-wider mb-2">Pendidikan</h3>
                        <ul className="text-xs text-white/90 space-y-1">
                            {education.filter(e => e.isFormal).map(edu => <li key={edu.id}>• {edu.degree}, {edu.graduationYear}</li>)}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Right Main Content */}
            <div className="w-2/3 p-8 text-gray-700">
                <Section title="Pengalaman Kerja" titleClassName="border-gray-300 text-gray-700">
                     {workExperience.map(exp => (
                        <div key={exp.id} className="mb-5">
                            <div className="flex justify-between items-baseline">
                                <p className="font-bold text-md">{exp.jobTitle}</p>
                                <p className="text-xs font-medium text-gray-500">{formatDatePreview(exp.startDate, t, 'month')} - {formatDatePreview(exp.endDate, t, 'month')}</p>
                            </div>
                            <p className="text-sm font-semibold mb-1" style={{color: themeColor}}>{exp.companyName}</p>
                            <ul className="list-disc list-inside text-xs text-gray-600 space-y-1">
                                {exp.responsibilities.map((r, i) => r && <li key={i}>{r}</li>)}
                            </ul>
                        </div>
                    ))}
                    {workExperience.length === 0 && <p className="text-sm text-gray-500">{t('noWorkExperience')}</p>}
                </Section>
                
                <Section title="Riwayat Akademis" titleClassName="border-gray-300 text-gray-700">
                    {education.filter(e => e.isFormal).map(edu => (
                        <div key={edu.id} className="mb-4">
                             <div className="flex justify-between items-baseline">
                                <p className="font-bold text-md">{edu.degree}</p>
                                <p className="text-xs font-medium text-gray-500">{edu.graduationYear}</p>
                            </div>
                            <p className="text-sm font-semibold mb-1" style={{color: themeColor}}>{edu.institutionName}</p>
                            <p className="text-xs text-gray-600">{edu.description}</p>
                        </div>
                    ))}
                    {education.filter(e => e.isFormal).length === 0 && <p className="text-sm text-gray-500">{t('noFormalEducation')}</p>}
                </Section>
            </div>
        </div>
    );
});

export default TasyaTemplate;