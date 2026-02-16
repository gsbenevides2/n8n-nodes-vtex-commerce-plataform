import type { INodeProperties } from 'n8n-workflow';

const showOnlyForProductGetSinglePage = {
	operation: ['getSinglePageProducts'],
	resource: ['product'],
};

export const productGetSinglePageDescription: INodeProperties[] = [
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: {
			show: showOnlyForProductGetSinglePage,
		},
		typeOptions: {
			minValue: 1,
			maxValue: 50,
		},
		default: 50,
		description: 'Max number of results to return',
	},
	{
		displayName: 'Page',
		name: 'page',
		type: 'number',
		displayOptions: {
			show: showOnlyForProductGetSinglePage,
		},
		typeOptions: {
			minValue: 1,
		},
		default: 1,
		description: 'Page number to retrieve (starts at 1)',
	},
];
