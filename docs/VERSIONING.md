# Versioning and deprecation policy

Meridian Pay uses date-based versions. The current version is `2026-12-01`.

Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not affiliated with any company. All data is fictional.

## How versions are selected

Send the version on every request:

```http
Api-Version: 2026-12-01
```

If the header is omitted, the API serves the current version and still echoes `Api-Version` on the response. Pin the header in production so a future default cannot change response shapes under you.

URL paths stay on `/v1` for additive change. A new date version is published when a change is breaking.

## Breaking-change definition

A change is breaking if a correctly written client can fail or mis-handle funds after the change. Examples:

- Removing or renaming a field, path, header, or enum value
- Changing a field from optional to required
- Tightening validation so a previously accepted rail identifier is rejected
- Changing authentication, scopes, or signature construction
- Changing the meaning of a payment status
- Removing an error `code` that clients branch on

Additive changes are not breaking: new optional fields, new enum values that clients can ignore, new endpoints, new webhook event types, and new corridors.

## Support window

| Stage | Duration | What you can expect |
| --- | --- | --- |
| Current | Until the next dated version | Full support, including non-breaking fixes |
| Previous | 12 months after the successor ships | Security and correctness fixes only |
| Deprecated | Announced at least 6 months before Sunset | Still served; `Deprecation` header present |
| Sunset | Date in the `Sunset` header | Requests fail with `410` `version_sunset` |

No version is removed with less than six months of notice. Two dated versions may overlap.

## Headers

Deprecated operations and versions return:

```http
Deprecation: @1798761600
Sunset: Tue, 01 Jun 2027 00:00:00 GMT
Link: <https://priyeshrk003.github.io/apac-payments-api/#/docs/versioning>; rel="deprecation"
```

`Deprecation` follows RFC 9745. `Sunset` is an HTTP-date. After sunset, the operation is removed.

The first scheduled retirement is `GET /v1/rates`, replaced by `POST /v1/quotes`.

## Communication timeline

| When | Channel | Content |
| --- | --- | --- |
| T-180 days | Changelog, portal banner, email to technical contacts | What breaks, migration diff, Sunset date |
| T-90 days | Same channels + webhook `api.deprecation_reminder` (planned) | Remaining usage on the old version |
| T-30 days | Same channels | Final reminder; sandbox starts returning `Deprecation` on every call of the old surface |
| T-0 | API | `410` after Sunset; changelog marks the version removed |

Integrators should subscribe to the changelog and pin `Api-Version`. See [CHANGELOG.md](../CHANGELOG.md) and [API_LIFECYCLE.md](./API_LIFECYCLE.md).
