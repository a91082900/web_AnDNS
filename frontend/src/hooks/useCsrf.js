export const useCsrf = () => {
    const fetchCsrfToken = async () => {
        try {
            const response = await fetch('/api/csrf-token', {
                credentials: 'include',
            });
            const data = await response.json();
            // console.log('CSRF Token:', data);
            return data.csrfToken;
        } catch (error) {
            console.error('Error fetching CSRF token:', error);
            return null;
        }
    };

    return {fetchCsrfToken};
};