import { NavLink } from 'react-router-dom';
import { useDrawer } from '@/services/drawer/useDrawer';
import { useState, useEffect, useRef } from 'react';
import DashboardIcon from '../../../assets/icons/Dashboard.svg';
import IntegrationsIcon from '../../../assets/icons/integrations.svg';
import TemplatesIcon from '../../../assets/icons/Templates.svg';
import ConnectionsIcon from '../../../assets/icons/connection.svg';
import PartnersIcon from '../../../assets/icons/Partners.svg';
import RunHistoryIcon from '../../../assets/icons/run-history.svg';
import { useUtils } from '@/services/utils/useUtils';

const navigation = [
  { path: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { path: '/partners', label: 'Partners', icon: PartnersIcon, permission: { FX_Partner: ['read'] } },
  { path: '/connections', label: 'Connections', icon: ConnectionsIcon, permission: { FX_Connection: ['read'] } },
  { path: '/templates', label: 'Templates', icon: TemplatesIcon, permission: { FX_IntegrationTemplate: ['read'] } },
  { path: '/integrations', label: 'Integrations', icon: IntegrationsIcon, permission: { FX_Integration: ['read'] } },
  { path: '/run-history', label: 'Run History', icon: RunHistoryIcon, permission: { FX_RunHistory: ['read'] } },
];

interface SidebarProps {
  isOpen?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const { isDrawerOpen, setDrawerState } = useDrawer();
  const [expanded, setExpanded] = useState(isOpen !== undefined ? isOpen : isDrawerOpen);
  const { checkPerms } = useUtils();

  useEffect(() => {
    if (isOpen !== undefined) {
      setExpanded(isOpen);
      setDrawerState(isOpen);
    }
  }, [isOpen, setDrawerState]);

  useEffect(() => {
    if (isOpen === undefined) {
      setExpanded(isDrawerOpen);
    }
  }, [isDrawerOpen, isOpen]);

  const toggleSidebar = () => {
    const newState = !expanded;
    setExpanded(newState);
    setDrawerState(newState);
  };

  const orangeFilter = "invert(55%) sepia(93%) saturate(1752%) hue-rotate(346deg) brightness(99%) contrast(96%)";

  return (
    <nav
      className={`
        h-full bg-white border-r border-gray-200 transition-all duration-300 ease-in-out
        ${expanded ? 'w-[14rem]' : 'w-16'}
        fixed md:relative z-40 md:z-0 
        ${!expanded ? '-translate-x-full md:translate-x-0' : 'translate-x-0'}
      `}
      aria-expanded={expanded}
    >
      {/* Sidebar Backdrop for mobile - shown only when sidebar is open on mobile */}
      {expanded && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <div className="flex flex-col h-full">

        {/* Navigation links */}
        <div className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-1 py-2 flex flex-col gap-2">
            {navigation.filter(item => !item.permission || (item.permission && checkPerms(item.permission))).map((item) => (
              <li key={item.path} className="h-[48px]">
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `
                    group relative flex items-center py-4 text-sm font-medium text-[16px]
                    ${expanded ? 'px-6' : 'justify-center px-0'}
                    ${isActive ? 'text-orange-500 bg-orange-50 hover:bg-[#FFE1D1]' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'}
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-opacity-50
                  `}
                  title={item.label}
                >
                  {/* Left border indicator for active state */}
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-0 bottom-0 w-1 bg-orange-500"></span>
                      )}
                      <img
                        src={item.icon}
                        alt={item.label}
                        className={`w-5 h-5 ${expanded ? 'mr-3' : ''}
                          ${({ isActive }: any) => isActive ? 'filter-orange-500' : 'filter-gray-700'}
                          transition-colors duration-200
                        `}
                        style={{
                          filter: isActive ? orangeFilter : 'none'
                        }}
                        aria-hidden="true"
                      />
                      {expanded && <span className="ml-1">{item.label}</span>}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;