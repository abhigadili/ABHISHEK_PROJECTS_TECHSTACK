import ApiClient from '../api/apiClient';

class ProductService {
  private cache: { [key: string]: any };

  constructor() {
    this.cache = {}; // Cache for storing fetched data
  }

  // Fetch all products with caching
  async getProducts(category: string, endPoint: string): Promise<any[] | []> {
    if (!this.cache[category]) {
      try {

        const query = {
          category,
          $or: [
            {
              "ext.hideInMSSP": {
                "$exists": false
              }
            },
            {
              "ext.hideInMSSP":
                false
            }
          ]
        };
        const response = await ApiClient.get(`${endPoint}/api/v1/products?query=${JSON.stringify(query)}`);
        this.cache[category] = response; // Store the response in the cache
      } catch (error) {
        this.cache[category] = null; // Reset cache on error
        console.error(error);
        throw error; // Re-throw error to be handled by calling component
      }
    }
    return this.cache[category] ?? []; // Return cached data if already available
  }

  // Clear the cache
  clearCache() {
    this.cache = {}; // Reset the cache
  }
}

export default new ProductService();
