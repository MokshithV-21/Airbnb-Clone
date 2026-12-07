import passport from './config/passport.js';
import Listing from './models/listing.js';
import ExpressError from './utils/ExpressError.js';
export const authenticate = (req,res,next) => passport.authenticate('jwt',{session:false},(err,user)=>{if(err)return next(err);if(!user)return next(new ExpressError('Please log in with a valid token',401));req.user=user;next();})(req,res,next);
export const requireHost = (req,res,next) => req.user?.role==='host'||req.user?.role==='admin' ? next() : next(new ExpressError('Host access required',403));
export const isListingOwner = async (req,res,next) => {
  try {const listing=await Listing.findById(req.params.id);if(!listing)return next(new ExpressError('Listing not found',404));if(String(listing.host)!==req.user.id && req.user.role!=='admin')return next(new ExpressError('You do not own this listing',403));req.listing=listing;next();}catch(error){next(error);}
};
