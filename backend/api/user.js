function isValidUsername(username) {
    // Check if the username is a non-empty string
    if (typeof username !== 'string' || username.trim() === '') {
        return false;
    }

    if (username.length < 3 || username.length > 20) {
        return false;
    }
    return true;
}

function isValidPassword(password) {
    // Check if the password is a non-empty string
    if (typeof password !== 'string' || password.trim() === '') {
        return false;
    }

    // Check if password meets minimum length requirement
    if (password.length < 6) {
        return false;
    }

    return true;
}

module.exports = {
    isValidUsername,
    isValidPassword
};