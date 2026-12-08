
import { URLENUM } from '../enums/url';
import { http } from '../interceptor/TokenInterceptor';
import CreateRule from '../interfaces/CreateRule';
import { QueryParamByNamedListName } from '../interfaces/QueryParamByNamedListName';

// ApiService functions
export const ApiService = {

  defaultQueryParamByNamedListName: (searchQuery: string, limitOfList: number): QueryParamByNamedListName => {
    return {
      query: {
        limit: limitOfList,
        skip: 0,
        populate: "[{\"path\": \"org\"}, {\"path\": \"createdBy\"}, {\"path\": \"updatedBy\"}]",
        query: searchQuery,
        sort: {
          sku: "1"
        }
      }
    }
  },

  logout: async () => {
    try {
      const response = await http.get(`/${URLENUM.LOGOUT}`);
      return response.data;
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  },

  getMyAccount: async () => {
    try {
      const params = { locale: 'en' };
      const response = await http.get(`/${URLENUM.MY_ACCOUNT}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching account details:', error);
      throw error;
    }
  },

  getPrograms: async (): Promise<Program[]> => {
    try {
      const params = { locale: 'en' };
      const response: any = await http.get(`/${URLENUM.PROGRAMS}`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching programs:', error);
      throw error;
    }
  },

  createPromoPolicy: async (postData: CreateRule, offset: number = 330): Promise<any> => {
    try {
      const response = await http.post(`/${URLENUM.RULES}?locale=en&offset=${offset}`, postData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getPromoRuleFolder: async (programId: string, offset: number = 330): Promise<any> => {
    try {
      const params = {
        limit: 10,
        locale: "en",
        offset: offset,
        skip: 0,
        sort: JSON.stringify({ name: 1 }), // Ensure sort is properly formatted
        query: JSON.stringify({ program: programId, isPromoFolder: true }), // Convert query object to string

      };

      const response = await http.get(`/${URLENUM.RULEFOLDERS}`, {
        params,
        headers: { "Content-Type": "application/json" }
      });

      return response.data;
    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  publishRule: async(programId: string, offset: number = 330): Promise<any> => {
    try {
      let params = {
        locale: "en",
        offset: offset
      };
      let url = `programs/${programId}/publish`

      const response = await http.post(`/${url}`);

      return response.data;
    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  publishInfo: async(programId: string, offset: number = 330): Promise<any> => {
    try {
      let params = {
        locale: "en",
        offset: offset
      };
      let url = `api/programs/${programId}/publish-info`

      const response = await http.get(`/${url}`, {
        params,
        headers: { "Content-Type": "application/json" }
      });

      return response.data;
    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  getPolicies: async (policyType: string, programId: string, promoFolder: string, offset: number = 330): Promise<any> => {
    try {
      let params = {
        limit: 10,
        locale: "en",
        offset: offset,
        skip: 0,
        sort: JSON.stringify({ name: 1 }), // Ensure sort is properly formatted
        query: JSON.stringify({ program: programId, ruleFolder: { '$in': [promoFolder] } }), // Convert query object to string
        populate: JSON.stringify([
          { path: "createdBy" },
          { path: "updatedBy" },
          { path: "segments" },
          { path: "mandatorySegments" },
          { path: "controlGroups" },
          { path: "ruleFolder" },
          { path: "streakPolicyId" },
          {
            path: "locations.namedList",
            populate: [
              { path: "createdBy", select: "login" },
              { path: "updatedBy", select: "login" }
            ]
          },
          {
            path: "mandatoryProducts.namedList",
            populate: [
              { path: "createdBy", select: "login" },
              { path: "updatedBy", select: "login" }
            ]
          },
          {
            path: "primaryProducts.namedList",
            populate: [
              { path: "createdBy", select: "login" },
              { path: "updatedBy", select: "login" }
            ]
          },
          {
            path: "secondaryProducts.namedList",
            populate: [
              { path: "createdBy", select: "login" },
              { path: "updatedBy", select: "login" }
            ]
          },
          {
            path: "tertiaryProducts.namedList",
            populate: [
              { path: "createdBy", select: "login" },
              { path: "updatedBy", select: "login" }
            ]
          },
          { path: "divisions" }
        ])
      };
      let url = ''

      if (policyType === 'Promo') {
        url = `${URLENUM.RULES}`;
        params = { ...params, query: JSON.stringify({ program: programId, ruleFolder: { '$in': [promoFolder] } }) }
      } else if (policyType === 'Reward') {
        url = `${URLENUM.REWARD_POLICIES}`;
        params = { ...params, query: JSON.stringify({ program: programId }) }
      } else if (policyType === 'Purse') {
        url = `${URLENUM.PURSE_POLICIES}`;
        params = { ...params, query: JSON.stringify({ program: programId }) }
      } else if (policyType === 'Tier') {
        url = `${URLENUM.TIER_POLICIES}`;
        params = { ...params, query: JSON.stringify({ program: programId }) }
      }

      const response = await http.get(`/${url}`, {
        params,
        headers: { "Content-Type": "application/json" }
      });

      return response.data;
    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  getNamedList: async (modelType: string = 'Location'): Promise<any> => {
    try {
      const params = {
        sort: JSON.stringify({ name: 1 }),
        limit: 100,
        query: JSON.stringify({ modelType: modelType }), // Convert query object to string
      }
      const response = await http.get(`/${URLENUM.NAMED_LISTS}`, {
        params,
        headers: { "Content-Type": "application/json" },
      });
      return response.data;

    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  getLocations: async (): Promise<any> => {
    try {
      const params = {
        sort: JSON.stringify({ name: 1 }),
        limit: 100,
      }
      const response = await http.get(`/${URLENUM.LOCATIONS}`, {
        params,
        headers: { "Content-Type": "application/json" },
      });
      return response.data;

    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  getProducts: async (): Promise<any> => {
    try {
      const params = {
        sort: JSON.stringify({ name: 1 }),
        limit: 100,
      }
      const response = await http.get(`/${URLENUM.PRODUCTS}`, {
        params,
        headers: { "Content-Type": "application/json" },
      });
      return response.data;

    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  getSegments: async (): Promise<any> => {
    try {
      const params = {
        sort: JSON.stringify({ name: 1 })
      }
      const response = await http.get(`/${URLENUM.SEGMENTS}`, {
        params,
        headers: { "Content-Type": "application/json" },
      });
      return response.data;

    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  getEnums: async (type: string[]): Promise<any> => {
    try {
      const params = {
        sort: JSON.stringify({ name: 1 }),
        query: JSON.stringify({ type: { '$in': type }, lang: 'en' }),
      }
      const response = await http.get(`/${URLENUM.ENUMS}`, {
        params,
        headers: { "Content-Type": "application/json" },
      });
      return response.data;

    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  generateTree: async (programId: string, offset: number = 330): Promise<any> => {
    try {
      let params = {
        locale: "en",
        offset: offset
      };

      const response = await http.get(`/schema/tree/${programId}`, {
        params,
        headers: { "Content-Type": "application/json" }
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching policies:", error);
      throw error;
    }
  },

  createRuleFolder: async (postData: RuleFolder): Promise<any> => {
    try {
      const response = await http.post(`/${URLENUM.RULEFOLDERS}`, postData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getProductAndLocationsByNamedList: async (urlEnumName: string, searchQuery: string, limitOfList: number, offset: number = 330): Promise<any[]> => {
    try {
      const response: any = await http.post(`/extendedget/${urlEnumName}?locale=en&offset=${offset}`, ApiService.defaultQueryParamByNamedListName(searchQuery, limitOfList));
      return response.data;
    } catch (error) {
      console.error('Error fetching programs:', error);
      throw error;
    }
  },
  getSegmentMembers: async (segmentIds: string[], offsetVal: number = 330): Promise<any[]> => {
    try {
      const params = {
        sort: JSON.stringify({ segment: 1 }),
        query: JSON.stringify({ "$and": [{ "segment": { "$in": segmentIds } }] }),
        limit: 10000,
        locale: 'en',
        offset: offsetVal
      }
      const response: any = await http.get(`/membersegments`, {
        params,
        headers: { "Content-Type": "application/json" },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching programs:', error);
      throw error;
    }
  },
  getSelectedMembersByProgram: async (programId: string[]): Promise<any[]> => {
    try {
      const params = {
        select: JSON.stringify(['program']),
        query: JSON.stringify({ "$and": [{ "program": { "$eq": programId } }] })
      }
      const response: any = await http.get(`/members`, {
        params,
        headers: { "Content-Type": "application/json" },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching programs:', error);
      throw error;
    }
  }
};
