import { createHmac, timingSafeEqual } from 'crypto';
import {
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
	type IDataObject,
	type IHookFunctions,
	type IHttpRequestOptions,
	type INodeType,
	type INodeTypeDescription,
	type IWebhookFunctions,
	type IWebhookResponseData,
	type JsonObject,
} from 'n8n-workflow';
import { getCollections } from '../Quaind/listSearch/getCollections';

const BASE_URL = 'https://backend.quaind.com';
const EVENT_COLLECTION_FINISHED = 'collection.finished';
// Deliveries older than this are rejected, so a captured request can't be replayed later.
const MAX_DELIVERY_AGE_MS = 5 * 60 * 1000;

// Run status values reported by the Quaind worker (reuse/teststep/collection.py):
// 0 success, 10 failure (30 is "in progress" and never reaches a finished run).
const RUN_STATUS: Record<string, number> = {
	succeeded: 0,
	failed: 10,
};

type WebhookStaticData = {
	webhookId?: number;
	webhookSecret?: string;
};

/**
 * Calls the Quaind API with the node's credential. The API answers HTTP 200 for
 * errors too and puts the reason in `errorCode`, which is returned to the caller.
 */
async function quaindRequest(
	this: IHookFunctions,
	method: 'GET' | 'POST',
	path: string,
	body?: IDataObject,
): Promise<IDataObject> {
	const options: IHttpRequestOptions = {
		method,
		url: `${BASE_URL}${path}`,
		headers: { Accept: 'application/json' },
		json: true,
	};
	if (body !== undefined) {
		options.body = body;
	}
	return (await this.helpers.httpRequestWithAuthentication.call(
		this,
		'quaindApi',
		options,
	)) as IDataObject;
}

function getCollectionId(this: IHookFunctions): number | null {
	if (this.getNodeParameter('scope') === 'all') {
		return null;
	}
	const value = String(this.getNodeParameter('collection', '', { extractValue: true })).trim();
	if (!/^\d+$/.test(value)) {
		throw new NodeOperationError(this.getNode(), 'Collection ID must be a number', {
			description: `Received "${value}".`,
		});
	}
	return Number(value);
}

function isValidSignature(
	secret: string,
	timestamp: string,
	rawBody: Buffer,
	signatureHeader: string,
): boolean {
	const expected =
		'sha256=' +
		createHmac('sha256', secret)
			.update(`${timestamp}.`)
			.update(rawBody)
			.digest('hex');
	const expectedBuffer = Buffer.from(expected);
	const receivedBuffer = Buffer.from(signatureHeader);
	return (
		expectedBuffer.length === receivedBuffer.length &&
		timingSafeEqual(expectedBuffer, receivedBuffer)
	);
}

export class QuaindTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Quaind Trigger',
		name: 'quaindTrigger',
		icon: { light: 'file:../Quaind/quaind.svg', dark: 'file:../Quaind/quaind.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '=Collection finished',
		description: 'Starts the workflow when a Quaind collection run finishes',
		defaults: {
			name: 'Quaind Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'quaindApi', required: true }],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName:
					'Quaind sends runs to this workflow\'s webhook URL, so your n8n instance must be reachable from the internet',
				name: 'notice',
				type: 'notice',
				default: '',
			},
			{
				displayName: 'Trigger On',
				name: 'scope',
				type: 'options',
				required: true,
				noDataExpression: true,
				options: [
					{
						name: 'One Collection',
						value: 'collection',
						description: 'Runs of the selected collection',
					},
					{
						name: 'All Collections',
						value: 'all',
						description: 'Runs of every collection in the account',
					},
				],
				default: 'collection',
			},
			{
				displayName: 'Collection',
				name: 'collection',
				type: 'resourceLocator',
				required: true,
				displayOptions: { show: { scope: ['collection'] } },
				default: { mode: 'list', value: '' },
				description: 'The collection whose runs start the workflow',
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
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Run Status',
						name: 'statuses',
						type: 'multiOptions',
						options: [
							{ name: 'Failed', value: 'failed' },
							{ name: 'Succeeded', value: 'succeeded' },
						],
						default: [],
						description:
							'Only start the workflow for runs with one of these statuses. Leave empty for every finished run.',
					},
				],
			},
		],
	};

	methods = {
		listSearch: {
			getCollections,
		},
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const staticData = this.getWorkflowStaticData('node') as WebhookStaticData;
				if (staticData.webhookId === undefined || staticData.webhookSecret === undefined) {
					return false;
				}

				const response = await quaindRequest.call(
					this,
					'GET',
					`/Webhook/get/${staticData.webhookId}`,
				);
				const subscription = response.subscription as IDataObject | undefined;
				if (
					typeof response.errorCode === 'string' ||
					subscription === undefined ||
					subscription.url !== this.getNodeWebhookUrl('default') ||
					subscription.collectionId !== getCollectionId.call(this) ||
					subscription.enabled !== true
				) {
					// Gone, changed or switched off after failures: let n8n create a fresh one.
					// A changed or disabled leftover is removed first so it doesn't linger.
					if (subscription !== undefined) {
						await quaindRequest.call(this, 'POST', `/Webhook/delete/${staticData.webhookId}`);
					}
					delete staticData.webhookId;
					delete staticData.webhookSecret;
					return false;
				}
				return true;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const response = await quaindRequest.call(this, 'POST', '/Webhook/create', {
					event: EVENT_COLLECTION_FINISHED,
					url: this.getNodeWebhookUrl('default'),
					collectionId: getCollectionId.call(this),
					source: 'n8n',
					label: `n8n: ${this.getWorkflow().name ?? 'workflow'}`,
				});

				const subscription = response.subscription as IDataObject | undefined;
				if (
					typeof response.errorCode === 'string' ||
					subscription === undefined ||
					typeof response.secret !== 'string'
				) {
					throw new NodeApiError(this.getNode(), response as JsonObject, {
						message: `Quaind could not register the webhook (${String(response.errorCode ?? 'unexpected response')})`,
						description:
							response.errorCode === 'WEBHOOK_URL_NOT_ALLOWED' ||
							response.errorCode === 'WEBHOOK_URL_UNRESOLVABLE'
								? 'Quaind only sends webhooks to public addresses. Make sure your n8n instance is reachable from the internet.'
								: undefined,
					});
				}

				const staticData = this.getWorkflowStaticData('node') as WebhookStaticData;
				staticData.webhookId = subscription.id as number;
				staticData.webhookSecret = response.secret;
				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const staticData = this.getWorkflowStaticData('node') as WebhookStaticData;
				if (staticData.webhookId !== undefined) {
					const response = await quaindRequest.call(
						this,
						'POST',
						`/Webhook/delete/${staticData.webhookId}`,
					);
					if (
						typeof response.errorCode === 'string' &&
						response.errorCode !== 'WEBHOOK_NOT_FOUND'
					) {
						return false;
					}
				}
				delete staticData.webhookId;
				delete staticData.webhookSecret;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const request = this.getRequestObject();
		const response = this.getResponseObject();
		const staticData = this.getWorkflowStaticData('node') as WebhookStaticData;

		const timestamp = String(this.getHeaderData()['x-quaind-timestamp'] ?? '');
		const signature = String(this.getHeaderData()['x-quaind-signature'] ?? '');
		const rawBody = (request as unknown as { rawBody?: Buffer }).rawBody;

		const age = Date.now() - Number(timestamp);
		if (
			staticData.webhookSecret === undefined ||
			rawBody === undefined ||
			!/^\d+$/.test(timestamp) ||
			Math.abs(age) > MAX_DELIVERY_AGE_MS ||
			!isValidSignature(staticData.webhookSecret, timestamp, rawBody, signature)
		) {
			response.status(401).send('Invalid signature');
			return { noWebhookResponse: true };
		}

		const body = this.getBodyData();
		if (body.event !== EVENT_COLLECTION_FINISHED) {
			return { webhookResponse: 'Ignored' };
		}

		const data = (body.data ?? {}) as IDataObject;
		const result = (data.result ?? {}) as IDataObject;

		const statuses = this.getNodeParameter('options.statuses', []) as string[];
		if (
			statuses.length > 0 &&
			!statuses.some((status) => RUN_STATUS[status] === result.status)
		) {
			return { webhookResponse: 'Ignored' };
		}

		return {
			workflowData: [
				this.helpers.returnJsonArray({
					event: body.event,
					deliveryId: body.id,
					timestamp: body.timestamp,
					collection: data.collection,
					result,
				} as IDataObject),
			],
		};
	}
}
