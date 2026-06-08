import { describe, expect, it } from "vitest";
import { seedMetrics, seedProducts, seedProfile } from "../src/data/seed";
import { calculateListingScore, createAutopilotSteps, forecastMetrics, generateRecommendations } from "../src/logic/recommendations";

describe("recommendation engine", () => {
  it("scores stronger listings above weaker listings", () => {
    const weakListing = seedProducts.find((product) => product.id === "p-kettle");
    const strongListing = seedProducts.find((product) => product.id === "p-hammock");

    expect(weakListing).toBeDefined();
    expect(strongListing).toBeDefined();
    expect(calculateListingScore(strongListing!)).toBeGreaterThan(calculateListingScore(weakListing!));
  });

  it("generates approval-gated recommendations for high-impact catalog changes", () => {
    const recommendations = generateRecommendations(seedProducts, seedProfile);
    const kettleActions = recommendations.filter((recommendation) => recommendation.productId === "p-kettle");

    expect(recommendations.length).toBeGreaterThan(0);
    expect(kettleActions.some((recommendation) => recommendation.kind === "Listing")).toBe(true);
    expect(recommendations.some((recommendation) => recommendation.requiresApproval)).toBe(true);
  });

  it("keeps launch simulation waiting until at least one action is approved", () => {
    const recommendations = generateRecommendations(seedProducts, seedProfile);
    const waitingSteps = createAutopilotSteps(recommendations, []);
    const readySteps = createAutopilotSteps(recommendations, [recommendations[0].id]);

    expect(waitingSteps.find((step) => step.label === "Launch simulation")?.status).toBe("Waiting");
    expect(readySteps.find((step) => step.label === "Launch simulation")?.status).toBe("Ready");
  });

  it("forecasts metrics from approved recommendations without external services", () => {
    const recommendations = generateRecommendations(seedProducts, seedProfile).slice(0, 2);
    const forecast = forecastMetrics(seedMetrics, recommendations);

    expect(forecast.conversionRate).toBeGreaterThanOrEqual(seedMetrics.conversionRate);
    expect(forecast.revenue).toBeGreaterThanOrEqual(seedMetrics.revenue);
    expect(forecast.responseTimeHours).toBeLessThan(seedMetrics.responseTimeHours);
  });
});
