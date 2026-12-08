# RCX Program Admin

## Overview
This project is split into two main parts:
- **Frontend**: Located in the `frontend` directory.
- **Backend**: Located in the `backend` directory.

## Prerequisites
- Node.js (v12+ recommended)
- npm

## Setup & Installation
1. Clone the repository.
2. Navigate to the project root.
3. Install dependencies:
   ```bash
     npm run start
    ```

## Available Scripts

### Production
- **`npm start`**  
  Builds the frontend and starts the backend.
- **`npm run start:backend`**  
  Starts the backend without building the frontend.

### Development
- **`npm run dev`**  
  Runs both backend and frontend concurrently.
- **`npm run dev:backend`**  
  Starts the backend in development mode.
- **`npm run dev:frontend`**  
  Starts the frontend in development mode.

### Build
- **`npm run build`**  
  Builds the frontend for production.

### Testing
- **`npm test`**  
  Tests are skipped intentionally at the moment.

## Tools & Dependencies
- **Concurrently**: Runs multiple scripts simultaneously during development.
- **Nodemon**: Automatically restarts the backend during development.
