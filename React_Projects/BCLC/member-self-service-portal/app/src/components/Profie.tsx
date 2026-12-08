import { ChevronDownIcon, ChevronUpIcon, CircleUserRound, UserRoundSearch } from 'lucide-react';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { LoyaltyContext } from '../App';
import { fetchMemberData } from '../services/member/MemberService';
import { setMember } from '../store/reducers/member-reducer';
import { AppDispatch, RootState } from '../store/store';
import { formatNumber } from '../utils/calculations';
import { useAppContext } from './AppContext';


const Profile: React.FC = () => {
  const { refresh, startLoading, completeLoading, appConfig } = useAppContext();
  const { loyaltyId, setLoyaltyId } = useContext(LoyaltyContext);


  const member: any = useSelector((state: RootState) => state.member);
  const dispatch = useDispatch<AppDispatch>();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [lid, setLid] = useState<string>(loyaltyId);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getMember();
  }, [refresh, loyaltyId]);


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getMember = async () => {
    startLoading();
    const memberInfo: any = await fetchMemberData(appConfig.config.REST_URL, loyaltyId);
    completeLoading();
    dispatch(setMember(memberInfo));
    // setLid(memberInfo.loyaltyId);
  };

  const switchMember = () => {
    localStorage.setItem('lid', lid);
    setLoyaltyId(lid);
    setDropdownOpen(false);
  };

  return (
    (!!Object.keys(member.member).length) && (
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div className="flex items-center justify-center">
            <CircleUserRound className="w-7 h-7" />
          </div>
        </div>
        <div className="ml-2 flex flex-col">
          <span className="text-lg font-semibold">
            {member.member.firstName} {member.member.lastName}
          </span>
          <div className="relative" ref={dropdownRef}>
            <span className="text-sm flex items-center cursor-pointer" onClick={() => setDropdownOpen(!dropdownOpen)}>
              {member.member.tiers[0].level.name} | {formatNumber(member.member.purses.find((x: any) => x.name === 'Anywhere Points')?.availBalance) ?? 0 ?? 0}
              <button
                className="ml-2 text-gray-500 hover:text-gray-700 focus:outline-none"
              >
                {dropdownOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
              </button>
            </span>
            {dropdownOpen && (
              <div className="absolute mt-2 bg-white border rounded shadow-lg p-4 w-60 right-0">
                <label htmlFor="loyalty-id" className="block text-sm font-medium text-gray-700 mb-1">
                  Switch Member
                </label>
                <div className="relative">
                  <input
                    id="loyalty-id"
                    type="text"
                    value={lid}
                    onChange={(e) => setLid(e.target.value)}
                    className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50 pl-3 pr-10"
                    placeholder="Enter Loyalty ID"
                  />
                  <button
                    onClick={() => switchMember()}
                    className="absolute inset-y-0 right-0 px-2 flex items-center text-blue-500 hover:text-blue-700"
                  >
                    <UserRoundSearch className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  );
};

export default Profile;
