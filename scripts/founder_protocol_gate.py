#!/usr/bin/env python3
"""Fail-closed Founder-facing pull request and continuity gate."""
from datetime import datetime, timezone
import json, os, re, subprocess, sys

EFFECTIVE_AT = datetime(2026, 11, 27, tzinfo=timezone.utc)
REQUIRED_SECTIONS = (
    "## Founder-facing outcome", "## Evidence and verification",
    "## What remains / limitations", "## Next action",
    "## Above-and-Beyond self-audit", "## Preflight and continuity",
    "## Work classification",
)
RELAY_PATH = "docs/operations/UNIVERSAL_INSTITUTIONAL_CONTINUITY_RELAY.md"
CLASSIFICATIONS = ("USER-CAPABILITY", "RUNTIME", "TEST", "GOVERNANCE-ONLY", "DOCUMENTATION-ONLY", "BLOCKED")
SELF_AUDIT_STANDARDS = ("relevance", "initiative", "execution", "verification", "leverage", "continuity")
PRODUCT_PATH_PREFIXES = ("game/", "src/", "android/", "app/", "server/")
PLACEHOLDER_ONLY_LINE = re.compile(
    r"^(?:todo|tbd|n/?a|none|pending|placeholder|fill(?:\s+in)?(?:\s+this)?|to\s+be\s+(?:completed|filled\s+in|determined)|not\s+yet\s+available)(?:\s*[:—-].*)?$",
    re.IGNORECASE,
)
FENCE_OPEN = re.compile(r"^ {0,3}([\x60]{3,}|~{3,})(.*)$")

def strip_fenced_code_blocks(markdown):
    """Remove fenced code before interpreting PR headings or section evidence."""
    output, fence_char, fence_length = [], None, 0
    for line in markdown.splitlines():
        if fence_char is None:
            match = FENCE_OPEN.match(line)
            if match:
                marker, info = match.group(1), match.group(2)
                if marker[0] == "\x60" and "\x60" in info:
                    output.append(line)
                    continue
                fence_char, fence_length = marker[0], len(marker)
                output.append("")
                continue
            output.append(line)
            continue
        closing = re.match(
            r"^ {0,3}(" + re.escape(fence_char) + r"{" + str(fence_length) + r",})[ \t]*$",
            line,
        )
        if closing:
            fence_char, fence_length = None, 0
        output.append("")
    return "\n".join(output)

def strip_indented_code_blocks(markdown):
    """Remove Markdown indented code blocks before interpreting section evidence."""
    output, in_code = [], False
    for line in markdown.splitlines():
        if line.startswith("    ") or line.startswith("\t"):
            in_code = True
            output.append("")
            continue
        if not line.strip() and in_code:
            output.append("")
            continue
        in_code = False
        output.append(line)
    return "\n".join(output)

def strip_html_comments(markdown):
    """Remove complete HTML comments and fail closed on an unclosed comment."""
    return re.sub(r"(?s)<!--.*?(?:-->|$)", "", markdown)

def section_has_substantive_content(section_text):
    without_comments = strip_html_comments(section_text)
    lines = [line.strip() for line in without_comments.splitlines() if line.strip()]
    if not lines:
        return False
    for line in lines:
        normalized = re.sub(r"^(?:[-*+]\s+|>\s*)+", "", line)
        normalized = normalized.strip(" \t*_~#")
        normalized = re.sub(r"[.!?]+$", "", normalized).strip()
        if not PLACEHOLDER_ONLY_LINE.fullmatch(normalized):
            return True
    return False

def parse_timestamp(value):
    if not isinstance(value, str) or not value:
        raise ValueError("pull request created_at is missing")
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as error:
        raise ValueError("pull request created_at is invalid") from error
    if parsed.tzinfo is None:
        raise ValueError("pull request created_at must include a timezone")
    return parsed.astimezone(timezone.utc)

def missing_or_empty_sections(body):
    if not isinstance(body, str):
        body = ""
    body = strip_html_comments(strip_indented_code_blocks(strip_fenced_code_blocks(body)))
    failures = []
    for heading in REQUIRED_SECTIONS:
        match = re.search(r"(?m)^" + re.escape(heading) + r"[ \t]*$", body)
        if match is None:
            failures.append(heading)
            continue
        next_heading = re.search(r"(?m)^##\s+", body[match.end():])
        end = match.end() + next_heading.start() if next_heading else len(body)
        if not section_has_substantive_content(body[match.end():end]):
            failures.append(heading)
    return failures

def section_content(markdown, heading):
    body = strip_html_comments(strip_indented_code_blocks(strip_fenced_code_blocks(markdown if isinstance(markdown, str) else "")))
    match = re.search(r"(?m)^" + re.escape(heading) + r"[ \t]*$", body)
    if match is None:
        return ""
    next_heading = re.search(r"(?m)^##\s+", body[match.end():])
    end = match.end() + next_heading.start() if next_heading else len(body)
    return body[match.end():end].strip()


def relay_history_is_append_only(base_content, head_content):
    if base_content is None:
        return isinstance(head_content, bytes) and len(head_content) > 0
    return isinstance(head_content, bytes) and len(head_content) > len(base_content) and head_content.startswith(base_content)

def git_file_at_revision(revision):
    # Validate the commit/tree separately. A missing path can make cat-file -e
    # return 128, which is a valid "new relay" case, not a corrupt revision.
    tree = subprocess.run(
        ["git", "cat-file", "-e", revision + "^{tree}"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=False,
    )
    if tree.returncode != 0:
        raise subprocess.CalledProcessError(tree.returncode, tree.args)
    pathspec = revision + ":" + RELAY_PATH
    exists = subprocess.run(
        ["git", "cat-file", "-e", pathspec],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=False,
    )
    if exists.returncode != 0:
        return None
    return subprocess.check_output(["git", "show", pathspec])

def evaluate_pull_request(pull, changed_paths, relay_history_valid=None):
    try:
        created_at = parse_timestamp(pull.get("created_at"))
    except ValueError as error:
        return {"status": "fail", "failures": [str(error)]}
    if created_at < EFFECTIVE_AT:
        return {"status": "grandfathered", "failures": []}

    body = strip_fenced_code_blocks(pull.get("body") or "")
    missing_sections = missing_or_empty_sections(body)
    sections = {heading: section_content(body, heading) for heading in REQUIRED_SECTIONS}
    failures = []
    if missing_sections:
        failures.append("missing or empty required Founder-facing sections: " + ", ".join(missing_sections))

    classification_text = sections["## Work classification"].upper()
    classification = next((item for item in CLASSIFICATIONS if item in classification_text), None)
    if classification is None:
        failures.append("work classification must explicitly identify USER-CAPABILITY, RUNTIME, TEST, GOVERNANCE-ONLY, DOCUMENTATION-ONLY, or BLOCKED")

    outcome = sections["## Founder-facing outcome"]
    changed = set(changed_paths)
    has_product_code = any(path.startswith(PRODUCT_PATH_PREFIXES) for path in changed)
    has_tests = any(path.startswith(("test/", "tests/")) or ".test." in path or path.endswith("_test.py") for path in changed)

    if classification in ("GOVERNANCE-ONLY", "DOCUMENTATION-ONLY", "BLOCKED"):
        if not re.search(r"no new (?:user-facing |playable |game |runtime )?(?:game )?capability", outcome, re.IGNORECASE):
            failures.append("governance/documentation/blocked work must state plainly that no user-facing capability was delivered")
    elif classification in ("USER-CAPABILITY", "RUNTIME"):
        if not re.search(r"\b(can now|can use|can open|can install|can play|can see|now supports)\b", outcome, re.IGNORECASE):
            failures.append("Founder-facing outcome must state what the Founder/player can now do")
        if not has_product_code:
            failures.append("USER-CAPABILITY/RUNTIME classification requires a changed product/runtime path")
        if not has_tests:
            failures.append("USER-CAPABILITY/RUNTIME classification requires a changed test path")
    elif classification == "TEST":
        if not has_tests:
            failures.append("TEST classification requires a changed test path")
        if not re.search(r"no new (?:user-facing )?(?:game )?capability", outcome, re.IGNORECASE):
            failures.append("TEST-only work must disclose that it delivers no new user-facing capability")

    evidence = sections["## Evidence and verification"]
    exact_evidence = bool(re.search(
        r"https://github\.com/[^/\s]+/[^/\s]+/(?:actions/runs/\d+|commit/[0-9a-f]{40}|pull/\d+)",
        evidence,
        re.IGNORECASE,
    ))
    honest_nonexecution = bool(re.search(r"\bNOT RUN\b.{20,}", evidence, re.IGNORECASE | re.DOTALL))
    if not (exact_evidence or honest_nonexecution):
        failures.append("Evidence and verification must contain an exact GitHub evidence link or an explicit NOT RUN reason")

    self_audit = sections["## Above-and-Beyond self-audit"].lower()
    for standard in SELF_AUDIT_STANDARDS:
        if standard not in self_audit:
            failures.append("self-audit is missing the standard: " + standard)

    continuity = sections["## Preflight and continuity"].lower()
    if RELAY_PATH.lower() not in continuity:
        failures.append("preflight and continuity section must identify the canonical relay path")
    if not re.search(r"\b(ready|blocked|not run)\b", continuity):
        failures.append("preflight and continuity section must state ready, blocked, or not run")

    relay_updated = RELAY_PATH in changed
    if not relay_updated:
        failures.append("the append-only continuity relay was not updated in this pull request")
    elif relay_history_valid is not True:
        failures.append("the continuity relay must preserve all base bytes and append new content")
    return {
        "status": "fail" if failures else "pass",
        "failures": failures,
        "missing_sections": missing_sections,
        "relay_updated": relay_updated,
        "classification": classification,
        "has_product_code": has_product_code,
        "has_tests": has_tests,
    }

def changed_pull_request_paths(pull):
    base_sha, head_sha, number = pull["base"]["sha"], pull["head"]["sha"], str(pull["number"])
    subprocess.run(["git", "fetch", "origin", base_sha], check=True)
    subprocess.run(["git", "fetch", "origin", "refs/pull/" + number + "/head:refs/remotes/origin/pr-" + number], check=True)
    return subprocess.check_output(["git", "diff", "--name-only", base_sha + "..." + head_sha], text=True).splitlines()

def main():
    event_path = os.environ.get("GITHUB_EVENT_PATH")
    if not event_path:
        print("No GitHub event payload; pull-request enforcement is not applicable.")
        return 0
    with open(event_path, encoding="utf-8") as stream:
        event = json.load(stream)
    pull = event.get("pull_request")
    if not pull:
        print("Push/manual run: pull-request record check is not applicable.")
        return 0
    paths = changed_pull_request_paths(pull)
    base_sha, head_sha = pull["base"]["sha"], pull["head"]["sha"]
    relay_history_valid = relay_history_is_append_only(git_file_at_revision(base_sha), git_file_at_revision(head_sha))
    result = evaluate_pull_request(pull, paths, relay_history_valid)
    if result["status"] == "grandfathered":
        print("Existing PR predates 2026-11-28 UTC; grandfathered.")
        return 0
    if result["status"] != "pass":
        print("FAIL CLOSED: Founder-facing PR record is incomplete.")
        for failure in result["failures"]:
            print(" - " + failure)
        return 1
    print("Founder-facing PR record and continuity relay update are present.")
    return 0

if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (KeyError, OSError, subprocess.CalledProcessError, json.JSONDecodeError) as error:
        print("Founder Protocol Gate could not verify the pull request: " + str(error))
        raise SystemExit(1)
