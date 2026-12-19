# AI Chat Full-Stack Application

A full-stack web application for conversing with a generative LLM (AI) model, designed as a reusable chat module that can be integrated into websites. The project focuses on maintaining context across multi-turn conversations, handling free-tier AI API constraints reliably, and delivering a clean user experience.

## What It Does

* Allows users to send prompts and hold multi-turn conversations with full context retention.
* Uses a backend proxy to communicate with the LLM API, keeping API keys secure and centralizing request logic.
* Trims the conversation history sent to the model (`messages.slice(-6)`) to control payload size and minimize rate-limit (`429`) errors.
* Maps HTTP/API errors to clear, user-friendly messages (e.g., overload and rate-limit feedback).
* Displays responses with a typing animation (`TypeAnimation`) and a *sticky* input form.
* Built so the frontend component and backend endpoint can be easily embedded into existing websites (e.g., as a chat widget, assistant, or support tool).

## Tech Stack

* **Frontend:** React, Axios, CSS (dark *glassmorphism* style, `position: sticky`)
* **UI / UX Libraries:** `lucide-react` (icons), `react-type-animation` (`TypeAnimation`)
* **Backend:** Node.js, Express.js (REST proxy endpoint)
* **AI / LLM Integration:** OpenRouter API (`prime-intellect/intellect-4:free`)

## Architecture (Overview)

1. **React client** manages the `messages` state and sends conversation history to the backend via Axios.
2. **Express proxy** receives the request, applies context-window trimming (`slice`), and forwards it to the OpenRouter API using an environment-stored API key.
3. **Responses and errors** are returned to the frontend, where messages are rendered or status-based error banners are shown.

## Running Locally

1. Clone the repository and install dependencies for both the backend and frontend.
2. In the backend directory, create a `.env` file with your OpenRouter API key (e.g., `OPENROUTER_API_KEY=...`).
3. Start the Express server and the React development server.

## Planned Improvements

* Markdown rendering for AI responses (lists, code blocks, bold text).
* Message rollback in state if a request fails (preventing duplicate user entries on error).
* A concise backend `system` prompt and `max_tokens` limit for shorter, faster replies.

## Preview 
<img src="./media/previewImgDemo.png" alt="Generative AI application preview" width="700" />