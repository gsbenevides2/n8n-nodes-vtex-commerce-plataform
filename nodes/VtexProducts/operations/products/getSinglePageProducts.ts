import { IExecuteFunctions, INodeExecutionData, IDataObject } from 'n8n-workflow';

export async function getSinglePageProducts(
	executeFunctions: IExecuteFunctions,
): Promise<INodeExecutionData[][]> {
	const returnData: INodeExecutionData[] = [];
	const items = executeFunctions.getInputData();

	// Detect which credential is being used
	const xAppKeyCreds = await executeFunctions.getCredentials('vtexCommerceApi').catch(() => null);
	const cookieCreds = await executeFunctions.getCredentials('vtexCookieAuthApi').catch(() => null);
	const credentialType = xAppKeyCreds ? 'vtexCommerceApi' : 'vtexCookieAuthApi';
	const accountName = (xAppKeyCreds?.accountName as string) || (cookieCreds?.accountName as string);

	for (let i = 0; i < items.length; i++) {
		try {
			const page = executeFunctions.getNodeParameter('page', i, 1) as number;
			const limit = executeFunctions.getNodeParameter('limit', i, 50) as number;

			// Calculate _from and _to based on page and limit
			const from = (page - 1) * limit;
			const to = from + limit - 1;

			// Build query parameters for VTEX
			const qs: IDataObject = {
				_from: from,
				_to: to,
			};

			// Make single request to VTEX API (no pagination loop)
			const responseData = await executeFunctions.helpers.httpRequestWithAuthentication.call(
				executeFunctions,
				credentialType,
				{
					method: 'GET',
					url: `https://${accountName}.vtexcommercestable.com.br/api/catalog_system/pvt/products/GetProductAndSkuIds`,
					qs,
					json: true,
				},
			);

			const productsIds =
				Object.keys(responseData?.data) || (Array.isArray(responseData) ? responseData : []);

			// Add products from this page only
			for (const productId of productsIds) {
				const productDataResponse =
					await executeFunctions.helpers.httpRequestWithAuthentication.call(
						executeFunctions,
						credentialType,
						{
							method: 'GET',
							url: `https://${accountName}.vtexcommercestable.com.br/api/catalog/pvt/product/${productId}`,
							json: true,
						},
					);
				const specsResponse = await executeFunctions.helpers.httpRequestWithAuthentication.call(
					executeFunctions,
					credentialType,
					{
						method: 'GET',
						url: `https://${accountName}.vtexcommercestable.com.br/api/catalog_system/pvt/products/${productId}/specification`,
						json: true,
					},
				);
				returnData.push({
					json: {
						...productDataResponse,
						specifications: specsResponse,
					},
					pairedItem: { item: i },
				});
			}
		} catch (error) {
			if (executeFunctions.continueOnFail()) {
				returnData.push({
					json: {
						error: error.message,
					},
					pairedItem: { item: i },
				});
				continue;
			}
			throw error;
		}
	}
	return [returnData];
}
