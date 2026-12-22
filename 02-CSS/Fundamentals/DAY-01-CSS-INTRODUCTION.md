# CSS Introduction — Day 01

**Full form:** Cascading Style Sheets

CSS is a style-sheet language that controls the visual presentation and layout of HTML documents.

## Why CSS is needed
- Separates visual presentation from content structure.
- Controls colors, fonts, spacing, borders, dimensions, and backgrounds.
- Builds layouts using Flexbox and Grid.
- Supports responsive presentation across screen sizes.
- Enables visual states, transitions, and animations.

## Where CSS is used
Websites, web applications, React interfaces, reusable component styles, responsive layouts, and supported print styles.

## How CSS works
A CSS rule contains a selector and a declaration block. The browser matches selectors to DOM elements and resolves which declarations apply.

```css
/* selector { property: value; } */
h1 {
  color: #174ea6;
  font-size: 2rem;
}
```

## Three ways to apply CSS

### 1. Inline
```html
<p style="color: blue;">A paragraph</p>
```

### 2. Internal
```html
<style>
  p { color: blue; }
</style>
```

### 3. External
In `index.html`:
```html
<link rel="stylesheet" href="style.css">
```

In `style.css`:
```css
p { color: blue; }
```

External stylesheets are generally preferable for multi-page sites because styles can be reused and maintained in one place.

## Practice
1. Link `style.css` to your HTML practice page.
2. Change the page background and text color.
3. Set a font family and line height.
4. Add margin and padding to an element.
5. Resize the browser window and observe what changes.
