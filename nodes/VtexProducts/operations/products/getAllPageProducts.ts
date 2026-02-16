import { IExecuteFunctions, INodeExecutionData, IDataObject } from 'n8n-workflow';

export async function getAllPageProducts(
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
			const recordsPerPage = executeFunctions.getNodeParameter('recordsPerPage', i, 50) as number;

			let allProductIds: string[] = [];
			let from = 0;
			let hasMorePages = true;

			// First, collect all product IDs with pagination
			while (hasMorePages) {
				const to = from + recordsPerPage - 1;

				// Build query parameters for VTEX
				const qs: IDataObject = {
					_from: from,
					_to: to,
				};

				// Make request to VTEX API to get product IDs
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

				const productIds = Object.keys(responseData?.data || {});

				// If no products returned, we've reached the end
				if (productIds.length === 0) {
					hasMorePages = false;
					break;
				}

				allProductIds = allProductIds.concat(productIds);

				// If we got fewer results than requested, we've reached the end
				if (productIds.length < recordsPerPage) {
					hasMorePages = false;
				} else {
					from = to + 1;
				}
			}

			// Now fetch full data for each product
			for (const productId of allProductIds) {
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
