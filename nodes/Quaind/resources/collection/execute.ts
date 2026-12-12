import {
	NodeApiError,
	NodeOperationError,
	type IDataObject,
	type IExecuteSingleFunctions,
	type IHttpRequestOptions,
	type IN8nHttpFullResponse,
	type INodeExecutionData,
	type INodeProperties,
	type JsonObject,
} from 'n8n-workflow';

// The Quaind API waits up to 10 minutes for a run before it answers with
// EXECUTION_TIMEOUT, so the default leaves a little room on top of that.
const DEFAULT_TIMEOUT_SECONDS = 630;

const ERROR_MESSAGES: Record<string, string> = {
	API_KEY_MISSING: 'No API key was sent. Check the Quaind API credential.',
	INVALID_API_KEY: 'The API key is invalid. Check the Quaind API credential.',
	API_KEY_EXPIRED: 'The API key has expired. Generate a new one in your Quaind account and update the Quaind API credential.',
	COLLECTION_NOT_FOUND: 'No collection with this ID exists in your Quaind account.',
	EXECUTION_TIMEOUT: 'The run did not finish within 10 minutes, the maximum the Quaind API waits.',
	EXECUTION_CANCELLED: 'The run was cancelled before it finished.',
	RESULT_NOT_FOUND: 'The run finished, but Quaind could not find its result.',
	INVALID_REQUEST_METHOD: 'The request used the wrong HTTP method.',
};

const showOnlyForCollectionExecute = {
	operation: ['execute'],
	resource: ['collection'],
};

/**
 * Checks the collection ID and applies the user-configurable timeout.
 * Runs can take anywhere from seconds to minutes, so n8n's default is too short.
 */
export async function prepareExecuteRequest(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	// Version 1 has a plain Collection ID field, 1.1 a collection picker.
	const collectionId =
		this.getNode().typeVersion >= 1.1
			? String(this.getNodeParameter('collection', '', { extractValue: true })).trim()
			: String(this.getNodeParameter('collectionId', '')).trim();
	if (!/^\d+$/.test(collectionId)) {
		throw new NodeOperationError(this.getNode(), 'Collection ID must be a number', {
			description: `Received "${collectionId}". You can find the ID of a collection in Quaind.`,
		});
	}

	// The ID is digits only at this point, so it is safe in the URL path
	// without toPathSegment (which older n8n versions do not have).
	requestOptions.url = `/execute/${collectionId}`;

	const options = this.getNodeParameter('options', {}) as IDataObject;
	const timeoutSeconds = (options.timeout as number | undefined) ?? DEFAULT_TIMEOUT_SECONDS;
	requestOptions.timeout = timeoutSeconds * 1000;
	return requestOptions;
}

/**
 * The Quaind API answers HTTP 200 for errors too and puts the reason in
 * `errorCode`. Turn those into node errors, and return only the run result.
 */
export async function handleExecuteResponse(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const body = (response.body ?? {}) as IDataObject;

	if (typeof body.errorCode === 'string') {
		const code = body.errorCode;
		throw new NodeApiError(this.getNode(), body as JsonObject, {
			message: ERROR_MESSAGES[code] ?? `Quaind returned the error ${code}`,
			description: `Error code: ${code}`,
		});
	}

	if (body.result === undefined || body.result === null) {
		throw new NodeApiError(this.getNode(), body as JsonObject, {
			message: 'Quaind returned an unexpected response without a run result',
		});
	}

	return [{ json: body.result as IDataObject }];
}

export const collectionExecuteDescription: INodeProperties[] = [
	{
		displayName: 'Collection',
		name: 'collection',
		type: 'resourceLocator',
		required: true,
		displayOptions: {
			show: { ...showOnlyForCollectionExecute, '@version': [{ _cnd: { gte: 1.1 } }] },
		},
		default: { mode: 'list', value: '' },
		description: 'The collection to run',
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				placeholder: 'Select a collection...',
				typeOptions: {
					searchListMethod: 'getCollections',
					searchable: true,
				},
			},
			{
				displayName: 'By ID',
				name: 'id',
				type: 'string',
				placeholder: 'e.g. 6',
				validation: [
					{
						type: 'regex',
						properties: {
							regex: '^\\s*\\d+\\s*$',
							errorMessage: 'Collection ID must be a number',
						},
					},
				],
			},
		],
	},
	{
		displayName: 'Collection ID',
		name: 'collectionId',
		type: 'string',
		required: true,
		displayOptions: { show: { ...showOnlyForCollectionExecute, '@version': [1] } },
		default: '',
		placeholder: 'e.g. 6',
		description: 'The numeric ID of the collection to run',
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		displayOptions: { show: showOnlyForCollectionExecute },
		default: {},
		options: [
			{
				displayName: 'Timeout (Seconds)',
				name: 'timeout',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: DEFAULT_TIMEOUT_SECONDS,
				description:
					'How long to wait for the response before the request fails. The Quaind API itself waits up to 10 minutes for a run.',
			},
		],
	},
];
