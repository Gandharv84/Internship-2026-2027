# Day 04 — Writing an HTML Program

**Date:** 24 December 2026

## Session outline

- Review the previous session's HTML features.
- Review how browsers display HTML and how web pages relate to websites.
- Write and understand a basic HTML program.

## Review: HTML features

- **Works offline:** A local HTML file can be opened in a browser without an internet connection. Any resources linked from the internet may still require a connection.
- **Case-insensitive tag names:** In HTML, `<body>`, `<BODY>`, and `<Body>` represent the same element. Lowercase is the recommended style.
- **Platform independent:** HTML files can generally be opened on different operating systems and in modern browsers. Small differences in display can occur.

## Browser and HTML

A browser reads an HTML document, parses its elements, and renders the page for the user. Browsers are sometimes described as interpreting HTML. More precisely, HTML is markup that the browser parses to understand the page structure; it is not executed like a program written in a programming language.

Examples of browsers include Chrome, Edge, Firefox, Safari, Opera, and Brave.

## Web page

A **web page** is one document that a browser can display. It is often stored as an HTML file. The HTML document contains the structure and content for the browser to show, such as headings, text, links, images, tables, or forms.

When people say a web page “runs” or “executes” in a browser, they usually mean that the browser has opened, parsed, and displayed the document.

### Static web page

A **static web page** usually shows the same prepared content to each visitor until someone edits the page. It is useful for information that does not need to be generated differently for each user, such as a simple information page.

HTML alone can describe the structure and content of a static page. A static page can still include links and other basic interactions; “static” mainly means that the page content is not being generated or changed for each request.

### Dynamic web page

A **dynamic web page** can change its content based on user actions, stored data, or other conditions. For example, an online shopping site such as Amazon can show different products, search results, account details, or cart contents depending on what a user does and what data is available.

HTML provides the page structure, while technologies such as JavaScript, server-side programs, and databases can provide dynamic behavior and data. HTML by itself does not create a complete data-driven dynamic website.

## Website

A **website** is a collection of related web pages and resources linked together, usually under one domain. For example, a website may contain a home page, an about page, and a contact page. Each is a web page; together, they make up the website.

## File extensions

A file extension is the ending of a file name after the dot. It helps people and the operating system identify the file type and choose a suitable application to open it.

- `.html` is the common extension for an HTML file.
- `.htm` is another extension used for an HTML file.
- `*.html` means any file name ending in `.html`; the `*` is a wildcard.

For example, `index.html` is an HTML file. The extension helps identify the file, but the file must contain valid HTML markup to serve as an HTML document. Changing a different kind of file's extension does not convert its contents.

## First HTML program

Create a file named `index.html` and enter the following code:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My First HTML Page</title>
</head>
<body>
  <h1>Welcome to HTML</h1>
  <p>This is my first web page.</p>
  <a href="https://example.com">Visit Example</a>
</body>
</html>
```

### Understanding the program

- `<!doctype html>` tells the browser to use the modern HTML standard.
- `<html lang="en">` is the root element. The `lang` attribute identifies the main language of the page as English.
- `<head>` contains page information that is not ordinary page content, such as metadata and the browser tab title.
- `<meta charset="UTF-8">` sets the character encoding so text from many languages can be represented.
- The viewport setting helps the page use the screen width on phones and other devices.
- `<title>` sets the text shown in the browser tab.
- `<body>` contains the content displayed on the page.
- `<h1>` creates a main heading, and `<p>` creates a paragraph.
- `<a href="...">` creates a link. The `href` attribute gives its destination.

Save the file and open it in a browser. The browser reads the HTML and displays the heading, paragraph, and link. Because this example uses no remote images or scripts, the page can be opened locally without an internet connection; the example link itself needs a connection when followed.

## Practice

1. Change the page title and heading.
2. Add another paragraph about yourself.
3. Add a link to a website you use for learning.
4. Save the file as `index.html` and open it in a browser.
5. Identify which part is the document head and which part is displayed in the page body.
