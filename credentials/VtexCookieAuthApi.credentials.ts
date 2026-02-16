import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class VtexCookieAuthApi implements ICredentialType {
	name = 'vtexCookieAuthApi';
	displayName = 'VTEX Cookie Auth API';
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
			displayName: 'VtexIdclientAutCookie',
			name: 'vtexIdclientAutCookie',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			description: 'VTEX authentication cookie value',
			required: true,
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Cookie: '=VtexIdclientAutCookie={{$credentials.vtexIdclientAutCookie}}',
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '=https://{{$credentials.accountName}}.vtexcommercestable.com.br',
			url: '/api/catalog_system/pvt/brand/list',
			method: 'GET',
		},
	};
}
