import { useState } from "react";
import {
  seedAuditEvents,
  seedCampaign,
  seedExperiments,
  seedIntegrations,
  seedMessages,
  seedMetrics,
  seedProducts,
  seedProfile,
} from "./data/seed";
import {
  calculateListingScore,
  composeBuyerReply,
  createAutopilotSteps,
  forecastMetrics,
  generateRecommendations,
} from "./logic/recommendations";
import type { AuditEvent, Goal, Integration, Product, Recommendation } from "./types";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const number = new Intl.NumberFormat("en-US");

const goals: Goal[] = ["Increase conversion", "Grow average order value", "Clear inventory", "Validate new product"];

const productNumberFields = ["price", "margin", "stock", "conversionRate", "traffic", "rating", "listingQuality"] as const;
type ProductNumberField = (typeof productNumberFields)[number];

const formatPercent = (value: number) => `${value.toFixed(value % 1 === 0 ? 0 : 1)}%`;

function App() {
  const [profile, setProfile] = useState(seedProfile);
  const [products, setProducts] = useState(seedProducts);
  const [campaign, setCampaign] = useState(seedCampaign);
  const [integrations, setIntegrations] = useState(seedIntegrations);
  const [messages] = useState(seedMessages);
  const [selectedMessageId, setSelectedMessageId] = useState(seedMessages[0].id);
  const [approvedIds, setApprovedIds] = useState<string[]>([]);
  const [auditEvents, setAuditEvents] = useState(seedAuditEvents);

  const recommendations = generateRecommendations(products, profile);
  const approvedRecommendations = recommendations.filter((recommendation) => approvedIds.includes(recommendation.id));
  const forecast = forecastMetrics(seedMetrics, approvedRecommendations);
  const autopilotSteps = createAutopilotSteps(recommendations, approvedIds);
  const selectedMessage = messages.find((message) => message.id === selectedMessageId) ?? messages[0];
  const selectedMessageProduct = products.find((product) => product.id === selectedMessage.productId) ?? products[0];
  const buyerReply = composeBuyerReply(selectedMessage, selectedMessageProduct, profile);

  const appendAudit = (actor: AuditEvent["actor"], action: string, detail: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const event: AuditEvent = {
      id: `a-${Date.now()}`,
      timestamp: `Today ${timestamp}`,
      actor,
      action,
      detail,
    };

    setAuditEvents((current) => [event, ...current]);
  };

  const updateProductNumber = (productId: string, field: ProductNumberField, value: string) => {
    const nextValue = Number(value);
    if (Number.isNaN(nextValue)) {
      return;
    }

    setProducts((current) => current.map((product) => (product.id === productId ? { ...product, [field]: nextValue } : product)));
  };

  const updateProductName = (productId: string, value: string) => {
    setProducts((current) => current.map((product) => (product.id === productId ? { ...product, name: value } : product)));
  };

  const approveRecommendation = (recommendation: Recommendation) => {
    if (approvedIds.includes(recommendation.id)) {
      return;
    }

    setApprovedIds((current) => [...current, recommendation.id]);
    setCampaign((current) => ({ ...current, approvedActions: current.approvedActions + 1 }));
    appendAudit("User", "Approved recommendation", `${recommendation.title} for ${recommendation.productName}.`);
  };

  const launchAutopilot = () => {
    if (approvedRecommendations.length === 0) {
      appendAudit("Autopilot", "Launch blocked", "No recommendations have been approved yet.");
      return;
    }

    setCampaign((current) => ({ ...current, status: "Learning", approvedActions: approvedRecommendations.length }));
    appendAudit("Autopilot", "Launched mock campaign", `${approvedRecommendations.length} approved actions moved into the simulated learning queue.`);
  };

  const toggleIntegration = (integration: Integration) => {
    const nextStatus = integration.status === "Connected" ? "Needs review" : "Connected";
    setIntegrations((current) =>
      current.map((item) => (item.id === integration.id ? { ...item, status: nextStatus, lastSync: nextStatus === "Connected" ? "Just now" : item.lastSync } : item)),
    );
    appendAudit("User", "Updated mock integration", `${integration.name} moved to ${nextStatus}.`);
  };

  const sendReply = () => {
    appendAudit("Simulator", "Generated buyer reply", `Prepared reply to ${selectedMessage.customer} about ${selectedMessageProduct.name}.`);
  };

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Clean-room ecommerce automation demo</p>
          <h1>Commerce Autopilot Lab</h1>
          <p className="hero-copy">
            A TypeScript sandbox for AI-style listing optimization, campaign approvals, buyer messaging, and mock marketplace operations. Every signal is synthetic and every integration is simulated.
          </p>
          <div className="hero-actions" aria-label="Page sections">
            <a href="#onboarding">Onboarding</a>
            <a href="#recommendations">Recommendations</a>
            <a href="#dashboard">Dashboard</a>
            <a href="#audit">Audit</a>
          </div>
        </div>
        <div className="hero-card" aria-label="Autopilot status summary">
          <span className="status-pill">{campaign.status}</span>
          <h2>{campaign.name}</h2>
          <p>{campaign.experimentArm}</p>
          <div className="hero-stat-grid">
            <span>
              <strong>{approvedRecommendations.length}</strong>
              Approved actions
            </span>
            <span>
              <strong>{formatPercent(forecast.conversionRate)}</strong>
              Forecast CVR
            </span>
          </div>
        </div>
      </section>

      <section className="notice-card" aria-label="Clean-room disclaimer">
        <strong>Clean-room notice:</strong> This app is an original implementation based only on public product concepts. It uses synthetic products, mock integrations, and local deterministic recommendation logic. It is not affiliated with any referenced company and does not include proprietary assets, private data, logos, or copied marketing copy.
      </section>

      <section id="onboarding" className="grid two-column">
        <article className="panel">
          <div className="section-heading">
            <p className="eyebrow">Onboarding</p>
            <h2>Store brief</h2>
          </div>
          <label>
            Business name
            <input value={profile.businessName} onChange={(event) => setProfile({ ...profile, businessName: event.target.value })} />
          </label>
          <label>
            Target audience
            <textarea value={profile.audience} onChange={(event) => setProfile({ ...profile, audience: event.target.value })} />
          </label>
          <div className="form-grid">
            <label>
              Primary goal
              <select value={profile.goal} onChange={(event) => setProfile({ ...profile, goal: event.target.value as Goal })}>
                {goals.map((goal) => (
                  <option key={goal}>{goal}</option>
                ))}
              </select>
            </label>
            <label>
              Brand tone
              <input value={profile.tone} onChange={(event) => setProfile({ ...profile, tone: event.target.value })} />
            </label>
            <label>
              Monthly visitors
              <input type="number" value={profile.monthlyVisitors} onChange={(event) => setProfile({ ...profile, monthlyVisitors: Number(event.target.value) })} />
            </label>
            <label>
              Average order value
              <input type="number" value={profile.averageOrderValue} onChange={(event) => setProfile({ ...profile, averageOrderValue: Number(event.target.value) })} />
            </label>
          </div>
        </article>

        <article className="panel goal-panel">
          <div className="section-heading">
            <p className="eyebrow">Operating rules</p>
            <h2>Approval boundaries</h2>
          </div>
          {profile.constraints.map((constraint) => (
            <div className="rule" key={constraint}>
              <span aria-hidden="true">OK</span>
              {constraint}
            </div>
          ))}
          <div className="metric-row">
            <div>
              <span>Base revenue</span>
              <strong>{currency.format(seedMetrics.revenue)}</strong>
            </div>
            <div>
              <span>Forecast revenue</span>
              <strong>{currency.format(forecast.revenue)}</strong>
            </div>
          </div>
        </article>
      </section>

      <section id="inventory" className="panel">
        <div className="section-heading wide-heading">
          <div>
            <p className="eyebrow">Inventory and listings</p>
            <h2>Editable synthetic catalog</h2>
          </div>
          <p>Changing price, stock, quality, or traffic immediately recalculates the recommendation queue.</p>
        </div>
        <div className="product-table" role="table" aria-label="Synthetic product inventory">
          <div className="product-row product-head" role="row">
            <span>Product</span>
            <span>Price</span>
            <span>Margin</span>
            <span>Stock</span>
            <span>CVR</span>
            <span>Quality</span>
            <span>Score</span>
          </div>
          {products.map((product) => (
            <div className="product-row" role="row" key={product.id}>
              <label className="sr-only" htmlFor={`${product.id}-name`}>
                Product name
              </label>
              <input id={`${product.id}-name`} value={product.name} onChange={(event) => updateProductName(product.id, event.target.value)} />
              <input aria-label={`${product.name} price`} type="number" value={product.price} onChange={(event) => updateProductNumber(product.id, "price", event.target.value)} />
              <input aria-label={`${product.name} margin`} type="number" min="0" max="1" step="0.01" value={product.margin} onChange={(event) => updateProductNumber(product.id, "margin", event.target.value)} />
              <input aria-label={`${product.name} stock`} type="number" value={product.stock} onChange={(event) => updateProductNumber(product.id, "stock", event.target.value)} />
              <input aria-label={`${product.name} conversion rate`} type="number" step="0.1" value={product.conversionRate} onChange={(event) => updateProductNumber(product.id, "conversionRate", event.target.value)} />
              <input aria-label={`${product.name} listing quality`} type="number" min="0" max="100" value={product.listingQuality} onChange={(event) => updateProductNumber(product.id, "listingQuality", event.target.value)} />
              <strong>{calculateListingScore(product)}</strong>
            </div>
          ))}
        </div>
      </section>

      <section id="recommendations" className="panel">
        <div className="section-heading wide-heading">
          <div>
            <p className="eyebrow">AI-style recommendations</p>
            <h2>Ranked action queue</h2>
          </div>
          <p>{recommendations.length} deterministic actions generated from catalog, traffic, margin, stock, and goal data.</p>
        </div>
        <div className="recommendation-grid">
          {recommendations.slice(0, 6).map((recommendation) => {
            const approved = approvedIds.includes(recommendation.id);
            return (
              <article className="recommendation-card" key={recommendation.id}>
                <div className="card-topline">
                  <span>{recommendation.kind}</span>
                  <span className={`risk risk-${recommendation.riskLevel.toLowerCase()}`}>{recommendation.riskLevel} risk</span>
                </div>
                <h3>{recommendation.title}</h3>
                <p>{recommendation.suggestion}</p>
                <p className="muted">{recommendation.rationale}</p>
                <div className="rec-stats">
                  <span>
                    <strong>{formatPercent(recommendation.expectedLift)}</strong>
                    Expected lift
                  </span>
                  <span>
                    <strong>{recommendation.confidence}%</strong>
                    Confidence
                  </span>
                  <span>
                    <strong>{recommendation.priority}</strong>
                    Priority
                  </span>
                </div>
                <button className="primary-button" disabled={approved} onClick={() => approveRecommendation(recommendation)}>
                  {approved ? "Approved" : recommendation.requiresApproval ? "Approve gated action" : "Approve action"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section id="autopilot" className="grid two-column">
        <article className="panel">
          <div className="section-heading">
            <p className="eyebrow">Campaign autopilot</p>
            <h2>{campaign.name}</h2>
          </div>
          <div className="campaign-summary">
            <span>{campaign.status}</span>
            <span>{campaign.goal}</span>
            <span>{currency.format(campaign.budget)} budget</span>
          </div>
          <div className="steps">
            {autopilotSteps.map((step) => (
              <div className="step" key={step.label}>
                <span className={`step-dot step-${step.status.toLowerCase()}`} />
                <div>
                  <strong>{step.label}</strong>
                  <p>{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="primary-button full-width" onClick={launchAutopilot}>
            Launch mock autopilot
          </button>
        </article>

        <article className="panel">
          <div className="section-heading">
            <p className="eyebrow">Customer simulator</p>
            <h2>Buyer message lab</h2>
          </div>
          <label>
            Scenario
            <select value={selectedMessageId} onChange={(event) => setSelectedMessageId(event.target.value)}>
              {messages.map((message) => (
                <option value={message.id} key={message.id}>
                  {message.customer} - {message.intent}
                </option>
              ))}
            </select>
          </label>
          <div className="message-card">
            <div className="card-topline">
              <span>{selectedMessage.channel}</span>
              <span>{selectedMessage.sentiment}</span>
            </div>
            <p>{selectedMessage.body}</p>
          </div>
          <div className="reply-box">
            <strong>Suggested reply</strong>
            <p>{buyerReply}</p>
          </div>
          <button className="secondary-button" onClick={sendReply}>
            Add reply to audit
          </button>
        </article>
      </section>

      <section id="integrations" className="panel">
        <div className="section-heading wide-heading">
          <div>
            <p className="eyebrow">Mock settings</p>
            <h2>Marketplace and integration controls</h2>
          </div>
          <p>All connectors are local simulations. No credentials or external services are used.</p>
        </div>
        <div className="integration-grid">
          {integrations.map((integration) => (
            <article className="integration-card" key={integration.id}>
              <div className="card-topline">
                <span>{integration.kind}</span>
                <span>{integration.status}</span>
              </div>
              <h3>{integration.name}</h3>
              <p>{integration.notes}</p>
              <div className="tag-list">
                {integration.scopes.map((scope) => (
                  <span key={scope}>{scope}</span>
                ))}
              </div>
              <button className="secondary-button" onClick={() => toggleIntegration(integration)}>
                Toggle mock status
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="dashboard" className="panel">
        <div className="section-heading wide-heading">
          <div>
            <p className="eyebrow">Performance dashboard</p>
            <h2>Forecast from approved actions</h2>
          </div>
          <p>Metrics are synthetic and update only from local approvals.</p>
        </div>
        <div className="metric-grid">
          <MetricCard label="Sessions" value={number.format(forecast.sessions)} delta="Seed traffic" />
          <MetricCard label="Orders" value={number.format(forecast.orders)} delta={`${forecast.orders - seedMetrics.orders >= 0 ? "+" : ""}${number.format(forecast.orders - seedMetrics.orders)} vs base`} />
          <MetricCard label="Revenue" value={currency.format(forecast.revenue)} delta={`${currency.format(forecast.revenue - seedMetrics.revenue)} forecast delta`} />
          <MetricCard label="Conversion" value={formatPercent(forecast.conversionRate)} delta={`${formatPercent(forecast.conversionRate - seedMetrics.conversionRate)} from approvals`} />
          <MetricCard label="AOV" value={currency.format(forecast.averageOrderValue)} delta="Offer-aware" />
          <MetricCard label="Reply time" value={`${forecast.responseTimeHours}h`} delta="Simulator target" />
        </div>
        <div className="experiment-list">
          {seedExperiments.map((experiment) => (
            <div className="experiment" key={experiment.id}>
              <span>{experiment.status}</span>
              <strong>{experiment.name}</strong>
              <p>{experiment.winner} with {formatPercent(experiment.lift)} lift at {experiment.confidence}% confidence.</p>
            </div>
          ))}
        </div>
      </section>

      <section id="audit" className="panel audit-panel">
        <div className="section-heading wide-heading">
          <div>
            <p className="eyebrow">Audit and history</p>
            <h2>Human-readable action log</h2>
          </div>
          <p>Approval and simulator actions append to this local timeline.</p>
        </div>
        <div className="audit-list">
          {auditEvents.map((event) => (
            <article className="audit-event" key={event.id}>
              <span>{event.timestamp}</span>
              <strong>{event.actor}: {event.action}</strong>
              <p>{event.detail}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

type MetricCardProps = {
  label: string;
  value: string;
  delta: string;
};

function MetricCard({ label, value, delta }: MetricCardProps) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{delta}</p>
    </article>
  );
}

export default App;
