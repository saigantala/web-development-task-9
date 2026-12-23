const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const { authRouter } = require('./src/middleware/auth');
const postRoutes = require('./src/routes/postRoutes');
const {
  requestLogger,
  notFoundHandler,
  errorHandler
} = require('./src/middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

// Global Middleware
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Swagger / OpenAPI 3.0 Documentation (/api-docs)
const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Blog API',
    version: '1.0.0',
    description:
      'RESTful Blog API built with Node.js, Express.js, JWT authentication, validation, logging, and error handling.'
  },
  servers: [{ url: '/', description: 'Current Server' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    }
  },
  paths: {
    '/api/health': {
      get: { tags: ['System'], summary: 'Health check', responses: { 200: { description: 'OK' } } }
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Alex Dev' },
                  email: { type: 'string', example: 'alex@example.com' },
                  password: { type: 'string', example: 'secret123' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'User registered' }, 400: { description: 'Validation error' }, 409: { description: 'Email exists' } }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login user and receive JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'alex@example.com' },
                  password: { type: 'string', example: 'secret123' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Login successful' }, 401: { description: 'Invalid credentials' } }
      }
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current authenticated user',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'User profile' }, 401: { description: 'Unauthorized' } }
      }
    },
    '/api/posts': {
      get: {
        tags: ['Posts'],
        summary: 'List posts with optional search, tag, page, limit',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'tag', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } }
        ],
        responses: { 200: { description: 'List of posts' } }
      },
      post: {
        tags: ['Posts'],
        summary: 'Create a blog post',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'content'],
                properties: {
                  title: { type: 'string', example: 'Building REST APIs with Express' },
                  content: { type: 'string', example: 'Modular routes, controllers, and middleware.' },
                  tags: { type: 'array', items: { type: 'string' }, example: ['nodejs', 'express'] }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Post created' }, 400: { description: 'Validation error' }, 401: { description: 'Unauthorized' } }
      }
    },
    '/api/posts/{id}': {
      get: {
        tags: ['Posts'],
        summary: 'Get a single post with comments',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Post details' }, 404: { description: 'Not found' } }
      },
      put: {
        tags: ['Posts'],
        summary: 'Update a post (author only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  content: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Updated' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } }
      },
      delete: {
        tags: ['Posts'],
        summary: 'Delete a post and its comments (author only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Deleted' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } }
      }
    },
    '/api/posts/{postId}/comments': {
      get: {
        tags: ['Comments'],
        summary: 'List comments for a post',
        parameters: [{ name: 'postId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'List of comments' }, 404: { description: 'Post not found' } }
      },
      post: {
        tags: ['Comments'],
        summary: 'Add a comment to a post',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'postId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: { content: { type: 'string', example: 'Great article!' } }
              }
            }
          }
        },
        responses: { 201: { description: 'Comment added' }, 404: { description: 'Post not found' } }
      }
    },
    '/api/posts/{postId}/comments/{commentId}': {
      put: {
        tags: ['Comments'],
        summary: 'Update a comment (author only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'postId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'commentId', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: { content: { type: 'string', example: 'Updated comment!' } }
              }
            }
          }
        },
        responses: { 200: { description: 'Updated' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } }
      },
      delete: {
        tags: ['Comments'],
        summary: 'Delete a comment (author only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'postId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'commentId', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: { 200: { description: 'Deleted' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } }
      }
    }
  }
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Root welcome route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Blog API',
    health: '/api/health',
    docs: '/api-docs',
    endpoints: {
      auth: '/api/auth',
      posts: '/api/posts',
      comments: '/api/posts/:postId/comments'
    }
  });
});

// Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    environment: NODE_ENV,
    uptime: Number(process.uptime().toFixed(2)),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/posts', postRoutes);

// 404 & Centralized Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
    console.log(`Swagger Docs: http://localhost:${PORT}/api-docs`);
  });
}

module.exports = app;
