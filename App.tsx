
import React, { useState, useCallback } from 'react';
import { useCVData } from './hooks/useCVData';
import { useLanguage } from './contexts/LanguageContext';
import EditorView from './components/EditorView';
import BottomNav from './components/BottomNav';
import StartScreen from './components/StartScreen';
import TemplateGalleryView from './components/TemplateGalleryView';
import { TemplateId } from './types';

export type NavId = 'profile' | 'templates';

const App: React.FC = () => {
  const { t } = useLanguage();
  const { 
    cvData, 
    resetCVData,
    ...restOfHandlers 
  } = useCVData();
  
  const [isEditing, setIsEditing] = useState(false);
  const [activeNav, setActiveNav] = useState<NavId>('profile');
  
  const [selectedTemplateId, setSelectedTemplateId] = useState<TemplateId>('tasya');

  const handleNavigate = (navId: NavId) => {
      setActiveNav(navId);
  };

  const handleCreateCV = () => {
    // When "Create CV" is clicked, reset the data and navigate to the template selection screen.
    resetCVData(false); // reset without confirm
    setActiveNav('templates');
  };
  
  const handleSelectTemplate = (templateId: TemplateId) => {
    // After a template is selected, set the template and go to the editor.
    setSelectedTemplateId(templateId);
    setIsEditing(true);
    setActiveNav('profile'); // Return nav to 'profile' so editor exit is consistent
  };

  const handleExitEditor = () => {
    setIsEditing(false);
    setActiveNav('profile'); // Return to the profile/start screen when exiting editor
  };

  const renderMainView = () => {
    switch (activeNav) {
      case 'profile':
        return <StartScreen onStartCreating={handleCreateCV} />;
      case 'templates':
        return <TemplateGalleryView onSelectTemplate={handleSelectTemplate} />;
      default:
        // This case should ideally not be hit if activeNav is managed correctly
        return <StartScreen onStartCreating={handleCreateCV} />;
    }
  };
  
  if (isEditing) {
    return (
      <EditorView
        cvData={cvData}
        templateId={selectedTemplateId}
        onExitEditor={handleExitEditor}
        {...restOfHandlers}
      />
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      <main className="flex-grow overflow-hidden">
        {renderMainView()}
      </main>
      <BottomNav active={activeNav} onNavigate={handleNavigate} />
    </div>
  );
};

export default App;