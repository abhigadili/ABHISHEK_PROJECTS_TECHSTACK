import { SpaService, StoreItem } from '../types';


// export const availableRooms: Room[] = [
//   { number: '101', type: 'single', ratePerNight: 100, isOccupied: false },
//   { number: '102', type: 'double', ratePerNight: 150, isOccupied: false },
//   { number: '201', type: 'suite', ratePerNight: 250, isOccupied: false },
// ];

// export const menuItems: FBItem[] = [
//   // Breakfast Items
//   { _id: 'b1', name: 'Continental Breakfast', category: 'food', subcategory: 'breakfast', cost: 18 },
//   { _id: 'b2', name: 'American Breakfast', category: 'food', subcategory: 'breakfast', cost: 22 },
//   { _id: 'b3', name: 'Eggs Benedict', category: 'food', subcategory: 'breakfast', cost: 19 },
//   { _id: 'b4', name: 'Pancake Stack', category: 'food', subcategory: 'breakfast', cost: 16 },
//   { _id: 'b5', name: 'Avocado Toast', category: 'food', subcategory: 'breakfast', cost: 15 },
//   { _id: 'b6', name: 'Omelette', category: 'food', subcategory: 'breakfast', cost: 17 },
//   { _id: 'b7', name: 'Fresh Fruit Platter', category: 'food', subcategory: 'breakfast', cost: 14 },
//   { _id: 'b8', name: 'Breakfast Burrito', category: 'food', subcategory: 'breakfast', cost: 16 },

//   // Main Course Items
//   { _id: 'm1', name: 'Grilled Salmon', category: 'food', subcategory: 'main', cost: 32 },
//   { _id: 'm2', name: 'Filet Mignon', category: 'food', subcategory: 'main', cost: 45 },
//   { _id: 'm3', name: 'Chicken Marsala', category: 'food', subcategory: 'main', cost: 28 },
//   { _id: 'm4', name: 'Vegetable Risotto', category: 'food', subcategory: 'main', cost: 24 },
//   { _id: 'm5', name: 'Seafood Pasta', category: 'food', subcategory: 'main', cost: 30 },
//   { _id: 'm6', name: 'Rack of Lamb', category: 'food', subcategory: 'main', cost: 42 },
//   { _id: 'm7', name: 'Gourmet Burger', category: 'food', subcategory: 'main', cost: 22 },
//   { _id: 'm8', name: 'Quinoa Bowl', category: 'food', subcategory: 'main', cost: 20 },
//   { _id: 'm9', name: 'Seared Tuna', category: 'food', subcategory: 'main', cost: 34 },
//   { _id: 'm10', name: 'Mushroom Ravioli', category: 'food', subcategory: 'main', cost: 26 },

//   // Dessert Items
//   { _id: 'd1', name: 'Chocolate Lava Cake', category: 'food', subcategory: 'dessert', cost: 12 },
//   { _id: 'd2', name: 'Crème Brûlée', category: 'food', subcategory: 'dessert', cost: 11 },
//   { _id: 'd3', name: 'Tiramisu', category: 'food', subcategory: 'dessert', cost: 10 },
//   { _id: 'd4', name: 'New York Cheesecake', category: 'food', subcategory: 'dessert', cost: 11 },
//   { _id: 'd5', name: 'Ice Cream Selection', category: 'food', subcategory: 'dessert', cost: 9 },
//   { _id: 'd6', name: 'Fresh Fruit Tart', category: 'food', subcategory: 'dessert', cost: 10 },

//   // Non-Alcoholic Beverages
//   { _id: 'n1', name: 'Fresh Orange Juice', category: 'beverage', subcategory: 'non-alcoholic', cost: 6 },
//   { _id: 'n2', name: 'Smoothie of the Day', category: 'beverage', subcategory: 'non-alcoholic', cost: 8 },
//   { _id: 'n3', name: 'Espresso', category: 'beverage', subcategory: 'non-alcoholic', cost: 4 },
//   { _id: 'n4', name: 'Cappuccino', category: 'beverage', subcategory: 'non-alcoholic', cost: 5 },
//   { _id: 'n5', name: 'Herbal Tea', category: 'beverage', subcategory: 'non-alcoholic', cost: 4 },
//   { _id: 'n6', name: 'Sparkling Water', category: 'beverage', subcategory: 'non-alcoholic', cost: 5 },
//   { _id: 'n7', name: 'Iced Tea', category: 'beverage', subcategory: 'non-alcoholic', cost: 4 },
//   { _id: 'n8', name: 'Soft Drinks', category: 'beverage', subcategory: 'non-alcoholic', cost: 4 },

//   // Alcoholic Beverages
//   { _id: 'a1', name: 'House Red Wine', category: 'beverage', subcategory: 'alcoholic', cost: 12 },
//   { _id: 'a2', name: 'House White Wine', category: 'beverage', subcategory: 'alcoholic', cost: 12 },
//   { _id: 'a3', name: 'Champagne Glass', category: 'beverage', subcategory: 'alcoholic', cost: 15 },
//   { _id: 'a4', name: 'Classic Martini', category: 'beverage', subcategory: 'alcoholic', cost: 14 },
//   { _id: 'a5', name: 'Craft Beer', category: 'beverage', subcategory: 'alcoholic', cost: 8 },
//   { _id: 'a6', name: 'Signature Cocktail', category: 'beverage', subcategory: 'alcoholic', cost: 16 },
//   { _id: 'a7', name: 'Premium Whiskey', category: 'beverage', subcategory: 'alcoholic', cost: 18 },
//   { _id: 'a8', name: 'Mojito', category: 'beverage', subcategory: 'alcoholic', cost: 13 },
//   { _id: 'a9', name: 'Margarita', category: 'beverage', subcategory: 'alcoholic', cost: 13 },
//   { _id: 'a10', name: 'Moscow Mule', category: 'beverage', subcategory: 'alcoholic', cost: 14 }
// ];

export const spaServices: SpaService[] = [
  // Massage Treatments
  { id: 's1', name: 'Swedish Massage', category: 'massage', duration: 60, price: 120 },
  { id: 's2', name: 'Deep Tissue Massage', category: 'massage', duration: 60, price: 140 },
  { id: 's3', name: 'Hot Stone Massage', category: 'massage', duration: 90, price: 180 },
  { id: 's4', name: 'Aromatherapy Massage', category: 'massage', duration: 60, price: 130 },
  
  // Facial Treatments
  { id: 's5', name: 'Classic Facial', category: 'facial', duration: 60, price: 100 },
  { id: 's6', name: 'Anti-Aging Facial', category: 'facial', duration: 75, price: 150 },
  { id: 's7', name: 'Deep Cleansing Facial', category: 'facial', duration: 60, price: 120 },
  
  // Body Treatments
  { id: 's8', name: 'Body Scrub', category: 'body', duration: 45, price: 90 },
  { id: 's9', name: 'Body Wrap', category: 'body', duration: 60, price: 110 },
  { id: 's10', name: 'Detox Treatment', category: 'body', duration: 90, price: 160 },
  
  // Nail Services
  { id: 's11', name: 'Manicure', category: 'nails', duration: 30, price: 40 },
  { id: 's12', name: 'Pedicure', category: 'nails', duration: 45, price: 50 },
  { id: 's13', name: 'Gel Manicure', category: 'nails', duration: 45, price: 60 },
  
  // Packages
  { id: 's14', name: 'Deluxe Spa Package', category: 'package', duration: 180, price: 300 },
  { id: 's15', name: 'Relaxation Package', category: 'package', duration: 120, price: 220 },
];

export const storeItems: StoreItem[] = [
  // Personal Care
  { id: 'c1', name: 'Toothbrush', category: 'personal', price: 5 },
  { id: 'c2', name: 'Toothpaste', category: 'personal', price: 4 },
  { id: 'c3', name: 'Shampoo', category: 'personal', price: 8 },
  { id: 'c4', name: 'Conditioner', category: 'personal', price: 8 },
  { id: 'c5', name: 'Body Lotion', category: 'personal', price: 12 },
  
  // Snacks
  { id: 'c6', name: 'Potato Chips', category: 'snacks', price: 4 },
  { id: 'c7', name: 'Chocolate Bar', category: 'snacks', price: 3 },
  { id: 'c8', name: 'Mixed Nuts', category: 'snacks', price: 6 },
  { id: 'c9', name: 'Energy Bar', category: 'snacks', price: 4 },
  { id: 'c10', name: 'Cookies', category: 'snacks', price: 5 },
  
  // Beverages
  { id: 'c11', name: 'Bottled Water', category: 'beverages', price: 3 },
  { id: 'c12', name: 'Soft Drink', category: 'beverages', price: 4 },
  { id: 'c13', name: 'Energy Drink', category: 'beverages', price: 5 },
  { id: 'c14', name: 'Juice', category: 'beverages', price: 4 },
  
  // Medicine & Health
  { id: 'c15', name: 'Pain Reliever', category: 'health', price: 8 },
  { id: 'c16', name: 'Band-Aids', category: 'health', price: 6 },
  { id: 'c17', name: 'Hand Sanitizer', category: 'health', price: 5 },
  { id: 'c18', name: 'Face Mask', category: 'health', price: 2 },
  
  // Souvenirs
  { id: 'c19', name: 'Postcard Set', category: 'souvenirs', price: 5 },
  { id: 'c20', name: 'Key Chain', category: 'souvenirs', price: 6 },
  { id: 'c21', name: 'Local Craft', category: 'souvenirs', price: 15 },
  
  // Electronics
  { id: 'c22', name: 'Phone Charger', category: 'electronics', price: 20 },
  { id: 'c23', name: 'Travel Adapter', category: 'electronics', price: 15 },
  { id: 'c24', name: 'Earbuds', category: 'electronics', price: 12 },
  { id: 'c25', name: 'Portable Battery', category: 'electronics', price: 25 },
];
