#!/usr/bin/env python3
"""Send JSON data to a Web API via POST and print the JSON response."""

from __future__ import annotations

import argparse
import json
import sys
from urllib import error, request


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="POST JSON data to a Web API and print the JSON response."
    )
    parser.add_argument("url", help="Target API endpoint URL")
    parser.add_argument(
        "--data",
        default='{"message":"hello"}',
        help="JSON payload string to send in POST body",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=30,
        help="Request timeout in seconds (default: 30)",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()

    try:
        payload = json.loads(args.data)
    except json.JSONDecodeError as exc:
        print(f"Invalid JSON payload: {exc}", file=sys.stderr)
        return 2

    body = json.dumps(payload).encode("utf-8")
    req = request.Request(
        args.url,
        data=body,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )

    try:
        with request.urlopen(req, timeout=args.timeout) as response:
            raw = response.read().decode("utf-8")
            status = response.status
    except error.HTTPError as exc:
        raw = exc.read().decode("utf-8", errors="replace")
        print(f"HTTP error {exc.code}: {raw}", file=sys.stderr)
        return 1
    except error.URLError as exc:
        print(f"Request failed: {exc.reason}", file=sys.stderr)
        return 1

    print(f"Status: {status}")
    try:
        parsed = json.loads(raw)
        print(json.dumps(parsed, indent=2, ensure_ascii=False))
    except json.JSONDecodeError:
        print("Response is not valid JSON:")
        print(raw)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
