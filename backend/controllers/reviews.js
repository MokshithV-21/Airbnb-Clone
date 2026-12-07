import Review from '../models/review.js';
import Booking from '../models/booking.js';
import {reviewSchema} from '../schema.js';
import ExpressError from '../utils/ExpressError.js';
export const create=async(req,res)=>{const {error,value}=reviewSchema.validate(req.body);if(error)throw new ExpressError(error.details[0].message);const stayed=await Booking.exists({listing:value.listingId,guest:req.user.id,status:'confirmed',checkOut:{$lte:new Date()}});if(!stayed)throw new ExpressError('Reviews are available after a completed stay',403);const review=await Review.create({comment:value.comment,rating:value.rating,listing:value.listingId,author:req.user.id});res.status(201).json({review});};
export const remove=async(req,res)=>{const review=await Review.findById(req.params.id);if(!review)throw new ExpressError('Review not found',404);if(String(review.author)!==req.user.id&&req.user.role!=='admin')throw new ExpressError('Not allowed',403);await review.deleteOne();res.json({message:'Review deleted'});};
