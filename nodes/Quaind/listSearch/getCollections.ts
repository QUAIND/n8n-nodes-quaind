import {
	NodeApiError,
	type IDataObject,
	type ILoadOptionsFunctions,
	type INodeListSearchItems,
	type INodeListSearchResult,
	type JsonObject,
} from 'n8n-workflow';

type QuaindCollection = {
	id: number | string;
	name?: string;
};

/**
 * Lists the collections of the account behind the API key, for the
 * "From List" mode of the Collection field.
 */
export async function getCollections(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const response = (await this.helpers.httpRequestWithAuthentication.call(this, 'quaindApi', {
		method: 'GET',
		url: 'https://backend.quaind.com/Collection/list',
		headers: { Accept: 'application/json' },
		json: true,
	})) as IDataObject;

	// The API answers HTTP 200 for errors too and puts the reason in `errorCode`.
	if (typeof response.errorCode === 'string') {
		throw new NodeApiError(this.getNode(), response as JsonObject, {
			message: `Could not load collections from Quaind (${response.errorCode})`,
		});
	}

	const collections = (response.collections as QuaindCollection[] | undefined) ?? [];
	const search = filter?.trim().toLowerCase();

	const results: INodeListSearchItems[] = collections
		.map((collection) => {
			const id = String(collection.id);
			return { name: collection.name?.trim() || `Collection ${id}`, value: id };
		})
		.filter(
			(item) =>
				!search || item.name.toLowerCase().includes(search) || item.value.includes(search),
		)
		.sort((a, b) => a.name.localeCompare(b.name));

	return { results };
}
