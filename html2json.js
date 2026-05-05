function convertHtml2JsonAndSet() {
  const htmlTextAreaValue = document.getElementById("html").value;
  const jsonObj = html2json(htmlTextAreaValue);
  const jsonArea = document.getElementById("json");
  jsonArea.textContent = JSON.stringify(jsonObj, null, 2);
}

const HTML_SAMPLES = [
  {
    label: "Article",
    html: `<article class="feature">
  <header>
    <p class="eyebrow">Weekly digest</p>
    <h1>Shipping parser updates without surprises</h1>
    <time datetime="2026-05-05">May 5, 2026</time>
  </header>
  <p>
    A compact article sample with inline <strong>formatting</strong>,
    <a href="/read-more">links</a>, and preserved spacing around text nodes.
  </p>
  <footer>
    <span>By Alex Rivera</span>
  </footer>
</article>`,
  },
  {
    label: "Outline",
    html: `<section id="faq">
  <h2>Release checklist</h2>
  <ol>
    <li>Prepare build artifacts</li>
    <li>
      Validate samples
      <ul>
        <li>Short snippets</li>
        <li>Long text blocks</li>
        <li>Nested structures</li>
      </ul>
    </li>
    <li>Publish notes</li>
  </ol>
</section>`,
  },
  {
    label: "Form",
    html: `<form action="/signup" method="post">
  <fieldset>
    <legend>Beta access</legend>
    <label>
      Email
      <input type="email" name="email" placeholder="name@example.com" required>
    </label>
    <label>
      <input type="checkbox" name="terms" checked>
      I accept the terms
    </label>
    <button type="submit" disabled>Join waitlist</button>
  </fieldset>
</form>`,
  },
  {
    label: "Media",
    html: `<figure data-theme="warm">
  <picture>
    <source media="(min-width: 900px)" srcset="hero-large.webp">
    <source media="(min-width: 480px)" srcset="hero-medium.webp">
    <img src="hero-small.jpg" alt="Aerial city view">
  </picture>
  <figcaption>Responsive media with nested void elements.</figcaption>
</figure>`,
  },
  {
    label: "Table",
    html: `<table class="scores">
  <caption>Quarterly metrics</caption>
  <thead>
    <tr>
      <th scope="col">Team</th>
      <th scope="col">Q1</th>
      <th scope="col">Q2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>North</td>
      <td>18</td>
      <td>24</td>
    </tr>
    <tr>
      <td>South</td>
      <td>21</td>
      <td>19</td>
    </tr>
  </tbody>
</table>`,
  },
  {
    label: "Quotes",
    html: `<blockquote cite="https://example.com/interview">
  <p>
    "Robust parsing is less about perfect HTML and more about staying stable
    when the input is messy but valid enough."
  </p>
  <footer>
    <cite>Senior reviewer</cite>
  </footer>
</blockquote>`,
  },
  {
    label: "Timeline",
    html: `<div class="timeline">
  <div class="entry" data-year="2024">
    <h3>Prototype</h3>
    <p>Initial tokenizer and stack-based traversal.</p>
  </div>
  <div class="entry" data-year="2025">
    <h3>Hardening</h3>
    <p>Added handling for comments, raw text tags, and void elements.</p>
  </div>
  <div class="entry" data-year="2026">
    <h3>Review</h3>
    <p>Expanded sample coverage and regression checks.</p>
  </div>
</div>`,
  },
  {
    label: "Details",
    html: `<details open>
  <summary>Parser notes</summary>
  <p>Boolean attributes should be retained as <code>true</code>.</p>
  <p>Comments and declarations should be skipped safely.</p>
</details>`,
  },
  {
    label: "Raw Text",
    html: `<section class="playground">
  <style>
    .playground code { color: #17474d; }
  </style>
  <textarea rows="4">Line 1
Line 2 with <tags> kept as plain text
Line 3 with symbols &amp; entities</textarea>
  <script>
    console.log("script content should remain a text child");
  </script>
</section>`,
  },
  {
    label: "Dashboard",
    html: `<!DOCTYPE html>
<main class="dashboard">
  <!-- cards -->
  <section class="grid">
    <article data-state="ok">
      <h2>Build</h2>
      <p>Passed in 2m 14s</p>
      <progress value="82" max="100"></progress>
    </article>
    <article data-state="warn">
      <h2>Coverage</h2>
      <p>Needs more edge-case samples for malformed markup recovery.</p>
      <ul>
        <li><span>comments</span></li>
        <li><span>void tags</span></li>
        <li><span>raw text</span></li>
      </ul>
    </article>
  </section>
</main>`,
  },
];

function setHtmlSample(index) {
  const sample = HTML_SAMPLES[index];

  if (!sample) {
    return;
  }

  document.getElementById("html").value = sample.html;
  document.getElementById("json").textContent = "";
}

function renderSampleButtons() {
  const container = document.getElementById("sample-buttons");

  if (!container) {
    return;
  }

  HTML_SAMPLES.forEach((sample, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sample-button";
    button.textContent = sample.label;
    button.addEventListener("click", () => setHtmlSample(index));
    container.appendChild(button);
  });
}

/* 
  Update this function to convert html into json object.
  You can rewrite it completely, just be sure it accepts htmlText as string and outputs json object.
  
  function html2json(htmlText) {
  return {
    "Conversion results": "should be instead of this json obj",
    "Just to show that it is dynamic value (input length)" : htmlText.length,
  };
}
*/

function html2json(htmlText) {
  const input = typeof htmlText === "string" ? htmlText : "";
  const root = {
    type: "root",
    children: [],
  };
  const stack = [root];
  let index = 0;

  const VOID_TAGS = new Set([
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
  ]);
  const RAW_TEXT_TAGS = new Set(["script", "style", "textarea"]);

  function getCurrentParent() {
    return stack[stack.length - 1];
  }

  function appendNode(node) {
    const parent = getCurrentParent();

    if (!parent.children) {
      parent.children = [];
    }

    parent.children.push(node);
  }

  function skipWhitespace() {
    while (index < input.length && /\s/.test(input[index])) {
      index += 1;
    }
  }

  function readTagName() {
    const start = index;

    while (index < input.length && /[^\s/>]/.test(input[index])) {
      index += 1;
    }

    return input.slice(start, index);
  }

  function readAttributeValue() {
    if (index >= input.length) {
      return "";
    }

    const quote = input[index];

    if (quote === '"' || quote === "'") {
      index += 1;
      const valueStart = index;

      while (index < input.length && input[index] !== quote) {
        index += 1;
      }

      const value = input.slice(valueStart, index);

      if (index < input.length && input[index] === quote) {
        index += 1;
      }

      return value;
    }

    const valueStart = index;

    while (index < input.length && /[^\s>]/.test(input[index])) {
      index += 1;
    }

    return input.slice(valueStart, index);
  }

  function readAttributes() {
    const attributes = {};

    while (index < input.length) {
      skipWhitespace();

      if (input[index] === ">" || input[index] === "/") {
        break;
      }

      const attributeNameStart = index;

      while (index < input.length && /[^\s=/>]/.test(input[index])) {
        index += 1;
      }

      const attributeName = input
        .slice(attributeNameStart, index)
        .trim()
        .toLowerCase();

      if (!attributeName) {
        index += 1;
        continue;
      }

      skipWhitespace();

      if (input[index] === "=") {
        index += 1;
        skipWhitespace();
        attributes[attributeName] = readAttributeValue();
      } else {
        attributes[attributeName] = true;
      }
    }

    return attributes;
  }

  function consumeUntil(char) {
    while (index < input.length && input[index] !== char) {
      index += 1;
    }

    if (index < input.length && input[index] === char) {
      index += 1;
    }
  }

  function closeMatchingTag(tagName) {
    for (let stackIndex = stack.length - 1; stackIndex > 0; stackIndex -= 1) {
      if (stack[stackIndex].tag === tagName) {
        stack.length = stackIndex;
        return;
      }
    }
  }

  while (index < input.length) {
    if (input[index] !== "<") {
      const textStart = index;

      while (index < input.length && input[index] !== "<") {
        index += 1;
      }

      const textContent = input.slice(textStart, index);

      if (textContent.trim() !== "") {
        appendNode({
          type: "text",
          content: textContent,
        });
      }

      continue;
    }

    if (input.startsWith("<!--", index)) {
      index += 4;
      const commentEndIndex = input.indexOf("-->", index);
      index = commentEndIndex === -1 ? input.length : commentEndIndex + 3;
      continue;
    }

    if (input.startsWith("<!", index)) {
      index += 2;
      consumeUntil(">");
      continue;
    }

    if (input.startsWith("<?", index)) {
      index += 2;
      consumeUntil(">");
      continue;
    }

    if (input.startsWith("</", index)) {
      index += 2;
      skipWhitespace();
      const closingTagName = readTagName().toLowerCase();
      consumeUntil(">");

      if (closingTagName) {
        closeMatchingTag(closingTagName);
      }

      continue;
    }

    index += 1;
    skipWhitespace();
    const tagName = readTagName().toLowerCase();

    if (!tagName) {
      index += 1;
      continue;
    }

    const attributes = readAttributes();
    let selfClosing = false;

    skipWhitespace();

    if (input[index] === "/") {
      selfClosing = true;
      index += 1;
      skipWhitespace();
    }

    if (input[index] === ">") {
      index += 1;
    }

    const elementNode = {
      type: "element",
      tag: tagName,
      attributes,
      children: [],
    };

    appendNode(elementNode);

    if (RAW_TEXT_TAGS.has(tagName)) {
      const closingTag = `</${tagName}`;
      const rawTextEnd = input.toLowerCase().indexOf(closingTag, index);
      const rawTextContent =
        rawTextEnd === -1 ? input.slice(index) : input.slice(index, rawTextEnd);

      if (rawTextContent !== "") {
        elementNode.children.push({
          type: "text",
          content: rawTextContent,
        });
      }

      if (rawTextEnd === -1) {
        index = input.length;
      } else {
        index = rawTextEnd;
      }

      continue;
    }

    if (!selfClosing && !VOID_TAGS.has(tagName)) {
      stack.push(elementNode);
    }
  }

  if (root.children.length === 0) {
    return null;
  }

  if (root.children.length === 1) {
    return root.children[0];
  }

  return root;
}

function showExample1() {
  setHtmlSample(0);
}

function showExample2() {
  setHtmlSample(8);
}

document.addEventListener("DOMContentLoaded", renderSampleButtons);
