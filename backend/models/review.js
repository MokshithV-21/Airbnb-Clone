import mongoose from 'mongoose';
const reviewSchema = new mongoose.Schema({
  comment:{type:String,required:true,maxlength:1000}, rating:{type:Number,required:true,min:1,max:5},
  author:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  listing:{type:mongoose.Schema.Types.ObjectId,ref:'Listing',required:true}
},{timestamps:true});
export default mongoose.model('Review',reviewSchema);
