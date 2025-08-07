import React from 'react';
import { CVData } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatDatePreview } from '../CVPreview';
import { UserIcon, BriefcaseIcon, AcademicCapIcon } from '../icons';

interface TemplateProps {
  cvData: CVData;
  themeColor?: string;
}

const PremaTemplate = React.forwardRef<HTMLDivElement, TemplateProps>(({ cvData, themeColor = '#2563eb' }, ref) => {
    const { personalData, education, workExperience } = cvData;
    const { t } = useLanguage();
    
    const Section: React.FC<{ title: string; children: React.ReactNode; icon: React.ReactNode }> = ({ title, children, icon }) => (
        <section className="mb-6">
            <div className="flex items-center mb-3">
                 <div className="w-8 h-8 flex items-center justify-center rounded-full mr-3" style={{ backgroundColor: themeColor + '20' }}>
                    {React.cloneElement(icon as React.ReactElement<any>, { style: { color: themeColor }, className: "w-5 h-5" })}
                </div>
                <h2 className="text-lg font-bold" style={{ color: themeColor }}>{title}</h2>
            </div>
            <div className="pl-11">{children}</div>
        </section>
    );
    
    const InfoItem: React.FC<{label: string, value: string | undefined}> = ({label, value}) => (
        value ? <div><p className="text-xs text-gray-500">{label}</p><p className="text-sm font-semibold text-gray-800">{value}</p></div> : null
    );

    return (
        <div ref={ref} className="cv-preview-area bg-white shadow-xl max-w-4xl mx-auto font-['Poppins']" style={{ width: '21cm', minHeight: '29.7cm' }}>
            <div className="p-8">
                <header className="flex flex-col items-center text-center space-y-4 pb-6 border-b-2 border-gray-100">
                    <div>
                        <p className="text-sm font-semibold tracking-widest uppercase" style={{ color: themeColor }}>DAFTAR RIWAYAT HIDUP</p>
                        <h1 className="text-4xl font-bold text-gray-800">{personalData.fullName || t('unfilledName')}</h1>
                        <p className="text-lg text-gray-600">{personalData.proposedPosition || t('unfilledPosition')}</p>
                    </div>
                </header>
                
                <main className="pt-6">
                    <div className="w-full">
                         <Section title="Data Pribadi" icon={<UserIcon />}>
                             <div className="space-y-3 text-sm">
                                <InfoItem label={t('personnelName')} value={personalData.fullName}/>
                                <InfoItem label="Tempat / Tanggal Lahir" value={`${personalData.placeOfBirth || t('unfilledBirthPlace')}, ${formatDatePreview(personalData.dateOfBirth, t) || t('unfilledBirthDate')}`}/>
                                <InfoItem label={t('nationality')} value={personalData.nationality}/>
                             </div>
                         </Section>
                        <Section title="Riwayat Pendidikan" icon={<AcademicCapIcon />}>
                           {education.filter(e => e.isFormal).map(edu => (
                                <div key={edu.id} className="mb-4">
                                    <p className="text-xs text-gray-500">{edu.graduationYear}</p>
                                    <p className="font-bold text-sm text-gray-800">{edu.institutionName}</p>
                                    <p className="text-sm text-gray-600">{edu.degree}</p>
                                </div>
                            ))}
                            {education.filter(e => e.isFormal).length === 0 && <p className="text-sm text-gray-500">{t('noFormalEducation')}</p>}
                        </Section>
                        <Section title="Pengalaman Kerja" icon={<BriefcaseIcon />}>
                           {workExperience.map(exp => (
                                <div key={exp.id} className="mb-4">
                                     <p className="text-xs text-gray-500">{formatDatePreview(exp.startDate, t, 'month')} - {formatDatePreview(exp.endDate, t, 'month')}</p>
                                    <p className="font-bold text-sm text-gray-800">{exp.jobTitle}</p>
                                    <p className="text-sm text-gray-600 mb-1">{exp.companyName}</p>
                                     <ul className="list-disc list-inside text-xs text-gray-600 space-y-1 marker:text-gray-400">
                                        {exp.responsibilities.map((r, i) => r && <li key={i}>{r}</li>)}
                                    </ul>
                                </div>
                            ))}
                             {workExperience.length === 0 && <p className="text-sm text-gray-500">{t('noWorkExperience')}</p>}
                        </Section>
                    </div>
                </main>
            </div>
        </div>
    );
});

export default PremaTemplate;