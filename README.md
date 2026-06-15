# 🌱 Carbon Compass India

> AI-Powered Sustainability Intelligence Platform for Environmental Awareness, Carbon Impact Analysis, and Personalized Green Recommendations.

---

## 🌐 Live Deployment

**Production URL**

https://carbon-compass-india-930326594027.asia-south1.run.app

**Deployment Stack**

* Google Cloud Run
* Google Secret Manager
* Google Gemini API
* Docker

**Deployment Status**

* ✅ Production Deployed
* ✅ HTTPS Enabled
* ✅ Health Endpoint Verified
* ✅ Gemini Integration Active

---

# 🎯 Challenge Vertical

**Environmental Sustainability & Climate Intelligence**

Climate change and environmental degradation are increasingly affecting everyday life. However, most individuals struggle to understand how their daily choices contribute to carbon emissions and environmental impact.

Carbon Compass India addresses this challenge through an AI-powered assistant that transforms sustainability concepts into practical, actionable recommendations tailored to users' lifestyles.

---

# 🧠 Solution Overview

Carbon Compass India is an intelligent environmental guidance platform designed to help users:

* Understand their environmental impact
* Explore sustainability improvement strategies
* Receive personalized AI-generated recommendations
* Simulate greener lifestyle choices
* Learn environmentally responsible practices
* Build long-term sustainability awareness

The platform combines a modern React interface with a secure Express backend and Google Gemini AI to deliver contextual sustainability guidance.

---

# ✨ Key Features

### AI Sustainability Coach

Interactive AI assistant that provides sustainability recommendations based on user inputs and environmental context.

### Carbon Impact Dashboard

Visual overview of sustainability-related metrics and environmental indicators.

### Environmental Scenario Simulator

Allows users to explore the potential impact of lifestyle and environmental changes.

### Community Knowledge Hub

Educational content and sustainability-focused community resources.

### Personalized Recommendations

Generates context-aware suggestions for reducing environmental impact.

### Real-Time AI Guidance

Uses Google Gemini to provide intelligent responses and sustainability coaching.

---

# 🏗️ System Architecture

```text
User
 │
 ▼
React Frontend
 │
 ▼
Express Backend
 │
 ▼
Google Gemini API
 │
 ▼
Sustainability Recommendations
```

### Architecture Overview

The frontend is built using React and TypeScript and provides an interactive user experience.

The backend is powered by Express.js and securely manages API interactions, security controls, and Gemini communication.

Google Gemini is used to generate contextual sustainability recommendations and educational guidance.

---

# ☁️ Cloud-Native Architecture

### Google Cloud Run

* Containerized deployment
* Automatic scaling
* Stateless execution model
* Managed infrastructure

### Google Secret Manager

* Secure API key storage
* Runtime secret injection
* No client-side exposure of credentials

### Google Gemini API

* AI-powered sustainability guidance
* Context-aware recommendation generation
* Personalized environmental coaching

---

# ⚡ Efficiency & Performance

The platform incorporates several performance-focused engineering practices:

* Stateless backend architecture
* Optimized Vite production builds
* Efficient API routing
* Asset caching strategies
* Lightweight client-server communication
* Cloud Run scale-to-zero support

These optimizations reduce infrastructure costs while maintaining responsiveness.

---

# 🧩 Code Quality & Maintainability

The repository follows maintainable software engineering practices:

* TypeScript-based development
* Modular component architecture
* Separation of frontend and backend concerns
* Reusable UI components
* Centralized validation logic
* Structured error handling
* Containerized deployment workflow

Project structure is organized for scalability and future enhancement.

---

# 🔐 Security

Security is implemented across multiple layers.

### Content Security Policy (CSP)

Dynamic CSP nonces help mitigate cross-site scripting attacks.

### CSRF Protection

Requests requiring modification actions are protected using CSRF validation mechanisms.

### Secret Manager Integration

Sensitive credentials are securely stored using Google Secret Manager.

### Environment Isolation

Development and production environments remain separated through environment variable management.

### Server-Side AI Access

Gemini API credentials are never exposed to the browser.

### Request Protection

Input validation and request controls help reduce abuse and malformed requests.

---

# 🧪 Testing & Validation

The application has been validated through:

* Production deployment testing
* Build verification (`npm run build`)
* Runtime verification (`npm run start`)
* API health endpoint validation
* Gemini integration testing
* Dashboard workflow testing
* AI Coach workflow testing
* Simulator workflow testing

Health endpoint:

```text
/api/health
```

Provides deployment readiness and operational status verification.

---

# 🤖 AI System Design

Carbon Compass India uses Google Gemini to provide intelligent sustainability assistance.

### Context Processing

User-provided environmental information is structured and incorporated into prompts.

### Recommendation Generation

Gemini generates sustainability guidance using contextual environmental data.

### Personalization

Recommendations adapt to:

* Lifestyle choices
* Energy consumption patterns
* Transportation preferences
* Environmental goals

### Practical Focus

The system emphasizes actionable recommendations rather than generic sustainability advice.

---

# 🏆 Challenge Alignment

## Smart Dynamic Assistant

Provides contextual sustainability guidance based on user inputs and environmental factors.

## Logical Decision Making

Combines user-provided information with AI reasoning to generate relevant recommendations.

## Practical Real-World Usability

Focuses on everyday sustainability improvements that users can realistically implement.

## Clean & Maintainable Engineering

Built using modern TypeScript, React, Express, Docker, and Google Cloud infrastructure.

---

# 📊 Evaluation Criteria Mapping

| Criteria           | Implementation                                            |
| ------------------ | --------------------------------------------------------- |
| Code Quality       | TypeScript, modular architecture, reusable components     |
| Security           | CSP, CSRF protection, Secret Manager integration          |
| Efficiency         | Optimized Vite builds, Cloud Run auto-scaling             |
| Testing            | Deployment validation, API verification, workflow testing |
| Accessibility      | Responsive layouts, semantic HTML, keyboard navigation    |
| AI Decision Making | Context-aware sustainability recommendations              |
| Deployment         | Dockerized Cloud Run deployment                           |

---

# ♿ Accessibility

Accessibility considerations include:

* Responsive user interface
* Semantic HTML structure
* Keyboard-friendly navigation
* Mobile device compatibility
* Accessible layout design

---

# 🚀 Local Development

### Prerequisites

* Node.js
* npm

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file:

```env
GEMINI_API_KEY=your_api_key_here
```

### Start Development Server

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Run Production Server

```bash
npm start
```

---

# 🌍 Deployment

The application is deployed using:

* Docker
* Google Cloud Run
* Google Secret Manager

Deployment is fully containerized and follows a stateless architecture suitable for scalable cloud execution.

---

# 🔮 Future Enhancements

* Advanced carbon footprint calculations
* Sustainability progress tracking
* Community challenges and rewards
* Environmental impact analytics
* Regional sustainability datasets
* Personalized sustainability goals
* Multi-language support
* Predictive environmental insights
* Renewable energy recommendations
* Sustainability benchmarking

---

# 💡 Engineering Insight

Carbon Compass India demonstrates how modern AI systems can be combined with secure cloud-native infrastructure to create practical environmental intelligence platforms. By integrating Google Gemini with a scalable React and Express architecture deployed on Google Cloud Run, the platform delivers personalized sustainability guidance while maintaining strong security, maintainability, and deployment readiness.
