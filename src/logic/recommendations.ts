import type {
  AutopilotStep,
  CustomerMessage,
  MetricSnapshot,
  Product,
  Recommendation,
  RecommendationKind,
  RiskLevel,
  SellerProfile,
} from "../types";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const roundOne = (value: number) => Math.round(value * 10) / 10;

export const calculateListingScore = (product: Product): number => {
  const quality = product.listingQuality * 0.34;
  const conversion = clamp(product.conversionRate / 4, 0, 1) * 28;
  const margin = clamp(product.margin / 0.65, 0, 1) * 22;
  const stock = clamp(product.stock / 400, 0, 1) * 16;

  return Math.round(quality + conversion + margin + stock);
};

const getRiskLevel = (product: Product, kind: RecommendationKind, expectedLift: number): RiskLevel => {
  if (kind === "Pricing" || product.stock < 45) {
    return "High";
  }

  if (expectedLift >= 9 || kind === "Channel") {
    return "Medium";
  }

  return "Low";
};

const buildRecommendation = (
  product: Product,
  kind: RecommendationKind,
  title: string,
  suggestion: string,
  rationale: string,
  expectedLift: number,
  confidence: number,
): Recommendation => {
  const riskLevel = getRiskLevel(product, kind, expectedLift);
  const priority = Math.round(expectedLift * confidence + (100 - calculateListingScore(product)) * 0.35);

  return {
    id: `${product.id}-${kind.toLowerCase()}`,
    productId: product.id,
    productName: product.name,
    kind,
    title,
    suggestion,
    rationale,
    expectedLift: roundOne(expectedLift),
    confidence: Math.round(confidence),
    priority,
    riskLevel,
    requiresApproval: riskLevel !== "Low",
  };
};

export const generateRecommendations = (products: Product[], profile: SellerProfile): Recommendation[] => {
  const recommendations = products.flatMap((product) => {
    const score = calculateListingScore(product);
    const actions: Recommendation[] = [];

    if (product.listingQuality < 70) {
      actions.push(
        buildRecommendation(
          product,
          "Listing",
          `Rewrite ${product.name} around a clearer buyer moment`,
          `Lead with the ${product.tags.slice(0, 2).join(" + ")} use case, add a comparison table, and end with one specific next step for ${product.audience}.`,
          `Listing quality is ${product.listingQuality}/100 while traffic is ${product.traffic.toLocaleString()} sessions. A clearer product promise should help ${profile.audience.toLowerCase()} decide faster.`,
          product.traffic > 7000 ? 11.8 : 8.2,
          product.rating >= 4.5 ? 82 : 74,
        ),
      );
    }

    if (product.conversionRate < 2.3 && product.traffic > 4000) {
      actions.push(
        buildRecommendation(
          product,
          "Experiment",
          `Launch a no-code A/B test for ${product.name}`,
          `Test a benefit-first hero, sticky proof block, and FAQ answers for the top three objections before changing paid traffic.`,
          `The product has enough traffic for a fast read but conversion is only ${product.conversionRate}%. Testing copy before spend protects the campaign budget.`,
          product.traffic > 8000 ? 13.6 : 9.4,
          78,
        ),
      );
    }

    if (product.margin >= 0.5 && product.stock > 250) {
      actions.push(
        buildRecommendation(
          product,
          "Offer",
          `Create a margin-safe bundle for ${product.name}`,
          `Offer a small add-on bundle and cap any discount at ${profile.constraints.includes("Keep discounting below 12%") ? "10" : "12"}% while emphasizing convenience instead of price.`,
          `High margin and ${product.stock} units in stock leave room to lift average order value without over-discounting.`,
          7.5,
          76,
        ),
      );
    }

    if (product.stock < 50) {
      actions.push(
        buildRecommendation(
          product,
          "Channel",
          `Throttle acquisition for ${product.name} until replenishment`,
          `Pause broad prospecting, keep retargeting live, and show a low-stock delivery promise only where inventory is confirmed.`,
          `Only ${product.stock} units remain. The autopilot should protect fulfillment quality before scaling demand.`,
          5.2,
          88,
        ),
      );
    }

    if (score < 65 && product.margin < 0.45) {
      actions.push(
        buildRecommendation(
          product,
          "Pricing",
          `Review price architecture for ${product.name}`,
          `Test a premium anchor, bundle framing, or shipping threshold before applying any direct markdown.`,
          `Low listing score plus tighter margin makes discounting risky. Price presentation should be approved manually.`,
          6.1,
          69,
        ),
      );
    }

    return actions;
  });

  return recommendations.sort((left, right) => right.priority - left.priority || right.expectedLift - left.expectedLift);
};

export const createAutopilotSteps = (recommendations: Recommendation[], approvedIds: string[]): AutopilotStep[] => {
  const approved = recommendations.filter((recommendation) => approvedIds.includes(recommendation.id));
  const needsApproval = recommendations.filter((recommendation) => recommendation.requiresApproval && !approvedIds.includes(recommendation.id));

  return [
    {
      label: "Diagnose",
      status: "Complete",
      detail: `${recommendations.length} product actions ranked by impact, confidence, and risk.`,
    },
    {
      label: "Draft",
      status: recommendations.length > 0 ? "Complete" : "Waiting",
      detail: "Generated listing copy, offer, channel, and test suggestions from synthetic catalog signals.",
    },
    {
      label: "Approval gate",
      status: needsApproval.length === 0 ? "Complete" : approved.length > 0 ? "Ready" : "Waiting",
      detail: `${needsApproval.length} medium or high risk actions still need human approval.`,
    },
    {
      label: "Launch simulation",
      status: approved.length > 0 ? "Ready" : "Waiting",
      detail: approved.length > 0 ? `${approved.length} approved actions can be pushed to mock channels.` : "Approve at least one action to simulate launch.",
    },
  ];
};

export const forecastMetrics = (metrics: MetricSnapshot, approvedRecommendations: Recommendation[]): MetricSnapshot => {
  const totalLift = approvedRecommendations.reduce((sum, recommendation) => sum + recommendation.expectedLift, 0);
  const conversionGain = clamp(totalLift * 0.025, 0, 1.8);
  const aovGain = approvedRecommendations.some((recommendation) => recommendation.kind === "Offer") ? 3.5 : 0;
  const conversionRate = roundOne(metrics.conversionRate + conversionGain);
  const averageOrderValue = Math.round(metrics.averageOrderValue + aovGain);
  const orders = Math.round(metrics.orders * (conversionRate / metrics.conversionRate));
  const revenue = Math.round(orders * averageOrderValue);

  return {
    ...metrics,
    conversionRate,
    averageOrderValue,
    orders,
    revenue,
    responseTimeHours: approvedRecommendations.length > 0 ? Math.max(1.2, roundOne(metrics.responseTimeHours - 0.8)) : metrics.responseTimeHours,
  };
};

export const composeBuyerReply = (message: CustomerMessage, product: Product, profile: SellerProfile): string => {
  const proof = product.rating >= 4.6 ? `It is rated ${product.rating}/5 by similar buyers` : "It is a fit for buyers who want a practical option without extra setup";
  const urgency = message.urgency === "High" ? "I would order today so the delivery window stays open." : "You can take your time comparing the details.";

  return `Hi ${message.customer}, yes - ${product.name} is designed for ${product.audience}. ${proof}, and the listing highlights ${product.tags.slice(0, 2).join(" and ")}. ${urgency} ${profile.businessName} can help with any setup questions before checkout.`;
};
