import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { collectionDescription } from './resources/collection';
import { getCollections } from './listSearch/getCollections';

export class Quaind implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Quaind',
		name: 'quaind',
		icon: { light: 'file:quaind.svg', dark: 'file:quaind.svg' },
		group: ['transform'],
		// 1.1 replaces the plain Collection ID field with a collection picker.
		version: [1, 1.1],
		defaultVersion: 1.1,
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

	methods = {
		listSearch: {
			getCollections,
		},
	};
}
