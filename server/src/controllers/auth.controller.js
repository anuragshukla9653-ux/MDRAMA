import { User } from '../models/user.model.js';
import { generateToken } from '../utils/generateToken.js';
import { successResponse, errorResponse } from '../utils/response.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, age, gender, phone, role } = req.body;

    if (!name || !email || !password) {
      return errorResponse(res, 400, 'Please fill in all required fields (name, email, password)');
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return errorResponse(res, 400, 'An account with this email address already exists');
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      age: age || null,
      gender: gender || 'unspecified',
      phone: phone || '',
      role: role || 'patient'
    });

    if (user) {
      const token = generateToken(user._id);
      return successResponse(res, 201, 'User registered successfully', {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          age: user.age,
          gender: user.gender,
          phone: user.phone
        },
        token
      });
    } else {
      return errorResponse(res, 400, 'Invalid user data received');
    }
  } catch (error) {
    if (error.code === 11000) {
      if (error.message.includes('username')) {
        try {
          await User.collection.dropIndex('username_1');
          const user = await User.create({
            name: req.body.name,
            email: req.body.email.toLowerCase(),
            password: req.body.password,
            age: req.body.age || null,
            gender: req.body.gender || 'unspecified',
            phone: req.body.phone || '',
            role: req.body.role || 'patient'
          });
          const token = generateToken(user._id);
          return successResponse(res, 201, 'User registered successfully', {
            user: {
              _id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
              age: user.age,
              gender: user.gender,
              phone: user.phone
            },
            token
          });
        } catch (retryErr) {
          return errorResponse(res, 400, 'Registration failed due to database index conflict. Please try again.');
        }
      }
      if (error.message.includes('email')) {
        return errorResponse(res, 400, 'An account with this email address already exists');
      }
    }
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 400, 'Please provide email and password');
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (user && (await user.matchPassword(password))) {
      const token = generateToken(user._id);
      return successResponse(res, 200, 'Logged in successfully', {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          age: user.age,
          gender: user.gender,
          phone: user.phone
        },
        token
      });
    } else {
      return errorResponse(res, 401, 'Invalid email or password');
    }
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }
    return successResponse(res, 200, 'User profile fetched successfully', user);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    user.name = req.body.name || user.name;
    user.age = req.body.age !== undefined ? req.body.age : user.age;
    user.gender = req.body.gender || user.gender;
    user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
    if (req.body.emergencyContact) {
      user.emergencyContact = { ...user.emergencyContact, ...req.body.emergencyContact };
    }

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();
    return successResponse(res, 200, 'Profile updated successfully', {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      age: updatedUser.age,
      gender: updatedUser.gender,
      phone: updatedUser.phone,
      emergencyContact: updatedUser.emergencyContact
    });
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};
