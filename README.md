# CivicAI: Smart City Governance Intelligence Platform 🏛️🤖

CivicAI is a production-ready, full-stack governance platform designed to streamline municipal complaint management. By leveraging a local **NLP Triage Engine**, the system automatically categorizes, prioritizes, and routes citizen complaints to the appropriate government departments, ensuring faster resolution and enhanced transparency.

## 🏗️ System Architecture

The platform follows a decoupled, high-performance architecture designed for scale and security:

```mermaid
graph TD
    A[Citizen / Admin] -->|React + Vite| B(Frontend UI)
    B -->|REST API + JWT| C(FastAPI Backend)
    subgraph "Backend Intelligence"
    C --> D[Local NLP Triage Engine]
    D -->|Department/Priority Prediction| C
    end
    C -->|CRUD Operations| E[(PostgreSQL Database)]
    C -->|Role-Based Access Control| F[Auth Service]
```

- **Frontend**: A highly responsive React 18 application built with TypeScript and Tailwind CSS. It uses **Shadcn UI** for a premium, accessible government-grade interface.
- **Backend**: A robust **FastAPI** (Python) server handling business logic, authentication, and database orchestration. 
- **AI Triage Engine**: A custom local NLP processor that handles departmental routing and risk scoring without the latency or cost of external APIs.
- **Data Layer**: PostgreSQL-backed storage (managed via Supabase) for complaints, user roles, and audit logs.
- **Security**: Strict **Role-Based Access Control (RBAC)** using JWT tokens, separating Citizen, Department Admin, and Super Admin (Commissioner) access levels.

## 🚀 Key Features

- **Automated Triage**: Instant prediction of department (Water, Roads, Sanitation, etc.) and priority.
- **Multilingual Support**: Supports 15+ regional languages with automatic translation.
- **Command Center Dashboard**: Real-time city-wide analytics, urban hotspot detection, and SLA tracking.
- **Department Portals**: Dedicated interfaces for officials to manage, validate, and resolve assigned tasks.
- **Governance Risk Scoring**: Automatically flags high-priority or critical safety issues (e.g., open manholes, outbreaks).
- **Admin Verification**: Built-in flow for Super Admins to verify and onboard new department officials.

## 🛠️ Tech Stack

- **React 18** (Vite, TypeScript)
- **FastAPI** (Python 3.12+)
- **Tailwind CSS** & **Shadcn UI**
- **Supabase / PostgreSQL**
- **Pydantic v2** (Data Validation)
- **JWT Auth** (Secure Sessions)

## 🚦 Getting Started

### Prerequisites
- Python 3.12+
- Node.js 18+

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### 2. Frontend Setup
```bash
npm install
npm run dev
```

### 3. Environment Variables
Create a `.env` in the `backend` folder:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
JWT_SECRET=your_secret_key
```

## 📋 Credentials (Demo)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Commissioner** | `ritik@gmail.com` | `Ritik@32740` |
| **Water Dept Admin** | `water.dept@nmc.gov.in` | `WaterDept@2026` |
| **Citizen** | `arjun.sharma@gov.in` | `Citizen@2026` |

## ⚖️ License
Distributed under the MIT License. See `LICENSE` for more information.
