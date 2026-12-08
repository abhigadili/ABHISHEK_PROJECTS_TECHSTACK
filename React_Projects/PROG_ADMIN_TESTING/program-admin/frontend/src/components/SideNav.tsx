import { useState } from "react";
import { MdDashboard, MdGroup, MdPolicy, MdGavel, MdBarChart, MdOutlineMoreHoriz, MdPerson, MdSettings, MdHelp } from "react-icons/md";
import { RiMenuUnfold4Line } from "react-icons/ri";
import { setIsSideBarMinimized } from "../store/slices/authSlice";
import { useAppDispatch } from "../hooks/useAuth";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import logo from '../assets/logo-small.png';

const SideNav = () => {
  const [activeMenu, setActiveMenu] = useState('');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isSideBarMinimized = useSelector((state: any) => state?.auth?.isSideBarMinimized);
  const location = useLocation();


  const toggleMenu = (menu: string) => {
    if (activeMenu !== menu || location.pathname !== menu) {
      setActiveMenu(menu);
      navigate(menu);
    }
  };

  const handleToggleSideBar = () => {
    dispatch(setIsSideBarMinimized(!isSideBarMinimized));
  };

  return (
    <div className={`bg-white-800 text-black ${!isSideBarMinimized ? 'w-60' : 'w-[5rem]'} transition-width duration-500 border-r border-r-[1px] border-gray-300 border-solid`}>
      <div className="flex items-center  m-2">

        {isSideBarMinimized && (
          <img
            src={logo}
            alt="Logo"
            className="h-100 cursor-pointer"
            onClick={() => navigate('/dashboard')}
          />
        )}
        {!isSideBarMinimized && (
          <img
            src={logo}
            alt="Logo"
            className="h-100 cursor-pointer"
            onClick={() => navigate('/dashboard')}
          />
        )}
        {!isSideBarMinimized && (<button onClick={handleToggleSideBar}>
          <RiMenuUnfold4Line className="ml-6 sidenav-svg" size={30} />
        </button>)}
      </div>
      {isSideBarMinimized && (
        <button onClick={handleToggleSideBar}>
          <RiMenuUnfold4Line className="m-4 sidenav-svg" size={30} />
        </button>
      )}



      <ul className="p-3">
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="flex items-center cursor-pointer" onClick={() => toggleMenu('dashboard')}>
              <MdDashboard className="sidenav-svg" size={35} title="Dashboard" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Dashboard</span>}
            </div>
          </button>
        </li>
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="flex items-center cursor-pointer" onClick={() => toggleMenu('members')}>
              <MdGroup className="sidenav-svg" size={35} title="Members" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Members</span>}
            </div>
          </button>
        </li>
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="flex items-center cursor-pointer" onClick={() => toggleMenu('/policies')}>
              <MdPolicy className="sidenav-svg" size={35} title="Policies" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Policies</span>}
            </div>
          </button>
        </li>
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="flex items-center cursor-pointer" onClick={() => toggleMenu('rules')}>
              <MdGavel className="sidenav-svg" size={35} title="Rules" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Rules</span>}
            </div>
          </button>
        </li>
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="flex items-center cursor-pointer" onClick={() => toggleMenu('analytics')}>
              <MdBarChart className="sidenav-svg" size={35} title="Analytics" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Analytics</span>}
            </div>
          </button>
        </li>
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="flex items-center cursor-pointer" onClick={() => toggleMenu('other')}>
              <MdOutlineMoreHoriz className="sidenav-svg" size={35} title="Other" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Other</span>}
            </div>
          </button>
        </li>
      </ul>

      <hr />

      <ul className="p-4">
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="flex items-center cursor-pointer" onClick={() => toggleMenu('profile')}>
              <MdPerson className="sidenav-svg" size={35} title="Profile" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Profile</span>}
            </div>
          </button>
        </li>
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="flex items-center cursor-pointer" onClick={() => toggleMenu('settings')}>
              <MdSettings className="sidenav-svg" size={35} title="Settings" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Settings</span>}
            </div>
          </button>
        </li>
        <li>
          <button className="w-full text-left py-4 cursor-default">
            <div className="w-full h-full flex items-center" onClick={() => toggleMenu('help')}>
              <MdHelp className="sidenav-svg" size={35} title="Help" />
              {!isSideBarMinimized && <span className="ml-5 text-lg">Help</span>}
            </div>
          </button>
        </li>
      </ul>
    </div>
  );
};

export default SideNav;