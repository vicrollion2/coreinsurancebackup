// hooks/useTreaties.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';

export const useTreaties = () => {
    const [treaties, setTreaties] = useState([]);
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchTreaties = async () => {
        try {
            const token = localStorage.getItem('token');
            const [treatiesRes, optionsRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/treaties`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                axios.get(`${API_BASE_URL}/treaties/options`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (treatiesRes.data.treaties) {
                setTreaties(treatiesRes.data.treaties);
            }
            if (optionsRes.data.options) {
                setOptions(optionsRes.data.options);
            }
        } catch (err) {
            console.error('Error fetching treaties:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTreaties();
    }, []);

    return { treaties, options, loading, refetch: fetchTreaties };
};