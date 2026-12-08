export class InputNode {
  children: InputNode[];

  constructor(
    public item: string,
    public index: number,
    children?: InputNode[],
    public isLeafNode?: boolean,
    public firstParentNodeText?: string,
    public parentNodeText?: string,
    public parent?: InputNode | null | undefined,
    public arrField?: string,
    public isNestedFieldSection?: boolean,
    public uniqueId?: string
  ) {
    this.index = index || 0;
    this.children = children === undefined ? [] : children;
  }
}

export interface ActiveFieldInterface {
  activeFileName: string;
  activeSectionName?: string;
  activeFieldName?: string;
  removedIndex?: number;
  copiedIndex?: string;
  nestedActiveSectionName?: string;
  firstArrayIndex?: number;
  arrField?: string;
  prevIndex?: number;
  currIndex?: number;
  arrayElement?: boolean;
  isDeletedElement?: boolean;
  uniqueRowIndex?: string;
  sequence?: number;
}
