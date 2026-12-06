# @quaind/n8n-nodes-quaind

This is an n8n community node. It lets you run [Quaind](https://quaind.com) collections from your n8n workflows.

Quaind is a no-code browser automation platform. You build web workflows visually (clicks, form fills, assertions, data extraction) as *collections*, and Quaind runs them in its cloud. With this node, n8n can start a collection and use the run result in later steps — giving your workflows "browser hands" for sites that have no API.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/n8n-community-license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Resources](#resources)
[Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation, using the package name `@quaind/n8n-nodes-quaind`.

## Operations

### Collection

- **Execute**: runs a collection and waits until the run has finished. The node outputs the run result as JSON, so later nodes can use it.

  | Field | Description |
  |---|---|
  | Collection | The collection to run. **From List** shows the collections in your Quaind account by name. **By ID** takes a numeric collection ID, which you can also set with an expression from earlier nodes. |
  | Options → Timeout (Seconds) | How long n8n waits for the response. Default: 630. The Quaind API itself waits up to 10 minutes for a run. |

  The output is the run result: `id`, `browser`, `browserVersion`, `collectionId`, `status`, `started`, `finished` (epoch milliseconds), and `stepExecutions`, which holds each step's `status`, timing, `data` and `error`, keyed by step ID.

  If Quaind reports an error (for example an invalid API key, an unknown collection ID, or a run that takes longer than 10 minutes), the node fails with a readable message. Turn on **Continue On Fail** in the node settings to handle these errors in the workflow instead.

## Credentials

You need a Quaind account and an API key.

1. Get the API key for your Quaind account. If you don't have an account yet, [request a free trial](https://quaind.com/Inquiry/).
2. In n8n, go to **Credentials → Add credential**, search for **Quaind API**, and paste the key.

The node sends the key in the `X-Api-Key` header of every request.

## Compatibility

The node uses no features of recent n8n versions, so it also works on older self-hosted versions (for example 2.15). If you hit a compatibility problem, please [open an issue](https://github.com/QUAIND/n8n-nodes-quaind/issues).

## Usage

### Run a collection and use its result

1. Add a trigger, for example **Schedule Trigger** or **Manual Trigger**.
2. Add the **Quaind** node, select your credential, and choose **Collection → Execute**.
3. Pick the collection from the **Collection** list, or switch to **By ID** and enter its ID.
4. Connect the next node and map fields from the Quaind output, for example to send extracted data to a spreadsheet, a database or Slack.

The node waits for the run to complete, so the time the node takes depends on the collection. The Quaind API waits at most 10 minutes for a run.

### Send data from Quaind back to n8n

A collection can also push data into n8n on its own: add an **HTTP request** step at the end of the collection that posts to the URL of an n8n **Webhook** node.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [Quaind](https://quaind.com)
* [Quaind API documentation](https://api-docs.quaind.com/docs/quaind-api/)

## Version history

### 0.2.0

The Collection field is now a picker that lists your collections by name, with a **By ID** mode. Existing workflows keep the plain Collection ID field.

### 0.1.1

Works on n8n versions older than 2.46.1.

### 0.1.0

Initial release with the **Collection → Execute** operation.
