import Booking from '../models/booking.js';
import Listing from '../models/listing.js';
import {bookingSchema} from '../schema.js';
import ExpressError from '../utils/ExpressError.js';
export const create=async(req,res)=>{
 const {error,value}=bookingSchema.validate(req.body);if(error)throw new ExpressError(error.details[0].message);
 const start=new Date(value.checkIn),end=new Date(value.checkOut);if(start<new Date(new Date().setHours(0,0,0,0)))throw new ExpressError('Check-in cannot be in the past');
 const listing=await Listing.findById(value.listingId);if(!listing)throw new ExpressError('Listing not found',404);if(String(listing.host)===req.user.id)throw new ExpressError('You cannot book your own listing');
 const conflict=await Booking.findOne({listing:listing._id,status:'confirmed',checkIn:{$lt:end},checkOut:{$gt:start}});if(conflict)throw new ExpressError('Those dates are already booked. Choose different dates.',409);
 const nights=Math.ceil((end-start)/86400000);const booking=await Booking.create({listing:listing._id,guest:req.user.id,checkIn:start,checkOut:end,guests:value.guests,totalPrice:nights*listing.price});res.status(201).json({booking});
};
export const mine=async(req,res)=>{const bookings=await Booking.find({guest:req.user.id}).populate('listing').sort({createdAt:-1});res.json({bookings});};
export const hostBookings=async(req,res)=>{const listings=await Listing.find({host:req.user.id}).select('_id');const bookings=await Booking.find({listing:{$in:listings}}).populate('listing guest','title name').sort({createdAt:-1});res.json({bookings});};
export const cancel=async(req,res)=>{const booking=await Booking.findOne({_id:req.params.id,guest:req.user.id});if(!booking)throw new ExpressError('Booking not found',404);if(booking.checkIn<=new Date())throw new ExpressError('A booking that has started cannot be cancelled');booking.status='cancelled';await booking.save();res.json({booking});};
