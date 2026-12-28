# Day 02 — Features of HTML

**Date:** 22 December 2026

## Session outline

- Review the previous session's introduction to HTML.
- Revisit what the words **HyperText Markup Language** mean.
- Learn the main features of HTML.
- Discuss tools used to write HTML and set up Visual Studio Code.

## Quick review: HTML

**HTML** stands for **HyperText Markup Language**. It is used to structure content in a web page, and a browser reads that structure to display the page.

- **HyperText** is text with links that can take a reader to another page or resource.
- **Markup** means using tags to identify the role or structure of content. For example, `<p>` marks a paragraph.
- **Language** is a system of rules used to communicate meaning. HTML has syntax rules that browsers can interpret.

For example, `<head>` is an HTML tag. It begins the document's head section, which holds information about the page, such as its title and metadata. The head is different from the body, which holds the page content displayed to visitors.

## HTML and written languages

HTML tags use standardized names such as `head`, `title`, and `body`. These names are written using Latin letters so browsers can recognize them. The actual text displayed on a page can use many writing systems, including English and Devanagari.

```html
<meta charset="UTF-8">
<p>Hello!</p>
<p>नमस्ते!</p>
```

The `UTF-8` character encoding supports text from many languages. HTML provides the structure; it does not require the page's visible content to be in English.

## Common features of HTML

### 1. Simple to learn and use

HTML has a relatively small set of common elements, and many tags have names that hint at their purpose. For example, `<h1>` represents a main heading and `<p>` represents a paragraph. This makes basic pages approachable for beginners. More complex pages still take practice to structure well.

HTML is written as plain text, so a beginner can create a page in a basic text editor and open it in a browser. No special compilation step is needed for a basic HTML page.

### 2. Platform independent

An HTML file is plain text and can be opened on different operating systems, such as Windows, macOS, and Linux. It can also be viewed in common browsers, including Google Chrome, Microsoft Edge, Opera, Safari, Brave, and Firefox.

The same HTML structure is designed to work across these platforms and browsers. Small differences in display can still happen because of browser behavior, settings, fonts, or the styles applied to the page.

### 3. It is a markup language

HTML marks content with elements so the browser can understand its structure and purpose. For example:

```html
<h1>About the Shop</h1>
<p>We sell books and stationery.</p>
```

The browser can identify the first line as a heading and the second as a paragraph. HTML describes content and structure; CSS is generally used to style it, and JavaScript can add behavior.

## Tools for writing HTML

Planning can begin with pen and paper. A quick sketch can help decide what sections a page needs before writing code. To create and edit the actual HTML file, use a text editor or a development environment on a computer.

### Text editors

A text editor is used to write and edit code. Examples include:

- Notepad
- Visual Studio Code (VS Code), made by Microsoft
- Sublime Text
- Notepad++

VS Code is a popular choice for learning HTML because it provides code editing features and can be extended with additional tools.

### IDEs

**IDE** means **Integrated Development Environment**. An IDE brings together a code editor and other development tools, which may include features for running, building, or debugging a project. Some environments also work with add-ons or libraries. A **library** is reusable code that a project can use; it is not the same thing as an IDE.

Examples of development environments and database tools mentioned in class include Eclipse, IntelliJ IDEA, NetBeans, PyCharm, SQL Server Management Studio, and MySQL Workbench. These tools are designed for different languages or tasks, so they are not all used in the same way. For basic HTML practice, a text editor such as VS Code and a web browser are enough.

## VS Code setup

The class notes asked students to join the course support page and install VS Code:

- [Kiran Academy support page](https://thekiranacademy.com/support/)
- Install **Visual Studio Code** on your computer for the HTML practice sessions.

## Key points

- HTML is a markup language used to structure web content.
- HTML is relatively simple to start learning and is written as plain text.
- HTML files can be used across operating systems and viewed in common browsers.
- HTML tags have standardized names, while page content can be written in different languages and scripts.
- A text editor is used to write HTML; an IDE combines an editor with additional development tools.
