# Tutorly: AI-Powered Personalized Tutor

Tutorly is an AI-powered personalized tutor application built with Next.js, Tailwind CSS, ShadCN components, and the OpenAI API. It provides an interactive and tailored learning experience for users.

## Features

- **AI-Powered Tutoring**: Leverages OpenAI API to provide personalized tutoring.
- **Interactive Chat Interface**: Users can interact with the AI tutor in real-time.
- **User Authentication**: Secure sign-up and login functionality.
- **Progress Tracking**: Tracks user progress and provides insights.
- **Responsive Design**: Modern UI built with ShadCN components and styled using Tailwind CSS.

## Tech Stack

- **Framework**: Next.js
- **Styling**: Tailwind CSS
- **UI Components**: ShadCN
- **AI Integration**: OpenAI API

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- pnpm (or npm/yarn)
- OpenAI API Key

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

3. Create a `.env.local` file in the root directory and add your OpenAI API key:

   ```env
   OPENAI_API_KEY=your_openai_api_key
   ```

4. Run the development server:

   ```bash
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## Project Structure

- `app/`: Contains the main application files.
- `components/`: Reusable UI components.
- `hooks/`: Custom React hooks.
- `lib/`: Utility functions.
- `public/`: Static assets.

## Deployment

1. Build the application:

   ```bash
   pnpm build
   ```

2. Start the production server:

   ```bash
   pnpm start
   ```

3. Deploy to platforms like Vercel for seamless hosting.

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

## Development Roadmap

### Phase 1: Initial Setup and Core Features

- **Week 1-2**: Project setup and environment configuration.
  - Set up Next.js, Tailwind CSS, and ShadCN components.
  - Configure OpenAI API integration.
- **Week 3**: Build the interactive chat interface.
  - Create a chat UI using ShadCN components.
  - Implement API routes for OpenAI communication.
- **Week 4**: Implement user authentication.
  - Add sign-up, login, and session management.

### Phase 2: Personalization and Progress Tracking

- **Week 5-6**: Develop personalization features.
  - Allow users to set preferences (e.g., subjects, difficulty levels).
  - Tailor AI responses based on user data.
- **Week 7**: Implement progress tracking.
  - Store user progress in a database.
  - Display progress insights in the UI.

### Phase 3: Testing and Deployment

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
