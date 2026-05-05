# Jito html2json Test Task

## Overview

This repository contains my solution for Jito's `html2json` intern test task.

The goal of the task was to implement a function that converts an HTML string into a JSON tree representation without using a DOM parser. The main focus was not just on getting a result for simple markup, but on building a parser that stays stable across different HTML structures and does not crash on valid input.

## What I Built

The main implementation is in `html2json.js`.

The parser reads an HTML string character by character and builds a JSON tree using a small stack-based parser. It does not rely on browser DOM parsing APIs. The result is a plain JavaScript object that represents elements, text nodes, attributes, and nesting.

I also added a set of sample HTML files in `html_samples/` and connected matching samples to the demo page in `index.html` so the parser can be checked quickly in the browser.

## JSON Structure

I used a simple tree format with separate node types for elements and text.

Element node:

```json
{
  "type": "element",
  "tag": "div",
  "attributes": {
    "class": "card",
    "hidden": true
  },
  "children": []
}
```

Text node:

```json
{
  "type": "text",
  "content": "Hello"
}
```

If the input contains multiple top-level nodes, the function returns:

```json
{
  "type": "root",
  "children": []
}
```

If no meaningful nodes are parsed, the function returns `null`.

## Parsing Approach

The parser follows a manual string-scanning approach:

1. It walks through the input from left to right with an index.
2. It creates a synthetic `root` node to collect top-level output.
3. It uses a stack to keep track of currently open elements.
4. When it finds an opening tag, it reads the tag name, parses attributes, creates an element node, and appends it to the current parent.
5. When it finds text between tags, it creates a text node if the content is not only whitespace.
6. When it finds a closing tag, it closes the matching element in the stack.
7. Special handling is used for raw-text tags such as `script`, `style`, and `textarea`, where inner content should be preserved as text instead of being parsed as nested HTML.

This approach keeps the implementation small and predictable while still covering the important structures from the task.

## Cases I Considered

During implementation I tried to cover the situations most likely to break a simple parser:

- nested elements
- multiple top-level nodes
- text before, after, and between elements
- whitespace-only text nodes
- standard attributes with quoted and unquoted values
- boolean attributes such as `checked`, `disabled`, `required`, and `open`
- self-closing tags
- void elements such as `img`, `input`, `meta`, `br`, and `source`
- HTML comments
- declarations such as `<!DOCTYPE html>`
- processing-instruction-like fragments starting with `<?`
- raw-text tags where `<` should remain part of text content
- closing tags that should match the nearest valid open tag in the stack

The parser is intentionally defensive: if it meets ignorable markup such as comments or declarations, it skips it instead of failing.

## Testing

I tested the parser in two practical ways:

- manually through `index.html`, where I can paste HTML and inspect the generated JSON
- with the sample files in `html_samples/`, which cover different structures, sizes, and edge cases

The current sample set includes:

- `article.html`
- `outline.html`
- `form.html`
- `media.html`
- `table.html`
- `quotes.html`
- `timeline.html`
- `details.html`
- `raw-text.html`
- `dashboard.html`

These samples were chosen to cover both common HTML and less convenient cases like comments, boolean attributes, void tags, nested lists, tables, and raw text inside `script`, `style`, and `textarea`.

I also re-ran the parser against all files in `html_samples/` to confirm that each sample is parsed successfully without runtime errors.

## Project Files

- `html2json.js` - parser implementation and browser demo helpers
- `html_samples/` - HTML samples used to check parser behavior
- `index.html` - simple page for manual testing
- `ai_help/` - prompt history and supporting AI usage materials required by the task

## Notes

This solution is aimed at being clear, stable, and easy to reason about rather than trying to fully replicate browser-grade HTML parsing behavior. For the scope of the test task, I focused on a clean JSON shape, predictable traversal, and safe handling of the main edge cases that were likely to appear in review.
