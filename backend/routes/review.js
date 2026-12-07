import {Router} from 'express';import * as c from '../controllers/reviews.js';import {authenticate} from '../middleware.js';import catchAsync from '../utils/catchAsync.js';
const router=Router();router.post('/',authenticate,catchAsync(c.create));router.delete('/:id',authenticate,catchAsync(c.remove));export default router;
