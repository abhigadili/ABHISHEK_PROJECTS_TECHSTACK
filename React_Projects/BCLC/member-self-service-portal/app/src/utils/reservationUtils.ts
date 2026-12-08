import { FBTransaction, IEarnSummary, Reservation, SpaTransaction } from "../types";
import { calculateNights, formatDateForInput } from "./dateUtils";

export const generateReservationNumber = (): string => {
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return Array.from({ length: 6 })
    .map(() => chars[Math.floor(Math.random() * chars.length)])
    .join("");
};

export const getCheckinPayload = (memberId: string, reservation: Reservation, location: string) => ({
  type: "Checkin",
  srcChannelType: "Web",
  srcChannelID: location,
  currencyCode: "CAD",
  memberID: memberId,
  date: new Date().toISOString(),
  ext: {
    lob: "Hotel",
    folioId: reservation.folioId,
  },
});

export const balancePayload = (loyaltyId: string, location: string) => ({
  type: 'Personalization',
  date: new Date().toISOString(),
  srcChannelType: 'Web',
  couponCode: 'Balance',
  srcChannelID: location,
  loyaltyID: loyaltyId
});

export const getRepricePayload = (loyaltyID: string, reservation: Reservation) => {
  const nights = calculateNights(reservation.checkIn, reservation.checkOut);
  return {
    type: "Reprice Ticket",
    srcChannelType: "Web",
    srcChannelID: "Corporate",
    currencyCode: "CAD",
    loyaltyID: loyaltyID,
    lineItems: getProductLineItems(reservation),
    tenderItems: [],
    value: (reservation.room.cost * nights) + (reservation.room.cost * 0.1),
    date: new Date().toISOString(),
  };
};

export const getAccrualPayload = (
  loyaltyId: string,
  reservation: Reservation,
  reprice: any,
  location: string,
  pointsApplied: number = 0,
  pointsConversionRate: number = 0,
  purse: string
) => {
  const lineItems = getLineItems(reprice, reservation, pointsApplied, pointsConversionRate);
  return {
    type: "Accrual",
    srcChannelType: "Web",
    srcChannelID: location,
    currencyCode: "CAD",
    loyaltyID: loyaltyId,
    lineItems: lineItems,
    bestOffers: reprice.bestOffers ?? [],
    tenderItems: [],
    value: lineItems.reduce((acc:number, item: any) => item.itemAmount + acc, 0),
    date: getDateAndTime(reservation.checkOut),
    ext: {
      lob: "Hotel",
      purse: purse,
      folioId: reservation.folioId,
      folioClose: true,
      pointsApplied,
      hotel: {
        "checkInDate": new Date(reservation.checkIn).toISOString(),
        "checkOutDate": new Date(reservation.checkOut).toISOString(),
      }
    },
  };
};

const getProductLineItems = (reservation: Reservation, pointsApplied: number = 0, pointsConversionRate: number = 0) => {
  const nights = calculateNights(reservation.checkIn, reservation.checkOut);
  const totalAmount = reservation.room.cost * nights;
  const totalForTax = totalAmount- (pointsApplied* pointsConversionRate);

  return [
    {
      type: "Normal",
      lineNo: 1,
      itemSKU: reservation.room.sku,
      itemPrice: reservation.room.cost,
      itemAmount: totalAmount,
      quantity: nights,
    },
    {
      type: "Tax",
      lineNo: 2,
      itemSKU: "Tax",
      itemPrice: totalForTax * 0.1,
      itemAmount: totalForTax * 0.1,
      quantity: 1,
      isVoid: false,
    },
  ];
};

const getLineItems = (reprice: any, reservation: Reservation, pointsApplied: number, pointsConversionRate: number) => {
  let lineItems =
    reprice?.repricedTicket?.lineItems ||
    getProductLineItems(reservation, pointsApplied, pointsConversionRate).map((item: any, index: number) => {
      const { product, ...rest } = item; // Destructure and remove the 'product' key if it exists
      return {
        ...rest,
        lineNo: index + 1,
      };
    });

  if (pointsApplied) {
    lineItems = [
      ...lineItems,
      {
        itemNo: lineItems.length + 1,
        itemSKU: "Points Applied",
        itemPrice: -(pointsApplied * pointsConversionRate),
        quantity: 1,
        itemAmount: -(pointsApplied * pointsConversionRate),
        type: "Discount",
      },
    ];
  }

  return lineItems;
};

const getFBLineItems = (
  transactions: (FBTransaction | SpaTransaction)[]
): any[] => {
  return transactions.flatMap((transaction) => {
    if (
      transaction.reprice &&
      transaction.reprice.repricedTicket?.lineItems
    ) {
      // Explicitly type the destructured lineItems
      return transaction.reprice.repricedTicket.lineItems.map(
        (lineItem: { product?: any;[key: string]: any }) => {
          const { product, ...rest } = lineItem; // Remove 'product' key
          return rest;
        }
      );
    }

    // Use type narrowing to differentiate between FBTransaction and SpaTransaction
    if ("items" in transaction && transaction.items) {
      return transaction.items.map((item, index) => ({
        itemNo: index + 1,
        itemSKU: item.itemId,
        itemPrice: item.price,
        quantity: item.quantity,
        itemAmount: item.price * item.quantity,
        type: "Normal",
        description: item.name,
      }));
    }

    if ("services" in transaction && transaction.services) {
      return transaction.services.map((service, index) => ({
        itemNo: index + 1,
        itemSKU: service.serviceId,
        itemPrice: service.price,
        quantity: 1,
        itemAmount: service.price,
        type: "Normal",
        description: service.name,
      }));
    }

    // If neither items nor services exist, return an empty array
    return [];
  });
};

const getDateAndTime = (transcationDateStr: string) => {
  const currentISOTime = new Date().toISOString();
  const timePart = currentISOTime.split('T')?.[1] || '';
  return formatDateForInput(transcationDateStr) + 'T' + timePart;
};

const twoDecimalNumber = (number = 0) => parseFloat(number.toFixed(2));

const upsertTaxItem = (lineItems: any, newTaxItem: any, key: string) => {
  const taxIndex = lineItems.findIndex((item: any) => item.type === key);

  if (taxIndex !== -1) {
    lineItems[taxIndex] = newTaxItem;
  } else {
    lineItems.push(newTaxItem);
  }

  return lineItems;
}


export const getFBSpaPayload = (loyaltyID: string, transactions: FBTransaction[] | SpaTransaction[] = [], lob: 'Spa' | 'FB', folioClose: boolean, location: string, activityType: 'Accrual' | 'Reprice Ticket') => {
  let lineItems = getFBLineItems(transactions)
  const bestOffers = transactions.flatMap(transaction => transaction.reprice?.bestOffers || []);
  const gratuityAmount = Math.floor((transactions.reduce((prev: number, curr: FBTransaction | SpaTransaction) => prev + curr.gratuity, 0)) * 100) / 100
  const transcationDate = transactions[0]?.timestamp ?? '';
  const normalLineItemsAmount = lineItems.filter(a => a.type === 'Normal').reduce((prev, curr) => prev + curr.itemAmount, 0);
  const taxAmount = bestOffers.length ? (normalLineItemsAmount - bestOffers.reduce((prev, curr) => prev + (curr?.discount ?? 0), 0)) : normalLineItemsAmount;
  lineItems = upsertTaxItem(lineItems, {
    itemNo: lineItems.length + 1,
    itemSKU: 'Tax',
    itemPrice: twoDecimalNumber(taxAmount * 0.1),
    quantity: transactions.length,
    itemAmount: twoDecimalNumber(taxAmount * 0.1),
    type: "Tax",
    description: 'Tax',
  }, 'Tax');

  lineItems = upsertTaxItem(lineItems, {
    itemNo: lineItems.length + 1,
    itemSKU: 'Gratuity',
    itemPrice: gratuityAmount,
    quantity: 1,
    itemAmount: gratuityAmount,
    type: "Gratuity",
    description: 'Gratuity',
  }, 'Gratuity');

  const totalAmount = lineItems.reduce((prev, curr) => prev + curr.itemAmount, 0);

  const payload: any = {
    "type": activityType,
    "srcChannelType": "Web",
    "srcChannelID": location,
    "currencyCode": "CAD",
    "loyaltyID": loyaltyID,
    lineItems,
    bestOffers,
    "tenderItems": [],
    "value": totalAmount,
    "date": getDateAndTime(transcationDate),
    "ext": {
      lob,
      "folioId": transactions[0]?.folioId,
      folioClose
    }
  }
  return payload;
}

export const getOffers = (reprice: any) => {
  if (!reprice.bestOffers) {
    return []
  }
  const mappedOffers = reprice.bestOffers.map((offer: any) => {
    let value = null;

    if (offer.discount) {
      value = -offer.discount;
    } else if (offer.eligibleSKUs.length === 0) {
      // Find a discount line item with targetedItems as [-1]
      const discountItem = reprice.repricedTicket.lineItems.find(
        (item: any) => item.type === "Discount" && item.targetedItems.includes(-1)
      );
      if (discountItem) {
        value = discountItem.itemAmount;
      }
    } else {
      // Find line number for the SKU in eligibleSKUs
      const sku = offer.eligibleSKUs[0];
      const lineNo = reprice.repricedTicket.lineItems.find(
        (item: any) => item.itemSKU === sku
      )?.lineNo;

      if (lineNo !== undefined) {
        // Find discount targeting the same line number
        const discountItem = reprice.repricedTicket.lineItems.find(
          (item: any) =>
            item.type === "Discount" &&
            item.targetedItems.includes(lineNo) && item.itemSKU !== 'Discount'
        );
        if (discountItem) {
          value = discountItem.itemAmount;
        }
      }
    }

    return { label: offer.name, value };
  });
  return mappedOffers;
}

export const getCombineEarnSummaries = (
  earnSummaries: (IEarnSummary | IEarnSummary[] | undefined)[]
): IEarnSummary => {
  const combined: IEarnSummary = {};

  earnSummaries.forEach((summary) => {
    if (Array.isArray(summary)) {
      summary.forEach((earnSummary) => {
        Object.keys(earnSummary).forEach((key) => {
          if (!combined[key]) {
            combined[key] = [];
          }

          earnSummary[key].forEach((item) => {
            const existingItem = combined[key].find(
              (combinedItem) => combinedItem.varName === item.varName
            );

            if (existingItem) {
              existingItem.value += item.value;
            } else {
              combined[key].push({ ...item });
            }
          });
        });
      });
    } else if (summary) {
      Object.keys(summary).forEach((key) => {
        if (!combined[key]) {
          combined[key] = [];
        }

        summary[key].forEach((item) => {
          const existingItem = combined[key].find(
            (combinedItem) => combinedItem.varName === item.varName
          );

          if (existingItem) {
            existingItem.value += item.value;
          } else {
            combined[key].push({ ...item });
          }
        });
      });
    }
  });

  return combined;
}