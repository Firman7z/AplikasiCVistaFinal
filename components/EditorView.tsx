


import React, { useState, useCallback } from 'react';
import CVForm from './CVForm';
import { exportToDOCX } from '../services/cvExportService';
import { WordIcon, ArrowLeftIcon } from './icons';
import { useLanguage } from '../contexts/LanguageContext';
import { TemplateId, CVData, PersonalData, EducationEntry, WorkExperienceEntry } from '../types';
import saveAs from 'file-saver';

interface EditorViewProps {
  cvData: CVData;
  templateId: TemplateId;
  onExitEditor: () => void;
  
  handlePersonalDataChange: <K extends keyof PersonalData>(key: K, value: PersonalData[K]) => void;
  handleLanguageProficiencyChange: <K extends keyof CVData['languageProficiency']>(key: K, value: string) => void;
  
  addEducation: (isFormal: boolean) => void;
  updateEducation: (index: number, field: keyof EducationEntry, value: string | boolean) => void;
  removeEducation: (id: string) => void;

  addWorkExperience: () => void;
  updateWorkExperience: (index: number, field: keyof WorkExperienceEntry, value: string | string[]) => void;
  removeWorkExperience: (id: string) => void;
  
  addResponsibility: (expIndex: number) => void;
  updateResponsibility: (expIndex: number, respIndex: number, value: string) => void;
  removeResponsibility: (expIndex: number, respIndex: number) => void;

  addSkill: () => void;
  updateSkill: (index: number, value: string) => void;
  removeSkill: (index: number) => void;

  handleIntegrityStatementChange: (value: string) => void;
  handlePenaltyStatementChange: (value: string) => void;
  handleClosingSignatureChange: <K extends keyof CVData['closingSignature']>(key: K, value: string) => void;
  handleApproverSignatureChange: <K extends keyof CVData['approverSignature']>(key: K, value: string) => void;
}


const EditorView: React.FC<EditorViewProps> = ({ cvData, templateId, onExitEditor, ...props }) => {
  const { t } = useLanguage();
  
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      const safeName = (cvData.personalData.fullName ?? '').trim().replace(/\s+/g, '_') || 'Personil';
      
      if (templateId === 'tasya' && process.env.API_KEY) {
        // AI-driven JSON generation for 'tasya' template only if API_KEY is present
        try {
            const { generateCVJSON } = await import('../services/aiService');
            const jsonResult = await generateCVJSON(cvData);
            const blob = new Blob([jsonResult], { type: 'application/json;charset=utf-8' });
            saveAs(blob, `CV_JSON_${safeName}.json`);
        } catch (aiError) {
             console.error("AI JSON generation failed, falling back to DOCX:", aiError);
             const fileName = `CV_ModernSplit_${safeName}.docx`;
             await exportToDOCX(cvData, templateId, fileName);
        }
      } else {
        // Standard DOCX export for all other cases
        const fileName = `CV_${safeName}.docx`;
        await exportToDOCX(cvData, templateId, fileName);
      }
    } catch(e) {
      console.error("Export failed:", e);
      alert(`Gagal mengekspor: ${(e as Error).message || 'Terjadi kesalahan.'}`);
    } finally {
      setIsExporting(false);
    }
  }, [cvData, templateId]);
  
  return (
    <div className="flex flex-col h-screen bg-slate-200">
      <header className="bg-sky-800 text-white p-4 shadow-md no-print z-10">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={onExitEditor} className="p-2 rounded-full hover:bg-sky-700 transition-colors">
              <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold hidden sm:block">{t('appTitle')}</h1>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="p-2 bg-blue-600 hover:bg-blue-700 rounded-md transition duration-150 flex items-center disabled:opacity-50"
            >
              <WordIcon /> <span className="ml-1">{isExporting ? t('exporting') : t('downloadDocx')}</span>
            </button>
          </div>
        </div>
      </header>
       <main className="flex-grow container mx-auto p-0 md:p-4 no-print overflow-hidden">
        <div className="grid grid-cols-1 h-full">
          <div className="overflow-y-auto h-full custom-scrollbar">
            <CVForm
              cvData={cvData}
              onPersonalDataChange={props.handlePersonalDataChange}
              onLanguageProficiencyChange={props.handleLanguageProficiencyChange}
              onAddEducation={props.addEducation}
              onUpdateEducation={props.updateEducation}
              onRemoveEducation={props.removeEducation}
              onAddWorkExperience={props.addWorkExperience}
              onUpdateWorkExperience={props.updateWorkExperience}
              onRemoveWorkExperience={props.removeWorkExperience}
              onAddResponsibility={props.addResponsibility}
              onUpdateResponsibility={props.updateResponsibility}
              onRemoveResponsibility={props.removeResponsibility}
              onAddSkill={props.addSkill}
              onUpdateSkill={props.updateSkill}
              onRemoveSkill={props.removeSkill}
              handleIntegrityStatementChange={props.handleIntegrityStatementChange}
              handlePenaltyStatementChange={props.handlePenaltyStatementChange}
              handleClosingSignatureChange={props.handleClosingSignatureChange}
              handleApproverSignatureChange={props.handleApproverSignatureChange}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default EditorView;