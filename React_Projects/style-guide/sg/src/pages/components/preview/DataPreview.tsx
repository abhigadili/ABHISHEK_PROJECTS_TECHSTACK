import React, { useState } from "react";
import { Table } from "../../../components/common/Table/Table";
import { M3DataGrid } from "../../../components/common/DataGrid/DataGrid";
import { DataTable } from "../../../components/common/Table";
import { List } from "../../../components/common/List/List";
import { TransferList } from "../../../components/common/TransferList/TransferList";
import { Card } from "../../../components/common/Card/Card";
import { SectionHeader } from "../../../components/common/SectionHeader/SectionHeader";
import {
  mockTableColumns,
  mockTableRows,
  mockDataGridColumns,
  mockListItems,
  mockTreeData,
  mockTransferLeft,
  mockTransferRight,
} from "./mockData";
import { BasicTreeView } from "../../../components/common/TreeView/TreeView";

const DataPreview: React.FC = () => {
  const [transferLeft, setTransferLeft] = useState(mockTransferLeft);
  const [transferRight, setTransferRight] = useState(mockTransferRight);

  return (
    <div className="space-y-8">
      {/* Table */}
      <div>
        <SectionHeader title="Table" />
        <Card className="p-6">
          <Table data={mockTableRows} columns={mockTableColumns} />
        </Card>
      </div>

      {/* DataGrid */}
      <div>
        <SectionHeader title="DataGrid (MUI)" />
        <Card className="p-6">
          <div className="h-[300px]">
            <M3DataGrid
              rows={mockTableRows}
              columns={mockDataGridColumns}
            />
          </div>
        </Card>
      </div>

      {/* DataTable */}
      <div>
        <SectionHeader title="DataTable" />
        <Card className="p-6">
          <DataTable
            data={mockTableRows}
            columns={mockTableColumns.map((col) => ({
              ...col,
              sortable: true,
            }))}
          />
        </Card>
      </div>

      {/* List */}
      <div>
        <SectionHeader title="List" />
        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Single Line</p>
              <List
                items={mockListItems.map(({ id, primary, icon }) => ({ id, primary, icon }))}
                variant="single-line"
              />
            </div>
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-3">Two Line with Icons</p>
              <List
                items={mockListItems}
                variant="two-line"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* TransferList */}
      <div>
        <SectionHeader title="TransferList" />
        <Card className="p-6">
          <TransferList
            left={transferLeft}
            right={transferRight}
            onChange={(left, right) => {
              setTransferLeft(left);
              setTransferRight(right);
            }}
          />
        </Card>
      </div>

      {/* TreeView */}
      <div>
        <SectionHeader title="TreeView" />
        <Card className="p-6">
          <BasicTreeView data={mockTreeData} />
        </Card>
      </div>
    </div>
  );
};

export default DataPreview;
