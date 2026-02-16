import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class VtexCommerceApi implements ICredentialType {
	name = 'vtexCommerceApi';
	displayName = 'VTEX Commerce API';
	documentationUrl = 'https://developers.vtex.com/docs/guides/authentication';
	icon = 'file:../../icons/vtex.svg' as const;
	properties: INodeProperties[] = [
		{
			displayName: 'Account Name',
			name: 'accountName',
			type: 'string',
			default: '',
			placeholder: 'mystore',
			description: 'Your VTEX account name (e.g., "mystore" for mystore.vtexcommercestable.com.br)',
			required: true,
		},
		{
			displayName: 'App Key',
			name: 'appKey',
			type: 'string',
			default: '',
			description: 'VTEX App Key for API authentication',
			required: true,
		},
		{
			displayName: 'App Token',
			name: 'appToken',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			description: 'VTEX App Token for API authentication',
			required: true,
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-VTEX-API-AppKey': '={{$credentials.appKey}}',
				'X-VTEX-API-AppToken': '={{$credentials.appToken}}',
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '=https://{{$credentials.accountName}}.vtexcommercestable.com.br',
			url: '/api/catalog/pvt/brand/list',
			method: 'GET',
		},
	};
}
