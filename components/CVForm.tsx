
import React from 'react';
import { CVData, PersonalData, EducationEntry, WorkExperienceEntry } from '../types';
import { PlusIcon, TrashIcon } from './icons';
import Section from './Section';
import TextInput from './TextInput';
import TextAreaInput from './TextAreaInput';
import { useLanguage } from '../contexts/LanguageContext';

interface CVFormProps {
  cvData: CVData;
  onPersonalDataChange: <K extends keyof PersonalData>(key: K, value: PersonalData[K]) => void;
  onLanguageProficiencyChange: <K extends keyof CVData['languageProficiency']>(key: K, value: string) => void;
  
  onAddEducation: (isFormal: boolean) => void;
  onUpdateEducation: (index: number, field: keyof EducationEntry, value: string | boolean) => void;
  onRemoveEducation: (id: string) => void;

  onAddWorkExperience: () => void;
  onUpdateWorkExperience: (index: number, field: keyof WorkExperienceEntry, value: string | string[]) => void;
  onRemoveWorkExperience: (id: string) => void;
  onAddResponsibility: (expIndex: number) => void;
  onUpdateResponsibility: (expIndex: number, respIndex: number, value: string) => void;
  onRemoveResponsibility: (expIndex: number, respIndex: number) => void;
  
  onAddSkill: () => void;
  onUpdateSkill: (index: number, value: string) => void;
  onRemoveSkill: (index: number) => void;
  
  handleIntegrityStatementChange: (value: string) => void;
  handlePenaltyStatementChange: (value: string) => void;
  handleClosingSignatureChange: <K extends keyof CVData['closingSignature']>(key: K, value: string) => void;
  handleApproverSignatureChange: <K extends keyof CVData['approverSignature']>(key: K, value: string) => void;
}

const AddNewButton: React.FC<{onClick: () => void, children: React.ReactNode}> = ({ onClick, children }) => (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-300 text-gray-500 rounded-lg hover:bg-gray-100 hover:border-gray-400 hover:text-gray-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-400"
    >
      <PlusIcon className="w-5 h-5 mr-2" />
      <span className="font-semibold">{children}</span>
    </button>
);


const CVForm: React.FC<CVFormProps> = ({
  cvData, onPersonalDataChange, onLanguageProficiencyChange,
  onAddEducation, onUpdateEducation, onRemoveEducation,
  onAddWorkExperience, onUpdateWorkExperience, onRemoveWorkExperience,
  onAddResponsibility, onUpdateResponsibility, onRemoveResponsibility,
  onAddSkill, onUpdateSkill, onRemoveSkill,
  handleIntegrityStatementChange, handlePenaltyStatementChange,
  handleClosingSignatureChange, handleApproverSignatureChange,
}) => {
  const { t } = useLanguage();

  const handlePersonalInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onPersonalDataChange(name as keyof PersonalData, value);
  };

  const handleLanguageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onLanguageProficiencyChange(name as keyof CVData['languageProficiency'], value);
  };

  const handleClosingSignatureInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    handleClosingSignatureChange(name as keyof CVData['closingSignature'], value);
  };
  
  const handleApproverSignatureInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    handleApproverSignatureChange(name as keyof CVData['approverSignature'], value);
  };

  const formalEducation = cvData.education.filter(edu => edu.isFormal);
  const nonFormalEducation = cvData.education.filter(edu => !edu.isFormal);

  return (
    <div className="p-6 md:p-8 bg-white rounded-xl shadow-lg">
      <Section title={t('personalDataTitle')}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <TextInput className="md:col-span-2" label={t('personnelName')} name="fullName" value={cvData.personalData.fullName} onChange={handlePersonalInputChange} required placeholder={t('personnelNamePlaceholder')} />
            <TextInput label={t('proposedPosition')} name="proposedPosition" value={cvData.personalData.proposedPosition} onChange={handlePersonalInputChange} placeholder={t('proposedPositionPlaceholder')} />
            <TextInput label={t('companyName')} name="lastCompany" value={cvData.personalData.lastCompany} onChange={handlePersonalInputChange} placeholder={t('companyNamePlaceholder')} />
            <TextInput label={t('email')} name="email" value={cvData.personalData.email} onChange={handlePersonalInputChange} placeholder="email@example.com" />
            <TextInput label={t('phone')} name="phone" value={cvData.personalData.phone} onChange={handlePersonalInputChange} placeholder="+62 123 456 789" />
            <TextInput label={t('birthPlace')} name="placeOfBirth" value={cvData.personalData.placeOfBirth} onChange={handlePersonalInputChange} />
            <TextInput label={t('birthDate')} name="dateOfBirth" type="date" value={cvData.personalData.dateOfBirth} onChange={handlePersonalInputChange} />
            <TextInput label={t('nationality')} name="nationality" value={cvData.personalData.nationality} onChange={handlePersonalInputChange} placeholder={t('nationalityPlaceholder')} />
            <TextAreaInput className="md:col-span-2" label={t('address')} name="address" value={cvData.personalData.address} onChange={handlePersonalInputChange} rows={2} placeholder="Your full address"/>
        </div>
      </Section>
      
      <Section title={t('profileSummary')}>
        <TextAreaInput label="" name="profileSummary" value={cvData.personalData.profileSummary} onChange={(e) => onPersonalDataChange('profileSummary', e.target.value)} placeholder={t('profileSummaryPlaceholder')} rows={4} />
      </Section>
      
      <Section title={t('skillsTitle')}>
        <div className="space-y-2">
            {cvData.skills.map((skill, index) => (
              <div key={index} className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={skill} 
                  onChange={(e) => onUpdateSkill(index, e.target.value)}
                  placeholder={t('skillPlaceholder', { index: index + 1 })}
                  className="flex-grow p-2 bg-white border border-gray-300 rounded-lg shadow-sm sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-500"
                />
                <button type="button" onClick={() => onRemoveSkill(index)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded-full transition-colors">
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
        </div>
        <button type="button" onClick={onAddSkill} className="mt-3 flex items-center text-sm font-medium text-sky-600 hover:text-sky-800 transition-colors">
          <PlusIcon className="w-4 h-4" /> <span className="ml-1">{t('addSkill')}</span>
        </button>
      </Section>

      <Section title={t('formalEducationTitle')}>
        {formalEducation.map((edu) => {
          const originalIndex = cvData.education.findIndex(e => e.id === edu.id);
          return (
            <div key={edu.id} className="p-4 rounded-lg bg-gray-50 border border-gray-200 relative">
              <button type="button" onClick={() => onRemoveEducation(edu.id)} className="absolute top-3 right-3 p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-100 transition-colors">
                <TrashIcon className="w-5 h-5"/>
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                 <TextInput label={t('institutionName')} name="institutionName" value={edu.institutionName} onChange={(e) => onUpdateEducation(originalIndex, 'institutionName', e.target.value)} required />
                 <TextInput label={t('degreeMajor')} name="degree" value={edu.degree} onChange={(e) => onUpdateEducation(originalIndex, 'degree', e.target.value)} required />
                 <TextInput label={t('graduationYear')} name="graduationYear" value={edu.graduationYear} onChange={(e) => onUpdateEducation(originalIndex, 'graduationYear', e.target.value)} required />
                 <TextAreaInput className="sm:col-span-2" label={t('educationDescription')} name="description" value={edu.description} onChange={(e) => onUpdateEducation(originalIndex, 'description', e.target.value)} placeholder={t('educationDescriptionPlaceholder')} rows={2} />
              </div>
            </div>
          );
        })}
        <AddNewButton onClick={() => onAddEducation(true)}>{t('addFormalEducation')}</AddNewButton>
      </Section>

      <Section title={t('nonFormalEducationTitle')}>
        {nonFormalEducation.map((edu) => {
          const originalIndex = cvData.education.findIndex(e => e.id === edu.id);
          return (
            <div key={edu.id} className="p-4 rounded-lg bg-gray-50 border border-gray-200 relative">
               <button type="button" onClick={() => onRemoveEducation(edu.id)} className="absolute top-3 right-3 p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-100 transition-colors">
                <TrashIcon className="w-5 h-5"/>
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  <TextInput label={t('instituteName')} name="institutionName" value={edu.institutionName} onChange={(e) => onUpdateEducation(originalIndex, 'institutionName', e.target.value)} required />
                  <TextInput label={t('certificationName')} name="degree" value={edu.degree} onChange={(e) => onUpdateEducation(originalIndex, 'degree', e.target.value)} required />
                  <TextInput label={t('completionYear')} name="graduationYear" value={edu.graduationYear} onChange={(e) => onUpdateEducation(originalIndex, 'graduationYear', e.target.value)} required />
                  <TextAreaInput className="sm:col-span-2" label={t('educationDescription')} name="description" value={edu.description} onChange={(e) => onUpdateEducation(originalIndex, 'description', e.target.value)} placeholder={t('educationDescriptionPlaceholder')} rows={2} />
              </div>
            </div>
          );
        })}
        <AddNewButton onClick={() => onAddEducation(false)}>{t('addNonFormalEducation')}</AddNewButton>
      </Section>

      <Section title={t('languageProficiencyTitle')}>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <TextInput label={t('indonesianLang')} name="indonesia" value={cvData.languageProficiency.indonesia} onChange={handleLanguageInputChange} placeholder={t('indonesianLangPlaceholder')} />
            <TextInput label={t('englishLang')} name="inggris" value={cvData.languageProficiency.inggris} onChange={handleLanguageInputChange} placeholder={t('englishLangPlaceholder')} />
            <TextInput className="md:col-span-2" label={t('localLang')} name="setempat" value={cvData.languageProficiency.setempat} onChange={handleLanguageInputChange} placeholder={t('localLangPlaceholder')} />
        </div>
      </Section>

      <Section title={t('workExperienceTitle')}>
        {cvData.workExperience.map((exp, expIndex) => (
          <div key={exp.id} className="p-4 rounded-lg bg-gray-50 border border-gray-200 relative">
            <h3 className="font-bold text-lg mb-4 text-gray-700">{t('experienceItem', { index: expIndex + 1 })}</h3>
            <button type="button" onClick={() => onRemoveWorkExperience(exp.id)} className="absolute top-3 right-3 p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-100 transition-colors">
              <TrashIcon className="w-5 h-5"/>
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <TextInput label={t('projectName')} name="activityName" value={exp.activityName || ''} onChange={(e) => onUpdateWorkExperience(expIndex, 'activityName', e.target.value)} placeholder={t('projectNamePlaceholder')} />
              <TextInput label={t('activityLocation')} name="location" value={exp.location} onChange={(e) => onUpdateWorkExperience(expIndex, 'location', e.target.value)} placeholder={t('activityLocationPlaceholder')} />
              <TextInput label={t('clientName')} name="clientName" value={exp.clientName || ''} onChange={(e) => onUpdateWorkExperience(expIndex, 'clientName', e.target.value)} placeholder={t('clientNamePlaceholder')} />
              <TextInput label={t('yourCompanyName')} name="companyName" value={exp.companyName} onChange={(e) => onUpdateWorkExperience(expIndex, 'companyName', e.target.value)} placeholder={t('yourCompanyNamePlaceholder')} required/>
              <TextInput label={t('startDate')} name="startDate" type="month" value={exp.startDate} onChange={(e) => onUpdateWorkExperience(expIndex, 'startDate', e.target.value)} />
              <TextInput label={t('endDate')} name="endDate" type="month" value={exp.endDate} onChange={(e) => onUpdateWorkExperience(expIndex, 'endDate', e.target.value)} placeholder={t('endDatePlaceholder')} />
              <TextInput label={t('assignedPosition')} name="jobTitle" value={exp.jobTitle} onChange={(e) => onUpdateWorkExperience(expIndex, 'jobTitle', e.target.value)} placeholder={t('assignedPositionPlaceholder')} required/>
              <TextInput label={t('employmentStatus')} name="employmentStatus" value={exp.employmentStatus} onChange={(e) => onUpdateWorkExperience(expIndex, 'employmentStatus', e.target.value)} placeholder={t('employmentStatusPlaceholder')}/>
              <TextInput className="md:col-span-2" label={t('referenceLetter')} name="referenceInfo" value={exp.referenceInfo || ''} onChange={(e) => onUpdateWorkExperience(expIndex, 'referenceInfo', e.target.value)} placeholder={t('referenceLetterPlaceholder')} />
              
              <div className="md:col-span-2 mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('jobDescription')}</label>
                <div className="space-y-2">
                    {exp.responsibilities.map((resp, respIndex) => (
                      <div key={respIndex} className="flex items-center gap-2">
                        <input 
                          type="text" 
                          value={resp} 
                          onChange={(e) => onUpdateResponsibility(expIndex, respIndex, e.target.value)}
                          placeholder={t('jobDescriptionPlaceholder', { index: respIndex + 1 })}
                          className="flex-grow p-2 bg-white border border-gray-300 rounded-lg shadow-sm sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-500"
                        />
                        <button type="button" onClick={() => onRemoveResponsibility(expIndex, respIndex)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded-full transition-colors">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                </div>
                <button type="button" onClick={() => onAddResponsibility(expIndex)} className="mt-3 flex items-center text-sm font-medium text-sky-600 hover:text-sky-800 transition-colors">
                  <PlusIcon className="w-4 h-4" /> <span className="ml-1">{t('addJobDescription')}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
        <AddNewButton onClick={onAddWorkExperience}>{t('addWorkExperience')}</AddNewButton>
      </Section>

       <Section title={t('declarationTitle')}>
        <div className="space-y-6">
          <TextAreaInput
            label={t('integrityStatement')}
            name="integrityStatement"
            value={cvData.integrityStatement.join('\n')}
            onChange={(e) => handleIntegrityStatementChange(e.target.value)}
            rows={6}
            placeholder={t('integrityStatementPlaceholder')}
          />
          <TextAreaInput
            label={t('penaltyStatement')}
            name="penaltyStatement"
            value={cvData.penaltyStatement}
            onChange={(e) => handlePenaltyStatementChange(e.target.value)}
            rows={3}
          />
          
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
             <h3 className="font-semibold text-lg mb-3 text-gray-700">{t('closingSignatureTitle')}</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <TextInput label={t('signatureDate')} name="date" value={cvData.closingSignature.date} onChange={handleClosingSignatureInputChange} placeholder={t('signatureDatePlaceholder')} />
                <TextInput label={t('signatureName')} name="name" value={cvData.closingSignature.name} onChange={handleClosingSignatureInputChange} placeholder={t('personnelNamePlaceholder')} />
                <TextInput label={t('signaturePosition')} name="position" value={cvData.closingSignature.position} onChange={handleClosingSignatureInputChange} placeholder={t('proposedPositionPlaceholder')} />
            </div>
          </div>
          
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
             <h3 className="font-semibold text-lg mb-3 text-gray-700">{t('approverTitle')}</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <TextInput label={t('approverCompany')} name="company" value={cvData.approverSignature.company} onChange={handleApproverSignatureInputChange} placeholder={t('companyNamePlaceholder')} />
                <TextInput label={t('approverName')} name="name" value={cvData.approverSignature.name} onChange={handleApproverSignatureInputChange} />
                <TextInput label={t('approverPosition')} name="position" value={cvData.approverSignature.position} onChange={handleApproverSignatureInputChange} />
            </div>
          </div>

        </div>
      </Section>

    </div>
  );
};

export default CVForm;