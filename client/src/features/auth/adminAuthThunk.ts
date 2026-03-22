import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";


const baseURL = import.meta.env.VITE_API_BASE_URL_APP || "http://localhost:5001/api";
console.log('🔧 Admin Auth Thunks Base URL:', baseURL);

const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
});

console.log('🔧 Admin Auth Thunks Base URL:', import.meta.env.VITE_API_BASE_URL_APP);


export const adminLoginUser=createAsyncThunk(
    "adminAuth/login",
    async({email,password}:{email:string;password:string})=>{
        const res=await axiosInstance.post("/admin/login",{email,password});
        return res.data.data
    }
)
export const adminRefreshToken=createAsyncThunk(
    "adminAuth/refreshToken",
    async()=>{
        const res=axiosInstance.post("/admin/refresh-token");
        return (await res).data.data
    }
)