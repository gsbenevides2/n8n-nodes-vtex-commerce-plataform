import {
	NodeConnectionTypes,
	type IExecuteFunctions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';
import { productDescription } from './resources/product';
import { categoryDescription } from './resources/category';
import { getAllPageProducts } from './operations/products/getAllPageProducts';
import { getSinglePageProducts } from './operations/products/getSinglePageProducts';
import { getAllCategories } from './operations/categories/getAllCategories';

export class VtexProducts implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'VTEX Products',
		name: 'vtexProducts',
		icon: 'file:../../icons/vtex.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with VTEX Commerce Platform Products API',
		defaults: {
			name: 'VTEX Products',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'vtexCommerceApi',
				displayName: 'X-VTEX-API-AppKey/AppToken',
				required: false,
			},
			{
				name: 'vtexCookieAuthApi',
				displayName: 'Cookie Authentication',
				required: false,
			},
		],
		requestDefaults: {
			baseURL: '=https://{{$credentials.accountName}}.vtexcommercestable.com.br',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Category',
						value: 'category',
					},
					{
						name: 'Product',
						value: 'product',
					},
				],
				default: 'product',
			},
			...categoryDescription,
			...productDescription,
		],
		usableAsTool: true,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		// Handle category operations
		if (resource === 'category' && operation === 'getAll') {
			return await getAllCategories(this);
		}

		// Handle product operations
		if (resource === 'product' && operation === 'getAllPageProducts') {
			return await getAllPageProducts(this);
		}

		if (resource === 'product' && operation === 'getSinglePageProducts') {
			return await getSinglePageProducts(this);
		}

		// For other operations, use the default routing behavior
		return [await this.helpers.returnJsonArray(items)];
	}
}
