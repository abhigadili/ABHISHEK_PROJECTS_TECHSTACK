import { useState, useCallback, useRef } from 'react';
import { StreakData, StreakResponse } from '../types/models';
import { useMember } from './useMember';
import { useAuth } from './useAuth';
import { useLoader } from './useLoader';

export const useMembersDataSource = () => {
  const [filter, setFilter] = useState<string>('');
  const [data, setData] = useState<StreakData[]>([]);
  const [filteredData, setFilteredData] = useState<StreakData[]>([]);
  const [streaksSubject, setStreaksSubject] = useState<StreakData[]>([]);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [pendingRequests, setPendingRequests] = useState<number>(0);

  const { isAppoloExists, setAppoloExists } = useAuth();
  const { setIsLoading } = useLoader();
  const apolloClientRef = useRef<any>(null);

  // Initialize Apollo client if needed
  const initializeApolloClient = useCallback(() => {
    if (!isAppoloExists() && !apolloClientRef.current) {
      // This would need to be implemented with Apollo Client setup
      // For now, we'll use a placeholder
      console.log('Apollo client initialization would happen here');
      setAppoloExists();
    }
  }, [isAppoloExists, setAppoloExists]);

  // Load member streaks
  const loadMemberStreaks = useCallback(async (params: any): Promise<void> => {
    let { memberId } = params;
    memberId = Array.isArray(memberId) ? memberId.flat() : memberId;

    setIsLoading(true);
    setPendingRequests(prev => prev + 1);

    if (pendingRequests === 0) {
      setIsLoading(true);
    }

    try {
      // This would use Apollo Client to query GraphQL
      // For now, we'll simulate the response structure
      const query = `
        {
          memberStreaks(memberId: ${JSON.stringify(memberId)}, streakCodeLike: "${params.streakCodeLike}", page: ${params.page}, size: ${params.size}, returnPageInfo: true) {
            edges {
              status
              count
              loyaltyId
              updatedAt
              createdAt
              streakCode
              actions {
                actType
                actDate
                eventId
              }
            }
            pageInfo {
              hasNextPage
              hasPreviousPage
              nextPage
              previousPage
              totalElements
            }
          }
        }
      `;

      // Simulate GraphQL response
      const mockResponse = {
        data: {
          memberStreaks: {
            edges: [] as StreakData[],
            pageInfo: {
              hasNextPage: false,
              hasPreviousPage: false,
              nextPage: null,
              previousPage: null,
              totalElements: 0
            }
          }
        }
      };

      const streaks = mockResponse.data.memberStreaks.edges || [];
      setStreaksSubject(streaks);
      setData(streaks);
      setTotalElements(mockResponse.data.memberStreaks.pageInfo.totalElements || 0);
    } catch (error) {
      console.error('Error loading member streaks:', error);
      setStreaksSubject([]);
      setData([]);
      setTotalElements(0);
    } finally {
      setPendingRequests(prev => {
        const newCount = prev - 1;
        if (newCount === 0) {
          setIsLoading(false);
        }
        return newCount;
      });
    }
  }, [pendingRequests, setIsLoading]);

  // Connect to data source
  const connect = useCallback((): StreakData[] => {
    return streaksSubject;
  }, [streaksSubject]);

  // Disconnect from data source
  const disconnect = useCallback((): void => {
    setStreaksSubject([]);
    setFilter('');
    setData([]);
  }, []);

  // Filter data
  const applyFilter = useCallback((filterValue: string): void => {
    setFilter(filterValue);
    if (!filterValue) {
      setFilteredData(data);
      return;
    }

    const filtered = data.filter(item =>
      item.streakCode.toLowerCase().includes(filterValue.toLowerCase()) ||
      item.loyaltyId.toLowerCase().includes(filterValue.toLowerCase()) ||
      item.status.toLowerCase().includes(filterValue.toLowerCase())
    );
    setFilteredData(filtered);
  }, [data]);

  // Get current data
  const getCurrentData = useCallback((): StreakData[] => {
    return filter ? filteredData : data;
  }, [filter, filteredData, data]);

  return {
    filter,
    data,
    filteredData,
    streaksSubject,
    totalElements,
    pendingRequests,
    setFilter,
    setData,
    loadMemberStreaks,
    connect,
    disconnect,
    applyFilter,
    getCurrentData,
    initializeApolloClient
  };
};
