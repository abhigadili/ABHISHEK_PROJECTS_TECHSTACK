import React, { useMemo } from 'react';
import DynamicForm from '../../../shared/layout/dynamic-form/DynamicForm';

interface AddCouponProps {
  data?: any;
  currentFilter?: any;
  memberId?: any;
  parentConfig?: string;
}

const AddCoupon: React.FC<AddCouponProps> = ({ data, currentFilter, memberId, parentConfig }) => {
  const handlers = useMemo(() => ({
    getCoupons: () => {
      return data;
    }
  }), [data]);

  return (
    <DynamicForm
      refKey="add-coupon"
      currentFilter={currentFilter}
      handlers={handlers}
      memberId={memberId}
      parentConfig={parentConfig}
    />
  );
};

export default AddCoupon;
