import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useActivity } from './useActivity';
import { Widget } from '@/types/widget';

export const useDashboard = () => {
  const memberInfo = useSelector((state: RootState) => state.member);
  const [widgetData, setWidgetData] = useState<Widget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { getWidgetData } = useActivity();

  useEffect(() => {
    const fetchData = async () => {
      if (memberInfo?._id) {
        setIsLoading(true);
        try {
          const data = await getWidgetData();
          setWidgetData(data);
        } catch (error) {
          console.error('Error fetching dashboard data:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchData();
  }, [memberInfo?._id, getWidgetData]);

  return {
    widgetData,
    isLoading,
  };
};