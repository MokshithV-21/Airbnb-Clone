import {Router} from 'express';import {signup,login,me} from '../controllers/users.js';import {authenticate} from '../middleware.js';import catchAsync from '../utils/catchAsync.js';
const router=Router();router.post('/signup',catchAsync(signup));router.post('/login',catchAsync(login));router.get('/me',authenticate,catchAsync(me));export default router;
