import mongoose from 'mongoose';
const listingSchema = new mongoose.Schema({
  title:{type:String,required:true,trim:true}, description:{type:String,required:true},
  image:{url:String,filename:String}, location:{type:String,required:true}, country:{type:String,default:''},
  price:{type:Number,required:true,min:1}, category:{type:String,default:'Amazing views'},
  geometry:{lat:Number,lng:Number}, host:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true});
export default mongoose.model('Listing',listingSchema);
