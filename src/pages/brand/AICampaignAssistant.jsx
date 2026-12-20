import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, CircleDollarSign, Info, MessageSquareText, RotateCcw, Send, Sparkles, Users } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { influencers } from "../../data/influencers";
import HumanAvatar from "../../components/HumanAvatar";

const currency = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
const initialBrief = "I’m promoting a perfume brand to urban Indian customers aged 18–30 who like beauty, fashion and lifestyle. Help me find creators within my budget.";

function scoreCreator(person, brief, budget, preferredPlatform = "Instagram") {
  const briefText = brief.toLowerCase();
  const creatorText = `${person.category} ${person.bio}`.toLowerCase();
  const nicheMap = {
    beauty: ["beauty", "skincare", "cosmetics", "perfume", "fragrance"],
    fashion: ["fashion", "style", "streetwear", "clothing", "beauty", "fragrance"],
    lifestyle: ["lifestyle", "home", "decor", "fragrance", "wellness", "fashion"],
    food: ["food", "restaurant", "cafe", "recipe", "cooking"],
    technology: ["technology", "tech", "gadget", "software", "gaming"],
  };
  const categoryTerms = nicheMap[String(person.category || "").toLowerCase()] || [String(person.category || "").toLowerCase()];
  const requestedTerms = ["beauty", "skincare", "cosmetics", "perfume", "fragrance", "fashion", "style", "streetwear", "lifestyle", "home", "decor", "wellness", "food", "restaurant", "cafe", "recipe", "technology", "tech", "gadget", "software", "gaming", "travel", "fitness"];
  const requested = requestedTerms.filter((term) => briefText.includes(term));
  const matched = requested.filter((term) => categoryTerms.includes(term) || creatorText.includes(term));
  const niche = requested.length ? Math.round(40 + (matched.length / requested.length) * 60) : (creatorText.includes(briefText.split(" ")[0]) ? 75 : 60);
  const budgetFit = person.price <= budget ? 100 : Math.max(0, 100 - ((person.price - budget) / Math.max(budget, 1)) * 100);
  const platformFit = preferredPlatform === "Any" ? 80 : person.platforms?.includes(preferredPlatform) ? 100 : 45;
  const engagement = Math.min(100, (Number(person.engagement) || 0) * 10);
  const score = Math.round(niche * 0.4 + budgetFit * 0.3 + platformFit * 0.15 + engagement * 0.15);
  return { ...person, score, niche: Math.round(niche), budgetFit: Math.round(budgetFit), withinBudget: person.price <= budget };
}

export default function AICampaignAssistant() {
  const [brief, setBrief] = useState(initialBrief);
  const [budget, setBudget] = useState(10000);
  const [category, setCategory] = useState("All");
  const [platform, setPlatform] = useState("Instagram");
  const [generated, setGenerated] = useState(true);
  const [messages, setMessages] = useState([{ role: "assistant", text: "Tell me about your product, target audience and budget. I’ll rank the available demo creator profiles and explain the trade-offs." }]);
  const [shortlist, setShortlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem("collabflow-shortlist") || "[]"); } catch { return []; }
  });

  const recommendations = useMemo(() => influencers
    .filter((person) => category === "All" || person.category === category)
    .filter((person) => platform === "Any" || person.platforms?.includes(platform))
    .map((person) => scoreCreator(person, brief, Number(budget) || 0, platform))
    .sort((a, b) => b.score - a.score), [brief, budget, category, platform]);

  const affordable = recommendations.filter((person) => person.withinBudget);
  const selected = [];
  let remaining = Math.max(0, Number(budget) || 0);
  for (const person of affordable) {
    if (selected.length >= 3) break;
    if (person.price <= remaining) { selected.push(person); remaining -= person.price; }
  }
  const estimatedSpend = selected.reduce((sum, person) => sum + person.price, 0);

  const generate = () => {
    setGenerated(true);
    setMessages((current) => [...current, { role: "user", text: `Updated campaign brief: ${brief} Budget: ${currency(Number(budget) || 0)}.` }, { role: "assistant", text: `I ranked ${recommendations.length} available sample creator profiles using niche relevance (40%), budget fit (30%), platform fit (15%) and listed engagement (15%). ${selected.length ? `A budget-first combination includes ${selected.length} creator(s) for an estimated ${currency(estimatedSpend)}, leaving ${currency(Math.max(0, Number(budget) - estimatedSpend))} unallocated.` : "No listed creator fee fits the current budget. Consider increasing the budget or treating these prices as negotiation starting points."} These are illustrative records, not live verified creator data or guaranteed outcomes.` }]);
  };

  const toggleShortlist = (id) => {
    const next = shortlist.includes(id) ? shortlist.filter((item) => item !== id) : [...shortlist, id];
    setShortlist(next);
    localStorage.setItem("collabflow-shortlist", JSON.stringify(next));
  };

  return (
    <WorkspaceLayout area="brand">
      <div className="page-header ai-page-header">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> CAMPAIGN PLANNING</div>
          <h1>AI Campaign Assistant</h1>
          <p className="page-description">Turn a campaign brief into an explainable creator shortlist and a budget plan.</p>
        </div>
        <span className="ai-demo-pill"><Info size={14} /> Rule-based demo recommendations</span>
      </div>

      <div className="ai-workspace-grid">
        <section className="panel ai-brief-panel">
          <div className="ai-panel-title"><div className="ai-icon"><MessageSquareText size={18} /></div><div><h2>Campaign brief</h2><p>Describe what you want to achieve</p></div></div>
          <label className="ai-field-label" htmlFor="campaign-brief">Your campaign</label>
          <textarea id="campaign-brief" className="ai-brief-input" value={brief} onChange={(e) => { setBrief(e.target.value); setGenerated(false); }} rows={6} placeholder="Describe your product, audience, location and goals..." />
          <div className="ai-form-grid">
            <div><label className="ai-field-label" htmlFor="ai-budget">Total budget (₹)</label><input id="ai-budget" type="number" min="0" step="500" value={budget} onChange={(e) => { setBudget(e.target.value); setGenerated(false); }} /></div>
            <div><label className="ai-field-label" htmlFor="ai-category">Creator niche</label><select id="ai-category" value={category} onChange={(e) => { setCategory(e.target.value); setGenerated(false); }}><option>All</option>{[...new Set(influencers.map((p) => p.category))].map((item) => <option key={item}>{item}</option>)}</select></div>
            <div className="ai-platform-field"><label className="ai-field-label" htmlFor="ai-platform">Preferred platform</label><select id="ai-platform" value={platform} onChange={(e) => { setPlatform(e.target.value); setGenerated(false); }}><option>Instagram</option><option>YouTube</option><option>Any</option></select></div>
          </div>
          <button className="button button-primary ai-generate-button" onClick={generate}><Sparkles size={16} /> Generate recommendations <ArrowRight size={16} /></button>
          <p className="ai-small-note">Scores are heuristic estimates based on the fields in this local demo dataset. No external AI service is connected.</p>
          <div className="ai-conversation">
            <div className="ai-conversation-heading"><MessageSquareText size={15} /> Planning notes</div>
            {messages.slice(-3).map((message, index) => <div className={`ai-message ${message.role}`} key={`${message.role}-${index}-${message.text.slice(0, 10)}`}><span>{message.role === "assistant" ? "CF" : "You"}</span><p>{message.text}</p></div>)}
          </div>
        </section>

        <section className="ai-results-column">
          <div className="panel ai-budget-panel">
            <div className="ai-panel-title"><div className="ai-icon"><CircleDollarSign size={18} /></div><div><h2>Budget plan</h2><p>Greedy budget-fit suggestion from available profiles</p></div></div>
            <div className="ai-budget-numbers"><div><span>Campaign budget</span><strong>{currency(Number(budget) || 0)}</strong></div><div><span>Estimated creator fees</span><strong>{currency(estimatedSpend)}</strong></div><div><span>Remaining</span><strong className="ai-remaining">{currency(Math.max(0, (Number(budget) || 0) - estimatedSpend))}</strong></div></div>
            <div className="ai-budget-track"><span style={{ width: `${Math.min(100, Number(budget) > 0 ? estimatedSpend / Number(budget) * 100 : 0)}%` }} /></div>
            <p className="ai-small-note">Fees are sample estimates only; production, shipping and paid-media costs are not included.</p>
          </div>

          <div className="ai-results-heading"><div><h2>Recommended creators</h2><p>{recommendations.length} profiles ranked for your brief</p></div><button className="button button-secondary" onClick={() => { setBrief(initialBrief); setBudget(10000); setCategory("All"); setPlatform("Instagram"); setGenerated(true); }}><RotateCcw size={14} /> Reset</button></div>
          {recommendations.length === 0 ? <div className="panel ai-empty"><Users size={28} /><h3>No matching profiles</h3><p>Try a different niche or platform to broaden the search.</p></div> : recommendations.map((person, index) => (
            <article className="panel ai-creator-row" key={person.id}>
              <div className="ai-rank">{String(index + 1).padStart(2, "0")}</div>
              <HumanAvatar src={person.avatar} name={person.name} size={48} rounded="14px" />
              <div className="ai-creator-main"><div className="ai-creator-name"><h3>{person.name}</h3><span className="ai-sample-tag">Demo profile</span></div><p>{person.category} · {person.location} · {person.platforms?.join(", ")}</p><div className="ai-score-reasons"><span><CheckCircle2 size={12} /> Niche {person.niche}%</span><span><CheckCircle2 size={12} /> Budget {person.budgetFit}%</span><span>{person.engagement}% listed engagement*</span></div></div>
              <div className="ai-creator-metrics"><strong>{person.score}/100</strong><span>match score</span><b>{currency(person.price)}</b><span>estimated fee</span>{!person.withinBudget && <em>Over budget</em>}</div>
              <div className="ai-creator-actions"><button className={`button ${shortlist.includes(person.id) ? "button-primary" : "button-secondary"}`} onClick={() => toggleShortlist(person.id)}>{shortlist.includes(person.id) ? "Shortlisted" : "Shortlist"}</button><Link className="button button-secondary" to={`/brand/influencers/${person.id}`}>Profile</Link></div>
            </article>
          ))}
          <p className="ai-disclaimer">*All creator records and metrics are sample/demo data from this project. Match scores are explainable heuristics, not predictions of campaign performance. <Link to="/brand/influencers">Open creator directory <Send size={12} /></Link></p>
        </section>
      </div>
    </WorkspaceLayout>
  );
}
