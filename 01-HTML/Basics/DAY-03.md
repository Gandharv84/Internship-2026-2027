# Day 03 — Features of HTML and Web Pages

**Date:** 23 December 2026

## Session outline

- Review the previous session's discussion of HTML features.
- Continue learning the features of HTML.
- Understand file extensions, how a browser reads an HTML file, and the difference between a web page and a website.

## Features of HTML

### 1. HTML is simple to begin learning

HTML is a markup language with elements that label the parts of a page. Many element names suggest their purpose: `<p>` is for a paragraph, and `<head>` contains information about the document. This makes basic HTML approachable for beginners.

HTML tags use standardized names written with Latin letters, such as `head`, `title`, and `body`. The visible text on a page can still be written in English, Hindi, Japanese, or another language. HTML structure and the language of the page's content are separate things.

### 2. HTML is easy to understand

An HTML document is plain text containing elements. A person can open it in a text editor and read the tags and content. For example:

```html
<h1>Welcome</h1>
<p>This is a paragraph.</p>
```

The tags make it clear that the first line is a heading and the second is a paragraph.

### 3. HTML is platform independent

An HTML file can generally be opened on different operating systems and viewed in modern browsers. For example, browsers such as Chrome, Edge, Firefox, Safari, Opera, and Brave can display HTML pages.

The same HTML structure is designed to work across browsers and platforms. Small differences in appearance can occur because of browser defaults, fonts, settings, or CSS styling.

### 4. HTML is a markup language

HTML uses tags to mark the role and structure of content. For example:

```html
<p>Content goes between the paragraph tags.</p>
```

`<p>` is the opening tag, `</p>` is the closing tag, and the text between them is the paragraph content. Together, these parts form a paragraph element. HTML describes the page structure; CSS is commonly used to control its appearance.

### 5. HTML tag names are case-insensitive

In an HTML document, tag names and attribute names are case-insensitive. These examples represent the same HTML head element:

```html
<head>
<HEAD>
<Head>
```

Lowercase is the recommended style because it is consistent and easier to read. This rule applies to HTML tag names; it does not mean that every language or every piece of text is case-insensitive.

For comparison, variable names in Java and Python are case-sensitive:

```java
int y = 100;
int Y = 1000;
```

Here, `y` and `Y` are separate variable names. Python also treats `a` and `A` as different names:

```python
a = 200
A = 2000
```

## HTML files and file extensions

A **file extension** is the ending of a file name, often written after a dot. It helps people and software identify the file's format or type.

| Example | Common file type |
| --- | --- |
| `report.pdf` | PDF document; PDF means Portable Document Format |
| `video.mov`, `video.mp4`, `video.mkv` | Video files in different formats or containers |
| `index.html`, `index.htm` | HTML documents |

The `*` in an example such as `*.html` is a wildcard meaning “any file name ending in `.html`.” For example, `home.html` and `about.html` both match `*.html`.

The extension helps identify a file, but it does not create or convert the file's contents. Renaming a video to end in `.html`, for example, does not turn it into an HTML document.

Both `.html` and `.htm` are used for HTML documents. `.html` is the common modern extension. When a browser opens an HTML document, it parses the markup and renders the page. It does not simply treat the extension as the page itself; the file needs to contain HTML markup.

## HTML can work offline

A saved HTML file can be opened directly in a browser without an internet connection. This is useful for practicing and viewing simple pages stored on your computer.

Offline access depends on what the page uses. Content stored locally with the page can still be available, but links to online websites, remote images, or other network resources may not work without an internet connection.

## Web pages and websites

### Web page

A **web page** is one document or page that a browser can display. It is commonly written as an HTML file. The HTML document contains the page's content and structure, such as text, headings, links, images, tables, and forms. A page can also use CSS, JavaScript, and other resources.

Examples of content that can appear on a web page include:

- Text and headings
- Tables and forms
- Images
- Audio and video
- Links to other pages or resources

### Website

A **website** is a group of related web pages and resources that are usually available under a shared domain and linked together. For example, a site might have a home page, an about page, and a contact page. Each of those is an individual web page; together, they form a website.

### The web

The **World Wide Web**, often shortened to **the web**, is the system of interlinked pages and resources that people access over the internet using browsers. The internet is the network that connects devices; the web is one service that uses that network.

## Key points

- HTML is a beginner-friendly markup language for structuring web pages.
- HTML tag names are case-insensitive, though lowercase is recommended.
- Java and Python identifiers are case-sensitive, so `y` and `Y` are different names.
- `.html` and `.htm` are file extensions used for HTML documents.
- A browser parses an HTML document and renders its content as a web page.
- A local HTML page can open offline, while remote resources may still need a connection.
- A web page is one document; a website is a related group of pages and resources.
