# Changelog

## 0.1.1

- Works on n8n versions older than 2.46.1: the request URL no longer uses the `toPathSegment` expression helper. The collection ID is still validated as numeric.

## 0.1.0

- Initial release.
- **Collection → Execute**: runs a Quaind collection and returns the run result as JSON.
- Quaind API credential (API key, sent as the `X-Api-Key` header).
- Configurable request timeout (default 630 seconds; the API waits up to 10 minutes for a run).
- Quaind error codes (returned with HTTP 200) are turned into readable node errors.
