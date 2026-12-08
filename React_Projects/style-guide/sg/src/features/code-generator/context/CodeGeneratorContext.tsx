import { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { Conversation, Message, ConversationState } from '../types/conversation';
import { storageService } from '../services/storageService';
import { promptBuilder } from '../services/promptBuilder';

type Action =
  | { type: 'NEW_CONVERSATION' }
  | { type: 'LOAD_CONVERSATION'; payload: Conversation }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'UPDATE_MESSAGE'; payload: { id: string; updates: Partial<Message> } }
  | { type: 'SET_GENERATING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

interface CodeGeneratorContextValue {
  state: ConversationState;
  dispatch: React.Dispatch<Action>;
  createNewConversation: () => void;
  addMessage: (role: 'user' | 'assistant', content: string) => Message;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  setGenerating: (isGenerating: boolean) => void;
  setError: (error: string | null) => void;
}

const CodeGeneratorContext = createContext<CodeGeneratorContextValue | null>(null);

const initialState: ConversationState = {
  currentConversation: null,
  isGenerating: false,
  error: null,
};

function conversationReducer(state: ConversationState, action: Action): ConversationState {
  switch (action.type) {
    case 'NEW_CONVERSATION': {
      const newConversation: Conversation = {
        id: nanoid(),
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return {
        ...state,
        currentConversation: newConversation,
        error: null,
      };
    }

    case 'LOAD_CONVERSATION':
      return {
        ...state,
        currentConversation: action.payload,
        error: null,
      };

    case 'ADD_MESSAGE': {
      if (!state.currentConversation) return state;

      const updatedConversation = {
        ...state.currentConversation,
        messages: [...state.currentConversation.messages, action.payload],
        updatedAt: new Date(),
      };

      // Auto-save to localStorage
      storageService.saveConversation(updatedConversation);

      return {
        ...state,
        currentConversation: updatedConversation,
      };
    }

    case 'UPDATE_MESSAGE': {
      if (!state.currentConversation) return state;

      const updatedMessages = state.currentConversation.messages.map(msg =>
        msg.id === action.payload.id
          ? { ...msg, ...action.payload.updates }
          : msg
      );

      const updatedConversation = {
        ...state.currentConversation,
        messages: updatedMessages,
        updatedAt: new Date(),
      };

      storageService.saveConversation(updatedConversation);

      return {
        ...state,
        currentConversation: updatedConversation,
      };
    }

    case 'SET_GENERATING':
      return { ...state, isGenerating: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload, isGenerating: false };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    default:
      return state;
  }
}

export function CodeGeneratorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(conversationReducer, initialState);

  // Initialize with new conversation on mount
  useEffect(() => {
    dispatch({ type: 'NEW_CONVERSATION' });
  }, []);

  const createNewConversation = () => {
    dispatch({ type: 'NEW_CONVERSATION' });
  };

  const addMessage = (role: 'user' | 'assistant', content: string): Message => {
    const message: Message = {
      id: nanoid(),
      role,
      content,
      timestamp: new Date(),
      hasCode: role === 'assistant' && promptBuilder.hasCode(content),
      extractedCode: role === 'assistant' ? promptBuilder.extractCodeFromResponse(content) || undefined : undefined,
    };

    dispatch({ type: 'ADD_MESSAGE', payload: message });
    return message;
  };

  const updateMessage = (id: string, updates: Partial<Message>) => {
    dispatch({ type: 'UPDATE_MESSAGE', payload: { id, updates } });
  };

  const setGenerating = (isGenerating: boolean) => {
    dispatch({ type: 'SET_GENERATING', payload: isGenerating });
  };

  const setError = (error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  };

  const value: CodeGeneratorContextValue = {
    state,
    dispatch,
    createNewConversation,
    addMessage,
    updateMessage,
    setGenerating,
    setError,
  };

  return (
    <CodeGeneratorContext.Provider value={value}>
      {children}
    </CodeGeneratorContext.Provider>
  );
}

export function useCodeGeneratorContext() {
  const context = useContext(CodeGeneratorContext);
  if (!context) {
    throw new Error('useCodeGeneratorContext must be used within CodeGeneratorProvider');
  }
  return context;
}
