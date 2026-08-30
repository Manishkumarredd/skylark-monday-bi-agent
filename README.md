# Skylark Drones - Monday.com Business Intelligence AI Agent

An AI-powered Business Intelligence Agent built for founders and executives to get instant, accurate, multi-board insights from real-world messy data across **Monday.com Deals** (Sales Pipeline) and **Work Orders** (Project Execution) boards.

![Skylark BI Agent Banner](https://img.shields.io/badge/Skylark_Drones-BI_Agent-38bdf8?style=for-the-badge)
![React](https://img.shields.io/badge/React_18-Vite-3b82f6?style=for-the-badge)
![Monday.com](https://img.shields.io/badge/Monday.com-GraphQL_API_v2-10b981?style=for-the-badge)

---

## 🌟 Key Features

1. **Natural Language Founder Interface**:
   - Answers queries like *"How's our pipeline looking for energy sector this quarter?"*, *"What is our revenue forecast?"*, or *"Which work orders are stuck in execution?"*
   - Performs dual-board cross-referencing between sales pipeline and operations execution.

2. **Data Resiliency & Normalization Engine**:
   - **Date Standardizer**: Normalizes inconsistent date formats (`2026-02-26`, `15/09/2025`, `00:00:00` timestamps) into unified ISO strings and financial quarters (`Q1 2026`).
   - **Currency Cleaner**: Cleans raw unformatted numbers, currency symbols (`$`, `₹`), commas, `k`/`M` suffixes, and `null` values.
   - **Sector Taxonomy Alignment**: Fuzzy-maps raw messy tags (`Powerline`, `Spectra + DMO`, `Mining`, `Renewables`) into 5 standardized sector groups.
   - **Data Quality Index & Health Score**: Computes an overall Data Health Score (%) and surfaces explicit quality warnings.

3. **Monday.com GraphQL API Integration**:
   - Connects dynamically to Monday.com API v2 (`boards`, `items_page`, `column_values`).
   - Supports user-provided API Token + Board IDs.
   - Includes a fallback offline board engine populated with 346 deals and 29 work orders from the real Skylark datasets.

4. **Automated Leadership Update Generator**:
   - One-click synthesis of executive updates (Weekly Founder Update / Quarterly Strategy Review).
   - Auto-generates high-level metrics, revenue risk highlights, operational bottlenecks, and exportable Markdown.

---

## 🏗️ Architecture Overview

```
                               ┌─────────────────────────────────────────┐
                               │           Vite + React 18 UI            │
                               └────────────────────┬────────────────────┘
                                                    │
                ┌───────────────────────────────────┼───────────────────────────────────┐
                ▼                                   ▼                                   ▼
   ┌───────────────────────────┐       ┌───────────────────────────┐       ┌───────────────────────────┐
   │    Conversational Agent   │       │  Data Resiliency Engine   │       │ Leadership Update Builder │
   │  - Query Intent Parser    │       │  - Date Normalizer        │       │  - Executive Memo         │
   │  - Cross-Board Analytics  │       │  - Currency Standardizer  │       │  - Risk Highlights        │
   │  - Follow-up Recommender  │       │  - Data Health Index (%)  │       │  - One-Click Copy / Export│
   └────────────┬──────────────┘       └────────────┬──────────────┘       └────────────┬──────────────┘
                │                                   │                                   │
                └───────────────────────────────────┼───────────────────────────────────┘
                                                    ▼
                               ┌─────────────────────────────────────────┐
                               │     Monday.com Integration Layer        │
                               │  - Live GraphQL API v2 Client           │
                               │  - Resilient Fallback Dataset Engine    │
                               └─────────────────────────────────────────┘
```

---

## 📋 Monday.com Setup & Configuration Guide

### 1. Importing Sample Data into Monday.com
1. Log into your **Monday.com** workspace.
2. Click **+ Add** &gt; **Import Data** &gt; **Excel / CSV**.
3. Import `Deal funnel Data.xlsx` as a new board named **"Deals - Sales Pipeline"**.
4. Import `Work_Order_Tracker Data.xlsx` as a second board named **"Work Orders - Project Execution"**.
5. Set up column types (Text, Numbers, Dates, Status) as preferred.

### 2. Generating your Monday.com API Token
1. In Monday.com, click your Profile Avatar (bottom left).
2. Select **Developers** &gt; **Developer Center**.
3. Go to **My Tokens** &gt; Click **Show Token** or **Generate New Token**.
4. Copy your token string (`eyJhbGciOiJIUzI1NiJ9...`).

### 3. Connecting to the Application
1. Open the hosted application.
2. Click the **Settings Gear** icon in the top header.
3. Enter your **Monday API Token**, **Deals Board ID**, and **Work Orders Board ID**.
4. Click **Save & Test Connection**.

---

## 🛠️ Local Development & Quickstart

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Start local Vite development server
npm run dev

# Build production bundle
npm run build
```

---

## 📄 Deliverables Summary

- **Hosted Prototype**: Interactive React app with live Chatbot, Resiliency Inspector, Leadership Update Builder, and Monday API modal.
- **Decision Log**: Complete 2-page decision log in [`DECISION_LOG.md`](file:///c:/Users/manis/OneDrive/Desktop/Sky/DECISION_LOG.md).
- **Source Code**: Clean modular Vite project ready for zero-config Vercel/Netlify hosting.
