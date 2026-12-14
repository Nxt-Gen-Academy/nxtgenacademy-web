export interface AssessmentOption {
  id: string;
  targetRole: string;
  currentRole: string;
  industry: string;
  readinessScore: number;
  createdAt: string;
}

export interface ChatSessionItem {
  id: string;
  title: string;
  assessmentId: string | null;
  createdAt: string;
  updatedAt: string;
  assessment: {
    id: string;
    targetRole: string;
    currentRole: string;
    industry: string;
  } | null;
  _count?: {
    messages: number;
  };
}

export interface GroundingSource {
  url: string;
  title: string;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  status: "complete" | "partial" | "failed";
  modelId?: string | null;
  createdAt: string;
  clientMessageId?: string;
  sources?: GroundingSource[];
}
