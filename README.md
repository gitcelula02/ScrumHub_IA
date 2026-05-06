# ScrumHub AI 🚀

> The next-generation, AI-driven project management platform for modern agile teams.

ScrumHub AI transforms the traditional Scrum workflow into a high-fidelity, real-time collaborative experience grounded in deterministic AI intelligence and a premium VS Code-inspired design system.

## 🌟 Key Features

- **Real-time Synchronization**: Powered by Socket.io, every task movement, comment, and status update is broadcasted instantly across all connected clients.
- **Deterministic AI Intelligence**: Utilizing OpenAI's Structured Outputs (JSON Schema), our "Copilot" generates precise project scopes, epics, and backlogs without the unpredictability of traditional LLM completions.
- **Polyglot Persistence**: A robust backend architecture combining PostgreSQL (for relational integrity) and MongoDB (for high-volume activity logging and audit trails).
- **Premium UX/UI**: A sleek, VS Code-inspired interface featuring glassmorphism, magnetic interactions, and a full Light/Dark/System theme engine.
- **Accessibility First**: Audited against WCAG 2.2 AA standards to ensure an inclusive experience for all developers.

## 🏗️ Technical Stack

- **Frontend**: React 18, Vite, TanStack Router/Query, Tailwind CSS (for layout) + Vanilla CSS (for design system).
- **Backend**: Node.js, Express, TypeScript, Socket.io.
- **Databases**: Prisma (PostgreSQL) + Mongoose (MongoDB).
- **AI Engine**: GPT-4o-mini with RAG (Retrieval Augmented Generation).

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- OpenAI API Key

### Installation

1. **Clone the repository**:

   ```bash
   git clone https://github.com/your-org/scrumhub-ai.git
   cd scrumhub-ai
   ```

2. **Initialize Environment**:

   ```bash
   cp .env.example .env
   # Add your OPENAI_API_KEY and DATABASE_URL
   ```

3. **Spin up Infrastructure**:

   ```bash
   docker-compose up -d
   ```

4. **Install Dependencies & Start**:

   ```bash
   # Backend
   cd backend && npm install && npm run dev
   
   # Frontend
   cd ../frontend && npm install && npm run dev
   ```

## 📐 Architecture

See the full [Architecture Foundation](.gemini/antigravity/brain/2faad86e-91b6-4ce0-9ba3-1c5b781bbbe9/artifacts/architecture_foundation.md) for a deep dive into our data patterns and AI processing flows.

## 🤝 Contributing

We love contributions! Please read our [Contributing Guide](CONTRIBUTING.md) to get started.
