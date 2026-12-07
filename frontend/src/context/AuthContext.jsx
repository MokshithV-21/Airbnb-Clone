import {createContext,useContext,useEffect,useState} from 'react';import api from '../services/api';
const AuthContext=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(null);const [loading,setLoading]=useState(true);
 useEffect(()=>{if(localStorage.getItem('wanderlust_token'))api.get('/users/me').then(r=>setUser(r.data.user)).catch(()=>localStorage.removeItem('wanderlust_token')).finally(()=>setLoading(false));else setLoading(false)},[]);
 const login=async data=>{const r=await api.post('/users/login',data);localStorage.setItem('wanderlust_token',r.data.token);setUser(r.data.user);};
 const signup=async data=>{await api.post('/users/signup',data);await login({email:data.email,password:data.password});};
 const logout=()=>{localStorage.removeItem('wanderlust_token');setUser(null)};
 return <AuthContext.Provider value={{user,loading,login,signup,logout}}>{children}</AuthContext.Provider>}
export const useAuth=()=>useContext(AuthContext);
