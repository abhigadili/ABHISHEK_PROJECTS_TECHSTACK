export interface QueryParamByNamedListName {
    query: SearchQuery;
}

interface SearchQuery{
    populate: string;
    limit: number;
    skip: number;
    query: string;
    sort : {
        sku: "1"
    }
}

export interface AggregateOptions{
    id: string; 
    label: string; 
    description: string
  }