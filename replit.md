# ECG Generator Application

## Overview

This is a medical simulation application for generating and visualizing realistic ECG (Electrocardiogram) patterns. The application allows healthcare professionals and students to generate various cardiac rhythms for educational and training purposes. It features real-time ECG waveform visualization, rhythm analysis, and comprehensive cardiac metrics display.

The system generates medically accurate ECG patterns for different arrhythmias including normal sinus rhythm, atrial fibrillation, ventricular fibrillation, ventricular tachycardia, bradycardia, and other cardiac conditions. It integrates AI-powered pattern generation to create realistic waveforms with appropriate noise levels and patient-specific characteristics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and component-based development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui design system for consistent, accessible interface components
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **Canvas Rendering**: HTML5 Canvas for real-time ECG waveform visualization and animation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints following conventional HTTP methods and status codes
- **Request Processing**: Express middleware for JSON parsing, request logging, and error handling
- **Development Tools**: Vite for hot module replacement and development server proxy

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL for cloud-hosted data persistence
- **Schema Management**: Drizzle Kit for database migrations and schema versioning
- **In-Memory Storage**: Fallback MemStorage implementation for development and testing
- **Data Models**: User management, ECG pattern storage, and session tracking

### Authentication and Authorization
- **Current State**: No authentication system implemented (userId fields nullable)
- **Session Management**: Infrastructure present with connect-pg-simple for future session storage
- **Security**: Prepared for future implementation with user table schema defined

### External Service Integrations
- **AI Service**: OpenAI GPT-5 integration for generating realistic ECG patterns based on medical parameters
- **Pattern Generation**: AI-driven waveform creation with medically accurate rhythm characteristics
- **Analysis**: Automated rhythm analysis and confidence scoring through AI interpretation
- **Fallback**: Local pattern generation algorithms for offline functionality

### Key Architectural Decisions

**Monorepo Structure**: Single repository with shared schema between client and server for type consistency and reduced duplication. The `shared/` directory contains common TypeScript types and Zod schemas.

**Real-time Visualization**: Canvas-based rendering for smooth ECG waveform animation with configurable playback controls. Chose Canvas over SVG for better performance with high-frequency data points.

**AI-Enhanced Generation**: Integration with OpenAI for medically accurate pattern generation rather than purely algorithmic approaches. This provides more realistic and educationally valuable ECG patterns.

**Type-Safe Database Layer**: Drizzle ORM with Zod schema validation ensures type safety from database to API to frontend. Schema definitions are shared across the application stack.

**Modular UI Architecture**: Radix UI primitives provide accessible foundation components, while shadcn/ui offers pre-built composite components. This approach balances customization with development speed.

**Development Experience**: Vite build system with hot module replacement, TypeScript strict mode, and comprehensive path aliases for improved developer productivity.

## External Dependencies

### Core Technologies
- **Database**: PostgreSQL via Neon serverless platform
- **AI Service**: OpenAI API (GPT-5) for ECG pattern generation and analysis
- **UI Framework**: Radix UI component primitives for accessibility
- **Charts/Visualization**: Custom Canvas implementation for ECG waveforms

### Development Tools
- **Build System**: Vite with React plugin and error overlay
- **Type Checking**: TypeScript with strict configuration
- **Styling**: Tailwind CSS with PostCSS for build processing
- **Database Tools**: Drizzle Kit for migrations and schema management

### Runtime Dependencies
- **Server**: Express.js with TypeScript execution via tsx
- **Client**: React with DOM rendering and React Query for data fetching
- **Validation**: Zod for runtime type validation and schema definition
- **Date Handling**: date-fns for temporal calculations and formatting
- **Form Management**: React Hook Form with Zod resolvers for type-safe forms

### Optional Services
- **Session Storage**: PostgreSQL session store (connect-pg-simple) for future authentication
- **Font Loading**: Google Fonts (Inter, JetBrains Mono) for typography
- **Icon System**: Lucide React for consistent iconography