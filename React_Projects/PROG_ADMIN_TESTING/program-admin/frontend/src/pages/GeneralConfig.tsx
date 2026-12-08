import { useState } from 'react';
import { IoIosArrowForward, IoIosArrowDown } from "react-icons/io";
import { useSelector } from 'react-redux';
import { Folder } from '../types/member';
import { ApiService } from '../services/APIServices';
import { setSelectedPromoFolder } from '../store/slices/authSlice';
import { useAppDispatch } from '../hooks/useAuth';

function GeneralConfigurationForm({ onChangeEvent }: any) {
    const [ruleType, setRuleType] = useState('Generic');
    const [bonusType, setBonusType] = useState('Points');
    const [promoFolder, setPromoFolder] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [newFolderName, setNewFolderName] = useState("");
    const dispatch = useAppDispatch();
    const selectedProgram = useSelector((state: any) => state.auth.selectedProgram);
    const selectedProgramFolders: Folder = useSelector((state: any) => state?.auth?.selectedPromoFolder);

    const onChangeInputFields = (key: string, value: string) => {
        onChangeEvent(key, value);
    }

    const handleCreateFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newFolderName.trim()) {
            try {
                const resp = await ApiService.createRuleFolder({ name: newFolderName, program: selectedProgram, isPromoFolder: true });
                setSelectedPromoFolder({ name: resp.name, id: resp._id });
                dispatch(setSelectedPromoFolder({ name: resp.name, id: resp._id }));
            } catch (err) {
                console.error("Failed to fetch policies");
            } finally {
                setShowModal(false);
                setNewFolderName("");
            }
        }
    };

    return (
        // <div className="mx-auto p-4">
        <div className="bg-white rounded-lg shadow-md border border-[1px] border-gray-300 border-solid">
            <div className="border-b border-b-[1px] border-gray-300 border-solid">
                <h2 className="text-xl font-bold p-6">General Configuration</h2>
            </div>
            <form className="space-y-4 p-6">
                <div>
                    <label className="block text-sm font-medium">Rule Name *</label>
                    <input
                        type="text"
                        placeholder="Enter rule name"
                        className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={(e) => onChangeInputFields("name", e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Description</label>
                    <textarea
                        placeholder="Enter rule description"
                        className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={(e) => onChangeInputFields("desc", e.target.value)}
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Rule Type *</label>
                        <select
                            value={ruleType}
                            onChange={(e) => { setRuleType(e.target.value); onChangeInputFields("ruleExecutionType", e.target.value) }}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option label="Combo" value="Combo">Combo</option>
                            <option label="Generic" value="Generic">Generic</option>
                            <option label="Mix and Match" value="Mix and Match">Mix and Match</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Bonus Type *</label>
                        <select
                            value={bonusType}
                            onChange={(e) => { setBonusType(e.target.value); onChangeInputFields("bonusType", e.target.value) }}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option label="Cents" value="Cents">Cents</option>
                            <option label="Multiplier" value="Multiplier">Multiplier</option>
                            <option label="Points" value="Points">Points</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Bonus Value *</label>
                        <input
                            type="number"
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onChange={(e) => onChangeInputFields("bonusValue", e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Promo Folder *</label>
                        <select
                            value={promoFolder}
                            onChange={(e) => {
                                if (e.target.value === "create_new") {
                                    setShowModal(true);
                                } else {
                                    setPromoFolder(e.target.value);
                                    onChangeInputFields("ruleFolder", e.target.value);
                                }
                            }}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select folder</option>
                            {(selectedProgramFolders && [selectedProgramFolders].length > 0) ? (
                                [selectedProgramFolders].map((folder) => (
                                    <option key={folder.id} value={folder.id}>
                                        {folder.name}
                                    </option>
                                ))
                            ) : (
                                <option value="create_new">Create Promo Folder</option>
                            )}
                        </select>

                        {/* Modal */}
                        {showModal && (
                            <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
                                <div className="bg-white p-5 rounded-lg shadow-lg w-96">
                                    <h2 className="text-lg font-semibold mb-3">Create Promo Folder</h2>
                                    <input
                                        type="text"
                                        placeholder="Promo Folder Name"
                                        value={newFolderName}
                                        onChange={(e) => setNewFolderName(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg p-2 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <div className="flex justify-end space-x-2">
                                        <button
                                            onClick={() => setShowModal(false)}
                                            className="px-4 py-2 bg-gray-300 rounded-lg"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleCreateFolder}
                                            className="px-4 py-2 bg-blue-500 text-white rounded-lg"
                                        >
                                            Submit
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-md border border-gray-300">
                    <div className="flex items-center space-x-4">
                        <label className="flex items-center">
                            <input type="checkbox" className="form-checkbox" />
                            <span className="ml-2">Can Preview</span>
                        </label>
                        <label className="flex items-center">
                            <input type="checkbox" className="form-checkbox" />
                            <span className="ml-2">Add Result to Log</span>
                        </label>
                        <label className="flex items-center">
                            <input type="checkbox" className="form-checkbox" />
                            <span className="ml-2">Folder Gate Rule</span>
                        </label>
                    </div>
                </div>

                <div className="w-full mt-4">
                    <div
                        className="flex items-center gap-2 p-4 bg-gray-50 border rounded-lg cursor-pointer"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {!isOpen && <IoIosArrowForward size={22}></IoIosArrowForward>}
                        {isOpen && <IoIosArrowDown size={22}></IoIosArrowDown>}
                        <span className="text-sm font-medium text-gray-700">Advanced Options</span>

                    </div>
                    {isOpen && (
                        <div className="p-4 bg-white border-t rounded-b-lg">
                            <p className="text-sm text-gray-600">PROMO POLICIES - Advance Options Here</p>
                        </div>
                    )}
                </div>

            </form>
        </div>
        // </div>
    );
}

export default GeneralConfigurationForm;