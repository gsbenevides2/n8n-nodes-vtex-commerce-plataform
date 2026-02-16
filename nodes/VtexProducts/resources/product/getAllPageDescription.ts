import type { INodeProperties } from 'n8n-workflow';

const showOnlyForProductGetAllPage = {
	operation: ['getAllPageProducts'],
	resource: ['product'],
};

export const productGetAllPageDescription: INodeProperties[] = [
	{
		displayName: 'Records Per Page',
		name: 'recordsPerPage',
		type: 'number',
		displayOptions: {
			show: showOnlyForProductGetAllPage,
		},
		typeOptions: {
			minValue: 1,
			maxValue: 50,
		},
		default: 50,
		description:
			'Number of records to fetch per page (max: 50). Higher values mean fewer requests.',
	},
];
