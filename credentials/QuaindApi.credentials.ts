import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class QuaindApi implements ICredentialType {
	name = 'quaindApi';

	displayName = 'Quaind API';

	icon = { light: 'file:../nodes/Quaind/quaind.svg', dark: 'file:../nodes/Quaind/quaind.svg' } as const;

	documentationUrl = 'https://github.com/QUAIND/n8n-nodes-quaind?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'The API key from your Quaind account',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	// Listing collections is read-only, so it is safe for checking the key.
	// The API answers HTTP 200 even for a bad key and reports the problem in
	// `errorCode`, so the body has to be checked, not only the status code.
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://backend.quaind.com',
			url: '/Collection/list',
			method: 'GET',
		},
		rules: [
			{
				type: 'responseSuccessBody',
				properties: {
					key: 'errorCode',
					value: 'INVALID_API_KEY',
					message: 'Invalid API key',
				},
			},
			{
				type: 'responseSuccessBody',
				properties: {
					key: 'errorCode',
					value: 'API_KEY_EXPIRED',
					message: 'API key has expired; generate a new one in your Quaind account',
				},
			},
		],
	};
}
