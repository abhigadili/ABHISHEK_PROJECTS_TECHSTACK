import React, { useState } from 'react';
import { FiSettings, FiClock } from 'react-icons/fi';
import GeneralConfigurationForm from './GeneralConfig';
import { FaHourglass, FaUsers } from "react-icons/fa6";
import { BiSolidZap } from "react-icons/bi";
import { FaBox } from "react-icons/fa";
import SchedulePromoPage from './Schedules';
import LimitsAndBudgetsPage from './LimitsAndBudgets';
import LocationsPage from './Locations';
import ProductsPage from './Products';
import RulesPage from './Rules';
import { ApiService } from '../services/APIServices';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LivePreviewConfig from '../mocks/LivePreviewConfig';
import CreateRule from '../interfaces/CreateRule';

const PromoPoliciesPage: React.FC = () => {
    const [activeMenu, setActiveMenu] = useState("General Configuration");
    // const [programId, setProgramId] = useState("67a600b5c791a35c27f2694c");
    const policyFormEmptyData = { ruleExecutionType: 'Generic', bonusType: 'Points' } as CreateRule;
    const [policyFormData, setPolicyData] = useState(policyFormEmptyData);
    const navigate = useNavigate();
    const selectedProgram = useSelector((state: any) => state?.auth?.selectedProgram);
    // const selectedProgramFolders: Folder = useSelector((state: any) => state?.auth?.selectedPromoFolder);
    // const livePreview = LivePreviewConfig;
    const menuItems = [
        { name: "General Configuration", icon: <FiSettings /> },
        { name: "Schedule", icon: <FiClock /> },
        { name: "Limits & Budgets", icon: <FaUsers /> },
        { name: "Locations", icon: <FaHourglass size={16} /> },
        { name: "Products", icon: <FaBox size={16} /> },
        { name: "Rules", icon: <BiSolidZap /> },
    ];

    const updatePromoPolicyObj = (keyName: keyof CreateRule, enteredValue: never) => {
        let updatedPolicyData = { ...policyFormData };
        updatedPolicyData[keyName] = enteredValue;
        setPolicyData(updatedPolicyData);
    }

    const handlePromoPolicies = async (e: React.FormEvent) => {
        e.preventDefault();
        policyFormData["program"] = selectedProgram;
        policyFormData["isPromo"] = true;
        policyFormData["addToLog"] = true;
        policyFormData["effectiveFrom"] = new Date();
        policyFormData["primaryExpectedQty"] = 0;
        policyFormData["primaryProducts"] = { "name": "No Products Selected", "isDisabled": true, "isIncluded": true, "inclusionParams": "{}", "isWildCardSearch": false, "query": "{}" };
        try {
            const response = await ApiService.createPromoPolicy(policyFormData, 330);
            if (response) {
                navigate("/policies");
            }
        }
        catch {
            console.log('Error when creating Promo Policy', e);
        }
    };

    return (
        <div>
        {/* <div className="flex flex-row">
        <nav className="m-4 flex items-center rounded-full bg-[#f6ece1] p-3 hover:bg-[#f6ece1]">
                    <Link to="/policies" className="text-orange-500 hover:underline">Policies</Link>
                    <MdArrowForwardIos className="text-orange-500 p-1" size={20} />
                    <Link to="/policies/create-policy" className="text-orange-500 hover:underline">Create New Policy</Link>
                    <MdArrowForwardIos className="text-orange-500 p-1" size={20} />
                    <span className="ml-2 font-bold">Promo Policies</span>
                  </nav>
        </div> */}
        <div className="flex flex-row">
            
            <div className="w-2/3">
                <div className="flex flex-row">
                    <div className="w-1/4 bg-white h-screen p-4 pr-0 border-r border-r-[1px] border-gray-300 border-solid">
                        {menuItems.map((item) => (
                            <div
                                key={item.name}
                                className={`flex items-center gap-2 p-3 cursor-pointer ${activeMenu === item.name
                                    ? "bg-gray-200 text-blue-600 border-l-4 border-blue-600"
                                    : "text-gray-600 hover:bg-gray-200 pl-4"
                                    }`}
                                onClick={() => setActiveMenu(item.name)}
                            >
                                <span className="text-xl">{item.icon}</span>
                                <span>{item.name}</span>
                            </div>
                        ))}
                    </div>
                    <div className="w-3/4 bg-white h-screen p-6">
                        <div className="flex flex-col">
                            <div>
                                {activeMenu === menuItems[0].name && <GeneralConfigurationForm onChangeEvent={updatePromoPolicyObj}></GeneralConfigurationForm>}
                                {activeMenu === menuItems[1].name && <SchedulePromoPage onChangeEvent={updatePromoPolicyObj}></SchedulePromoPage>}
                                {activeMenu === menuItems[2].name && <LimitsAndBudgetsPage onChangeEvent={updatePromoPolicyObj}></LimitsAndBudgetsPage>}
                                {activeMenu === menuItems[3].name && <LocationsPage></LocationsPage>}
                                {activeMenu === menuItems[4].name && <ProductsPage></ProductsPage>}
                                {activeMenu === menuItems[5].name && <RulesPage></RulesPage>}
                            </div>
                            <div className="mt-6 p-6 items-center justify-center">
                                <div className="flex space-x-4 items-center justify-end">
                                    <button className="text-gray-600">Cancel</button>
                                    <button className="bg-gray-800 text-white px-4 py-2 rounded-md" onClick={handlePromoPolicies}>OK</button>
                                    <button className="bg-orange-200 text-gray-800 px-4 py-2 rounded-md cursor-not-allowed" disabled>Publish</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="w-1/3">
                <div className="px-6 pt-6">
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-300">
                        <h3 className="text-gray-700 text-lg font-semibold mb-3">Preview</h3>
                        <p className="text-gray-500 text-sm mb-4">Live preview of your configuration</p>
                        <div className=" bg-[#F1F5F9] p-4 rounded-xl border border-gray-300">
                            {LivePreviewConfig.map((item) =>
                                <div key={item.previewId}>
                                    <h2 className="mt-2 font-bold">{item.configName}:</h2>
                                    <div className="grid grid-cols-2 gap-2 mt-2">
                                        {item.config.map((obj: { keyName: keyof CreateRule, DisplayName: string }) =>

                                            <div key={obj.DisplayName} className="mb-2">
                                                <span className="text-gray-500 text-sm">{obj.DisplayName}:</span>
                                                <p className="text-gray-800 text-base font-medium">{policyFormData[obj.keyName] as any}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                            }
                        </div>

                    </div>
                </div>
            </div>
        </div>
        </div>
    );
};

export default PromoPoliciesPage;
