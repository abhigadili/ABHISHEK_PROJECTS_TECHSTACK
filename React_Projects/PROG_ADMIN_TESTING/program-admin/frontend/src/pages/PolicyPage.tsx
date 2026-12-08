// import React, { useEffect, useState } from "react";
// import { MdMoreVert, MdEdit, MdDelete, MdClose, MdSearch, MdRefresh, MdAdd } from "react-icons/md";
// import { useNavigate } from "react-router-dom";
// import { ApiService } from "../services/APIServices";
// import { useSelector } from "react-redux";
// import moment from "moment";
// import PolicyPagination from "./PolicyPagination";

// const policyTypes = ["Promo", "Streak", "Reward", "Purse"];
// const statuses = ["Active", "Inactive", "Draft"];
// const priorities = [1, 2, 3, 4, 5, 6, 7, 8, 9];
// const users = ["John Smith", "Sarah Johnson", "Mike Wilson"];

// const PolicyPage: React.FC = () => {
//     const navigate = useNavigate();
//     const [openMenuId, setOpenMenuId] = useState<string | null>(null);
//     const [policies, setPolicies] = useState<any[]>([]);
//     const [loading, setLoading] = useState<boolean>(true);
//     const [error, setError] = useState<string | null>(null);
//     const selectedProgram = useSelector((state: any) => state.auth.selectedProgram);
//     const selectedPromoFolder = useSelector((state: any) => state.auth.selectedPromoFolder);

//     // Toggle menu function
//     const toggleMenu = (policyId: string) => {
//         setOpenMenuId(openMenuId === policyId ? null : policyId);
//     };

//     // Close menu when clicking outside
//     const handleClickOutside = () => {
//         setOpenMenuId(null);
//     };

//     const [filters, setFilters] = useState({
//         search: "",
//         policyType: "",
//         status: "",
//         priority: "",
//         createdBy: "",
//         updatedBy: "",
//     });

//     // Pagination state
//     const [currentPage, setCurrentPage] = useState(1);
//     const policiesPerPage = 5;

//     const updateFilter = (key: string, value: string) => {
//         setFilters((prev) => ({ ...prev, [key]: value }));
//         setCurrentPage(1); // Reset to first page when filtering
//     };

//     const clearFilters = () => {
//         setFilters({ search: "", policyType: "", status: "", priority: "", createdBy: "", updatedBy: "" });
//         setCurrentPage(1);
//     };

//     const filteredPolicies = policies.filter((policy) => {
//         return (
//             (filters.search === "" ||
//                 policy.name.toLowerCase().includes(filters.search.toLowerCase()) ||
//                 policy?.description.toLowerCase().includes(filters.search.toLowerCase())) &&
//             (filters.policyType === "" || policy.policyType === filters.policyType) &&
//             (filters.status === "" || policy.status === filters.status) &&
//             (filters.priority === "" || policy.priority === Number(filters.priority)) &&
//             (filters.createdBy === "" || policy.createdBy.login === filters.createdBy) &&
//             (filters.updatedBy === "" || policy.updatedBy.login === filters.updatedBy)
//         );
//     });

//     const formatDate = (isoString: string) => {
//         return isoString ? moment(isoString).format("MMMM D, YYYY h:mm A") : '';
//     };

//     const fetchPolicies = async (policyType: string) => {
//         if (!selectedProgram || (!selectedPromoFolder && policyType === 'Promo')) return; // Ensure selectedProgram is defined before making the API call

//         try {
//             setLoading(true);
//             let data = await ApiService.getPolicies(policyType, selectedProgram, selectedPromoFolder?.id);
//             data = data.map((a: any) => ({ ...a, status: 'Active', description: a.desc ?? '', policyType: policyType }))

//             setPolicies((prev) => [...prev, ...data]);
//         } catch (err) {
//             setError("Failed to fetch policies");
//         } finally {
//             setLoading(false);
//         }
//     };

//     const fetchAllPolicies = async () => {
//         setPolicies([]);
//         setCurrentPage(1);
//         fetchPolicies('Promo');
//         fetchPolicies('Reward');
//         fetchPolicies('Purse');
//     }

//     useEffect(() => {
//         console.log('in')
//         const login = policies.map((policy)=> policy.createdBy?.login);
//         console.log('login', login)
//     }, [policies]);

//     // Fetch policies when the component mounts
//     useEffect(() => {
//         fetchAllPolicies();
//     }, [selectedProgram]); // Depend on selectedProgram

//     // Pagination logic
//     // const totalPages = Math.ceil(filteredPolicies.length / policiesPerPage);
//     const paginatedPolicies = filteredPolicies.slice(
//         (currentPage - 1) * policiesPerPage,
//         currentPage * policiesPerPage
//     );


//     return (
//         <div className="p-6" onClick={handleClickOutside}>
//             {/* Header */}
//             <div className="flex justify-between items-center mb-6">
//                 <div className="items-right gap-4">
//                     <h1 className="text-3xl font-bold">Policies</h1>
//                     <h4 className="text-[#3c74b1] font-medium">Manage and create policy rules</h4>
//                 </div>

//                 <div className="flex items-center gap-4">
//                     <button className="flex items-center px-4 py-2 text-lg border-none rounded-md" onClick={() => { fetchAllPolicies() }}>
//                         <MdRefresh className="mr-2" size={20} />
//                         Sync
//                     </button>
//                     <button
//                         className="flex items-center px-4 py-2 bg-orange-500 text-white rounded-md"
//                         onClick={() => navigate("/policies/create-policy")}
//                     >
//                         <MdAdd className="mr-2" size={20} />
//                         New Policy
//                     </button>
//                 </div>
//             </div>

//             {/* Filters Section */}
//             <div className="bg-white p-4 rounded-md shadow-md mb-4">
//                 <div className="flex flex-wrap items-center gap-4 w-full">
//                     {/* Search Bar */}
//                     <div className="flex items-center border border-gray-300 rounded-md px-3 py-1 w-full sm:w-64">
//                         <MdSearch className="text-gray-500" size={20} />
//                         <input
//                             type="text"
//                             placeholder="Search policies..."
//                             className="ml-2 outline-none w-full border-none"
//                             value={filters.search}
//                             onChange={(e) => updateFilter("search", e.target.value)}
//                         />
//                     </div>

//                     {/* Dropdown Filters */}
//                     {[
//                         { label: "Policy Type", key: "policyType", options: policyTypes },
//                         { label: "Status", key: "status", options: statuses },
//                         { label: "Priority", key: "priority", options: priorities.map(String) },
//                         { label: "Created By", key: "createdBy", options: users },
//                         { label: "Updated By", key: "updatedBy", options: users },
//                     ].map((filter) => (
//                         <select
//                             key={filter.key}
//                             className="border border-gray-300 px-7 py-2 rounded-md w-full sm:w-auto flex-grow"
//                             value={filters[filter.key as keyof typeof filters]}
//                             onChange={(e) => updateFilter(filter.key, e.target.value)}
//                         >
//                             <option value="">{filter.label}</option>
//                             {filter.options.map((option) => (
//                                 <option key={option} value={option}>
//                                     {option}
//                                 </option>
//                             ))}
//                         </select>
//                     ))}
//                 </div>


//                 {/* Active Filters - Placed Below */}
//                 <div className="w-full flex flex-wrap gap-2 mt-2">
//                     {Object.entries(filters)
//                         .filter(([_, value]) => value)
//                         .map(([key, value]) => (
//                             <div key={key} className="flex items-center bg-gray-200 px-2 py-1 rounded-md text-sm">
//                                 {key.replace(/([A-Z])/g, " $1")}: {value}
//                                 <MdClose
//                                     className="ml-2 cursor-pointer"
//                                     onClick={() => updateFilter(key, "")}
//                                 />
//                             </div>
//                         ))}

//                     {/* Clear All Filters Button - Always at the End */}
//                     <button className="text-orange-500 text-sm ml-auto" onClick={clearFilters}>
//                         Clear all filters
//                     </button>
//                 </div>
//             </div>


//             {/* Policies Table */}
//             <div className="overflow-x-auto">
//                 <table className="w-full border border-gray-200">
//                     <thead>
//                         <tr className="bg-gray-100">
//                             {[
//                                 "Rule Name",
//                                 "Description",
//                                 "Policy Type",
//                                 "Status",
//                                 "Priority",
//                                 "Effective From",
//                                 "Expiring On",
//                                 "Created",
//                                 "Last Updated",
//                                 "Actions",
//                             ].map((header) => (
//                                 <th key={header} className="p-3 border border-gray-200 text-left text-sm">
//                                     {header}
//                                 </th>
//                             ))}
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {loading ? (
//                             <tr>
//                                 <td colSpan={10} className="text-center py-4 font-bold text-gray-500 bg-white">
//                                     Loading policies...
//                                 </td>
//                             </tr>
//                         ) : error ? (
//                             <tr>
//                                 <td colSpan={10} className="text-center py-4 font-bold text-red-500 bg-white">
//                                     {error}
//                                 </td>
//                             </tr>
//                         ) : paginatedPolicies.length > 0 ? (
//                             paginatedPolicies.map((policy) => (
//                                 <tr key={policy._id} className="border border-gray-200 bg-white pl-2">
//                                     <td className="p-3">{policy.name}</td>
//                                     <td className="p-3">{policy.description}</td>
//                                     <td className="p-3">
//                                         <span className={`px-2 py-1 text-xs rounded-xl  
//                         ${policy.policyType === "Promo" ? "bg-orange-100 text-orange-700"
//                                                 : policy.policyType === "Reward" ? "bg-blue-100 text-blue-700"
//                                                     : "bg-green-100 text-green-700"}`}>
//                                             {policy.policyType}
//                                         </span>
//                                     </td>
//                                     <td className="p-3">
//                                         <span className={`px-2 py-1 text-xs rounded-lg 
//                         ${policy.status === "Active" ? "bg-green-100 text-green-700"
//                                                 : "bg-red-100 text-red-700"}`}>
//                                             {policy.status}
//                                         </span>
//                                     </td>
//                                     <td className="p-3">{policy.priority}</td>
//                                     <td className="p-3">{formatDate(policy.effectiveFrom)}</td>
//                                     <td className="p-3">{formatDate(policy.effectiveTo)}</td>
//                                     <td className="p-3">
//                                         {formatDate(policy.createdAt)} <br />
//                                         <span className="text-[#3c74b1]"> {policy.createdBy?.login}</span>
//                                     </td>
//                                     <td className="p-3">
//                                         {formatDate(policy.updatedAt)} <br />
//                                         <span className="text-[#3c74b1]">{policy.updatedBy?.login}</span>
//                                     </td>
//                                     <td className="p-3 relative">
//                                         <button
//                                             className="p-2 text-gray-700 hover:bg-gray-200 rounded-full"
//                                             onClick={(e) => {
//                                                 e.stopPropagation();
//                                                 toggleMenu(policy._id);
//                                             }}
//                                         >
//                                             <MdMoreVert size={20} />
//                                         </button>
//                                         {openMenuId === policy._id && (
//                                             <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
//                                                 <button
//                                                     className="w-full flex items-center px-4 py-2 text-sm hover:bg-gray-100"
//                                                     onClick={() => navigate(`/policies/edit/${policy._id}`)}
//                                                 >
//                                                     <MdEdit className="mr-2" />
//                                                     Edit
//                                                 </button>
//                                                 <button
//                                                     className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
//                                                     onClick={() => alert(`Deleting policy: ${policy.name}`)}
//                                                 >
//                                                     <MdDelete className="mr-2" />
//                                                     Delete
//                                                 </button>
//                                             </div>
//                                         )}
//                                     </td>
//                                 </tr>
//                             ))
//                         ) : (
//                             <tr>
//                                 <td colSpan={10} className="text-center py-4 font-bold text-gray-500 bg-white">
//                                     No Data Found
//                                 </td>
//                             </tr>
//                         )}
//                     </tbody>

//                 </table>
//                 <PolicyPagination
//                     filteredPolicies={filteredPolicies}
//                     policiesPerPage={policiesPerPage}
//                     currentPage={currentPage}
//                     setCurrentPage={setCurrentPage}
//                 />
//             </div>
//         </div>
//     );
// };

// export default PolicyPage;
