# Alloy Integration Demo — Express + React

This project demonstrates a simple integration with the [Alloy API](https://developer.alloy.com/public/reference/post_evaluations) to evaluate new bank account applications.  
It consists of:

- **Frontend:** React application with a form that collects applicant details, validates input, and displays outcomes (Approved, Manual Review, Deny).
- **Backend:** Express server that proxies requests to Alloy’s sandbox `/v1/evaluations` endpoint using Basic authentication.

---

## Project Structure
```
alloy-project/
├─ backend/        # Express server
│  ├─ server.js
│  ├─ package.json
│  └─ .env.example
├─ frontend/       # React app
│  ├─ src/
│  │  ├─ App.jsx
│  │  ├─ main.jsx
│  │  └─ styles.css
│  ├─ package.json
└─ README.md
```
---

## Requirements

- Node.js (>= 16.x recommended)
- npm or yarn
- Alloy **workflow token** and **workflow secret** (provided securely by Alloy)

---

## Backend Setup (Express)

1. Navigate into the backend folder:

   ```bash
   cd backend
   ```

2. Install dependencies: 
    ```bash
    npm install
    ```

3. Create a .env file from the provided .env.example:
    ```bash
    cp .env.example .env
    ```

    Fill in your real Alloy credentials: 
    ```
    ALLOY_TOKEN=your_workflow_token_here
    ALLOY_SECRET=your_workflow_secret_here
    PORT=4000   
    ```

4. Run the server: 
    ```bash
    node server.js
    ```
    The backend will start on http://localhost:4000. 


## Frontend Setup (React)

1. Navigate into the frontend folder: 
    ```bash
    cd frontend
    ```

2. Install dependencies:
    ```bash
    npm install
    ```

3. Start the React dev server: 
    ```bash
    npm run dev
    ```
    By default, this runs on http://localhost:5173

4. Open the app (http://localhost:5173) in your browser and fill out the application form. 

## How it Works
1. User submits application via the React form. 
2. Frontend validates inputs (SSN format, DOB format, state code, etc.).
3. Form is posted to the Express backend at /api/evaluate. 
4. Backend maps the fields to Alloy's expected format and POSTs to:
    ```
    https://sandbox.alloy.co/v1/evaluations
    ```
    with Basic authentication using worflow_token:workflow_secret. 

5. Alloy returns JSON including summary.outcome. 
6. Backend forwards the response back to the frontend. 
7. Frontend shows user friendly messages: 
    
    -	✅ Approved → “Success! Your account was created.”
    -	⏳ Manual Review → “Thanks! We’ll be in touch shortly.”
    -	❌ Deny → “Sorry, your application was not successful.”


## Sandbox Personas (Testing Different Outcomes)
The Alloy sandbox includes special last name triggers to simulate outcomes
- Approved -> any normal name (e.g. Jessica Rabbit)
- Manual Review -> use last name Review (e.g. Jessica Review)
- Deny -> use last name Deny (e.g. Jessica Deny)

Submit three applications with these personas to demo all outcomes. 

## References
- [Alloy API - POST /evaluations](https://developer.alloy.com/public/reference/post_evaluations)

- [Alloy Authentication Guide](https://developer.alloy.com/public/docs/authentication-guide)



