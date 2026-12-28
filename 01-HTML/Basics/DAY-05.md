# Day 05 — HTML Document Structure and Tags

**Date:** 25 December 2026

## Session outline

- Review static and dynamic web pages.
- Learn the main parts of an HTML document.
- Understand tags, attributes, paired elements, and void elements.
- Explore common elements used in the document head and body.

## Review: types of web pages

- A **static web page** usually presents prepared information that stays the same until someone edits the page.
- A **dynamic web page** can change what it displays based on user actions, data, or other conditions. For example, an online store may show a user's cart or search results.

HTML provides page structure for both kinds of pages. Dynamic behavior usually also needs technologies such as JavaScript, a server-side program, or a database.

## Web page, website, and web application

- A **web page** is one document displayed by a browser.
- A **website** is a group of related web pages and resources, usually connected through links and available under a shared domain.
- A **web application** is a website or browser-based program that lets users do tasks, such as submitting information, managing an account, or editing content. A web application often responds to user input and may use server-side code and stored data.

These terms can overlap: a web application is accessed through web pages, and those pages may be part of a website.

## The HTML doctype

An HTML document commonly begins with:

```html
<!doctype html>
```

This is a **doctype declaration**, not an HTML tag. It tells the browser to use the modern HTML parsing mode for the document.

## Tags and elements

An HTML **tag** is markup written inside angle brackets. A tag gives the browser information about the content's role or structure.

For example, in `<p>Hello</p>`:

- `<p>` is the opening tag.
- `Hello` is the content.
- `</p>` is the closing tag.
- The opening tag, content, and closing tag together form a paragraph **element**.

Tags and elements let the browser understand how content is organized. They do not all directly specify visual design; CSS is generally used for styling.

### Paired elements

Many HTML elements have both an opening tag and a closing tag. The closing tag has a forward slash before the element name.

```html
<tag_name>content</tag_name>
```

Examples include:

```html
<html> ... </html>
<head> ... </head>
<body> ... </body>
<form> ... </form>
<table> ... </table>
```

The opening and closing tags surround the content belonging to the element. Some elements, such as `<html>`, contain other elements inside them.

### Void elements

Some HTML elements do not wrap around content and therefore do not have closing tags. These are called **void elements**. Common examples are:

- `<br>` — inserts a line break within text.
- `<hr>` — represents a thematic break, often shown as a horizontal line.
- `<img>` — embeds an image; it should have an `alt` attribute describing the image or marking it decorative.
- `<input>` — creates an input control, often used in a form to collect user information.

Example:

```html
<img src="photo.jpg" alt="A view of the garden">
<input type="email" name="email">
```

Void elements must not have closing tags. In HTML, writing a slash before the final `>` is optional and does not make an element such as `<br>` a paired element.

## The root `html` element and attributes

The `<html>` element is the root element of an HTML document: the rest of the document is contained inside it. A basic opening tag may look like this:

```html
<html lang="en">
```

`lang` is an **attribute**. It gives information about the element; here, `lang="en"` says the page's main language is English. Use an appropriate language code for the page, such as `hi` for Hindi. The attribute goes inside the opening tag.

## The `head` element

The `<head>` element contains information and resources for the document. Most of its contents are not shown as ordinary page content. The head is different from a visible page heading such as `<h1>`.

Common elements in the head include `<title>`, `<meta>`, `<link>`, `<style>`, and `<script>`. They are common choices, not an exhaustive list, and `<script>` can also appear in the body.

### 1. `<title>`

The `<title>` element sets the page title, which browsers usually show in the tab or window title.

```html
<title>My Web Page</title>
```

Writing a clear title helps people identify the page in browser tabs and bookmarks. If the title is missing, a browser may use other information, such as the file name or address; the exact fallback can vary.

### 2. `<meta>`

`<meta>` provides metadata, which is information about the document. It is a void element. Common examples set the character encoding and viewport:

```html
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

The character encoding helps the page display text correctly. The viewport setting helps the layout use the screen width on phones and other devices.

### 3. `<link>`

`<link>` connects the document to an external resource. It is commonly used to attach an external CSS file and is a void element.

```html
<link rel="stylesheet" href="styles.css">
```

Here, `rel="stylesheet"` identifies the resource as a style sheet, and `href` gives its file path. If `styles.css` is in the same folder as the HTML file, this relative path points to it.

### 4. `<style>`

`<style>` contains CSS written directly in the HTML document. This is called an internal style sheet.

```html
<style>
  p {
    color: navy;
  }
</style>
```

This example makes paragraph text navy. For larger projects, CSS is often kept in a separate file and connected with `<link>`.

### 5. `<script>`

`<script>` contains JavaScript or links to an external JavaScript file. JavaScript can add behavior to a page.

```html
<script src="app.js" defer></script>
```

The `src` attribute gives the external file path. `defer` asks the browser to run the external script after the HTML has been parsed. A script can also be written between `<script>` and `</script>` for a small internal example.

## The `body` element

The `<body>` element contains the main page content displayed in the browser. It can contain headings, paragraphs, links, images, audio, video, tables, forms, and other elements.

```html
<body>
  <h1>Welcome</h1>
  <p>This content appears on the page.</p>
</body>
```

The body has an opening tag, `<body>`, and a closing tag, `</body>`. A document has one main body element.

### The `footer` element

`<footer>` represents footer information for a page or a section, such as contact details or copyright information. It belongs inside the body, before the closing `</body>` tag.

```html
<footer>
  <p>Contact: hello@example.com</p>
</footer>
```

## Complete HTML document example

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Web Page</title>
</head>
<body>
  <header>
    <h1>Welcome to My Web Page</h1>
  </header>
  <main>
    <p>This is the main content of the page.</p>
    <hr>
    <p>Here is a link to <a href="https://example.com">Example</a>.</p>
  </main>
  <footer>
    <p>Page created for HTML practice.</p>
  </footer>
</body>
</html>
```

The document begins with the doctype declaration, has one root `<html>` element, and places metadata in `<head>` and visible content in `<body>`. The footer is part of the body. The final `</html>` closing tag ends the root element and is normally the last tag in the file.

## Key points

- `<!doctype html>` is a declaration, not a tag.
- Paired elements have opening and closing tags; void elements such as `<br>`, `<hr>`, `<img>`, and `<input>` do not.
- Attributes add information to an element's opening tag.
- `<head>` contains document information and linked resources; `<body>` contains the page content.
- `<footer>` belongs inside `<body>`, and `</html>` closes the root element at the end of the document.
