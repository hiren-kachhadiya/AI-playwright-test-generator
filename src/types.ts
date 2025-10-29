export interface RecordedAction {
  id: string;
  timestamp: number;
  type: 'click' | 'input' | 'navigate' | 'wait' | 'scroll' | 'hover' | 'select' | 'wheel' | 'submit' | 'verify';
  selector?: string;
  value?: string;
  url?: string;
  coordinates?: { x: number; y: number };
  scrollX?: number;
  scrollY?: number;
  deltaX?: number;
  deltaY?: number;
  description?: string;
  text?: string;
  // Verification-specific fields
  verificationType?: 'text' | 'visibility' | 'value' | 'count' | 'url' | 'title' | 'attribute' | 'style';
  expectedValue?: string;
  attributeName?: string;
  metadata?: Record<string, any>;
}

export interface TestSession {
  id: string;
  name: string;
  description?: string;
  actions: RecordedAction[];
  createdAt: number;
  updatedAt: number;
  baseUrl: string;
}

export interface TestCase {
  id: string;
  name: string;
  description?: string;
  sessionId: string;
  code: string;
  language: 'playwright' | 'selenium' | 'cypress';
  createdAt: number;
}


export interface ExtensionAction {
  type: 'click' | 'input' | 'navigate' | 'submit' | 'select' | 'scroll' | 'wheel' | 'hover' | 'wait' | 'verify';
  selector?: string;
  value?: string;
  url?: string;
  timestamp: number;
  description?: string;
  text?: string;
  scrollX?: number;
  scrollY?: number;
  deltaX?: number;
  deltaY?: number;
  selectedText?: string;
  coordinates?: { x: number; y: number };
  inputType?: string;
  verificationType?: 'text' | 'visibility' | 'value' | 'count' | 'url' | 'title' | 'attribute' | 'style';
  expectedValue?: string;
  attributeName?: string;
}

export interface TestVariationScenario {
  testCaseName: string;
  description: string;
  inputData: Record<string, string>;
  shouldSucceed: boolean;
  expectedError?: string;
  expectedSuccess?: string;
  validationType: 'negative' | 'positive' | 'edge-case';
}

