export type TemplateId = 'tasya' | 'shawn' | 'prema';

export interface PersonalData {
  fullName: string;
  proposedPosition: string; 
  lastCompany: string;
  placeOfBirth: string; 
  dateOfBirth: string;
  nationality: string;
  email: string;
  phone: string;
  address: string;
  profileSummary: string;
}

export interface EducationEntry {
  id: string;
  institutionName: string;
  degree: string; 
  graduationYear: string;
  description: string;
  isFormal: boolean;
}

export interface WorkExperienceEntry {
  id: string;
  activityName?: string;
  location: string;
  clientName?: string;
  companyName: string;
  responsibilities: string[];
  startDate: string;
  endDate: string;
  jobTitle: string;
  employmentStatus: string;
  referenceInfo?: string;
}

export interface CVData {
  personalData: PersonalData;
  education: EducationEntry[];
  workExperience: WorkExperienceEntry[];
  skills: string[];
  languageProficiency: {
    indonesia: string;
    inggris: string;
    setempat: string;
  };
  integrityStatement: string[];
  penaltyStatement: string;
  closingSignature: {
      date: string;
      name: string;
      position: string;
  };
  approverSignature: {
      company: string;
      name: string;
      position: string;
  };
}