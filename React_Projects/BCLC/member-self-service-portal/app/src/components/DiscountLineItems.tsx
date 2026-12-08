import { formatCurrency } from "../utils/calculations";

interface DiscountLineItemsProps {
    offers: any[]
}

const DiscountLineItems = ({ offers }: DiscountLineItemsProps) => {
    return (
        <>
            {offers.length > 0 && (
                <div className="space-y-4">
                    <div className="text-gray-600 text-sm">
                        {offers.map((x: any, index: number) => (
                            <div key={index} className="flex justify-between py-1">
                                <div className="text-left text-green-500">
                                    {x.label}
                                </div>
                                <div className="text-right text-green-500">
                                    {formatCurrency(x.value)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
};

export default DiscountLineItems;
