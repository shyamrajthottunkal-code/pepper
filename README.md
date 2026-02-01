# PEPPER AI Assistant

An intelligent AI assistant application with n8n workflow automation integration and MongoDB database for persistent data storage.

## Features

- 🤖 AI-powered conversations using Google Gemini
- 💾 Persistent conversation history with MongoDB
- ⚙️ n8n workflow automation integration
- 👤 User preferences and custom prompts
- 🔄 Workflow management and execution tracking
- 🔐 Google OAuth integration

## Tech Stack

**Frontend:**
- React 19 + Vite
- React Router for navigation
- Lucide React for icons
- PWA support

**Backend:**
- Node.js + Express
- MongoDB with Mongoose ODM
- Google Generative AI (Gemini)
- n8n integration

## Prerequisites

Before you begin, ensure you have:
- Node.js (v16 or higher)
- MongoDB (local installation OR MongoDB Atlas account)
- Google Gemini API key

## Database Setup

### Option 1: Local MongoDB (Recommended for Development)

1. **Install MongoDB:**
   - Windows: Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Mac: `brew install mongodb-community`
   - Linux: Follow [official installation guide](https://docs.mongodb.com/manual/administration/install-on-linux/)

2. **Start MongoDB:**
   - Windows: MongoDB should start automatically as a service
   - Mac/Linux: `brew services start mongodb-community` or `sudo systemctl start mongod`

3. **Verify MongoDB is running:**
   ```bash
   mongosh
   ```
   If you see the MongoDB shell, you're good to go!

### Option 2: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier available)
3. Get your connection string
4. Update `.env` with your Atlas connection string:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pepper_ai
   ```

## Installation

1. **Clone the repository:**
   ```bash
   cd c:\Users\shyam\Desktop\PROJECTS\antygr+n8n
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```

4. **Configure environment variables:**
   
   Update `.env` in the project root:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key
   MONGODB_URI=mongodb://localhost:27017/pepper_ai
   DB_NAME=pepper_ai
   ```

5. **Test database connection:**
   ```bash
   cd server
   node test-database.js
   ```

## Running the Application

1. **Start the backend server:**
   ```bash
   cd server
   npm start
   ```
   Server will run on `http://localhost:4000`

2. **Start the frontend (in a new terminal):**
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

## API Endpoints

### Conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations` - Get all conversations
- `GET /api/conversations/:id` - Get specific conversation
- `PUT /api/conversations/:id` - Update conversation
- `POST /api/conversations/:id/messages` - Add message
- `POST /api/conversations/:id/archive` - Archive conversation
- `DELETE /api/conversations/:id` - Delete conversation

### User Preferences
- `GET /api/preferences/:userId` - Get user preferences
- `PUT /api/preferences/:userId` - Update preferences
- `POST /api/preferences/:userId/prompts` - Add custom prompt

### Workflows
- `POST /api/workflows` - Create workflow
- `GET /api/workflows` - Get all workflows
- `GET /api/workflows/:id` - Get specific workflow
- `PUT /api/workflows/:id` - Update workflow
- `POST /api/workflows/:id/activate` - Activate workflow
- `POST /api/workflows/:id/deactivate` - Deactivate workflow
- `POST /api/workflows/:id/executions` - Record execution
- `DELETE /api/workflows/:id` - Delete workflow

## Database Models

### Conversation
Stores chat history with messages, tags, and metadata.

### UserPreference
Stores user settings, theme, AI model preferences, and custom prompts.

### Workflow
Stores n8n workflow configurations, execution history, and status.

## Development

### Project Structure
```
antygr+n8n/
├── src/                    # Frontend source
│   ├── services/          # API services
│   │   ├── database.js    # Database API client
│   │   ├── gemini.js      # Gemini AI service
│   │   └── n8n.js         # n8n integration
│   └── ...
├── server/                # Backend
│   ├── models/           # Mongoose models
│   │   ├── Conversation.js
│   │   ├── UserPreference.js
│   │   └── Workflow.js
│   ├── routes/           # API routes
│   │   └── api.js
│   ├── db.js            # Database connection
│   ├── index.js         # Express server
│   └── test-database.js # Database tests
└── .env                 # Environment variables
```

### Testing Database Operations

Use the provided test script to verify database functionality:
```bash
cd server
node test-database.js
```

This will test:
- Database connection
- CRUD operations for all models
- Query operations
- Data cleanup

## Troubleshooting

### MongoDB Connection Issues

**Error: "MongoServerError: connect ECONNREFUSED"**
- Make sure MongoDB is running
- Check if MongoDB service is started
- Verify MONGODB_URI in `.env`

**Error: "Authentication failed"**
- Check your MongoDB Atlas credentials
- Verify connection string format
- Ensure IP whitelist includes your IP

### Backend Issues

**Error: "Cannot find module"**
- Run `npm install` in the server directory
- Check that all dependencies are installed

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
