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

module.exports = {
    isValidUsername
};