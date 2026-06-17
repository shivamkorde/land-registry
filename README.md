<div align="center">
  <h1>🌍 Smart Land Registry & Verification System</h1>
  <p><strong>A secure, transparent, and efficient digital platform for managing land records, ownership transfers, and dispute resolution.</strong></p>

  [![Node.js](https://img.shields.io/badge/Node.js-v18+-green?logo=node.js)](https://nodejs.org)
  [![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://reactjs.org)
  [![Prisma](https://img.shields.io/badge/Prisma-ORM-1B222D?logo=prisma)](https://prisma.io)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)](https://tailwindcss.com)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
</div>

<br />

## 📖 Table of Contents
- [About the Project](#-about-the-project)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [System Architecture & Roles](#-system-architecture--roles)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
- [Default Credentials](#-default-credentials)
- [API Reference](#-api-reference)
- [Folder Structure](#-folder-structure)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 About the Project

The **Smart Land Registry & Verification System** modernizes the traditional land registration process. By digitizing records and establishing a rigorous, multi-layered verification workflow, this system eradicates fraud, reduces processing times, and offers unprecedented transparency to the general public.

---

## ✨ Key Features

- **🛡️ Fraud Detection Engine**: Automated background checks to flag duplicate survey numbers, bulk submissions, and suspiciously frequent transfers.
- **📜 Digital Certificates**: Approved land records instantly generate high-fidelity digital certificates equipped with secure QR codes for verification.
- **👮 Officer Verification Workflow**: Dedicated dashboards for revenue officers to meticulously review citizen-uploaded documents (e.g., Sale Deeds, Aadhaar) prior to approval.
- **🔄 Secure Ownership Transfers**: A robust multi-step workflow for property exchange: `Citizen Initiation` → `Buyer Confirmation` → `Officer Review` → `Admin Execution`.
- **🔍 Public Verification Portal**: A zero-auth portal allowing the general public to quickly verify the ownership status of any land parcel using its unique survey number.
- **🔔 Interactive Notifications**: Real-time alerts and system updates accessible via a built-in notification bell and panel.

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React.js
- **Styling**: Tailwind CSS
- **Data Visualization**: Recharts
- **Icons**: Lucide React
- **Toast Notifications**: react-hot-toast

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database ORM**: Prisma ORM
- **Database Engine**: SQLite (Development) / PostgreSQL ready
- **Authentication**: JSON Web Tokens (JWT)
- **File Uploads**: Multer

---

## 👥 System Architecture & Roles

The system is designed around three primary roles, each with specialized access:

1. **Admin**: Oversees the entire system, handles high-level analytics, and finalizes major land transfers.
2. **Officer**: Verifies uploaded documents, approves/rejects initial land registration requests, and performs due diligence.
3. **Citizen**: Can register properties, initiate transfer requests, and access their personal digital certificates.

---

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/shivamkorde/land-registry.git
   cd land-registry
   ```

2. **Backend Setup**
   ```bash
   cd project/server
   npm install
   
   # Setup environment variables
   cp .env.example .env
   
   # Push schema to database and seed default data
   npx prisma db push
   node prisma/seed.js
   
   # Start the development server
   npm start
   ```
   *The backend will typically run on http://localhost:5000*

3. **Frontend Setup**
   Open a new terminal window/tab:
   ```bash
   cd project/client
   npm install
   
   # Start the React application
   npm run dev
   ```
   *The frontend will typically be accessible at http://localhost:5173*

---

## 🔐 Default Credentials

Use these credentials to test the platform after running the database seed script:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@landregistry.gov` | `Admin@123` |
| **Officer** | `officer@landregistry.gov` | `Officer@123` |
| **Citizen** | `citizen@example.com` | `Citizen@123` |

---

## 📡 API Reference

Below is a brief overview of the core REST API endpoints:

| HTTP Method | Endpoint | Description | Auth Required |
|-------------|----------|-------------|---------------|
| `POST` | `/api/auth/register` | Register a new Citizen account | ❌ |
| `POST` | `/api/auth/login` | System-wide login | ❌ |
| `GET` | `/api/public/search` | Zero-auth land status verification | ❌ |
| `GET` | `/api/lands/my-lands` | Fetch lands owned by current user | ✅ (Citizen) |
| `POST` | `/api/lands` | Submit new land registration | ✅ (Citizen) |
| `GET` | `/api/officer/lands` | List pending verification requests | ✅ (Officer) |
| `POST` | `/api/officer/lands/:id/review`| Approve/Reject land record | ✅ (Officer) |
| `GET` | `/api/admin/stats` | System analytics and chart data | ✅ (Admin) |
| `GET` | `/api/reports/registrations` | Export land data to CSV | ✅ (Admin/Officer)|

---

## 📂 Folder Structure

```text
land-registry/
├── project/
│   ├── client/          # React Frontend
│   │   ├── src/
│   │   │   ├── components/  # Reusable UI components
│   │   │   ├── pages/       # Dashboard and page views
│   │   │   └── ...
│   │   └── package.json
│   │
│   ├── server/          # Node.js Express Backend
│   │   ├── prisma/      # Database schema and seeders
│   │   ├── src/
│   │   │   ├── controllers/ # Request handlers
│   │   │   ├── routes/      # Express routes
│   │   │   ├── middleware/  # Auth & File middlewares
│   │   │   └── index.js     # Server entry point
│   │   └── package.json
│   │
│   └── README.md
```

---

## 🤝 Contributing

Contributions make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
<div align="center">
  <i>Built with Security, Transparency, and Efficiency in mind.</i>
</div>
