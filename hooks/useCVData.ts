import { useState, useEffect, useCallback } from 'react';
import { CVData, PersonalData, EducationEntry, WorkExperienceEntry } from '../types';
import { DEFAULT_CV_DATA } from '../constants';

const LOCAL_STORAGE_KEY = 'cvistaData_v2_modern'; // New key for the new structure with skills etc.

const generateId = () => `id-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Helper to safely hydrate data from localStorage
const hydrateData = (savedData: any): CVData => {
  const parsedData = JSON.parse(savedData);
  // Start with a fresh default structure to ensure all keys exist
  const hydratedData = JSON.parse(JSON.stringify(DEFAULT_CV_DATA));

  // Deep merge to prevent crashes if structure is old or incomplete
  if (parsedData.personalData) Object.assign(hydratedData.personalData, parsedData.personalData);
  if (parsedData.education) hydratedData.education = parsedData.education;
  if (parsedData.workExperience) hydratedData.workExperience = parsedData.workExperience;
  if (parsedData.skills) hydratedData.skills = parsedData.skills;
  if (parsedData.languageProficiency) Object.assign(hydratedData.languageProficiency, parsedData.languageProficiency);
  
  // New declaration fields
  if (parsedData.integrityStatement) hydratedData.integrityStatement = parsedData.integrityStatement;
  if (parsedData.penaltyStatement) hydratedData.penaltyStatement = parsedData.penaltyStatement;
  if (parsedData.closingSignature) Object.assign(hydratedData.closingSignature, parsedData.closingSignature);
  if (parsedData.approverSignature) Object.assign(hydratedData.approverSignature, parsedData.approverSignature);

  // Ensure all array items have unique IDs, fixing old data if necessary
  ['education', 'workExperience'].forEach(key => {
    if (hydratedData[key as keyof CVData] && Array.isArray(hydratedData[key as keyof CVData])) {
      (hydratedData[key as keyof CVData] as any[]).forEach(item => {
        if (!item.id) item.id = generateId();
      });
    }
  });
  
  return hydratedData;
};

export const useCVData = () => {
  const [cvData, setCvData] = useState<CVData>(() => {
    try {
      const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedData) {
        return hydrateData(savedData);
      }
    } catch (error)
    {
      console.error("Error loading CV data from localStorage:", error);
    }
    return JSON.parse(JSON.stringify(DEFAULT_CV_DATA));
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cvData));
    } catch (error) {
      console.error("Error saving CV data to localStorage:", error);
    }
  }, [cvData]);

  const handlePersonalDataChange = useCallback(<K extends keyof PersonalData>(key: K, value: PersonalData[K]) => {
    setCvData(prev => ({
      ...prev,
      personalData: { ...prev.personalData, [key]: value }
    }));
  }, []);

  const handleLanguageProficiencyChange = useCallback(<K extends keyof CVData['languageProficiency']>(key: K, value: string) => {
    setCvData(prev => ({
      ...prev,
      languageProficiency: { ...prev.languageProficiency, [key]: value }
    }));
  }, []);

  // Education Handlers
  const addEducation = useCallback((isFormal: boolean) => {
    setCvData(prev => ({ ...prev, education: [...prev.education, { id: generateId(), institutionName: '', degree: '', graduationYear: '', description: '', isFormal }]}));
  }, []);
  const updateEducation = useCallback((index: number, field: keyof EducationEntry, value: string | boolean) => {
    setCvData(prev => ({ ...prev, education: prev.education.map((edu, i) => i === index ? { ...edu, [field]: value } : edu)}));
  }, []);
  const removeEducation = useCallback((id: string) => {
    setCvData(prev => ({ ...prev, education: prev.education.filter(edu => edu.id !== id)}));
  }, []);

  // Work Experience Handlers
  const addWorkExperience = useCallback(() => {
    setCvData(prev => ({ ...prev, workExperience: [...prev.workExperience, { id: generateId(), activityName: '', location: '', clientName: '', companyName: '', responsibilities: [''], startDate: '', endDate: '', jobTitle: '', employmentStatus: 'Tidak Tetap', referenceInfo: 'Terlampir' }]}));
  }, []);
  const updateWorkExperience = useCallback((index: number, field: keyof WorkExperienceEntry, value: string | string[]) => {
    setCvData(prev => ({ ...prev, workExperience: prev.workExperience.map((exp, i) => i === index ? { ...exp, [field]: value } : exp)}));
  }, []);
  const removeWorkExperience = useCallback((id: string) => {
    setCvData(prev => ({ ...prev, workExperience: prev.workExperience.filter(exp => exp.id !== id)}));
  }, []);
  
  // Responsibility Handlers
  const addResponsibility = useCallback((expIndex: number) => {
    setCvData(prev => ({ ...prev, workExperience: prev.workExperience.map((exp, i) => i === expIndex ? { ...exp, responsibilities: [...exp.responsibilities, ''] } : exp)}));
  }, []);
  const updateResponsibility = useCallback((expIndex: number, respIndex: number, value: string) => {
    setCvData(prev => ({ ...prev, workExperience: prev.workExperience.map((exp, i) => i === expIndex ? { ...exp, responsibilities: exp.responsibilities.map((resp, j) => j === respIndex ? value : resp) } : exp)}));
  }, []);
  const removeResponsibility = useCallback((expIndex: number, respIndex: number) => {
    setCvData(prev => ({ ...prev, workExperience: prev.workExperience.map((exp, i) => i === expIndex ? { ...exp, responsibilities: exp.responsibilities.filter((_, j) => j !== respIndex)} : exp)}));
  }, []);

  // Skill Handlers
  const addSkill = useCallback(() => {
    setCvData(prev => ({ ...prev, skills: [...prev.skills, ''] }));
  }, []);
  const updateSkill = useCallback((index: number, value: string) => {
    setCvData(prev => ({ ...prev, skills: prev.skills.map((skill, i) => i === index ? value : skill)}));
  }, []);
  const removeSkill = useCallback((index: number) => {
    setCvData(prev => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index)}));
  }, []);

  // Declaration Handlers
  const handleIntegrityStatementChange = useCallback((value: string) => {
    setCvData(prev => ({...prev, integrityStatement: value.split('\n')}));
  }, []);
  const handlePenaltyStatementChange = useCallback((value: string) => {
    setCvData(prev => ({...prev, penaltyStatement: value}));
  }, []);
  const handleClosingSignatureChange = useCallback(<K extends keyof CVData['closingSignature']>(key: K, value: string) => {
      setCvData(prev => ({ ...prev, closingSignature: { ...prev.closingSignature, [key]: value }}));
  }, []);
  const handleApproverSignatureChange = useCallback(<K extends keyof CVData['approverSignature']>(key: K, value: string) => {
      setCvData(prev => ({ ...prev, approverSignature: { ...prev.approverSignature, [key]: value }}));
  }, []);
  
  const resetCVData = useCallback((confirm: boolean = true) => {
    if (!confirm || window.confirm("Are you sure you want to reset all data? This cannot be undone.")) {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      setCvData(JSON.parse(JSON.stringify(DEFAULT_CV_DATA)));
    }
  }, []);

  return {
    cvData,
    handlePersonalDataChange,
    handleLanguageProficiencyChange,
    addEducation, updateEducation, removeEducation,
    addWorkExperience, updateWorkExperience, removeWorkExperience,
    addResponsibility, updateResponsibility, removeResponsibility,
    addSkill, updateSkill, removeSkill,
    handleIntegrityStatementChange,
    handlePenaltyStatementChange,
    handleClosingSignatureChange,
    handleApproverSignatureChange,
    resetCVData,
  };
};