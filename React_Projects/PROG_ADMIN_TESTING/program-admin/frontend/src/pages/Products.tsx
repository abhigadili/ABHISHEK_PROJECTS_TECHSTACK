import React, { useEffect, useRef, useState } from 'react';
import { MdSearch } from 'react-icons/md';
import { ApiService } from "../services/APIServices";
import { Layers } from 'lucide-react';

interface Product {
    name: string;
    sku: string;
    cost: string;
    category: string;
    subcategory: string;
    _id: string;
    status: string;
}


function ProductsPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [sku, setSku] = useState('');
    const [name, setName] = useState('');
    const [cost, setCost] = useState('');
    const [category, setCategory] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedType, setSelectedType] = useState('Individual Selection');
    const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 15;
    const hasFetched = useRef(false);
    const selectAllRef = useRef<HTMLInputElement>(null);

    // Update the filtering logic
    const filteredProducts = products.filter(product => {
        // If no filters are set, return all products
        if (!searchTerm && !sku && !name && !cost && !category) {
            return true;
        }
    
        return (
            (!searchTerm || product.name?.toLowerCase().includes(searchTerm.toLowerCase())) &&
            (!sku || product.sku?.toLowerCase().includes(sku.toLowerCase())) &&
            (!name || product.name?.toLowerCase().includes(name.toLowerCase())) &&
            (!cost || product.cost === cost) &&
            (!category || product.category?.toLowerCase().includes(category.toLowerCase()))
        );
    });
    
    // Pagination
    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);


    useEffect(() => {
        if (!hasFetched.current) {
            fetchProducts();
            hasFetched.current = true;
        }
    }, []);

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate =
                selectedProducts.length > 0 && selectedProducts.length < currentProducts.length;
        }
    }, [selectedProducts]);

    // Select all checkbox handler
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedProducts(currentProducts.map(prod => prod._id));
        } else {
            setSelectedProducts([]);
        }
    };

    // Individual product selection handler
    const handleProductSelect = (id: string) => {
        setSelectedProducts(prev =>
            prev.includes(id)
                ? prev.filter(prodId => prodId !== id)
                : [...prev, id]
        );
    };

    const fetchProducts = async () => {
        try {
            let data = await ApiService.getProducts();
            setProducts(data);
            if (data.length > 0) {
                setSelectedType(data[0].name); // Default to first item
            }
        } catch (err) {
            console.error("Failed to fetch Products");
        }
    };

    // Pagination handlers
    const pageNumbers = [];
    for (let i = 1; i <= Math.ceil(filteredProducts.length / productsPerPage); i++) {
        pageNumbers.push(i);
    }

    return (
        <div className="bg-white rounded-lg shadow-md border border-[1px] border-gray-300 border-solid">
            <div className="border-b border-b-[1px] border-gray-300 border-solid">
                <h2 className="text-xl font-bold p-6">Products</h2>
            </div>
            <div className="p-6">
                {/* Search and Manage Named List Row */}
                <div className="flex justify-between mb-4">
                    <div className="flex items-center w-2/4 mr-4">
                        <div className="relative w-full">
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <MdSearch className="absolute left-3 top-3 text-gray-400" />
                        </div>
                    </div>
                    <button
                        className="w-1/ bg-blue-500 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-600 transition-colors"
                    >
                        <Layers className="mr-2" /> Manage Named List
                    </button>
                </div>

                {/* Filter Row */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                        <input
                            type="text"
                            value={sku}
                            onChange={(e) => setSku(e.target.value)}
                            placeholder="Enter SKU"
                            className="w-full border border-gray-300 rounded-md p-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter product name"
                            className="w-full border border-gray-300 rounded-md p-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cost</label>
                        <input
                            type="text"
                            value={cost}
                            onChange={(e) => setCost(e.target.value)}
                            placeholder="Enter cost"
                            className="w-full border border-gray-300 rounded-md p-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            placeholder="Enter category"
                            className="w-full border border-gray-300 rounded-md p-2"
                        />
                    </div>
                </div>

                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100">
                            {/* Select All Checkbox */}
                            <th className="py-2 pl-2 w-12">
                                <input
                                    type="checkbox"
                                    ref={selectAllRef}
                                    onChange={handleSelectAll}
                                    checked={selectedProducts.length === currentProducts.length && currentProducts.length > 0}
                                />
                            </th>
                            <th className="p-2 text-left">Select All</th>

                            {/* Select Type Dropdown */}
                            <th className="p-2 text-left w-48">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Select Type</label>
                                    <select
                                        value={selectedType}
                                        onChange={(e) => setSelectedType(e.target.value)}
                                        className="border border-gray-300 rounded-md p-2"
                                    >
                                        <option>Products</option>
                                    </select>
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentProducts.map((product) => (
                            <tr key={product._id} className="hover:bg-gray-50">
                                {/* Individual checkboxes */}
                                <td className="py-2 pl-4 w-12">
                                    <input
                                        type="checkbox"
                                        checked={selectedProducts.includes(product._id)}
                                        onChange={() => handleProductSelect(product._id)}
                                    />
                                </td>
                                <td className="p-2">
                                    <div className="font-semibold">{product.name}</div>
                                    <div className="text-sm text-gray-500">
                                        SKU: {product.sku}, Category: {product.category} (Product ID: {product._id})
                                    </div>
                                </td>
                                {/* Status Column */}
                                {/* <td className="p-2">
                                    <span className={`
                        px-2 py-1 rounded-full text-xs 
                        ${product.status === 'Active'
                                            ? 'bg-green-200 text-green-800'
                                            : 'bg-red-200 text-red-800'
                                        }
                    `}>
                                        {product.status}
                                    </span>
                                </td> */}
                            </tr>
                        ))}
                    </tbody>
                </table>


                {/* Pagination */}
                <div className="flex justify-center mt-4">
                    {pageNumbers.map(number => (
                        <button
                            key={number}
                            onClick={() => setCurrentPage(number)}
                            className={`mx-1 px-3 py-1 rounded ${currentPage === number
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200 text-gray-700'
                                }`}
                        >
                            {number}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default ProductsPage;
