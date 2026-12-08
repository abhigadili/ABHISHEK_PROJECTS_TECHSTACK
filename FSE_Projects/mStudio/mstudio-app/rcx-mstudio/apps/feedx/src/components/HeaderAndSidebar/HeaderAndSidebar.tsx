import { useState, useEffect } from 'react';
import Header from '../Header/Header';
import Sidebar from '../Sidebar/Sidebar';
import { useUtils } from '../../services/utils/useUtils';
import { useDispatch } from 'react-redux';
import { setSideBar } from '@/redux/slices/authSlice';

const HeaderAndSidebar = () => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const { setSidebarState } = useUtils();
  const dispatch = useDispatch();

  useEffect(() => {
    const checkIsMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      if (mobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const toggleSidebar = () => {
    const newState = !sidebarOpen;
    setSidebarOpen(newState);
    setSidebarState(newState);
    dispatch(setSideBar({ isSideBarOpened: newState }));
  };

  const closeSidebar = () => {
    if (isMobile) {
      setSidebarOpen(false);
      setSidebarState(false);
      dispatch(setSideBar({ isSideBarOpened: false }));
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full h-16 bg-[--md-sys-color-surface] border-b border-gray-200 z-50 shadow-sm">
        <Header toggleSidebar={toggleSidebar} />
      </header>

      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={closeSidebar}
          onTouchStart={closeSidebar}
          style={{
            top: '64px',
            height: 'calc(100vh - 64px)',
          }}
          aria-label="Close sidebar overlay"
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`
        bg-rds-surface-container border-r border-rds-outline-variant
        transition-all duration-300 ease-in-out
        fixed top-16 left-0 h-[calc(100vh-4rem)] z-40
        ${
          isMobile
            ? `w-56 transform ${
                sidebarOpen ? 'translate-x-0' : '-translate-x-full'
              }`
            : `${sidebarOpen ? 'w-56' : 'w-16'} translate-x-0`
        }
      `}
      >
        <Sidebar
          isOpen={sidebarOpen}
          onClose={closeSidebar}
          isMobile={isMobile}
        />
      </aside>
    </>
  );
};

export default HeaderAndSidebar;
