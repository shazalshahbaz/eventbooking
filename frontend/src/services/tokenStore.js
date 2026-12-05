// Access token sirf is variable mein rehta hai (memory).
// Page refresh par khatam, aur /auth/refresh se wapas mil jata hai.
let accessToken = null;

export const getAccessToken = () => accessToken;
export const setAccessToken = (token) => {
  accessToken = token;
};
export const clearAccessToken = () => {
  accessToken = null;
}; 