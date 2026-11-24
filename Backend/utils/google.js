// Uses only fetch (Node 18+).
// Reads GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI from process.env.

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

function getConfig() {
	const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } = process.env;
	if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
		throw new Error('Missing GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, or GOOGLE_REDIRECT_URI');
	}

	return {
		clientId: GOOGLE_CLIENT_ID,
		clientSecret: GOOGLE_CLIENT_SECRET,
		redirectUri: GOOGLE_REDIRECT_URI,
	};
}

function getAuthorizationUrl(state) {
	const { clientId, redirectUri } = getConfig();
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		response_type: 'code',
		scope: 'openid email profile',
		access_type: 'offline',
		prompt: 'consent',
	});

	if (state) params.set('state', state);
	return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

async function exchangeCodeForTokens(code) {
	if (!code) throw new Error('Authorization code is required');
	const { clientId, clientSecret, redirectUri } = getConfig();
	const response = await fetch(GOOGLE_TOKEN_URL, {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({
			code,
			client_id: clientId,
			client_secret: clientSecret,
			redirect_uri: redirectUri,
			grant_type: 'authorization_code',
		}),
	});

	const data = await response.json();
	if (!response.ok) {
		throw new Error(data.error_description || data.error || 'Google token exchange failed');
	}
	return data;
}

async function getUserInfo(accessToken) {
	if (!accessToken) throw new Error('Access token is required');
	const response = await fetch(GOOGLE_USERINFO_URL, {
		headers: { Authorization: `Bearer ${accessToken}` },
	});

	const data = await response.json();
	if (!response.ok) {
		throw new Error(data.error_description || data.error || 'Google user info request failed');
	}
	return data;
}

module.exports = { getAuthorizationUrl, exchangeCodeForTokens, getUserInfo };
