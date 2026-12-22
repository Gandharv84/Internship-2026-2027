# Day 01 — Internship Introduction, HTML and CSS

**Date:** 22-12-2026 *(change this if your actual first-day date differs)*  
**Session:** Evening introduction session, starting at 4:00 PM.

## 1. Introduction session

The first session began with an introduction to the internship.

- **Session start:** 4:00 PM
- **Session type:** Introduction / orientation
- **Trainer's agenda:** Add the exact points explained by the trainer.
- **Tools or setup instructions:** Add only what was demonstrated or assigned.
- **Expectations / rules:** Add the trainer's actual instructions.
- **Questions or doubts:** Add questions raised during the session.

Do not invent an agenda after the fact. Complete these fields from your notes.

## 2. HTML — full form, meaning, purpose and use

**HTML = HyperText Markup Language**

- **HyperText:** Text that can contain links connecting one document or resource to another.
- **Markup:** Tags and elements that describe the structure and meaning of content.
- **Language:** A defined syntax understood by browsers and other tools.

HTML is a **markup language**, not a general-purpose programming language. It describes the structure and meaning of webpage content.

### Why HTML is used
HTML gives the browser a structured document to display. It defines headings, paragraphs, links, images, lists, tables, forms, and page sections such as `header`, `nav`, `main`, `article`, and `footer`.

### Where HTML is used
- Websites and web applications.
- Forms for registration, login, search, and data entry.
- The content structure of pages built with frontend frameworks such as React.
- Browser-rendered documentation and embedded web content.
- Email templates, subject to email-client limitations.

### How it works
A browser parses HTML and builds a Document Object Model (DOM), a tree-like representation of the page. CSS styles that structure; JavaScript can make it interactive.

### Example
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My First Page</title>
</head>
<body>
  <h1>Hello, world!</h1>
  <p>This is my first HTML page.</p>
  <a href="https://example.com">Visit a website</a>
</body>
</html>
```

### Key terms
- **Tag:** Markup syntax such as `<p>` or `<h1>`.
- **Element:** The complete HTML construct.
- **Attribute:** Additional information, such as `href`, `src`, `alt`, or `class`.
- **Semantic element:** An element whose name communicates the role of its content, such as `<nav>` or `<main>`.

## 3. CSS — full form, meaning, purpose and use

**CSS = Cascading Style Sheets**

CSS is a style-sheet language used to describe how HTML elements should look and how they should be laid out.

- **Cascading:** When multiple rules apply, the browser resolves them using origin, importance, specificity, and source order.
- **Style:** The visual presentation of content.
- **Sheets:** Rules are commonly grouped in a separate `.css` file, although CSS can also be written in a `<style>` block or inline.

CSS is a **style-sheet language**, not a general-purpose programming language.

### Why CSS is used
CSS separates presentation from document structure. It controls colors, backgrounds, fonts, spacing, borders, dimensions, layout with Flexbox and Grid, responsive layouts, visual states, transitions, and animations.

### Where CSS is used
- Styling conventional HTML websites.
- Styling React and other frontend application interfaces.
- Responsive layouts for mobile, tablet, and desktop.
- Shared design systems and reusable component styles.
- Print stylesheets and other supported presentation media.

### How it works
The browser loads CSS rules, matches selectors to elements in the DOM, calculates the applicable styles, and uses them during layout and rendering.

### Example
```css
body {
  font-family: Arial, sans-serif;
  margin: 2rem;
  background: #f4f6f8;
  color: #20242a;
}

h1 {
  color: #174ea6;
}

p {
  line-height: 1.6;
}
```

### Three common ways to add CSS

1. **Inline CSS:** A `style` attribute on an individual HTML element.
2. **Internal CSS:** A `<style>` block in the HTML document.
3. **External CSS:** A separate `.css` file linked with `<link>`. This is generally preferable for maintainability and reuse.

## 4. HTML vs CSS

| HTML | CSS |
|---|---|
| HyperText Markup Language | Cascading Style Sheets |
| Defines content structure and meaning | Defines presentation and layout |
| Uses elements and attributes | Uses selectors, properties, and values |
| Example: heading, form, image | Example: color, spacing, grid |
| Answers: “What is on the page?” | Answers: “How should it look?” |

**Remember:** HTML provides the structure; CSS controls the presentation.

## 5. Day 01 learning summary

- Introduction/orientation session started at 4:00 PM.
- Learned the full forms and basic meanings of HTML and CSS.
- Identified why and where HTML and CSS are used.
- Understood the difference between content structure and visual presentation.

## 6. Practical work and evidence

Complete these fields after doing the work:

- **HTML file:** `../../01-HTML/Basics/`
- **CSS file:** `../../02-CSS/Fundamentals/`
- **Screenshot/output:** `../../documentation/Screenshots/`
- **Assignment given:** Not specified yet.
- **Assignment status:** Not specified yet.

## 7. Self-check

Answer without looking at the notes:

1. What does HTML stand for?
2. Why is HTML called a markup language?
3. What does CSS stand for?
4. What is the difference between HTML and CSS?
5. Name three places where HTML is used.
6. Name four things CSS can control.
7. What is the difference between inline, internal, and external CSS?

## 8. Next session target

- Recreate the HTML example without copying.
- Create an external CSS file and link it to the HTML page.
- Change the page font, text color, background, and spacing.
- Save source files and a screenshot as evidence.
