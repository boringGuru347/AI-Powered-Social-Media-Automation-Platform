import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect =  async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {   
        try {
            token = req.headers.authorization.split(' ')[1];
            const possibleID = jwt.verify(token, process.env.JWT_SECRET).id;
            let user = await User.findById(possibleID).select('-password');
            if(!user) return res.json({message: 'User does not exist'});
            req.user = user;
            
            next();
        } catch (error) {
            console.error(error);
            res.status(500).json({message: 'Server Error at auth'});
        }
    }
    else{
        res.status(401).json({message: 'Not authorized, no token provided'});
    }
};