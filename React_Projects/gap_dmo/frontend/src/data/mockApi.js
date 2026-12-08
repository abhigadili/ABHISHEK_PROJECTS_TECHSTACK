// Mock data for the Gap clone app

// Categories
const categories = [
  {
    id: 'women',
    name: 'Women',
    subcategories: [
      { id: 'women-tops', name: 'Tops' },
      { id: 'women-dresses', name: 'Dresses' },
      { id: 'women-jeans', name: 'Jeans' },
      { id: 'women-pants', name: 'Pants' },
      { id: 'women-sweaters', name: 'Sweaters' }
    ]
  },
  {
    id: 'men',
    name: 'Men',
    subcategories: [
      { id: 'men-shirts', name: 'Shirts' },
      { id: 'men-jeans', name: 'Jeans' },
      { id: 'men-pants', name: 'Pants' },
      { id: 'men-tshirts', name: 'T-Shirts' },
      { id: 'men-sweaters', name: 'Sweaters' }
    ]
  },
  {
    id: 'kids',
    name: 'Kids',
    subcategories: [
      { id: 'kids-girls', name: 'Girls' },
      { id: 'kids-boys', name: 'Boys' },
      { id: 'kids-toddler', name: 'Toddler' },
      { id: 'kids-baby', name: 'Baby' }
    ]
  },
  {
    id: 'sale',
    name: 'Sale',
    subcategories: [
      { id: 'sale-women', name: 'Women' },
      { id: 'sale-men', name: 'Men' },
      { id: 'sale-kids', name: 'Kids' }
    ]
  }
]

// Products
const products = [
  {
    id: '1',
    name: 'Classic Denim Jacket',
    price: 79.95,
    originalPrice: 89.95,
    discount: 10,
    category: 'women',
    subcategory: 'women-tops',
    colors: ['blue', 'black', 'white'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      'https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1543076447-215ad9ba6923?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'A classic denim jacket that never goes out of style. Perfect for layering in any season.',
    features: [
      '100% cotton denim',
      'Button front closure',
      'Chest pockets with button flaps',
      'Side welt pockets',
      'Adjustable button cuffs'
    ],
    rating: 4.5,
    reviews: 128
  },
  {
    id: '2',
    name: 'Slim Fit Jeans',
    price: 59.95,
    originalPrice: 69.95,
    discount: 10,
    category: 'men',
    subcategory: 'men-jeans',
    colors: ['blue', 'black', 'gray'],
    sizes: ['28x30', '30x30', '32x30', '34x30', '36x30', '38x30'],
    images: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1582552938357-32b906df40cb?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Our slim fit jeans offer a modern silhouette with just the right amount of stretch for all-day comfort.',
    features: [
      '98% cotton, 2% elastane',
      'Slim fit through hip and thigh',
      'Button closure and zip fly',
      'Five-pocket styling',
      'Machine washable'
    ],
    rating: 4.2,
    reviews: 95
  },
  {
    id: '3',
    name: 'Floral Print Dress',
    price: 69.95,
    originalPrice: 79.95,
    discount: 10,
    category: 'women',
    subcategory: 'women-dresses',
    colors: ['blue', 'red', 'green'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      'https://images.unsplash.com/photo-1612336307429-8a898d10e223?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1623609163859-ca93c959b5b8?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'A beautiful floral print dress perfect for spring and summer occasions.',
    features: [
      '100% rayon',
      'V-neckline',
      'Short sleeves',
      'Button-front closure',
      'A-line silhouette',
      'Machine washable'
    ],
    rating: 4.7,
    reviews: 156
  },
  {
    id: '4',
    name: 'Kids Graphic T-Shirt',
    price: 19.95,
    originalPrice: 24.95,
    discount: 5,
    category: 'kids',
    subcategory: 'kids-boys',
    colors: ['blue', 'red', 'yellow'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519238360766-5244b4bce7f4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Fun graphic t-shirt for kids with playful designs they\'ll love.',
    features: [
      '100% cotton',
      'Crew neckline',
      'Short sleeves',
      'Straight hem',
      'Machine washable'
    ],
    rating: 4.3,
    reviews: 67
  },
  {
    id: '5',
    name: 'Oxford Button-Up Shirt',
    price: 49.95,
    originalPrice: 59.95,
    discount: 10,
    category: 'men',
    subcategory: 'men-shirts',
    colors: ['white', 'blue', 'pink'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1563630423918-b58f07336ac9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'A classic Oxford button-up shirt that transitions seamlessly from work to weekend.',
    features: [
      '100% cotton Oxford cloth',
      'Button-down collar',
      'Chest pocket',
      'Long sleeves with button cuffs',
      'Box pleat at back yoke',
      'Machine washable'
    ],
    rating: 4.6,
    reviews: 112
  },
  {
    id: '6',
    name: 'Cozy Knit Sweater',
    price: 49.95,
    originalPrice: 59.95,
    discount: 10,
    category: 'women',
    subcategory: 'women-sweaters',
    colors: ['cream', 'gray', 'black'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [
      'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1618225747659-433d5a5c6af7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'A soft, cozy sweater perfect for chilly days and nights.',
    features: [
      '60% cotton, 40% polyester',
      'Crew neckline',
      'Long sleeves',
      'Ribbed cuffs and hem',
      'Relaxed fit',
      'Machine washable'
    ],
    rating: 4.8,
    reviews: 203
  }
]

// Mock API functions
export const fetchCategoriesData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(categories)
    }, 500)
  })
}

export const fetchProductsData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(products)
    }, 500)
  })
}

export const fetchProductById = (productId) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const product = products.find(p => p.id === productId)
      if (product) {
        resolve(product)
      } else {
        reject(new Error('Product not found'))
      }
    }, 300)
  })
}

export const fetchProductsByCategory = (categoryId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const filteredProducts = products.filter(p => p.category === categoryId || p.subcategory === categoryId)
      resolve(filteredProducts)
    }, 300)
  })
}
