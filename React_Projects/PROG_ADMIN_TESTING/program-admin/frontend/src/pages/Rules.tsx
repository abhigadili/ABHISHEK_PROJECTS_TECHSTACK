const RulesPage = () => {
    return (
        <div className="bg-white rounded-lg shadow-md border border-[1px] border-gray-300 border-solid">
            <div className="border-b border-b-[1px] border-gray-300 border-solid">
                <h2 className="text-xl font-bold p-6">Rules</h2>
            </div>
            <form className="space-y-4 p-6">
                <div>
                    <p className="text-gray-600 mb-6">
                        Select from our pre-built templates or create your own custom rule from scratch
                    </p>

                    <div className="flex space-x-4 mb-8">
                        <Card title="Loyalty Points Reward" selected />
                        <Card title="Cashback Rewards" />
                        <Card title="Custom Rules" custom />
                    </div>

                    <RuleDetails />

                    <button className="mt-6 bg-blue-600 text-white py-2 px-4 rounded-lg">
                        + Create New Rule
                    </button>
                </div>
            </form>

        </div>
    );
};

const Card = ({ title, selected, custom }: any) => (
    <div className={`flex-1 p-4 border ${selected ? 'border-blue-500' : 'border-gray-300'} rounded-lg`}>
        <h3 className="font-semibold">{title}</h3>
        {!custom && (
            <>
                <div className="flex flex-col mt-2">
                    <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-lg text-xs mb-2">Generic</span>
                    <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-lg text-xs mb-2">Mix and Match</span>
                </div>
                <p className="mt-2 text-gray-600">Bonus Types:</p>
                <div className="flex flex-col mt-1">
                    <label className="flex items-center">
                        <input type="radio" name="bonus" className="form-radio text-blue-500" />
                        <span className="ml-2 text-gray-700">Points</span>
                    </label>
                    <label className="flex items-center">
                        <input type="radio" name="bonus" className="form-radio text-blue-500" />
                        <span className="ml-2 text-gray-700">Multiplier</span>
                    </label>
                </div>
            </>
        )}
        {custom && (
            <p className="mt-2 text-gray-600">Create your own custom rule from scratch</p>
        )}
    </div>
);


const RuleDetails = () => (
    <div className="bg-white border border-gray-300 rounded-lg p-4">
        <h4 className="font-semibold mb-4">Loyalty Points Reward Rule 01</h4>
        <div className="mb-4">
            <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs">When</span>
            <span className="ml-2 text-gray-700">all of the following conditions are met:</span>
        </div>
        <div className="flex items-center space-x-2 mb-4">
            <select className="border border-gray-300 rounded-lg p-2">
                <option>Select Condition</option>
            </select>
            <select className="border border-gray-300 rounded-lg p-2">
                <option>is equal to</option>
            </select>
            <input type="text" className="border border-gray-300 rounded-lg p-2 flex-1" placeholder="Enter value" />
            <button className="text-gray-500 hover:text-gray-700">
                <i className="fas fa-times"></i>
            </button>
        </div>
        <button className="text-blue-600">+ Add Condition</button>

        <div className="mt-6 mb-4">
            <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Then</span>
            <span className="ml-2 text-gray-700">perform these actions:</span>
        </div>
        <div className="flex items-center space-x-2 mb-4">
            <select className="border border-gray-300 rounded-lg p-2">
                <option>Select Action</option>
            </select>
            <input type="text" className="border border-gray-300 rounded-lg p-2 flex-1" placeholder="Enter value" />
            <button className="text-gray-500 hover:text-gray-700">
                <i className="fas fa-times"></i>
            </button>
        </div>
        <button className="text-blue-600">+ Add Action</button>
    </div>
);

export default RulesPage;
