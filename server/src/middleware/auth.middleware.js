import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';
import { config } from '../config/env.js';
import { errorResponse } from '../utils/response.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, config.jwtSecret);
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return errorResponse(res, 401, 'Not authorized, user not found');
      }

      next();
    } catch (error) {
      console.error(error);
      return errorResponse(res, 401, 'Not authorized, token failed or expired');
    }
  }

  if (!token) {
    return errorResponse(res, 401, 'Not authorized, no authentication token provided');
  }
};
