// pages/api/[[...path]].ts
import { NextApiRequest, NextApiResponse } from 'next';

// This is the Next.js API route that acts as a proxy to the FastAPI backend.
// It allows us to access the backend API from the frontend using a relative path,
// which simplifies development and deployment.

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://backend:8000';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    // Extract the path from the request URL
    const { path, ...query } = req.query;
    const pathString = Array.isArray(path) ? path.join('/') : path || '';
    
    // Construct the full URL to the FastAPI backend
    const queryString = new URLSearchParams(query as Record<string, string>).toString();
    const targetUrl = `${BACKEND_URL}/api/${pathString}${queryString ? '?' + queryString : ''}`;

    try {
        const fetchOptions: RequestInit = {
            method: req.method,
            headers: {
                'Content-Type': 'application/json',
                ...(req.headers.authorization && { 'Authorization': req.headers.authorization as string }),
            },
        };

        // Forward the request body if present
        if (req.body) {
            fetchOptions.body = JSON.stringify(req.body);
        }

        const backendRes = await fetch(targetUrl, fetchOptions);

        // Forward the backend status and headers
        res.status(backendRes.status);
        backendRes.headers.forEach((value, name) => res.setHeader(name, value));

        // Forward the backend body
        if (backendRes.body) {
            const body = await backendRes.json();
            res.json(body);
        } else {
            res.end();
        }

    } catch (error) {
        console.error('API Proxy Error:', error);
        res.status(500).json({ error: 'Failed to connect to backend API' });
    }
}