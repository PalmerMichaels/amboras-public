export type Goal = "Increase conversion" | "Grow average order value" | "Clear inventory" | "Validate new product";

export type SellerProfile = {
  businessName: string;
  audience: string;
  tone: string;
  goal: Goal;
  monthlyVisitors: number;
  averageOrderValue: number;
  constraints: string[];
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  margin: number;
  stock: number;
  conversionRate: number;
  traffic: number;
  rating: number;
  audience: string;
  listingQuality: number;
  tags: string[];
  activeChannels: string[];
};

export type RecommendationKind = "Listing" | "Offer" | "Pricing" | "Experiment" | "Channel";

export type RiskLevel = "Low" | "Medium" | "High";

export type Recommendation = {
  id: string;
  productId: string;
  productName: string;
  kind: RecommendationKind;
  title: string;
  suggestion: string;
  rationale: string;
  expectedLift: number;
  confidence: number;
  priority: number;
  riskLevel: RiskLevel;
  requiresApproval: boolean;
};

export type CampaignStatus = "Draft" | "Learning" | "Scaling" | "Paused";

export type Campaign = {
  id: string;
  name: string;
  goal: Goal;
  status: CampaignStatus;
  channels: string[];
  budget: number;
  approvedActions: number;
  experimentArm: string;
  riskLevel: RiskLevel;
};

export type AutopilotStep = {
  label: string;
  status: "Complete" | "Ready" | "Waiting";
  detail: string;
};

export type Integration = {
  id: string;
  name: string;
  kind: string;
  status: "Connected" | "Needs review" | "Mock only";
  lastSync: string;
  scopes: string[];
  mocked: boolean;
  notes: string;
};

export type MetricSnapshot = {
  sessions: number;
  revenue: number;
  orders: number;
  conversionRate: number;
  averageOrderValue: number;
  repeatPurchaseRate: number;
  responseTimeHours: number;
};

export type Experiment = {
  id: string;
  name: string;
  winner: string;
  lift: number;
  confidence: number;
  status: "Running" | "Ready to promote" | "Learning";
};

export type CustomerMessage = {
  id: string;
  customer: string;
  channel: string;
  productId: string;
  intent: string;
  sentiment: "Curious" | "Skeptical" | "Ready";
  urgency: "Low" | "Medium" | "High";
  body: string;
};

export type AuditEvent = {
  id: string;
  timestamp: string;
  actor: "User" | "Autopilot" | "Simulator";
  action: string;
  detail: string;
};
