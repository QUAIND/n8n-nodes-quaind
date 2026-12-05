import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeProperties,
} from 'n8n-workflow';

const DEFAULT_TIMEOUT_SECONDS = 300;

const showOnlyForCollectionExecute = {
	operation: ['execute'],
	resource: ['collection'],
};

/**
 * Runs can take anywhere from seconds to many minutes, so the request timeout
 * is user-configurable instead of using n8n's default.
 */
export async function setExecuteTimeout(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const options = this.getNodeParameter('options', {}) as IDataObject;
	const timeoutSeconds = (options.timeout as number | undefined) ?? DEFAULT_TIMEOUT_SECONDS;
	requestOptions.timeout = timeoutSeconds * 1000;
	return requestOptions;
}

export const collectionExecuteDescription: INodeProperties[] = [
	{
		displayName: 'Collection ID',
		name: 'collectionId',
		type: 'string',
		required: true,
		displayOptions: { show: showOnlyForCollectionExecute },
		default: '',
		placeholder: 'e.g. 6',
		description: 'The ID of the collection to run',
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
					'How long to wait for the run to finish before the request fails. Increase this for long-running collections.',
			},
		],
	},
];
