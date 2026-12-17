export interface Conversation {
  id: number;
  title: string;
  model_name: string;
  created_at: string;
  updated_at: string;
}

export interface ConversationList {
  items: Conversation[];
  total: number;
  skip: number;
  limit: number;
}
