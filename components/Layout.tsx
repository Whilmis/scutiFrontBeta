
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import CreateModal from './CreateModal';

interface LayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onLogout }) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-scuti-dark">
      {/* Background Blobs for Atmosphere */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Sidebar Navigation */}
      <Sidebar onCreateClick={() => setIsCreateModalOpen(true)} />

      {/* Main Content Viewport */}
      <main className="flex-1 overflow-y-auto relative z-10 no-scrollbar">
        {children}
      </main>

      {/* Shared Create Modal */}
      <CreateModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </div>
  );
};

export default Layout;
