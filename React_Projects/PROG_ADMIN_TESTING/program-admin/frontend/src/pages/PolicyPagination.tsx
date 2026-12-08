interface Policy {
    _id: number;
    name: string;
    description: string;
    policyType: string;
    status: string;
    priority: string;
    effectiveFrom: string;
    effectiveTo: string;
    createdAt: string;
    updatedAt: string;
}

interface PolicyPaginationProps {
    filteredPolicies: Policy[];
    policiesPerPage: number;
    currentPage: number;
    setCurrentPage: (page: number) => void;
}

const PolicyPagination: React.FC<PolicyPaginationProps> = ({ 
    filteredPolicies, 
    policiesPerPage, 
    currentPage, 
    setCurrentPage 
}) => {
    const totalPages = Math.ceil(filteredPolicies.length / policiesPerPage);

    const getPageNumbers = () => {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    };

    const startEntry = (currentPage - 1) * policiesPerPage + 1;
    const endEntry = Math.min(currentPage * policiesPerPage, filteredPolicies.length);

    return (
        <div className="flex justify-between items-center p-3 border-t bg-white">
            <div className="text-sm text-gray-600">
                Showing {startEntry} to {endEntry} of {filteredPolicies.length} entries
            </div>

            <div className="flex items-center gap-1">
                <button
                    className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                >
                    Previous
                </button>

                {getPageNumbers().map((page) => (
                    <button
                        key={page}
                        className={`px-3 py-1 rounded ${currentPage === page ? "bg-orange-500 text-white" : "bg-gray-200"}`}
                        onClick={() => setCurrentPage(page)}
                    >
                        {page}
                    </button>
                ))}

                <button
                    className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default PolicyPagination;
