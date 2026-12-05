import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { collectionDescription } from './resources/collection';

export class Quaind implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Quaind',
		name: 'quaind',
		icon: { light: 'file:quaind.svg', dark: 'file:quaind.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Run Quaind browser automation collections',
		defaults: {
			name: 'Quaind',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'quaindApi', required: true }],
		requestDefaults: {
			baseURL: 'https://backend.quaind.com',
			headers: {
				Accept: 'application/json',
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
						name: 'Collection',
						value: 'collection',
					},
				],
				default: 'collection',
			},
			...collectionDescription,
		],
	};
}
