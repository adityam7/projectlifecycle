import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useStore } from '../../store/rootStore';
import DataManagementModal from '../shared/DataManagementModal';

export default function Sidebar() {
  const { currentProject, phases } = useStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const activeClasses = "bg-surface-container-highest text-primary font-display border-l-2 border-primary pl-3";
  const inactiveClasses = "text-on-surface-variant hover:text-on-surface pl-3";
  const lockedClasses = "text-on-surface-variant opacity-40 select-none pointer-events-none pl-3";

  return (
    <aside className="w-72 h-full bg-surface-container-low flex flex-col border-r border-[#40485d]/15">
      
      {/* Header */}
      <div className="p-6 pb-8 border-b border-[#40485d]/15">
        <h1 className="font-display font-bold text-xl tracking-tight text-on-background">
          System Core
        </h1>
        <p className="font-label text-on-surface-variant text-xs uppercase tracking-wider mt-1 truncate">
          {currentProject?.title || 'No Project'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto w-full py-4 flex flex-col gap-8">
        
        {/* Dashboard Focus */}
        <section className="px-4">
          <NavLink 
            to="/" 
            className={({ isActive }) => `block py-2 text-sm transition-all ${isActive ? activeClasses : inactiveClasses}`}
          >
            Dashboard Home
          </NavLink>
        </section>

        {/* Phase List */}
        <section className="px-4">
          <div className="font-label text-xs uppercase text-on-surface-variant mb-2 px-3 tracking-wider">
            Lifecycle Phases
          </div>
          <div className="flex flex-col gap-1">
            {phases.map(phase => {
              const isActivePhase = currentProject?.currentPhaseId === phase.id;
              let itemClass = inactiveClasses;
              
              if (phase.status === 'LOCKED') itemClass = lockedClasses;
              if (phase.status === 'COMPLETED') itemClass = inactiveClasses;

              return (
                <NavLink 
                  key={phase.id}
                  to={`/phase/${phase.id}`}
                  className={({ isActive }) => `block py-2 text-sm transition-all flex items-center justify-between ${isActive || isActivePhase ? activeClasses : itemClass}`}
                >
                  <span className={phase.status === 'LOCKED' ? 'line-through decoration-[#40485d]' : ''}>
                    {phase.name}
                  </span>
                  {phase.status === 'COMPLETED' && (
                    <span className="text-secondary text-xs mr-2">✓</span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </section>

        {/* Continuous Systems */}
        <section className="px-4">
          <div className="font-label text-xs uppercase text-on-surface-variant mb-2 px-3 tracking-wider">
            Continuous Systems
          </div>
          <div className="flex flex-col gap-1">
            <NavLink to="/raid" className={({ isActive }) => `block py-2 text-sm transition-all ${isActive ? activeClasses : inactiveClasses}`}>RAID Log</NavLink>
            <NavLink to="/scope" className={({ isActive }) => `block py-2 text-sm transition-all ${isActive ? activeClasses : inactiveClasses}`}>Scope Tracker</NavLink>
            <NavLink to="/communication" className={({ isActive }) => `block py-2 text-sm transition-all ${isActive ? activeClasses : inactiveClasses}`}>Communication Logs</NavLink>
            <NavLink to="/decisions" className={({ isActive }) => `block py-2 text-sm transition-all ${isActive ? activeClasses : inactiveClasses}`}>Decision Log</NavLink>
            <NavLink to="/client-guide" className={({ isActive }) => `block py-2 text-sm transition-all ${isActive ? activeClasses : inactiveClasses}`}>Client Mgt. Guide</NavLink>
          </div>
        </section>
      </div>

      {/* Footer Settings Component */}
      <div className="p-4 border-t border-[#40485d]/15">
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="w-full text-left py-3 px-4 text-sm font-medium bg-surface-container-high rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-all flex items-center justify-between border border-[#40485d]/20"
        >
          <span>Settings & Data Sync</span>
          <span className="text-xs opacity-70">⇋</span>
        </button>
      </div>

      {isSettingsOpen && <DataManagementModal onClose={() => setIsSettingsOpen(false)} />}
    </aside>
  );
}
