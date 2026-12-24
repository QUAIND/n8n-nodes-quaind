# Changelog

## 0.4.1

- The API key is now sent as `Authorization: Bearer <key>` instead of in the `X-Api-Key` header. Existing credentials keep working; there is nothing to change in your workflows.

## 0.4.0

- **Collection → Execute**: new option **Inputs**, a JSON with the values of the collection's inputs for this run. If a required input has no value, the node fails and names it.
- Updated n8n's linter. Pull requests and releases now also run n8n's package scanner and fail on its warnings, the same ones the verification review reports.

## 0.3.3

- Fixes from the n8n verification review: the Quaind node's codex now uses `@quaind/n8n-nodes-quaind.quaind` as its node identifier and `nodeVersion` 1.1.
- Quaind Trigger: **Trigger On** is marked required, and **Run Status** moved into an **Options** collection. Workflows that set a Run Status filter before 0.3.3 need it set again under Options.

## 0.3.2

- Expired API keys (`API_KEY_EXPIRED`) get their own message, in the node and in the credential test.
- The `0.3.1` tag was never published to npm (its package still said 0.3.0); 0.3.2 is the release that carries this change.

## 0.3.0

- New **Quaind Trigger** node: starts the workflow when a collection run finishes (`collection.finished` webhook), for one collection or all collections, with an optional run-status filter.
- The trigger registers and removes its Quaind webhook automatically, and verifies each delivery's HMAC signature and timestamp.

## 0.2.0

- Node version 1.1: the Collection field lists the collections in your Quaind account (via `GET /Collection/list`), with a **By ID** mode for IDs and expressions.
- Existing workflows stay on node version 1 and keep the plain Collection ID field.

## 0.1.1

- Works on n8n versions older than 2.46.1: the request URL no longer uses the `toPathSegment` expression helper. The collection ID is still validated as numeric.

## 0.1.0

- Initial release.
- **Collection → Execute**: runs a Quaind collection and returns the run result as JSON.
- Quaind API credential (API key, sent as the `X-Api-Key` header).
- Configurable request timeout (default 630 seconds; the API waits up to 10 minutes for a run).
- Quaind error codes (returned with HTTP 200) are turned into readable node errors.
