const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/user');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

beforeEach(async () => {
    await User.deleteMany();    // delete all users before each test
    const user = {
        _id: new mongoose.Types.ObjectId(),
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
    }
    await new User(user).save();
    const token = await user.generateAuthToken();
    user.tokens = user.tokens.concat({ token });
    await user.save();
})

test('should signup a new user', async () => { 
    const response = await request(app).post('/users').send(user);
    expect(response.status).toBe(201);
    expect(response.body.user.name).toBe(user.name);
    expect(response.body.user.email).toBe(user.email);
    expect(response.body.user.password).toBe(user.password);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.tokens.length).toBe(1);
    expect(response.body.user.tokens[0].token).toBeDefined();
    expect(response.body.user.tokens[0].token.length).toBe(20);
    expect(response.body.user.tokens[0].token.length).toBe(20);
})

test('should login a user', async () => { 
    const response = await request(app).post('/users/login').send(user);
    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(user.email);
    expect(response.body.token).toBeDefined();
})

// logout a user
test('should logout a user', async () => { 
    const response = await request(app).post('/users/logout').send(user);
    expect(response.status).toBe(200);
})

// get a user by id
test('should get a user by id', async () => { 
    const response = await request(app).get(`/users/${user._id}`);
    expect(response.status).toBe(200);
    expect(response.body.email).toBe(user.email);
})

// get all users
test('should get all users', async () => { 
    const user = {
        email: 'john@example.com',
        password: 'password123'
    }
    await new User(user).save();
    const token = await user.generateAuthToken();
    user.tokens = user.tokens.concat({ token });
    await user.save();
    const response = await request(app).get('/users').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
})

