<div align="center">
  <img src="public/favicon.svg" alt="Project Lifecycle Dashboard" width="120" />
</div>

<h1 align="center">Project Lifecycle Dashboard</h1>

<div align="center">
  <strong>A comprehensive, offline-first dashboard for managing freelance software project lifecycles.</strong>
</div>

<br />

## 📖 Overview

The **Project Lifecycle Dashboard** is a powerful, locally-hosted tool designed to systematically execute and track freelance software projects from inception to completion. Built with a focus on deep privacy and speed, the application relies on an **offline-first architecture** (powered by IndexedDB) to ensure your sensitive project data, RAID logs, and communication histories remain securely on your local machine.

It features guided phase execution, granular task workflows, automated metric widgets, and professional project tracking—all wrapped in a cohesive, highly-responsive modern user interface.

## 🏗️ Architecture & Documentation

This project was built methodically using a structured design approach. For deep dives into the system architecture, decisions, and constraints, please review our core documentation:

- 📄 **[Product Requirements Document (PRD)](./Offline%20Project%20Execution%20Dashboard.md)** - The foundational requirements and user stories.
- 📐 **[High Level Design (HLD)](./High%20Level%20Design.md)** - System architecture, primary components, and application flow.
- ⚙️ **[Low Level Design (LLD)](./Low%20Level%20Design.md)** - Technical schematics, database models, and internal component APIs.
- 📝 **[Technical Specification (Spec)](./Spec.md)** - The strict step-by-step implementation and execution plan.
- 🎨 **[Design System](./Design%20System.md)** - UI tokens, standard component guidelines, and aesthetic rules.
- 🔄 **[Changelog](./CHANGELOG.md)** - A chronological log of recent features and bug fixes.

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- [npm](https://www.npmjs.com/) (usually bundled with Node.js)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/adityam7/projectlifecycle.git
   cd projectlifecycle
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Access the Application**
   Open your browser and navigate to `http://localhost:5173` (or the specific port provided in your terminal).

## 🛠️ Default Workflow & Data Seeding

By default, the application is configured with a powerful internal content engine. The app pulls its execution methodologies and checklists dynamically from `guide-content.json` which is auto-compiled from markdown references (`SummaryContentGuide.md`). When launching for the first time, a default "System Core" project is generated to immediately jump-start the execution lifecycle.

## ⚙️ Tech Stack

- **[React 18](https://reactjs.org/)** (TypeScript)
- **[Vite](https://vitejs.dev/)**
- **[Tailwind CSS v4](https://tailwindcss.com/)**
- **[Zustand](https://github.com/pmndrs/zustand)** (State Management)
- **[Dexie.js](https://dexie.org/)** (IndexedDB / Offline Storage)

## 📄 License
This project is open-source and available under the standard MIT License.
