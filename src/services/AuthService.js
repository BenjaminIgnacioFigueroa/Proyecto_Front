// src/services/AuthService.js
import axiosInstance from './axiosConfig';

const LOGIN_URL = '/auth/login'; 


const login = async (run, password) => {
    try {
        const response = await axiosInstance.post(LOGIN_URL, {
            run,
            password
        });

        
        if (response.data.accessToken) {
            localStorage.setItem('jwtToken', response.data.accessToken);
            localStorage.setItem('userRole', response.data.role);
        }
        return response.data;
    } catch (error) {
        throw error;
    }
};


const logout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userRole');
};


const isAuthenticated = () => {
    const token = localStorage.getItem('jwtToken');
    
    return !!token; 
};

const isAdmin = () => {
    const role = localStorage.getItem('userRole');
    return role === 'ROLE_ADMIN';
};

const AuthService = {
    login,
    logout,
    isAuthenticated,
    isAdmin
};

export default AuthService;