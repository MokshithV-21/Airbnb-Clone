import Listing from '../models/listing.js';
import Review from '../models/review.js';
import {listingSchema} from '../schema.js';
import ExpressError from '../utils/ExpressError.js';
export const index=async(req,res)=>{
 const {q,category,minPrice,maxPrice}=req.query; const filter={};
 if(q) filter.$or=[{title:new RegExp(q,'i')},{location:new RegExp(q,'i')},{country:new RegExp(q,'i')}];
 if(category) filter.category=category;
 if(minPrice||maxPrice) filter.price={$gte:Number(minPrice)||0,$lte:Number(maxPrice)||Number.MAX_SAFE_INTEGER};
 const listings=await Listing.find(filter).populate('host','name').sort({createdAt:-1}); res.json({listings});
};
export const show=async(req,res)=>{const listing=await Listing.findById(req.params.id).populate('host','name');if(!listing)throw new ExpressError('Listing not found',404);const reviews=await Review.find({listing:listing._id}).populate('author','name').sort({createdAt:-1});res.json({listing,reviews});};
export const create=async(req,res)=>{const {error,value}=listingSchema.validate(req.body);if(error)throw new ExpressError(error.details[0].message);if(req.file)value.image={url:req.file.path,filename:req.file.filename};const listing=await Listing.create({...value,host:req.user.id});res.status(201).json({listing});};
export const update=async(req,res)=>{const {error,value}=listingSchema.validate(req.body);if(error)throw new ExpressError(error.details[0].message);if(req.file)value.image={url:req.file.path,filename:req.file.filename};Object.assign(req.listing,value);await req.listing.save();res.json({listing:req.listing});};
export const remove=async(req,res)=>{await req.listing.deleteOne();res.json({message:'Listing deleted'});};
export const mine=async(req,res)=>{const listings=await Listing.find({host:req.user.id}).sort({createdAt:-1});res.json({listings});};
