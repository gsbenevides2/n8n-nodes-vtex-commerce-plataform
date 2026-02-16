import type { INodeProperties } from 'n8n-workflow';

const showOnlyForCategoryGetAll = {
	operation: ['getAll'],
	resource: ['category'],
};

export const categoryGetAllDescription: INodeProperties[] = [
	{
		displayName: 'Levels',
		name: 'levels',
		type: 'number',
		displayOptions: {
			show: showOnlyForCategoryGetAll,
		},
		typeOptions: {
			minValue: 1,
			maxValue: 10,
		},
		default: 3,
		description: 'Number of category tree levels to retrieve (1-10)',
	},
];
