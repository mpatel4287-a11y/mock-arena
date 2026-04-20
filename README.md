<div align="center">
  <h1>🎯 SkillArena</h1>
  <p>
    <strong>Next-Generation AI-Powered Skill Assessment Platform</strong>
  </p>
</div>

## 📖 Overview

**SkillArena** (formerly Mock Arena) is an advanced, gamified skill assessment and learning platform. By blending RPG-like progression mechanics with robust Machine Learning algorithms, SkillArena offers a dynamic testing environment where exams adapt to candidates' skills. The platform features comprehensive anti-cheat proctoring, skill prediction modeling, and automated skill certification.

## ✨ Key Features

- **🎮 Gamified Assessment System**: Progress through distinct modules and face "Boss Levels" to earn certifications. Includes tactical lockouts and attempt tracking.
- **🤖 Adaptive Difficulty**: Powered by Machine Learning, the platform dynamically analyzes real-time pass probability and adjusts question difficulty up or down mid-session.
- **🛡️ Anti-Cheating & Proctoring**: Real-time behavioral analysis, including tab-switch detection and response time heuristics, flags suspicious behavior and halts breached sessions.
- **📈 ML Skill Prediction**: Evaluates candidate responses to accurately predict their final skill level using feature engineering on session data.
- **📜 Cryptographic Certification**: Upon completing course modules, candidates are issued a verifiable cryptographic certificate that can be validated via the application.

## 🛠️ Technology Stack

**Frontend**
- **React.js (v19)** with **Vite** for lightning-fast bundling.
- **React Router** for protected routing and navigation.
- **Framer Motion** for fluid, game-like UI animations.
- **Axios** for API integrations.

**Backend**
- **FastAPI** for high-performance, asynchronous REST API endpoints.
- **SQLAlchemy** for ORM and database management.
- **Python-JOSE & Passlib** for robust JWT authentication and password hashing.

**Machine Learning**
- Custom models for `predict_cheating`, `predict_pass_probability`, and `predict_skill`.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python 3.10+

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI server:
   ```bash
   uvicorn app.main:app --reload
   ```
   *The backend will automatically create the SQLite database and seed initial courses and levels.*

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## 🏗️ Project Architecture

```
interviewarena/
├── backend/
│   ├── app/                # FastAPI application logic and routers
│   │   ├── main.py         # App entry point
│   │   ├── models.py       # SQLAlchemy ORM models
│   │   ├── auth.py         # JWT and security utilities
│   │   └── database.py     # Database connection setup
│   ├── ml/                 # Machine Learning prediction models
│   │   ├── feature_engineering.py
│   │   ├── cheating_model.py
│   │   └── skill_model.py
│   └── seed_data.json      # Initial course and question seed data
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable React components (Navbar, LevelNode, etc.)
│   │   ├── pages/          # Application views (Dashboard, Battle, Certificate)
│   │   ├── context/        # React context (AuthContext)
│   │   └── services/       # API wrapper and Axios instances
│   └── package.json        
└── README.md
```

## 🔐 Security & Anti-Cheat

SkillArena enforces a strict security protocol:
- **Lockouts**: Failing a level multiple times triggers a time-based lockout.
- **Strike System**: A multi-strike system that automatically terminates ongoing assessments if critical security events (like context switching) happen repeatedly.
- Boss levels unconditionally unlock only upon successful completion of prerequisite modules.

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request with any improvements or bug fixes. Ensure that your code follows existing patterns and that new features include appropriate tests.

---
**The Box creations**
