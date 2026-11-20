const jwt = require('jsonwebtoken');
// create jwt token and sends it to client
const sendToken = (user, statusCode, res) => {

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '7d'
    });

    return res.status(statusCode)
        .cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        })
        .json({ success: true, token, user });
};

module.export = sendToken;