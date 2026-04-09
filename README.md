# In2Great Booking - Spiritual Practitioner Marketplace

A modern, AI-powered marketplace connecting spiritual seekers with professional guides.

## Features Implemented

- **Practitioner Marketplace**: Browse and filter guides by specialty (Breathwork, Meditation, Spiritual Guidance, etc.).
- **Real-time Booking**: A multi-step booking flow (Service -> Date -> Time -> Notes) that updates practitioner availability instantly.
- **Practitioner Portal**:
  - Profile and bio management.
  - Service/Meeting type configuration.
  - Appointment tracking and availability slot management.
  - One-click marketplace seeding and test slot generation.
- **Admin Dashboard**:
  - Platform-wide financial metrics (Total Volume, 20/80 Marketplace Fee Split).
  - Global Booking Ledger for tracking all platform transactions.
  - System health monitoring.
- **Master Calendar**: A consolidated administrative view of all scheduled sessions across the platform.
- **AI Integration**: Genkit-powered generator for creating compelling practitioner meeting descriptions.
- **Security & Data**: Structured Firestore data model with secure rules for shared booking participation and public visibility.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React 19, Tailwind CSS, ShadCN UI, Lucide Icons
- **Backend**: Firebase (Firestore, Authentication)
- **AI**: Google Genkit (Gemini 2.5 Flash)
- **Charts**: Recharts

## Getting Started

1. Visit the **Practitioner Portal** and click "Seed Marketplace Data" to populate the database.
2. Go to the **Home** page to browse guides like Zephyr Reed or Elara Moonstone.
3. Select a guide, choose a slot, and test the booking flow.
4. Check the **Admin Dashboard** to see the transaction appear in the ledger.
