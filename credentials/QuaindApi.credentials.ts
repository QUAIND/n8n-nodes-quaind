import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class QuaindApi implements ICredentialType {
	name = 'quaindApi';

	displayName = 'Quaind API';

	icon = { light: 'file:../nodes/Quaind/quaind.svg', dark: 'file:../nodes/Quaind/quaind.dark.svg' } as const;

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
				'X-Api-Key': '={{$credentials.apiKey}}',
			},
		},
	};

	// Listing collections is read-only, so it is safe for checking the key.
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://backend.quaind.com',
			url: '/Collection/list',
			method: 'GET',
		},
	};
}
