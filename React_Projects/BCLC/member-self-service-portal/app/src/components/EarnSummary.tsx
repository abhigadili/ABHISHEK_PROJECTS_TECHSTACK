import { formatCurrency, formatNumber } from "../utils/calculations";
import { IEarnSummary } from "../types";

interface EarnSummaryProps {
    earnSummary: IEarnSummary
}

const EarnSummary = ({ earnSummary }: EarnSummaryProps) => (
    <>
        {earnSummary && !!Object.keys(earnSummary).length && (
            <div className="space-y-4">
                <label className="font-medium text-gray-900 mb-3">
                    Earn Summary
                </label>
                {Object.keys(earnSummary).map((key) => (
                    <div key={key} className="text-gray-600 text-sm">
                        <h3 className="font-medium text-gray-900 mb-3">{key}</h3>
                        {earnSummary[key].map((x: any, index: number) => (
                            <div key={index} className="flex justify-between py-1">
                                <div className={`text-left ${x.color === 'green' && 'text-green-500'} ${x.description === (x.varName + ' ' + key) && 'font-bold'}`}>{x.description}</div>
                                <div className={`text-right ${x.color === 'green' && 'text-green-500'} ${x.description === (x.varName + ' ' + key) && 'font-bold'}`}>{x.currencyCode !== 'Points' ? formatCurrency(x.value) : formatNumber(x.value)}</div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        )}
    </>
);

export default EarnSummary;
