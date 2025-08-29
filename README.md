# Tutorly: AI-Powered Personalized Tutor

Tutorly is an AI-powered personalized tutor application built with Next.js, Tailwind CSS, ShadCN components, and the OpenAI API. It provides an interactive and tailored learning experience with comprehensive personalization features.

## ✨ Features

### Core Functionality

- **AI-Powered Tutoring**: Leverages OpenAI API with personalized system prompts
- **Interactive Chat Interface**: Real-time streaming conversations with persistent chat history
- **Smart Personalization**: Cost-effective personalization using profile-based context injection
- **User Authentication**: Secure OAuth (Google/GitHub) and credentials-based authentication with NextAuth

### Personalization System

- **Onboarding Flow**: 4-step comprehensive profile setup
  - Learning style assessment (Visual, Auditory, Kinesthetic, Reading/Writing, Balanced)
  - Subject interests and learning goals selection
  - Communication preferences (explanation style, feedback style, language level)
  - Study schedule and session preferences
- **Adaptive Learning Context**: AI responses tailored to user's:
  - Learning style and difficulty level
  - Subject interests and goals
  - Communication preferences
  - Past learning analytics

### Analytics & Progress Tracking

- **Learning Analytics**: Comprehensive tracking of:
  - Study time and session length
  - Concepts learned and problems solved
  - Question patterns and help requests
  - Learning streaks and consistency
  - Subject strengths and areas for improvement
- **Progress Dashboard**: Visual insights into learning journey
- **Goal Achievement Tracking**: Monitor and celebrate learning milestones

### User Experience

- **Conversation Management**: Save, rename, delete, and organize chat conversations
- **Auto-Title Generation**: AI-powered conversation titles based on content
- **Responsive Design**: Modern UI built with ShadCN components and Tailwind CSS
- **Profile Management**: Easy editing of learning preferences and settings
- **Navigation**: Clean interface with dashboard, chat, profile, and settings pages

## 🏗️ Tech Stack

- **Framework**: Next.js 15.5.2 with App Router and Turbopack
- **Database**: PostgreSQL with Prisma ORM (Neon database)
- **Authentication**: NextAuth v4.24.11 with JWT sessions
- **Styling**: Tailwind CSS with dark/light mode support
- **UI Components**: ShadCN component library
- **AI Integration**: OpenAI API with streaming responses
- **Type Safety**: TypeScript throughout

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- pnpm (or npm/yarn)
- OpenAI API Key
- PostgreSQL database (or Neon database)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/tutorly.git
   cd tutorly
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Create a `.env.local` file in the root directory with the following variables:

   ```env
   # OpenAI API
   OPENAI_API_KEY=your_openai_api_key

   # Database
   DATABASE_URL=your_postgresql_connection_string

   # NextAuth
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000

   # OAuth Providers (optional)
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GITHUB_ID=your_github_client_id
   GITHUB_SECRET=your_github_client_secret
   ```

4. Set up the database:

   ```bash
   pnpm prisma migrate dev
   ```

5. Run the development server:

   ```bash
   pnpm dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## 📁 Project Structure

```
tutorly/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── chat/          # Chat API with personalization
│   │   ├── conversations/ # Conversation management
│   │   ├── profile/       # User profile management
│   │   └── analytics/     # Learning analytics tracking
│   ├── auth/              # Authentication pages
│   ├── chat/              # Main chat interface
│   ├── dashboard/         # Learning analytics dashboard
│   ├── profile/           # Profile management page
│   └── settings/          # Settings page
├── components/            # Reusable UI components
│   ├── ui/               # ShadCN UI components
│   ├── chat/             # Chat-specific components
│   ├── onboarding/       # Onboarding flow components
│   └── dashboard/        # Dashboard components
├── lib/                   # Utility functions and configs
├── hooks/                 # Custom React hooks
├── prisma/               # Database schema and migrations
└── public/               # Static assets
```

## 🎯 Key Features Deep Dive

### Personalization System

- **Cost-Effective Approach**: Uses stored user preferences to modify AI system prompts instead of expensive per-message API calls
- **Comprehensive Profiling**: Captures learning style, difficulty preferences, communication style, and study habits
- **Adaptive Context**: AI responses automatically adapt based on user's profile and learning history
- **Progress-Based Adjustments**: System learns from user analytics to improve personalization over time

### Analytics & Insights

- **Real-Time Tracking**: Monitors study sessions, message patterns, and learning engagement
- **Progress Visualization**: Beautiful dashboard showing streaks, study time, and achievements
- **Learning Insights**: Identifies strong subjects and areas needing improvement
- **Goal Management**: Tracks learning objectives and celebrates achievements

## 🚀 Deployment

1. Build the application:

   ```bash
   pnpm build
   ```

2. Start the production server:

   ```bash
   pnpm start
   ```

3. Deploy to platforms like Vercel for seamless hosting.

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

## 🗺️ Development Progress

### ✅ Phase 1: Core Features (Completed)

- **Project Setup**: Next.js with Tailwind CSS and ShadCN components
- **AI Integration**: OpenAI API with streaming responses
- **Chat Interface**: Real-time interactive chat with message persistence
- **Authentication**: NextAuth with OAuth (Google/GitHub) and credentials
- **Conversation Management**: Save, rename, delete, and organize chats
- **Auto-Title Generation**: AI-powered conversation titles

### ✅ Phase 2: Personalization Features (Completed)

- **User Profiling**: Comprehensive 4-step onboarding flow
- **Adaptive AI**: Context-aware responses based on user preferences
- **Learning Analytics**: Progress tracking and insights dashboard
- **Cost-Effective Personalization**: Profile-based context injection
- **User Experience**: Navigation, profile management, and settings

### 🔄 Phase 3: Advanced Features (Future)

- **Advanced Analytics**: Detailed learning pattern analysis
- **Content Recommendations**: AI-suggested learning paths
- **Collaborative Features**: Share learning progress and achievements
- **Mobile App**: React Native companion app
- **Advanced Integrations**: LMS integrations and external resources

## 📊 Current Status

The application is fully functional with comprehensive personalization features. Users can:

- Complete onboarding to set learning preferences
- Have personalized AI tutoring sessions
- Track their learning progress and analytics
- Manage their profile and conversation history
- Access a beautiful dashboard with insights

The system uses a cost-effective approach to personalization by storing user preferences and injecting them as context into AI prompts, rather than making expensive API calls for each interaction.

- **Week 8**: Conduct thorough testing.
  - Unit tests for components and API routes.
  - End-to-end testing for user flows.
- **Week 9**: Optimize performance and fix bugs.
- **Week 10**: Deploy the application.
  - Use Vercel for hosting.
  - Ensure environment variables are configured for production.

### Phase 4: Future Enhancements

- Add multimedia support (e.g., videos, images).
- Include quizzes or exercises for practice.
- Implement advanced analytics for user progress.

---

This roadmap provides a structured approach to building Tutorly. Adjust timelines as needed based on team size and resources.

---

Happy Learning! 🚀
