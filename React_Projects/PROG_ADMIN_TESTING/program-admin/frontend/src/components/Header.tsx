import { LogOut } from 'lucide-react';
import { useAppDispatch, useAppSelector, useAuth } from '../hooks/useAuth';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MemberInfo } from '../types/member';
import React, { useEffect, useRef, useState } from 'react';
import { setSelectedPromoFolder } from '../store/slices/authSlice';
import { ApiService } from "../services/APIServices";
import { setSelectedProgram } from "../store/slices/authSlice";
import { MdArrowForwardIos } from 'react-icons/md';


export default function Header() {
  const { logout } = useAuth();
  const member: MemberInfo | null = useAppSelector((state) => state.auth.member);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedProgram, setSelectedProgramState] = useState('');
  const hasRun = useRef(false);

  const handleLogout = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      logout();
      navigate('/login');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  useEffect(() => {
    if (!hasRun.current) {
      fetchProducts();
      hasRun.current = true;
    }
  }, []);

  const fetchPromoFolders = async (selectedProgram: any) => {
    if (!selectedProgram) return; // Ensure selectedProgram is defined before making the API call

    try {
      const data = await ApiService.getPromoRuleFolder(selectedProgram);
      if (data.length) {
        setSelectedPromoFolder({ name: data[0].name, id: data[0]._id });
        dispatch(setSelectedPromoFolder({ name: data[0].name, id: data[0]._id }));
      }
    } catch (err) {
      console.error("Failed to fetch rulefolders");
    }
  };

  useEffect(() => {
    fetchPromoFolders(selectedProgram);
  }, [selectedProgram]); // Depend on selectedProgram

  // const handleToggleSideBar = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   dispatch(setIsSideBarMinimized(true));
  // };

  const fetchProducts = async () => {
    try {
      const data: Program[] = await ApiService.getPrograms();
      setPrograms(data);
      if (data.length > 0) {
        setSelectedProgram(data[0]._id); // Set the default selected program
        dispatch(setSelectedProgram(data[0]._id));
        fetchPromoFolders(data[0]._id);
      }
    } catch (error) {
      console.error('Error fetching account data:', error);
    }
  };

  const handleProgramChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const programId = e.target.value;
    setSelectedProgramState(programId); // Update local state
    dispatch(setSelectedProgram(programId)); // Dispatch action to update the store
  };

  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x); // Split the path into segments
  const formatBreadcrumb = (name: string) => {
    return name
      .replace(/-/g, ' ') // Replace dashes with spaces
      .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize first letter of each word
  };


  const generateBreadcrumbs = () => {

    return pathnames.map((name, index) => {
      const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
      const isLast = index === pathnames.length - 1;

      return (
        <span key={routeTo} className="flex items-center">
          <Link to={routeTo} className={`${isLast ? 'font-bold text-black' : 'hover:underline text-orange-500 '}`}>
            {formatBreadcrumb(name)} {/* Convert dashes to spaces for readability */}
          </Link>
          {!isLast && <MdArrowForwardIos className="text-orange-500 p-1" size={16} />}
        </span>
      );
    });
  };




  return (
    <div className="flex flex-col w-full">
      {/* Breadcrumbs (Only if pathnames.length > 1) */}
      {pathnames.length > 1 && (
        <div className="flex items-center justify-between border-gray-300 w-full">
          <nav className="m-4 flex items-center rounded-full bg-[#f6ece1] p-3 hover:bg-[#f6ece1]">
            {generateBreadcrumbs()}
          </nav>

          {/* Program selection & User Info (Stays at top right) */}
          <div className="flex items-center space-x-4">
            {programs.length > 0 && (
              <div>
                <select
                  id="programs"
                  name="programs"
                  value={selectedProgram}
                  onChange={handleProgramChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  {programs.map((program) => (
                    <option key={program._id} value={program._id}>
                      {program.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <span className="text-gray-700 font-medium">{member?.UserName}</span>
            <LogOut size={28} color="black" strokeWidth={1.5} className="mr-2" onClick={handleLogout} />
          </div>
        </div>
      )}

      {/* If only one pathname, show program selection & user info at the bottom */}
      {pathnames.length === 1 && (
        <div className="flex items-end justify-end py-4 px-4 border-t border-gray-300 w-full">
          <div className="flex items-center space-x-4">
            {programs.length > 0 && (
              <div>
                <select
                  id="programs"
                  name="programs"
                  value={selectedProgram}
                  onChange={handleProgramChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  {programs.map((program) => (
                    <option key={program._id} value={program._id}>
                      {program.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <span className="text-gray-700 font-medium">{member?.UserName}</span>
            <LogOut size={28} color="black" strokeWidth={1.5} className="mr-2" onClick={handleLogout} />
          </div>
        </div>
      )}
    </div>
  );


}