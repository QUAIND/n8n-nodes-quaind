# @quaind/n8n-nodes-quaind

This is an n8n community node. It lets you run [Quaind](https://quaind.com) collections from your n8n workflows, and start workflows when a collection run finishes.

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
  | Options → Inputs | Values for the collection's inputs, as JSON. See [Pass values to a collection](#pass-values-to-a-collection). |
  | Options → Timeout (Seconds) | How long n8n waits for the response. Default: 630. The Quaind API itself waits up to 10 minutes for a run. |

  The output is the run result: `id`, `browser`, `browserVersion`, `collectionId`, `status`, `started`, `finished` (epoch milliseconds), and `stepExecutions`, which holds each step's `status`, timing, `data` and `error`, keyed by step ID.

  If Quaind reports an error (for example an invalid API key, an unknown collection ID, or a run that takes longer than 10 minutes), the node fails with a readable message. Turn on **Continue On Fail** in the node settings to handle these errors in the workflow instead.

### Quaind Trigger

Starts the workflow the moment a Quaind collection run finishes, whether the run was scheduled in Quaind, started by hand, or started from n8n.

| Field | Description |
|---|---|
| Trigger On | **One Collection** or **All Collections** in your account. |
| Collection | The collection to watch (**From List** or **By ID**). Shown for **One Collection**. |
| Options → Run Status | Only start for runs that **Succeeded** or **Failed**. Leave empty for every finished run. |

How it works:

- When you activate the workflow (or click **Listen for test event**), the node registers its webhook URL with Quaind. Deactivating the workflow removes it again. You can see these webhooks in Quaind, labelled with the workflow name.
- Quaind signs every delivery. The node checks the signature and rejects deliveries older than five minutes, so only genuine, fresh events start the workflow.
- Your n8n instance must be reachable from the internet, because Quaind only sends webhooks to public addresses.

The output contains `event`, `deliveryId`, `timestamp`, `collection` (`id`, `name`) and `result`, which has the same shape as the output of **Collection → Execute**.

## Credentials

You need a Quaind account and an API key.

1. Get the API key for your Quaind account. If you don't have an account yet, [request a free trial](https://quaind.com/Inquiry/).
2. In n8n, go to **Credentials → Add credential**, search for **Quaind API**, and paste the key.

The node sends the key as `Authorization: Bearer <key>` with every request.

## Compatibility

The node uses no features of recent n8n versions, so it also works on older self-hosted versions (for example 2.15). If you hit a compatibility problem, please [open an issue](https://github.com/QUAIND/n8n-nodes-quaind/issues).

## Usage

### Run a collection and use its result

1. Add a trigger, for example **Schedule Trigger** or **Manual Trigger**.
2. Add the **Quaind** node, select your credential, and choose **Collection → Execute**.
3. Pick the collection from the **Collection** list, or switch to **By ID** and enter its ID.
4. Connect the next node and map fields from the Quaind output, for example to send extracted data to a spreadsheet, a database or Slack.

The node waits for the run to complete, so the time the node takes depends on the collection. The Quaind API waits at most 10 minutes for a run.

### Pass values to a collection

A collection can have inputs: values that are different in each run, such as a customer name. You define them on the **Inputs** tab of the collection in Quaind, each with a path that says where its value is in the JSON.

1. In the **Quaind** node, choose **Add Option → Inputs**.
2. Enter a JSON with each value at its path. For inputs with the paths `order.customer` and `order.items[0].sku`:

   ```json
   {
     "order": {
       "customer": "Jane Miller",
       "items": [{ "sku": "CHAIR-01" }]
     }
   }
   ```

To use data from earlier nodes, switch the field to **Expression**. `{{ $json }}` passes on the whole item, which is enough if its structure already matches the paths. To build the JSON from single values, use `{{ { "order": { "customer": $json.name } } }}`, which also handles quotes in the data.

Inputs without a value use their default. If a required input has no value, the run doesn't start and the node names the input.

### React to runs that Quaind schedules

1. Add the **Quaind Trigger**, select your credential and pick a collection.
2. Optionally add the option **Run Status** and set it to **Failed** to only react to failed runs.
3. Connect the next node, for example Slack or email for an alert, or a spreadsheet for extracted data, and activate the workflow.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [Quaind](https://quaind.com)
* [Quaind API documentation](https://api-docs.quaind.com/docs/quaind-api/)

## Version history

### 0.4.0

**Collection → Execute** can pass values to the collection's inputs.

### 0.3.0

New **Quaind Trigger** node: starts a workflow instantly when a collection run finishes.

### 0.2.0

The Collection field is now a picker that lists your collections by name, with a **By ID** mode. Existing workflows keep the plain Collection ID field.

### 0.1.1

Works on n8n versions older than 2.46.1.

### 0.1.0

Initial release with the **Collection → Execute** operation.
