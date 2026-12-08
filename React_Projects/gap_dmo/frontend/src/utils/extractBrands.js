export function extractBrands(products) {
    const brandMap = new Map();

    products.forEach((product) => {
        if (!product.ext || !product.ext.brand) return;

        const brandName = product.ext.brand.trim();
        const categoryName = product.category?.trim() || "Uncategorized";
        const subcategoryName = product.subcategory?.trim() || "Uncategorized";

        if (!brandMap.has(brandName)) {
            brandMap.set(brandName, {
                id: brandName.toLowerCase().replace(/\s+/g, "-"),
                name: brandName,
                categories: [],
            });
        }

        const brand = brandMap.get(brandName);

        let category = brand.categories.find((c) => c.id === categoryName.toLowerCase());
        if (!category) {
            category = {
                id: categoryName.toLowerCase(),
                name: categoryName,
                subcategories: [],
            };
            brand.categories.push(category);
        }

        if (!category.subcategories.some((s) => s.id === subcategoryName.toLowerCase().replace(/\s+/g, "-"))) {
            category.subcategories.push({
                id: subcategoryName.toLowerCase().replace(/\s+/g, "-"),
                name: subcategoryName,
            });
        }
    });

    return Array.from(brandMap.values());
}
