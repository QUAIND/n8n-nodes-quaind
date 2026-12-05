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
  | Collection ID | The ID of the collection to run. You can use an expression to set it from earlier nodes. |
  | Options → Timeout (Seconds) | How long to wait for the run to finish. Default: 300. Increase it for long-running collections. |

## Credentials

You need a Quaind account and an API key.

1. Get the API key for your Quaind account. If you don't have an account yet, [request a free trial](https://quaind.com/Inquiry/).
2. In n8n, go to **Credentials → Add credential**, search for **Quaind API**, and paste the key.

The node sends the key in the `X-Api-Key` header of every request.

## Compatibility

This node needs n8n 2.46.1 or later.

## Usage

### Run a collection and use its result

1. Add a trigger, for example **Schedule Trigger** or **Manual Trigger**.
2. Add the **Quaind** node, select your credential, and choose **Collection → Execute**.
3. Enter the **Collection ID**.
4. Connect the next node and map fields from the Quaind output, for example to send extracted data to a spreadsheet, a database or Slack.

The node waits for the run to complete, so the time a node takes depends on the collection. If a run regularly takes longer than five minutes, raise **Options → Timeout (Seconds)**.

### Send data from Quaind back to n8n

A collection can also push data into n8n on its own: add an **HTTP request** step at the end of the collection that posts to the URL of an n8n **Webhook** node.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [Quaind](https://quaind.com)
* [Quaind API documentation](https://api-docs.quaind.com/docs/quaind-api/)

## Version history

### 0.1.0

Initial release with the **Collection → Execute** operation.
