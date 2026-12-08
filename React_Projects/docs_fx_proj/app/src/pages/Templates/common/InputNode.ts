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
