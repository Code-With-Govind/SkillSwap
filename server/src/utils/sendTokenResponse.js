const jwt = require('jsonwebtoken');

/**
 * Get token from model, create cookie and send response
 */
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: '30d' // Token expires in 30 days
    });

    const options = {
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        httpOnly: true, // Cookie cannot be accessed via client-side scripts
    };

    if (process.env.NODE_ENV === 'production') {
        options.secure = true; // Cookie only sent over HTTPS in prod
    }

    // Remove password from output
    user.password = undefined;

    res
        .status(statusCode)
        .cookie('token', token, options)
        .json({
            status: 'success',
            token,
            data: {
                user
            }
        });
};

module.exports = sendTokenResponse;
