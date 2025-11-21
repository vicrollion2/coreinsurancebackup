// hooks/useReinsuranceSessions.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@utils/api';

export const useReinsuranceSessions = (filters = {}) => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [summary, setSummary] = useState({});

    const fetchSessions = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams(filters).toString();
            const response = await axios.get(
                `${API_BASE_URL}/reinsurance-sessions?${params}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                setSessions(response.data.data.data || []);
                setSummary(response.data.summary || {});
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, [JSON.stringify(filters)]);

    return { sessions, loading, error, summary, refetch: fetchSessions };
};