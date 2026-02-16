import { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';

export async function getAllCategories(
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
			const levels = executeFunctions.getNodeParameter('levels', i, 3) as number;

			// Make request to VTEX API
			const responseData = await executeFunctions.helpers.httpRequestWithAuthentication.call(
				executeFunctions,
				credentialType,
				{
					method: 'GET',
					url: `https://${accountName}.vtexcommercestable.com.br/api/catalog_system/pvt/category/tree/${levels}`,
					json: true,
				},
			);

			const categories = Array.isArray(responseData) ? responseData : [];

			// Add all categories to return data
			for (const category of categories) {
				returnData.push({
					json: category,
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
