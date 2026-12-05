import type { INodeProperties } from 'n8n-workflow';
import {
	collectionExecuteDescription,
	handleExecuteResponse,
	prepareExecuteRequest,
} from './execute';

const showOnlyForCollections = {
	resource: ['collection'],
};

export const collectionDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForCollections,
		},
		options: [
			{
				name: 'Execute',
				value: 'execute',
				action: 'Execute a collection',
				description: 'Run a collection and wait for its result',
				routing: {
					request: {
						method: 'POST',
						// The final URL is set in prepareExecuteRequest once the ID is validated.
						url: '=/execute/{{ $parameter.collectionId }}',
					},
					send: {
						preSend: [prepareExecuteRequest],
					},
					output: {
						postReceive: [handleExecuteResponse],
					},
				},
			},
		],
		default: 'execute',
	},
	...collectionExecuteDescription,
];
