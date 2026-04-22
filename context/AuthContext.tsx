import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';

export interface User {
    id: string;
    email: string;
    full_name?: string;
    fullName?: string; // Handling inconsistency
    headline?: string;
    avatarUrl?: string;
    bio?: string;
    yearsOfExp?: number;
    websiteUrl?: string;
    skills?: {
        skill: { name: string };
        level: number;
        intention: 'TEACH' | 'LEARN';
    }[];
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (token: string) => void;
    logout: () => void;
    updateUser: (userData: any) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user_data');

        if (token) {
            try {
                // If we have stored user data, use it. Otherwise decode token as fallback.
                if (storedUser) {
                    const parsed = JSON.parse(storedUser);
                    if (!parsed || !parsed.id) throw new Error("Invalid stored user data");
                    setUser(parsed);
                } else {
                    const decoded = jwtDecode<User>(token);
                    if (!decoded || !decoded.id) throw new Error("Invalid decoded token");
                    setUser(decoded);
                }
                setIsAuthenticated(true);
            } catch (error) {
                console.error("Invalid token", error);
                localStorage.removeItem('token');
                localStorage.removeItem('user_data');
            }
        }
        setLoading(false);
    }, []);

    const login = (data: any) => {
        console.log("Login data received:", data); // Debugging
        // Handle various token property names
        const token = data.token || data.accessToken || data.access_token || (typeof data === 'string' ? data : null);

        if (token) {
            localStorage.setItem('token', token);

            let userData = data.user;
            if (!userData) {
                try {
                    // Fallback to decoding if user object not in response
                    userData = jwtDecode<User>(token);
                } catch (e) {
                    console.error("Failed to decode token", e);
                }
            }

            if (userData && userData.id) {
                setUser(userData);
                localStorage.setItem('user_data', JSON.stringify(userData));
                setIsAuthenticated(true);
            } else {
                console.error("Login failed: valid user ID not found in response", data);
                localStorage.removeItem('token');
                localStorage.removeItem('user_data');
                setUser(null);
                setIsAuthenticated(false);
            }
        } else {
            console.error("Login failed: No token found in response", data);
            localStorage.removeItem('token');
            localStorage.removeItem('user_data');
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user_data');
        setUser(null);
        setIsAuthenticated(false);
    };

    const updateUser = (userData: any) => {
        setUser(prevUser => {
            const newUser = { ...prevUser, ...userData };
            localStorage.setItem('user_data', JSON.stringify(newUser));
            return newUser;
        });
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, login, logout, updateUser }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
