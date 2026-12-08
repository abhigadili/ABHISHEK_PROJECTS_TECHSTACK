import { useState } from "react";

export const useDataGridPagination = (initialPageSize = 10) => {
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: initialPageSize,
  });

  return { paginationModel, setPaginationModel };
};
