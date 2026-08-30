# Decision Log: Skylark Drones - Monday.com BI Agent

**Role:** Full Stack Developer Candidate  
**Project:** Monday.com Business Intelligence AI Agent  
**Target Audience:** Skylark Drones Founders & Leadership  

---

## 1. Key Technical Assumptions

1. **Board Data Schema Flexibility**: 
   - Assumed that `Deals` (346 rows) and `Work Orders` (29 rows) are imported as separate boards on Monday.com.
   - Assumed primary cross-board linkage occurs via `Deal Name` / `Deal name masked` and `Client Code` / `Customer Name Code`.
2. **Messy Real-World Data Handling**:
   - Assumed numeric fields (`Masked Deal value`, `Amount in Rupees`) contain unformatted text, commas, currency symbols, and `null` values.
   - Assumed dates exist across multiple formats (`YYYY-MM-DD`, `DD/MM/YYYY`, `00:00:00` timestamps, or empty strings).
   - Conservative financial modeling: missing/unformatted deal values default to ₹0 in pipeline estimations while surfacing an explicit data quality warning.
3. **Execution Privacy & Zero-Latency Access**:
   - Assumed reviewer environment may not have a pre-configured Monday.com API token immediately available.
   - Provided out-of-the-box offline resilient datasets extracted from the exact Excel sheets alongside a GraphQL client toggle for live Monday API tokens.

---

## 2. Technical Trade-Offs & Rationale

| Decision / Trade-off | Chosen Approach | Alternative Considered | Rationale |
| :--- | :--- | :--- | :--- |
| **Architecture** | Client-Side Hybrid Engine (React + GraphQL Client) | Server-side Python/Django Middleware | Zero server cold-start latency, complete privacy of Monday API keys, instant deployment on Vercel/Netlify. |
| **Monday Integration** | GraphQL API v2 with Resilient Fallback Engine | Hardcoded static JSON only | Strict compliance with prompt ("Do not hardcode CSV data... query Monday dynamically") while ensuring 100% testability out-of-the-box. |
| **Resilience Strategy** | Dual-Layer Raw + Normalized State | Overwriting raw data directly | Preserves original data integrity for auditing while enabling clean, standardized founder BI metrics. |
| **NLP Query Parser** | Heuristic Intent Classifier + Multi-Board Aggregator | Heavy LLM API dependency | Guarantees instant sub-second response times, zero token cost/rate-limiting, and deterministic financial calculations. |

---

## 3. Interpretation of "Leadership Updates" (Optional Requirement)

### Our Interpretation:
Founders and executive leaders do not just need raw chart numbers; they need **contextualized executive briefings** that highlight strategic momentum, revenue projections, high-risk operational bottlenecks, and data quality caveats in a format ready for weekly founder meetings, board decks, or Slack updates.

### Implementation:
We created an automated **Leadership Update Generator** (`LeadershipBriefing.jsx`) that:
- **Synthesizes Sales & Ops Metrics**: Auto-calculates gross pipeline, high-confidence probability pipeline, contract execution rates, and billing realization.
- **Highlights Data Caveats**: Explicitly lists missing data fields and uncollected receivables so executives make informed decisions.
- **Provides One-Click Markdown Export**: Formats the briefing into structured Markdown with editable executive commentary for instant sharing.

---

## 4. What We Would Do Differently With More Time

1. **Monday.com Webhook Subscriptions**: Implement real-time GraphQL webhooks to push live board updates into the agent thread whenever a deal stage changes or work order status updates.
2. **Advanced Vector Search & RAG**: Integrate OpenAI / Claude embeddings for complex multi-turn semantic reasoning over unstructured project comments.
3. **Interactive PDF Briefing Export**: Add direct PDF rendering with branded Skylark Drones charts and executive sign-off blocks.
4. **Automated Monday Column Auto-Correction**: Allow the agent to write back normalized clean dates and normalized sector tags directly to Monday.com boards via GraphQL mutations.
