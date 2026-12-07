import 'dotenv/config';
import passport from 'passport';
import {Strategy as JwtStrategy, ExtractJwt} from 'passport-jwt';
import User from '../models/user.js';
const options={jwtFromRequest:ExtractJwt.fromAuthHeaderAsBearerToken(),secretOrKey:process.env.JWT_SECRET};
passport.use(new JwtStrategy(options,async(payload,done)=>{try{const user=await User.findById(payload.id).select('-password');return user?done(null,{id:user._id.toString(),name:user.name,role:user.role}):done(null,false);}catch(error){done(error,false);}}));
export default passport;
