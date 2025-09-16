# Task Manager API

A RESTful API for managing users and tasks with authentication, built using Node.js, Express, and MongoDB.

## Features

- **User Management**: Create, read, update, and delete users
- **Task Management**: Create, read, update, and delete tasks
- **Authentication**: JWT-based authentication system
- **Authorization**: Users can only access their own tasks
- **Data Validation**: Input validation using Mongoose schemas
- **Password Security**: Bcrypt hashing for passwords
- **Cascade Deletion**: Tasks are automatically deleted when user is deleted
- **Email Notifications**: Welcome emails sent to new users
- **Avatar Upload**: Profile picture upload with image processing
- **Environment Configuration**: Secure environment variable management

## Technologies Used

- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT (jsonwebtoken)** - Authentication tokens
- **bcryptjs** - Password hashing
- **validator** - Input validation
- **nodemon** - Development server
- **@sendgrid/mail** - Email service integration
- **dotenv** - Environment variable management
- **env-cmd** - Environment command execution
- **multer** - File upload handling
- **sharp** - Image processing and optimization
- **Jest** - Testing framework
- **Supertest** - HTTP assertion library for API testing

## Project Structure

```
task-manager/
├── config/
│   ├── dev.env                  # Development environment variables
│   └── test.env                 # Test environment variables
├── src/
│   ├── db/
│   │   └── mongoose.js          # Database connection
│   ├── email/
│   │   └── account.js           # Email service configuration
│   ├── middleware/
│   │   └── auth.js              # Authentication middleware
│   ├── models/
│   │   ├── user.js              # User schema and methods
│   │   └── task.js              # Task schema
│   └── routers/
│       ├── user.js              # User routes
│       └── task.js              # Task routes
├── tests/
│   ├── user.test.js             # User API tests
│   └── math.test.js             # Math utility tests
├── index.js                     # Main application file
├── package.json                 # Dependencies and scripts
└── README.md                    # Project documentation
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- SendGrid account (for email functionality)
- npm or yarn

## Installation

1. Clone the repository or download the files
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

4. Start MongoDB service (if using local MongoDB)
5. Configure environment variables (see Environment Variables section)
6. Set up SendGrid account and get API key

## Usage

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The API will be available at `http://localhost:3000`

## API Endpoints

### User Management

#### Create User
```http
POST /users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "age": 25
}
```

**Response:**
```json
{
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "age": 25,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_here"
}
```

#### Login User
```http
POST /users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get User Profile
```http
GET /users/me
Authorization: Bearer <jwt_token>
```

#### Update User Profile
```http
PATCH /users/me
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "John Smith",
  "age": 26
}
```

#### Delete User Account
```http
DELETE /users/me
Authorization: Bearer <jwt_token>
```

#### Logout (Single Session)
```http
POST /users/logout
Authorization: Bearer <jwt_token>
```

#### Logout All Sessions
```http
POST /users/logoutAll
Authorization: Bearer <jwt_token>
```

#### Upload Avatar
```http
POST /users/me/avatar
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

Form Data:
- avatar: [image file] (JPG, JPEG, or PNG, max 1MB)
```

**Response:** `200 OK` (no body)

#### Delete Avatar
```http
DELETE /users/me/avatar
Authorization: Bearer <jwt_token>
```

#### Get User Avatar
```http
GET /users/:id/avatar
Authorization: Bearer <jwt_token>
```

**Response:** Image file (PNG format, 250x250 pixels)

### Task Management

#### Create Task
```http
POST /tasks
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "description": "Complete project documentation",
  "completed": false
}
```

#### Get All Tasks
```http
GET /tasks
Authorization: Bearer <jwt_token>
```

#### Get Task by ID
```http
GET /tasks/:id
Authorization: Bearer <jwt_token>
```

#### Update Task
```http
PATCH /tasks/:id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "description": "Updated task description",
  "completed": true
}
```

#### Delete Task
```http
DELETE /tasks/:id
Authorization: Bearer <jwt_token>
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Data Models

### User Schema
```javascript
{
  name: String (required),
  email: String (required, unique, validated),
  password: String (required, min 7 chars),
  age: Number (default: 0),
  avatar: Buffer (image data),
  tokens: [{
    token: String (required)
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Task Schema
```javascript
{
  description: String (required),
  completed: Boolean (default: false),
  owner: ObjectId (ref: User, required),
  createdAt: Date,
  updatedAt: Date
}
```

## Environment Variables

The application uses environment variables for configuration. Create a `config/dev.env` file:

```env
PORT=3000
MONGODB_URL=mongodb://127.0.0.1:27017/task-manager-api
SENDGRID_API_KEY=your_sendgrid_api_key_here
```

### Setting up SendGrid

1. Create a SendGrid account at [sendgrid.com](https://sendgrid.com)
2. Generate an API key in your SendGrid dashboard
3. Add the API key to your `config/dev.env` file
4. Verify your sender email address in SendGrid

### Environment Variable Loading

The application automatically loads environment variables from `config/dev.env` using dotenv. The development script uses `env-cmd` to ensure proper environment variable loading.

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Input validation and sanitization
- User authorization (users can only access their own data)
- Secure password requirements
- Environment variable protection
- Email verification for new accounts

## Development

### Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run test suite with Jest in watch mode

### Database

The application connects to MongoDB. Make sure MongoDB is running locally or update the connection string for MongoDB Atlas.

## Testing

The application includes comprehensive test coverage using Jest and Supertest for API testing.

### Test Setup

- **Jest**: Testing framework with Node.js environment
- **Supertest**: HTTP assertion library for testing Express routes
- **Test Database**: Separate test environment configuration
- **Test Isolation**: Each test runs with a clean database state

### Running Tests

```bash
# Run all tests in watch mode
npm test

# Run tests once (without watch mode)
npx jest

# Run tests with coverage
npx jest --coverage
```

### Test Structure

#### User API Tests (`tests/user.test.js`)
- **User Registration**: Tests user signup functionality
- **User Login**: Tests authentication flow
- **User Logout**: Tests session management
- **User Profile**: Tests user data retrieval
- **User Management**: Tests user CRUD operations

#### Math Utility Tests (`tests/math.test.js`)
- **Basic Operations**: Tests mathematical functions
- **Edge Cases**: Tests boundary conditions

### Test Environment

Tests use a separate environment configuration (`config/test.env`):
- Separate test database
- Test-specific API keys
- Isolated test data

### Writing Tests

Example test structure:
```javascript
test('should create a new user', async () => {
    const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
    };
    
    const response = await request(app)
        .post('/users')
        .send(userData);
    
    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe(userData.email);
    expect(response.body.token).toBeDefined();
});
```

### Test Best Practices

- **Setup/Cleanup**: Each test starts with a clean database
- **Authentication**: Tests include proper JWT token handling
- **Error Handling**: Tests cover both success and error scenarios
- **Data Validation**: Tests verify input validation and sanitization

## Avatar Upload Functionality

The application includes comprehensive avatar management:

- **Image Upload**: Users can upload profile pictures (JPG, JPEG, PNG)
- **Image Processing**: Automatic resizing to 250x250 pixels using Sharp
- **Format Conversion**: All images are converted to PNG format
- **File Size Limits**: Maximum 1MB file size restriction
- **Storage**: Images stored as binary data in MongoDB
- **Avatar Management**: Upload, delete, and retrieve avatar functionality

### Avatar Features

- **Supported Formats**: JPG, JPEG, PNG
- **Automatic Processing**: Resize to 250x250 pixels
- **Format Standardization**: Convert all images to PNG
- **Security**: File type validation and size limits
- **Performance**: Optimized image processing with Sharp

## Email Functionality

The application includes email notifications:

- **Welcome Emails**: Automatically sent to new users upon account creation
- **Cancellation Emails**: Sent when users delete their accounts
- **SendGrid Integration**: Professional email delivery service
- **Email Templates**: Customizable email templates for different scenarios

### Email Configuration

The email service is configured in `src/email/account.js` and uses SendGrid for reliable email delivery.

## Future Enhancements

- Password reset functionality via email
- Task categories and tags
- File uploads for tasks
- Real-time notifications
- API rate limiting
- Swagger/OpenAPI documentation
- Email templates customization
- Bulk email notifications
- Multiple avatar sizes (thumbnails)
- Avatar cropping functionality
- Cloud storage integration (AWS S3, Cloudinary)
- Image compression optimization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

ISC License
