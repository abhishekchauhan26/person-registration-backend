# Person Registration Backend

Express API backed by MongoDB Atlas.

Routes:
- GET / — health check
- GET /api/people — list people
- POST /api/people — create person with name, email and phone
- DELETE /api/people/:id — delete person

Render Web Service:
- Build command: npm install
- Start command: npm start
- Environment variable: MONGODB_URI = your Atlas connection string
- Optional after frontend deployment: CLIENT_ORIGIN = your frontend URL

Never commit `.env` or share your database password.
