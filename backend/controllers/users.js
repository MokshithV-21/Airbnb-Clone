import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import ExpressError from '../utils/ExpressError.js';
export const signup=async(req,res)=>{
 const {name,email,password,role}=req.body;
 if(!name||!email||!password) throw new ExpressError('Name, email and password are required');
 if(password.length<8) throw new ExpressError('Password must contain at least 8 characters');
 if(await User.findOne({email})) throw new ExpressError('Email is already registered',409);
 const user=await User.create({name,email,password:await bcrypt.hash(password,12),role:role==='host'?'host':'guest'});
 res.status(201).json({user:{id:user._id,name:user.name,email:user.email,role:user.role}});
};
export const login=async(req,res)=>{
 const {email,password}=req.body; const user=await User.findOne({email});
 if(!user||!await bcrypt.compare(password||'',user.password)) throw new ExpressError('Invalid email or password',401);
 const token=jwt.sign({id:user._id,name:user.name,role:user.role},process.env.JWT_SECRET,{expiresIn:'7d'});
 res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
};
export const me=async(req,res)=>{const user=await User.findById(req.user.id).select('-password');res.json({user});};
