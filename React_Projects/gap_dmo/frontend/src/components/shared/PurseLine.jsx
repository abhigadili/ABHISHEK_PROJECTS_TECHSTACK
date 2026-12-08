import { Gift, Wallet } from 'lucide-react';
import { formatCurrency, formatNumber } from '../../utils/formatter';

export function PurseLine({ purse }) {
    return (<div
        key={purse.name}
        className="p-6 hover:bg-secondary-50 transition-colors"
    >
        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
                <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                    {purse.ext.type === "Points" && <Gift className="h-6 w-6" />}
                    {purse.ext.type === "Qualifying" && <Wallet className="h-6 w-6" />}
                </div>
                <div>
                    <h3 className="font-medium text-secondary-900">
                        {purse.name}
                    </h3>
                </div>
            </div>
            <p className="text-2xl font-bold text-secondary-900">
                {purse.ext.type === "Points" && formatNumber(0)}
                {purse.ext.type === "Qualifying" && formatCurrency(0)}
            </p>
        </div>
    </div>)
}