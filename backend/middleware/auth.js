
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET;
const isProduction = process.env.NODE_ENV === 'production';

if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
}

export const SESSION_COOKIE = isProduction
    ? '__Host-devgear_session'
    : 'devgear_session';

export const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/'
};

export const verifyToken = async (req, res, next) => {
    const token = req.cookies?.[SESSION_COOKIE];

    if (!token) {
        return res.status(401).json({
            message: 'Please log in first.'
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(token, JWT_SECRET, {
            algorithms: ['HS256']
        });
    } catch {
        return res.status(401).json({
            message: 'Invalid or expired session.'
        });
    }

    try {
        const user = await User.findById(decoded.id)
            .select('name email role');

        if (!user) {
            return res.status(401).json({
                message: 'User no longer exists.'
            });
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();
    } catch (error) {
        return res.status(500).json({
            message: 'Unable to authenticate user.'
        });
    }
};

export const verifyAdmin = (req, res, next) => {
    if (req.user?.role === 'admin') {
        return next();
    }

    return res.status(403).json({
        message: 'Admin role required.'
    });
};

export const verifyBuyer = (req, res, next) => {
    if (req.user?.role === 'buyer') {
        return next();
    }

    return res.status(403).json({
        message: 'Buyer role required.'
    });
};
