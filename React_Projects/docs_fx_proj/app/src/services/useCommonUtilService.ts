export const useCommonUtils = () => {
    const isEqualObjects = (obj1: any, obj2: any): boolean => {
        // Handle direct equality, null and undefined
        if (obj1 === obj2) return true;
        if (obj1 === null || obj2 === null || obj1 === undefined || obj2 === undefined) return false;
        
        // Handle different types
        if (typeof obj1 !== typeof obj2) return false;
        
        // Handle arrays
        if (Array.isArray(obj1) && Array.isArray(obj2)) {
            if (obj1.length !== obj2.length) return false;
            for (let i = 0; i < obj1.length; i++) {
                if (!isEqualObjects(obj1[i], obj2[i])) return false;
            }
            return true;
        }
        
        // Handle regular objects
        if (typeof obj1 === 'object' && typeof obj2 === 'object') {
            const keys1 = Object.keys(obj1);
            const keys2 = Object.keys(obj2);
            if (keys1.length !== keys2.length) return false;
            return keys1.every(key => keys2.includes(key) && isEqualObjects(obj1[key], obj2[key]));
        }
        
        // Handle primitives
        return obj1 === obj2;
    }

    return {
        isEqualObjects
    };
};
